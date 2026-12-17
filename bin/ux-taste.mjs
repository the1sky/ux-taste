#!/usr/bin/env node
/** Zero-dependency pure Node.js CLI for ux-taste skill setup and shared taste profile lookup. */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detectImageEngines, runImagine, savePersistedEnv } from "./imagine.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");
const SKILL_SRC = path.join(REPO_ROOT, "skill");
const VERSION = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8")).version;

const STARTER_SHARED_TASTE_TOML = `# UX Taste & UX Critic 共享个人品味记忆档案（Shared Personal Taste Profile）
# 由 ux-taste（创意定调）与 ux-critic（挑刺护航）共同读取与维护。
# 你无需手动维护；在对话中拍板风格方向或偏好时，Agent 会自动沉淀到这里。

favorite_benchmarks = ["Linear", "Things 3", "Raycast", "Stripe Dashboard"]
pet_peeves = [
  "千篇一律的紫蓝渐变与通用 AI 三栏图标卡片",
  "为了套规范把原本有记忆点的创意设计改平庸、改成通用白板模板",
  "复读机副标题与保姆式 Botsplaining 废话文案",
  "同容器相邻控件两套选中态打架"
]

[aesthetic_stances]
depth_preference = "区分框架导航（沉稳底槽）与独立信息卡/浮层（温润微悬浮景深），拒绝教条化一刀切扁平。"
density_preference = "组内紧、组间松；严控壳内容比，把舞台留给核心任务与内容。"
motion_preference = "高频工具控件利落跟手（150-250ms ease-out/ease-in）；创意/仪式感动效允许舒展曲线并兜底 prefers-reduced-motion。"
theme_preference = "浅色与暗色同等讲究；同容器同辈选中态必须统一，浅色忌脏底配重灰边框。"
creative_preference = "保创意、只修副作用：绝不为了规范把独特的配色/材质光影、非常规排版构图或特色动效磨平成千篇一律的通用模板。"

# 正反例品味记忆（由 ux-taste / ux-critic 在你拍板后自动追加）：
# [[exemplars]]
# id = "TASTE-001"
# title = "实体仪器感与克制光影"
# rejected = "千篇一律的紫蓝渐变 + 模糊发光卡片"
# preferred = "温润纸白底槽 + 1px 精密刻度线 + 局部微悬浮卡片"
# why = "高频使用不视觉疲劳，同时一眼有独特产品辨识度"
# tags = ["direction", "material", "depth"]
`;

function emit(data) {
  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

export function resolveSharedTasteProfilePath(homeDir) {
  const baseHome = path.resolve(homeDir || process.env.UX_CRITIC_HOME || os.homedir());
  return path.join(baseHome, ".ux-critic", "taste_profile.toml");
}

export function ensureSharedTasteProfile({ homeDir = null, dryRun = false } = {}) {
  const targetPath = resolveSharedTasteProfilePath(homeDir);
  const exists = fs.existsSync(targetPath);
  if (exists) {
    return { path: targetPath, created: false, already_existed: true, dry_run: dryRun };
  }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, STARTER_SHARED_TASTE_TOML, "utf-8");
  }
  return { path: targetPath, created: !dryRun, already_existed: false, dry_run: dryRun };
}

export function discoverPairedSkills(homeDir = null, cwd = null) {
  const baseHome = path.resolve(homeDir || process.env.UX_CRITIC_HOME || os.homedir());
  const baseCwd = path.resolve(cwd || process.cwd());
  const roots = [
    path.join(baseCwd, ".agents", "skills"),
    path.join(baseHome, ".gemini", "config", "skills"),
    path.join(baseHome, ".gemini", "antigravity", "skills"),
    path.join(baseHome, ".agents", "skills"),
    path.join(baseHome, ".codex", "skills"),
    path.join(baseHome, ".claude", "skills"),
    path.join(baseHome, ".cursor", "skills"),
  ];

  const findSkill = (name) => {
    for (const root of roots) {
      const p = path.join(root, name, "SKILL.md");
      if (fs.existsSync(p)) return p;
    }
    return null;
  };

  const uxCriticPath = findSkill("ux-critic");
  const impeccablePath = findSkill("impeccable");
  const unslopUiPath = findSkill("unslop-ui");

  return {
    ux_critic: {
      installed: Boolean(uxCriticPath),
      skill_path: uxCriticPath,
      repo_url: "https://github.com/the1sky/ux-critic",
      role: "事后挑刺验收、保创意修副作用、多轮防回归守卫（与 ux-taste 共享品味档案）",
    },
    impeccable: {
      installed: Boolean(impeccablePath),
      skill_path: impeccablePath,
      repo_url: "https://github.com/pbakaus/impeccable",
      role: "可选：设计系统与组件落地协同",
    },
    unslop_ui: {
      installed: Boolean(unslopUiPath),
      skill_path: unslopUiPath,
      repo_url: "https://github.com/felipebasurto/unslop-ui",
      role: "可选：清理多余 UI 文案与装饰",
    },
  };
}

