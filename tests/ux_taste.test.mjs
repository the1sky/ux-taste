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
  it("keeps package.json zero-dependency with safe postinstall auto-registration and no build hooks", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8"));
    assert.equal(pkg.dependencies, undefined);
    assert.equal(pkg.devDependencies, undefined);
    const forbidden = ["prepare", "prepack", "build", "install", "preinstall"];
    for (const key of forbidden) {
      assert.equal(key in (pkg.scripts ?? {}), false, `package.json must not define '${key}'`);
    }
    assert.equal(pkg.scripts?.postinstall, "node ./bin/ux-taste.mjs setup --agent auto --postinstall");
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

  it("auto-registers on --postinstall for global installs, skips in pacote/CI/local modes, and fails soft", () => {
    const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), "ux-taste-postinstall-"));
    try {
      const skillFile = path.join(fakeHome, ".gemini", "config", "skills", "ux-taste", "SKILL.md");

      // 1. Skips during pacote git prepare, CI, and local installs
      for (const envCase of [
        { _PACOTE_NO_PREPARE_: "git+https://github.com/the1sky/ux-taste.git" },
        { CI: "true" },
        { npm_config_global: "false" },
      ]) {
        const skipped = runCli(["setup", "--agent", "auto", "--postinstall", "--home-dir", fakeHome], envCase);
        assert.equal(skipped.status, 0, skipped.stderr);
        assert.equal(fs.existsSync(skillFile), false);
      }

      // 2. Runs on global install and registers skill + shared profile
      const ok = runCli(
        ["setup", "--agent", "auto", "--postinstall", "--home-dir", fakeHome],
        { npm_config_global: "true" }
      );
      assert.equal(ok.status, 0, ok.stderr);
      assert.match(ok.stdout, /Skill auto-registered/);
      assert.ok(fs.existsSync(skillFile));
      assert.ok(fs.existsSync(path.join(fakeHome, ".ux-critic", "taste_profile.toml")));

      // 3. Fails soft (exit 0) if home path is not a writable directory
      const blockerFile = path.join(fakeHome, "not-a-dir");
      fs.writeFileSync(blockerFile, "file");
      const failSoft = runCli(
        ["setup", "--agent", "auto", "--postinstall", "--home-dir", blockerFile],
        { npm_config_global: "true" }
      );
      assert.equal(failSoft.status, 0);
      assert.match(failSoft.stderr, /Auto-registration skipped/);
    } finally {
      fs.rmSync(fakeHome, { recursive: true, force: true });
    }
  });
});
