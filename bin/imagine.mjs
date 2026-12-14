/** Zero-dependency multi-engine image generation bridge for ux-taste.
 *  Supports Google Nano Banana 3 (gemini-nano-banana-3) and OpenAI GPT Image 2.6
 *  (gpt-image-2.6-sunburst / gpt-image-2.6-flare), with graceful prompt_only fallback.
 */

import fs from "node:fs";
import path from "node:path";

export const DEFAULT_GEMINI_MODEL = "gemini-nano-banana-3";
export const DEFAULT_OPENAI_MODEL = "gpt-image-2.6-sunburst";
export const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com";
export const DEFAULT_OPENAI_BASE_URL = "https://api.openai.com";

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const EXT_BY_MIME = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

export function detectImageEngines(env = process.env) {
  const geminiKey = Boolean(env.GEMINI_API_KEY || env.GOOGLE_API_KEY);
  const openaiKey = Boolean(env.OPENAI_API_KEY);
  const defaultProvider = geminiKey ? "gemini" : openaiKey ? "openai" : null;
  return {
    gemini: {
      configured: geminiKey,
      env_var: "GEMINI_API_KEY",
      default_model: env.UX_TASTE_GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_MODEL,
      base_url: env.UX_TASTE_GEMINI_BASE_URL || DEFAULT_GEMINI_BASE_URL,
      capabilities: ["transparent_png", "layer_decomposition", "reference_images", "object_edit", "svg_layering", "upscale"],
    },
    openai: {
      configured: openaiKey,
      env_var: "OPENAI_API_KEY",
      default_model: env.UX_TASTE_OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_MODEL,
      base_url: env.UX_TASTE_OPENAI_BASE_URL || DEFAULT_OPENAI_BASE_URL,
      capabilities: ["transparent_png", "reference_edits", "svg", "animated_gif"],
    },
    default_provider: defaultProvider,
  };
}

function guessMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] || "image/png";
}

function mapAspectToOpenAiSize(aspect, explicitSize) {
  if (explicitSize && /^\d+x\d+$|^auto$/i.test(explicitSize)) {
    return explicitSize.toLowerCase();
  }
  const norm = String(aspect || "").trim();
  if (norm === "16:9" || norm === "3:2" || norm === "4:3" || norm === "21:9") return "1536x1024";
  if (norm === "9:16" || norm === "2:3" || norm === "3:4" || norm === "4:5") return "1024x1536";
  if (norm === "1:1") return "1024x1024";
  return "auto";
}

function normalizeGeminiTask(task) {
  if (!task) return null;
  const t = String(task).toLowerCase();
  if (t === "svg" || t === "svg_layering") return "SVG_LAYERING";
  if (t === "upscale") return "UPSCALE";
  throw new Error(`Unsupported Gemini --task '${task}'. Choose: svg | upscale`);
}

function normalizeGeminiThinking(level) {
  if (!level) return null;
  const upper = String(level).toUpperCase();
  if (["MINIMAL", "MEDIUM", "HIGH"].includes(upper)) return upper;
  throw new Error(`Unsupported --thinking '${level}'. Choose: minimal | medium | high`);
}

function normalizeGeminiSize(size) {
  if (!size) return null;
  const upper = String(size).toUpperCase();
  if (["1K", "2K", "4K", "8K"].includes(upper)) return upper;
  return null;
}

export function resolveProvider(requestedProvider, env = process.env) {
  const mode = String(requestedProvider || "auto").toLowerCase();
  const engines = detectImageEngines(env);
  if (mode === "auto") {
    return engines.default_provider || "prompt_only";
  }
  if (mode === "gemini" || mode === "nano-banana" || mode === "nanobanana") return "gemini";
  if (mode === "openai" || mode === "gpt-image" || mode === "gpt") return "openai";
  throw new Error(`Unknown --provider '${requestedProvider}'. Choose: auto | gemini | openai`);
}

