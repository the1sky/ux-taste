import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");
const CLI_BIN = path.join(REPO_ROOT, "bin", "ux-taste.mjs");

function runCli(args, envOverrides = {}) {
  const env = { ...process.env, ...envOverrides };
  // Clear CI/npm_config_global/pacote markers unless explicitly provided by test
  for (const key of ["CI", "_PACOTE_NO_PREPARE_", "UX_TASTE_SKIP_POSTINSTALL", "npm_config_global"]) {
    if (!(key in envOverrides)) delete env[key];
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

      const agyDir = path.join(fakeHome, ".gemini", "config", "skills", "ux-taste");
      assert.ok(fs.existsSync(path.join(agyDir, "SKILL.md")));
      assert.ok(fs.existsSync(path.join(agyDir, "references", "vibe_decoding_engine.md")));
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
  });
});