export function installTasteSkill({ agent = "auto", homeDir = null, dryRun = false } = {}) {
  if (!fs.existsSync(path.join(SKILL_SRC, "SKILL.md"))) {
    throw new Error(`Bundled ux-taste SKILL.md not found at ${SKILL_SRC}`);
  }
  const baseHome = path.resolve(homeDir || os.homedir());
  const allTargets = {
    agents: path.join(baseHome, ".agents", "skills", "ux-taste"),
    agy: path.join(baseHome, ".gemini", "config", "skills", "ux-taste"),
    agy_legacy: path.join(baseHome, ".gemini", "antigravity", "skills", "ux-taste"),
    codex: path.join(baseHome, ".codex", "skills", "ux-taste"),
    claude: path.join(baseHome, ".claude", "skills", "ux-taste"),
    cursor: path.join(baseHome, ".cursor", "skills", "ux-taste"),
  };

  const selected = [];
  const mode = String(agent || "auto").toLowerCase();
  if (mode === "all") {
    selected.push(...Object.keys(allTargets));
  } else if (mode === "auto") {
    selected.push("agents", "agy");
    if (fs.existsSync(path.join(baseHome, ".gemini", "antigravity"))) selected.push("agy_legacy");
    if (fs.existsSync(path.join(baseHome, ".codex"))) selected.push("codex");
    if (fs.existsSync(path.join(baseHome, ".claude"))) selected.push("claude");
    if (fs.existsSync(path.join(baseHome, ".cursor"))) selected.push("cursor");
  } else if (mode === "antigravity") {
    selected.push("agy", "agy_legacy");
  } else if (mode in allTargets) {
    selected.push(mode);
  } else {
    throw new Error(`Unknown --agent target '${agent}'. Choose: auto | all | agy | antigravity | agents | codex | claude | cursor`);
  }

  const installedTargets = {};
  for (const key of selected) {
    const dest = allTargets[key];
    installedTargets[key] = dest;
    if (!dryRun) {
      fs.rmSync(dest, { recursive: true, force: true });
      copyDirRecursive(SKILL_SRC, dest);
    }
  }

  return {
    skill_source: SKILL_SRC,
    dry_run: dryRun,
    installed_targets: installedTargets,
  };
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const cmd = args[0] && !args[0].startsWith("-") ? args[0] : null;
  const opts = { refs: [], sets: [], unsets: [] };
  for (let i = cmd ? 1 : 0; i < args.length; i++) {
    const token = args[i];
    if (token === "-h" || token === "--help") opts.help = true;
    else if (token === "-v" || token === "--version") opts.version = true;
    else if (token === "--dry-run") opts.dryRun = true;
    else if (token === "--transparent") opts.transparent = true;
    else if (token === "--check") opts.check = true;
    else if (token === "--show") opts.show = true;
    else if (token === "--agent" && args[i + 1]) opts.agent = args[++i];
    else if (token === "--home-dir" && args[i + 1]) opts.homeDir = args[++i];
    else if (token === "--provider" && args[i + 1]) opts.provider = args[++i];
    else if (token === "--model" && args[i + 1]) opts.model = args[++i];
    else if (token === "--prompt" && args[i + 1]) opts.prompt = args[++i];
    else if (token === "--out" && args[i + 1]) opts.out = args[++i];
    else if (token === "--aspect" && args[i + 1]) opts.aspect = args[++i];
    else if (token === "--size" && args[i + 1]) opts.size = args[++i];
    else if (token === "--thinking" && args[i + 1]) opts.thinking = args[++i];
    else if (token === "--task" && args[i + 1]) opts.task = args[++i];
    else if (token === "--format" && args[i + 1]) opts.format = args[++i];
    else if (token === "--quality" && args[i + 1]) opts.quality = args[++i];
    else if (token === "--base-url" && args[i + 1]) opts.baseUrl = args[++i];
    else if ((token === "--ref" || token === "-r") && args[i + 1]) opts.refs.push(args[++i]);
    else if (token === "--set" && args[i + 1]) opts.sets.push(args[++i]);
    else if (token === "--unset" && args[i + 1]) opts.unsets.push(args[++i]);
  }
  return { cmd, opts };
}