export function buildGeminiRequest(opts, env = process.env) {
  const model = opts.model || env.UX_TASTE_GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_MODEL;
  const baseUrl = (opts.baseUrl || env.UX_TASTE_GEMINI_BASE_URL || DEFAULT_GEMINI_BASE_URL).replace(/\/+$/, "");
  const task = normalizeGeminiTask(opts.task);
  const thinkingLevel = normalizeGeminiThinking(opts.thinking);
  const imageSize = normalizeGeminiSize(opts.size);
  const format = opts.format ? String(opts.format).toLowerCase() : null;

  if (opts.transparent && (format === "jpg" || format === "jpeg")) {
    throw new Error("Nano Banana 3 transparent background requires PNG output (JPEG returns HTTP 400).");
  }

  const parts = [];
  const refs = Array.isArray(opts.refs) ? opts.refs : [];
  for (const refPath of refs) {
    const absRef = path.resolve(refPath);
    if (!fs.existsSync(absRef)) {
      throw new Error(`Reference image not found: ${absRef}`);
    }
    const bytes = fs.readFileSync(absRef);
    parts.push({
      inlineData: {
        mimeType: guessMime(absRef),
        data: bytes.toString("base64"),
      },
    });
  }

  if (task !== "UPSCALE") {
    if (!opts.prompt || !String(opts.prompt).trim()) {
      throw new Error("Missing --prompt (required unless --task upscale).");
    }
    parts.push({ text: String(opts.prompt).trim() });
  } else if (refs.length === 0) {
    throw new Error("--task upscale requires at least one --ref <image> input.");
  }

  const imageConfig = {};
  if (opts.aspect && task !== "UPSCALE") imageConfig.aspectRatio = String(opts.aspect).trim();
  if (imageSize) imageConfig.imageSize = imageSize;
  if (opts.transparent) imageConfig.background = "TRANSPARENT";
  if (task) imageConfig.task = task;
  if (format && !opts.transparent && task !== "SVG_LAYERING") {
    if (format === "png") imageConfig.outputMimeType = "image/png";
    else if (format === "jpg" || format === "jpeg") imageConfig.outputMimeType = "image/jpeg";
    else if (format === "webp") imageConfig.outputMimeType = "image/webp";
  }

  const generationConfig = {
    responseModalities: ["TEXT", "IMAGE"],
  };
  if (Object.keys(imageConfig).length > 0) {
    generationConfig.imageConfig = imageConfig;
  }
  if (thinkingLevel) {
    generationConfig.thinkingConfig = { thinkingLevel };
  }

  const endpoint = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  return {
    provider: "gemini",
    model,
    endpoint,
    body: {
      contents: [{ role: "user", parts }],
      generationConfig,
    },
  };
}

export function buildOpenAiRequest(opts, env = process.env) {
  const model = opts.model || env.UX_TASTE_OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_MODEL;
  const baseUrl = (opts.baseUrl || env.UX_TASTE_OPENAI_BASE_URL || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, "");
  const refs = Array.isArray(opts.refs) ? opts.refs : [];

  if (!opts.prompt || !String(opts.prompt).trim()) {
    throw new Error("Missing --prompt for OpenAI GPT Image generation.");
  }

  let outputFormat = opts.format ? String(opts.format).toLowerCase() : null;
  if (outputFormat === "jpg") outputFormat = "jpeg";
  if (opts.transparent && outputFormat === "jpeg") {
    throw new Error("OpenAI GPT Image transparent background requires png or webp output_format.");
  }
  if (opts.transparent && !outputFormat) {
    outputFormat = "png";
  }

  const size = mapAspectToOpenAiSize(opts.aspect, opts.size);
  const payload = {
    model,
    prompt: String(opts.prompt).trim(),
    size,
  };
  if (opts.transparent) payload.background = "transparent";
  if (outputFormat) payload.output_format = outputFormat;
  if (opts.quality) payload.quality = String(opts.quality).toLowerCase();

  const isEdit = refs.length > 0;
  for (const refPath of refs) {
    const absRef = path.resolve(refPath);
    if (!fs.existsSync(absRef)) {
      throw new Error(`Reference image not found: ${absRef}`);
    }
  }

  const endpoint = isEdit ? `${baseUrl}/v1/images/edits` : `${baseUrl}/v1/images/generations`;
  return {
    provider: "openai",
    model,
    endpoint,
    is_edit: isEdit,
    refs: refs.map((r) => path.resolve(r)),
    body: payload,
  };
}

function buildOutputPaths(outBase, items) {
  const parsed = path.parse(path.resolve(outBase));
  fs.mkdirSync(parsed.dir, { recursive: true });
  return items.map((item, idx) => {
    const ext = EXT_BY_MIME[item.mimeType] || parsed.ext || ".png";
    const stem = items.length === 1 ? parsed.name : `${parsed.name}-layer-${idx + 1}`;
    return path.join(parsed.dir, `${stem}${ext}`);
  });
}

function extractGeminiOutputs(json) {
  const candidate = json?.candidates?.[0];
  const finishReason = candidate?.finishReason || null;
  const parts = candidate?.content?.parts || [];
  const items = [];
  const textNotes = [];

  for (const part of parts) {
    // Official Nano Banana 3 best practice: skip internal thinking frames before saving bytes
    if (part?.thought === true) continue;

    const inline = part?.inlineData || part?.inline_data;
    if (inline?.data) {
      const mimeType = inline.mimeType || inline.mime_type || "image/png";
      items.push({
        mimeType,
        buffer: Buffer.from(inline.data, "base64"),
      });
      continue;
    }

    if (typeof part?.text === "string" && part.text.trim()) {
      const trimmed = part.text.trim();
      const svgMatch = trimmed.match(/<svg[\s\S]*<\/svg>/i);
      if (svgMatch) {
        items.push({
          mimeType: "image/svg+xml",
          buffer: Buffer.from(svgMatch[0], "utf-8"),
        });
      } else {
        textNotes.push(trimmed);
      }
    }
  }

  return { finishReason, items, textNotes };
}

