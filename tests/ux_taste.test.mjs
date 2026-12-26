import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { runImagine } from "../bin/imagine.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");
const CLI_BIN = path.join(REPO_ROOT, "bin", "ux-taste.mjs");

function runCli(args, envOverrides = {}) {
  const env = { ...process.env, ...envOverrides };
  for (const key of [
    "CI",
    "_PACOTE_NO_PREPARE_",
    "UX_TASTE_SKIP_POSTINSTALL",
    "npm_config_global",
    "GEMINI_API_KEY",
    "GOOGLE_API_KEY",
    "OPENAI_API_KEY",
    "UX_TASTE_GEMINI_BASE_URL",
    "UX_TASTE_OPENAI_BASE_URL",
    "UX_TASTE_HOME",
  ]) {
    if (!(key in envOverrides)) delete env[key];
  }
  if (!("UX_TASTE_HOME" in envOverrides)) {
    env.UX_TASTE_HOME = path.join(os.tmpdir(), "ux-taste-empty-home-nonexistent");
  }
  return spawnSync(process.execPath, [CLI_BIN, ...args], {
    cwd: REPO_ROOT,
    env,
    encoding: "utf-8",
    timeout: 15000,
  });
}

describe("ux-taste zero-dependency Agent Skill suite", () => {
  it("keeps package.json zero-dependency and free of all npm pacote git-dep-preparation hooks", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8"));
    assert.equal(pkg.dependencies, undefined);
    assert.equal(pkg.devDependencies, undefined);
    // Any of these 6 scripts triggers pacote #prepareDir on `npm install -g github:...`,
    // which spawns a nested npm install that can fail with `uv_cwd ENOENT` during global upgrades.
    const forbidden = ["prepare", "prepack", "build", "install", "preinstall", "postinstall"];
    for (const key of forbidden) {
      assert.equal(key in (pkg.scripts ?? {}), false, `package.json must not define '${key}'`);
    }
  });

  it("installs ux-taste Skill + all references and initializes shared ~/.ux-critic/taste_profile.toml without clobbering edits", () => {
    const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-setup-"));
    try {
      fs.mkdirSync(path.join(fakeHome, ".codex"));
      fs.mkdirSync(path.join(fakeHome, ".gemini", "antigravity"), { recursive: true });
      // Pretend ux-critic is already installed to verify paired skill detection
      const fakeCriticSkill = path.join(fakeHome, ".gemini", "config", "skills", "ux-critic", "SKILL.md");
      fs.mkdirSync(path.dirname(fakeCriticSkill), { recursive: true });
      fs.writeFileSync(fakeCriticSkill, "# ux-critic\n");

      const r = runCli(["setup", "--agent", "auto", "--home-dir", fakeHome]);
      assert.equal(r.status, 0, r.stderr);
      const data = JSON.parse(r.stdout);

      assert.ok("agents" in data.skill.installed_targets);
      assert.ok("agy" in data.skill.installed_targets);
      assert.ok("agy_legacy" in data.skill.installed_targets);
      assert.ok("codex" in data.skill.installed_targets);
      assert.ok(!("claude" in data.skill.installed_targets));
      assert.ok(data.image_engines);
      assert.equal(data.image_engines.gemini.default_model, "gemini-nano-banana-3");
      assert.equal(data.image_engines.openai.default_model, "gpt-image-2.6-sunburst");

      const agyDir = path.join(fakeHome, ".gemini", "config", "skills", "ux-taste");
      assert.ok(fs.existsSync(path.join(agyDir, "SKILL.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "vibe_decoding_engine.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "visual_asset_craft.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "motion_choreography.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "style_playground_protocol.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "debland_playbook.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "critic_handoff_protocol.md")));

      // Verify shared taste profile created at ~/.ux-critic/taste_profile.toml
      const profilePath = path.join(fakeHome, ".ux-critic", "taste_profile.toml");
      assert.equal(data.shared_taste_profile.created, true);
      assert.equal(data.shared_taste_profile.path, profilePath);
      assert.ok(fs.existsSync(profilePath));

      // Verify paired ux-critic detection
      assert.equal(data.paired_skills.ux_critic.installed, true);
      assert.equal(data.paired_skills.ux_critic.skill_path, fakeCriticSkill);

      // Re-running setup MUST NOT overwrite user's customized shared taste profile
      fs.appendFileSync(profilePath, "\n# custom-taste-note\n", "utf-8");
      const r2 = runCli(["setup", "--agent", "auto", "--home-dir", fakeHome]);
      assert.equal(r2.status, 0, r2.stderr);
      const data2 = JSON.parse(r2.stdout);
      assert.equal(data2.shared_taste_profile.created, false);
      assert.equal(data2.shared_taste_profile.already_existed, true);

      // Verify `ux-taste profile` reads the shared profile cleanly
      const rProf = runCli(["profile", "--home-dir", fakeHome]);
      assert.equal(rProf.status, 0, rProf.stderr);
      const prof = JSON.parse(rProf.stdout);
      assert.equal(prof.exists, true);
      assert.match(prof.content, /# custom-taste-note/);
    } finally {
      fs.rmSync(fakeHome, { recursive: true, force: true });
    }
  });

  it("executes setup and --version properly when invoked through an npm global bin symlink", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-symlink-"));
    try {
      const symlinkBin = path.join(tmpDir, "ux-taste");
      fs.symlinkSync(CLI_BIN, symlinkBin);

      const ver = spawnSync(symlinkBin, ["--version"], { encoding: "utf-8", timeout: 15000 });
      assert.equal(ver.status, 0, ver.stderr);
      assert.match(ver.stdout.trim(), /^\d+\.\d+\.\d+$/);

      const fakeHome = path.join(tmpDir, "home");
      fs.mkdirSync(path.join(fakeHome, ".codex"), { recursive: true });
      const setup = spawnSync(symlinkBin, ["setup", "--agent", "auto", "--home-dir", fakeHome], {
        encoding: "utf-8",
        timeout: 15000,
      });
      assert.equal(setup.status, 0, setup.stderr);
      assert.ok(setup.stdout.trim().length > 0, "symlinked CLI must not silently no-op");
      const parsed = JSON.parse(setup.stdout);
      assert.ok("agents" in parsed.skill.installed_targets);
      assert.ok("codex" in parsed.skill.installed_targets);
      assert.ok(fs.existsSync(path.join(fakeHome, ".codex", "skills", "ux-taste", "SKILL.md")));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("keeps SKILL.md YAML frontmatter valid and under 1024 characters for strict agent loaders", () => {
    const raw = fs.readFileSync(path.join(REPO_ROOT, "skill", "SKILL.md"), "utf-8");
    const match = raw.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(match, "SKILL.md must have YAML frontmatter");
    const descLine = match[1].split("\n").find((l) => l.startsWith("description:"));
    assert.ok(descLine, "frontmatter must include description");
    const desc = descLine.slice("description:".length).trim();
    assert.ok(desc.length <= 1024, `description length ${desc.length} exceeds 1024 chars`);
    assert.equal(desc.includes('"'), false, "avoid unescaped double quotes in plain YAML scalar");

    // Guard mandatory 7-dimension pre-decode HARD GATE + 5-dimension traceability + micro-edit exemption
    assert.match(raw, /\[HARD GATE[\s\S]*先解码，后出图/);
    assert.match(raw, /5 维溯源强绑定/);
    assert.match(raw, /Keep Clause/);
    // Guard standalone 85%/15% image contrast, medium purity, 60% semi-abstract calibration, vision self-check & artwork-aware optical adaptation
    assert.match(raw, /禁止媒介混写污染/);
    assert.match(raw, /抽象艺术默认 55–65% 半具象/);
    assert.match(raw, /单图自带意境反差 \+ 出图后单次静默视觉自救/);
    assert.match(raw, /85% 虚寂留白或暗调 × 15% 孤光\/点色/);
    assert.match(raw, /动效与遮罩顺应原画明暗基调（严禁粗暴统一压黑）/);
    const vibeRef = fs.readFileSync(path.join(REPO_ROOT, "skill", "references", "vibe_decoding_engine.md"), "utf-8");
    assert.match(vibeRef, /媒介纯度铁律/);
    assert.match(vibeRef, /抽象度黄金中位（55–65% 半具象默认锚点）/);
    const craftRef = fs.readFileSync(path.join(REPO_ROOT, "skill", "references", "visual_asset_craft.md"), "utf-8");
    assert.match(craftRef, /Zero-Turn Pre-Delivery Vision Critic/);
    const decodeIdx = raw.indexOf("## 0. 七维意境解码");
    const promptIdx = raw.indexOf("### 🖼️ 一键复制去生图");
    assert.ok(decodeIdx > 0 && promptIdx > decodeIdx, "7-dimension decode section must precede image prompt section");
  });

  it("gracefully falls back to prompt_only when no image API keys exist, and builds valid dry-run specs for Nano Banana 3 & GPT Image 2.6", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-imagine-dry-"));
    try {
      const refPng = path.join(tmpDir, "ref.png");
      fs.writeFileSync(refPng, Buffer.from("89504e470d0a1a0a", "hex"));

      // 1. No API keys -> graceful prompt_only (exit 0)
      const fallback = runCli(["imagine", "--prompt", "misty mountain valley at dawn"]);
      assert.equal(fallback.status, 0, fallback.stderr);
      const fbData = JSON.parse(fallback.stdout);
      assert.equal(fbData.mode, "prompt_only");
      assert.equal(fbData.provider, null);

      // 2. Nano Banana 3 dry-run with transparent + high thinking + ref image
      const nbDry = runCli(
        [
          "imagine",
          "--provider", "gemini",
          "--prompt", "isolated ceramic teacup, no floor, no cast shadow",
          "--aspect", "16:9",
          "--size", "2K",
          "--transparent",
          "--thinking", "high",
          "--ref", refPng,
          "--dry-run",
        ],
        { GEMINI_API_KEY: "test-key" }
      );
      assert.equal(nbDry.status, 0, nbDry.stderr);
      const nb = JSON.parse(nbDry.stdout);
      assert.equal(nb.provider, "gemini");
      assert.equal(nb.model, "gemini-nano-banana-3");
      assert.match(nb.endpoint, /v1beta\/models\/gemini-nano-banana-3:generateContent$/);
      assert.equal(nb.body.generationConfig.imageConfig.background, "TRANSPARENT");
      assert.equal(nb.body.generationConfig.imageConfig.imageSize, "2K");
      assert.equal(nb.body.generationConfig.thinkingConfig.thinkingLevel, "HIGH");
      assert.equal(nb.body.contents[0].parts.length, 2);

      // 3. Nano Banana 3 rejects transparent + jpeg conflict
      const badCombo = runCli(
        ["imagine", "--provider", "gemini", "--prompt", "icon", "--transparent", "--format", "jpeg", "--dry-run"],
        { GEMINI_API_KEY: "test-key" }
      );
      assert.equal(badCombo.status, 1);
      assert.match(badCombo.stderr, /transparent background requires PNG/i);

      // 4. OpenAI GPT Image 2.6 dry-run with gif & aspect->size mapping & edit endpoint
      const oaiDry = runCli(
        [
          "imagine",
          "--provider", "openai",
          "--prompt", "subtle glowing compass loop",
          "--aspect", "16:9",
          "--format", "gif",
          "--ref", refPng,
          "--dry-run",
        ],
        { OPENAI_API_KEY: "test-oai-key" }
      );
      assert.equal(oaiDry.status, 0, oaiDry.stderr);
      const oai = JSON.parse(oaiDry.stdout);
      assert.equal(oai.provider, "openai");
      assert.equal(oai.model, "gpt-image-2.6-sunburst");
      assert.equal(oai.is_edit, true);
      assert.match(oai.endpoint, /\/v1\/images\/edits$/);
      assert.equal(oai.body.size, "1536x1024");
      assert.equal(oai.body.output_format, "gif");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("saves multi-layer outputs while skipping thought parts for Nano Banana 3 and saves decoded images for OpenAI GPT Image 2.6", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-imagine-http-"));
    const samplePng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    let lastGeminiHeader = null;
    let lastOpenAiAuth = null;

    const server = http.createServer((req, res) => {
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        if (req.url.includes("gemini-nano-banana-3:generateContent")) {
          lastGeminiHeader = req.headers["x-goog-api-key"];
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              candidates: [
                {
                  finishReason: "STOP",
                  content: {
                    parts: [
                      // Must be skipped per official Nano Banana 3 best practice!
                      { thought: true, inlineData: { mimeType: "image/png", data: Buffer.from("skip-me").toString("base64") } },
                      { inlineData: { mimeType: "image/png", data: samplePng.toString("base64") } },
                      { inlineData: { mimeType: "image/png", data: samplePng.toString("base64") } },
                    ],
                  },
                },
              ],
            })
          );
          return;
        }
        if (req.url === "/v1/images/generations") {
          lastOpenAiAuth = req.headers.authorization;
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ data: [{ b64_json: samplePng.toString("base64") }] }));
          return;
        }
        res.writeHead(404);
        res.end("not found");
      });
    });

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      // Test Nano Banana 3 multi-layer save & thought-frame filtering
      const gemOut = path.join(tmpDir, "hero.png");
      const gemRes = await runImagine(
        {
          provider: "gemini",
          prompt: "decompose layers",
          transparent: true,
          thinking: "high",
          out: gemOut,
          baseUrl,
        },
        { GEMINI_API_KEY: "gem-secret" }
      );
      assert.equal(lastGeminiHeader, "gem-secret");
      assert.equal(gemRes.mode, "generated");
      assert.equal(gemRes.layer_count, 2);
      assert.ok(gemRes.files[0].endsWith("hero-layer-1.png"));
      assert.ok(gemRes.files[1].endsWith("hero-layer-2.png"));
      assert.deepEqual(fs.readFileSync(gemRes.files[0]), samplePng);

      // Test OpenAI GPT Image 2.6 save
      const oaiOut = path.join(tmpDir, "sticker.png");
      const oaiRes = await runImagine(
        {
          provider: "openai",
          prompt: "minimal ceramic bowl",
          transparent: true,
          out: oaiOut,
          baseUrl,
        },
        { OPENAI_API_KEY: "oai-secret" }
      );
      assert.equal(lastOpenAiAuth, "Bearer oai-secret");
      assert.equal(oaiRes.mode, "generated");
      assert.equal(oaiRes.files.length, 1);
      assert.deepEqual(fs.readFileSync(oaiRes.files[0]), samplePng);
    } finally {
      server.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("persists image engine config in ~/.ux-taste/.env (0600) for GUI agents, honors env precedence, and keeps CLI version synced with package.json", () => {
    const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-config-"));
    try {
      // 1. CLI --version must strictly match package.json version
      const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8"));
      const ver = runCli(["--version"], { UX_TASTE_HOME: fakeHome });
      assert.equal(ver.status, 0, ver.stderr);
      assert.equal(ver.stdout.trim(), pkg.version);

      // 2. Fresh check with no env & no ~/.ux-taste/.env
      const chk0 = runCli(["imagine", "--check", "--home-dir", fakeHome], { UX_TASTE_HOME: fakeHome });
      assert.equal(chk0.status, 0, chk0.stderr);
      const d0 = JSON.parse(chk0.stdout);
      assert.equal(d0.mode, "check");
      assert.equal(d0.default_provider, null);
      assert.equal(d0.config_exists, false);

      // 3. Save GEMINI_API_KEY + custom base URL via `ux-taste config --set`
      const cfg = runCli(
        [
          "config",
          "--home-dir", fakeHome,
          "--set", "GEMINI_API_KEY=secret-from-file",
          "--set", "UX_TASTE_GEMINI_BASE_URL=https://gateway.example",
        ],
        { UX_TASTE_HOME: fakeHome }
      );
      assert.equal(cfg.status, 0, cfg.stderr);
      // Never leak raw secret in stdout!
      assert.equal(cfg.stdout.includes("secret-from-file"), false);
      const cfgData = JSON.parse(cfg.stdout);
      assert.equal(cfgData.mode, "config_updated");
      assert.equal(cfgData.image_engines.gemini.configured, true);
      assert.equal(cfgData.image_engines.gemini.source, "config_file");
      assert.equal(cfgData.image_engines.gemini.base_url, "https://gateway.example");

      // Verify 0600 file permissions on POSIX
      const envFile = path.join(fakeHome, ".ux-taste", ".env");
      assert.ok(fs.existsSync(envFile));
      const mode = fs.statSync(envFile).mode & 0o777;
      assert.equal(mode, 0o600);

      // 4. `imagine --dry-run` picks up persisted key + base URL with empty process.env (Codex Desktop GUI simulation)
      const dryFromFile = runCli(
        ["imagine", "--home-dir", fakeHome, "--prompt", "misty mountain", "--dry-run"],
        { UX_TASTE_HOME: fakeHome }
      );
      assert.equal(dryFromFile.status, 0, dryFromFile.stderr);
      const dryData = JSON.parse(dryFromFile.stdout);
      assert.equal(dryData.mode, "dry_run");
      assert.equal(dryData.provider, "gemini");
      assert.match(dryData.endpoint, /^https:\/\/gateway\.example\/v1beta\/models\/gemini-nano-banana-3:generateContent$/);

      // 5. Explicit process.env overrides ~/.ux-taste/.env
      const chkOverride = runCli(
        ["imagine", "--check", "--home-dir", fakeHome],
        { UX_TASTE_HOME: fakeHome, GEMINI_API_KEY: "env-wins", UX_TASTE_GEMINI_BASE_URL: "https://env-override.example" }
      );
      assert.equal(chkOverride.status, 0, chkOverride.stderr);
      const ovData = JSON.parse(chkOverride.stdout);
      assert.equal(ovData.gemini.source, "env");
      assert.equal(ovData.gemini.base_url, "https://env-override.example");

      // 6. Guard SKILL.md scene-adaptive direction split & Codex/GUI fallback rules
      const skillRaw = fs.readFileSync(path.join(REPO_ROOT, "skill", "SKILL.md"), "utf-8");
      assert.match(skillRaw, /ux-taste imagine --check/);
      assert.match(skillRaw, /~\/\.ux-taste\/\.env/);
      assert.match(skillRaw, /纯诗句 \/ 纯意境 \/ 概念视觉探索/);
      assert.match(skillRaw, /严禁为了凑 20% 模板硬塞出戏/);
    } finally {
      fs.rmSync(fakeHome, { recursive: true, force: true });
    }
  });
});