function printHelp() {
  process.stdout.write(`ux-taste v${VERSION} — High-taste Creative Direction & Style Playground Skill for AI Agents

Usage:
  ux-taste setup [--agent auto|all|agy|antigravity|agents|codex|claude|cursor] [--dry-run]
  ux-taste profile [--home-dir <dir>]
  ux-taste config [--set KEY=VALUE]... [--unset KEY]... [--show] [--home-dir <dir>] [--dry-run]
  ux-taste imagine --check [--home-dir <dir>]
  ux-taste imagine --prompt "<text>" [--provider auto|gemini|openai] [--model <id>]
                   [--aspect 16:9|1:1|4:5|9:16] [--size 1K|2K|4K|1536x1024]
                   [--transparent] [--thinking minimal|medium|high] [--task svg|upscale]
                   [--format png|jpeg|webp|svg|gif] [--quality low|medium|high]
                   [--ref <image>]... [--out <path>] [--base-url <url>] [--dry-run]
  ux-taste --version

Notes:
  • Installs the ux-taste Skill for Antigravity (agy), Codex, Claude Code, and Cursor.
  • Shares your Personal Taste Profile (~/.ux-critic/taste_profile.toml) with ux-critic.
  • Zero-dep image generation supports Google Nano Banana 3 (GEMINI_API_KEY) & OpenAI GPT Image 2.6 (OPENAI_API_KEY).
  • Persisted keys in ~/.ux-taste/.env (0600) auto-load for GUI agents like Codex Desktop & Cursor.
`);
}

async function main() {
  const { cmd, opts } = parseArgs(process.argv);
  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }
  if (opts.help || !cmd) {
    printHelp();
    return;
  }

  if (cmd === "setup") {
    const skill = installTasteSkill({
      agent: opts.agent || "auto",
      homeDir: opts.homeDir || null,
      dryRun: Boolean(opts.dryRun),
    });
    const sharedProfile = ensureSharedTasteProfile({
      homeDir: opts.homeDir || null,
      dryRun: Boolean(opts.dryRun),
    });
    const pairedSkills = discoverPairedSkills(opts.homeDir || null);
    const imageEngines = detectImageEngines(process.env, opts.homeDir || null);
    emit({
      version: VERSION,
      skill,
      shared_taste_profile: sharedProfile,
      paired_skills: pairedSkills,
      image_engines: imageEngines,
      tip: pairedSkills.ux_critic.installed
        ? "已检测到本机 ux-critic：ux-taste 定调拍板后将自动共享品味档案并生成 DO NOT FLATTEN 交棒清单。"
        : "ux-taste 已就绪！搭配 ux-critic (github:the1sky/ux-critic) 可形成「事前定调 → 事后挑刺防改坏」完整闭环。",
    });
    return;
  }

  if (cmd === "profile") {
    const profilePath = resolveSharedTasteProfilePath(opts.homeDir || null);
    const exists = fs.existsSync(profilePath);
    emit({
      path: profilePath,
      exists,
      content: exists ? fs.readFileSync(profilePath, "utf-8") : null,
    });
    return;
  }

  if (cmd === "config") {
    const updates = {};
    for (const pair of opts.sets) {
      const eq = pair.indexOf("=");
      if (eq <= 0) {
        throw new Error(`Invalid --set '${pair}'. Expected KEY=VALUE.`);
      }
      const key = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1);
      updates[key] = value;
    }
    for (const key of opts.unsets) {
      updates[key.trim()] = "";
    }

    if (Object.keys(updates).length > 0) {
      const saved = savePersistedEnv(updates, {
        homeDir: opts.homeDir || null,
        dryRun: Boolean(opts.dryRun),
      });
      const engines = detectImageEngines(process.env, opts.homeDir || null);
      emit({ ok: true, mode: "config_updated", ...saved, image_engines: engines });
      return;
    }

    const engines = detectImageEngines(process.env, opts.homeDir || null);
    emit({
      ok: true,
      mode: "config_status",
      image_engines: engines,
      tip: "运行 `ux-taste config --set GEMINI_API_KEY=...` 可将密钥以 0600 权限写入 ~/.ux-taste/.env，解决 Codex Desktop / Cursor 等桌面端不继承 ~/.zshrc 环境变量的问题。",
    });
    return;
  }

  if (cmd === "imagine") {
    const result = await runImagine(opts);
    emit(result);
    return;
  }

  process.stderr.write(`Unknown command: ${cmd}\n`);
  printHelp();
  process.exit(1);
}

function isExecutedDirectly() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isExecutedDirectly()) {
  main().catch((err) => {
    process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  });
}