export async function runImagine(opts, env = process.env) {
  const provider = resolveProvider(opts.provider, env);
  const outPath = opts.out || path.join(process.cwd(), ".ux-taste", "assets", `asset-${Date.now()}.png`);

  if (provider === "prompt_only") {
    return {
      ok: true,
      mode: "prompt_only",
      provider: null,
      files: [],
      prompt: opts.prompt || "",
      tip: "未检测到 GEMINI_API_KEY 或 OPENAI_API_KEY。你可以直接复制上面的 Art-Direction Prompt 到 Google AI Studio (Nano Banana 3) / ChatGPT (GPT Image 2.6) / Midjourney 生图，或配置 GEMINI_API_KEY / OPENAI_API_KEY 后自动出图。",
    };
  }

  if (provider === "gemini") {
    const req = buildGeminiRequest(opts, env);
    if (opts.dryRun) {
      const sanitized = structuredClone(req);
      for (const p of sanitized.body.contents[0].parts) {
        if (p.inlineData) p.inlineData.data = `<base64:${p.inlineData.data.length} chars>`;
      }
      return { ok: true, mode: "dry_run", ...sanitized, out: path.resolve(outPath) };
    }

    const apiKey = env.GEMINI_API_KEY || env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY (or GOOGLE_API_KEY) is required for --provider gemini.");
    }

    const resp = await fetch(req.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(req.body),
    });

    const text = await resp.text();
    if (!resp.ok) {
      throw new Error(`Gemini API HTTP ${resp.status}: ${text.slice(0, 400)}`);
    }

    const json = JSON.parse(text);
    const { finishReason, items, textNotes } = extractGeminiOutputs(json);
    if (items.length === 0) {
      throw new Error(`Gemini API returned no image parts (finishReason=${finishReason || "unknown"}).`);
    }

    const paths = buildOutputPaths(outPath, items);
    items.forEach((item, i) => fs.writeFileSync(paths[i], item.buffer));

    return {
      ok: true,
      mode: "generated",
      provider: "gemini",
      model: req.model,
      finish_reason: finishReason,
      files: paths,
      layer_count: paths.length,
      notes: textNotes,
    };
  }

  // OpenAI GPT Image 2.6
  const req = buildOpenAiRequest(opts, env);
  if (opts.dryRun) {
    return { ok: true, mode: "dry_run", ...req, out: path.resolve(outPath) };
  }

  const apiKey = env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for --provider openai.");
  }

  let resp;
  if (req.is_edit) {
    const form = new FormData();
    for (const [k, v] of Object.entries(req.body)) {
      form.append(k, String(v));
    }
    for (const refPath of req.refs) {
      const buf = fs.readFileSync(refPath);
      const mime = guessMime(refPath);
      const fieldName = req.refs.length > 1 ? "image[]" : "image";
      form.append(fieldName, new Blob([buf], { type: mime }), path.basename(refPath));
    }
    resp = await fetch(req.endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
  } else {
    resp = await fetch(req.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(req.body),
    });
  }

  const text = await resp.text();
  if (!resp.ok) {
    throw new Error(`OpenAI Image API HTTP ${resp.status}: ${text.slice(0, 400)}`);
  }

  const json = JSON.parse(text);
  const dataItems = Array.isArray(json?.data) ? json.data : [];
  if (dataItems.length === 0) {
    throw new Error("OpenAI Image API returned empty data array.");
  }

  const expectedMime =
    req.body.output_format === "webp"
      ? "image/webp"
      : req.body.output_format === "jpeg"
        ? "image/jpeg"
        : req.body.output_format === "svg"
          ? "image/svg+xml"
          : req.body.output_format === "gif"
            ? "image/gif"
            : "image/png";

  const items = [];
  for (const d of dataItems) {
    if (d.b64_json) {
      items.push({ mimeType: expectedMime, buffer: Buffer.from(d.b64_json, "base64") });
    } else if (d.url) {
      const imgResp = await fetch(d.url);
      if (!imgResp.ok) throw new Error(`Failed downloading generated image URL HTTP ${imgResp.status}`);
      const ab = await imgResp.arrayBuffer();
      const ct = (imgResp.headers.get("content-type") || expectedMime).split(";")[0].trim();
      items.push({ mimeType: ct, buffer: Buffer.from(ab) });
    }
  }

  const paths = buildOutputPaths(outPath, items);
  items.forEach((item, i) => fs.writeFileSync(paths[i], item.buffer));

  return {
    ok: true,
    mode: "generated",
    provider: "openai",
    model: req.model,
    files: paths,
    layer_count: paths.length,
  };
}
