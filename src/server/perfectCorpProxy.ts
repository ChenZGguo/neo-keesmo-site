import type { IncomingMessage, ServerResponse } from "node:http";
import type { ViteDevServer } from "vite";
import { PNG } from "pngjs";
import { buildEyeColorTaskPayload, normalizeEyeColorIntensity } from "../lib/perfectCorp";

const API_BASE_URL = process.env.PERFECT_CORP_API_BASE_URL ?? "https://yce-api-01.makeupar.com";
const MAX_FILE_BYTES = 10 * 1024 * 1024;

type DataUrlFile = {
  buffer: Buffer;
  contentType: string;
  extension: "jpg" | "png";
};

type UploadFile = {
  contentType: string;
  fileName: string;
  buffer: Buffer;
};

type FileInitResponse = {
  status: number;
  data?: {
    files?: Array<{
      file_id: string;
      requests: Array<{
        method: string;
        url: string;
        headers?: Record<string, string>;
      }>;
    }>;
  };
  error?: string;
  error_code?: string;
};

type TryOnRequest = {
  imageDataUrl?: string;
  lensImageDataUrl?: string;
  lensColor?: string;
  intensity?: number;
};

export function configurePerfectCorpProxy(server: ViteDevServer) {
  server.middlewares.use(async (req, res, next) => {
    const path = req.url?.split("?")[0];

    try {
      if (req.method === "GET" && path === "/api/perfect-corp/units") {
        await handleUnits(res);
        return;
      }

      if (req.method === "POST" && path === "/api/try-on/perfect-corp") {
        await handleTryOn(req, res);
        return;
      }
    } catch (error) {
      sendJson(res, 500, {
        error: error instanceof Error ? error.message : "Unexpected Perfect Corp proxy error",
      });
      return;
    }

    next();
  });
}

async function handleUnits(res: ServerResponse) {
  const units = await perfectCorpFetch("/s2s/v1.0/client/credit");
  sendJson(res, 200, units);
}

async function handleTryOn(req: IncomingMessage, res: ServerResponse) {
  const body = (await readJson(req)) as TryOnRequest;

  if (!body.imageDataUrl) {
    sendJson(res, 400, { error: "Missing imageDataUrl" });
    return;
  }

  const lensFile = body.lensImageDataUrl
    ? dataUrlImageToUploadFile(body.lensImageDataUrl, "lens-style")
    : {
        contentType: "image/png",
        fileName: "lens-style.png",
        buffer: createLensStylePng(body.lensColor ?? "#8d9aa3"),
      };
  const source = await prepareSourceAndLens(body.imageDataUrl, lensFile);

  const task = await perfectCorpFetch("/s2s/v2.0/task/eye-color-vto", {
    method: "POST",
    body: JSON.stringify(
      buildEyeColorTaskPayload({
        ...source,
        intensity: normalizeEyeColorIntensity(body.intensity ?? 70),
      }),
    ),
  });

  const taskId = task?.data?.task_id;
  if (!taskId) {
    sendJson(res, 502, { error: "Perfect Corp did not return a task_id", details: task });
    return;
  }

  const result = await pollTask(taskId);
  const resultImageUrl = findImageUrl(result);
  sendJson(res, 200, {
    taskId,
    resultImageUrl,
    result,
  });
}

async function prepareSourceAndLens(imageSource: string, lensFile: UploadFile) {
  if (isHttpImageUrl(imageSource)) {
    const [refFileId] = await registerAndUploadFiles([lensFile]);

    return {
      srcFileUrl: imageSource,
      refFileId,
    };
  }

  const selfie = parseDataUrlImage(imageSource);
  const [srcFileId, refFileId] = await registerAndUploadFiles([
    {
      contentType: selfie.contentType,
      fileName: `selfie.${selfie.extension}`,
      buffer: selfie.buffer,
    },
    lensFile,
  ]);

  return {
    srcFileId,
    refFileId,
  };
}

function dataUrlImageToUploadFile(dataUrl: string, baseName: string): UploadFile {
  const image = parseDataUrlImage(dataUrl);
  return {
    contentType: image.contentType,
    fileName: `${baseName}.${image.extension}`,
    buffer: image.buffer,
  };
}

async function registerAndUploadFiles(files: UploadFile[]) {
  for (const file of files) {
    if (file.buffer.byteLength > MAX_FILE_BYTES) {
      throw new Error(`${file.fileName} exceeds the 10MB API limit`);
    }
  }

  const init = (await perfectCorpFetch("/s2s/v2.0/file/eye-color-vto", {
    method: "POST",
    body: JSON.stringify({
      files: files.map((file) => ({
        content_type: file.contentType,
        file_name: file.fileName,
        file_size: file.buffer.byteLength,
      })),
    }),
  })) as FileInitResponse;

  const registered = init.data?.files;
  if (!registered || registered.length !== files.length) {
    throw new Error("Perfect Corp did not return upload URLs for every file");
  }

  await Promise.all(
    registered.map(async (file, index) => {
      const request = file.requests[0];
      const upload = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: toArrayBuffer(files[index].buffer),
      });

      if (!upload.ok) {
        throw new Error(`Upload failed for ${files[index].fileName}: ${upload.status}`);
      }
    }),
  );

  return registered.map((file) => file.file_id);
}

async function pollTask(taskId: string) {
  let lastResult: unknown = null;

  for (let attempt = 0; attempt < 18; attempt += 1) {
    if (attempt > 0) {
      await wait(2500);
    }

    lastResult = await perfectCorpFetch(`/s2s/v2.0/task/eye-color-vto/${encodeURIComponent(taskId)}`);
    const status = getTaskStatus(lastResult);

    if (status === "success") return lastResult;
    if (status === "error") {
      throw new Error(getTaskError(lastResult) ?? "Perfect Corp task failed");
    }
  }

  throw new Error(`Perfect Corp task timed out: ${JSON.stringify(lastResult)}`);
}

async function perfectCorpFetch(path: string, init: RequestInit = {}) {
  const apiKey = process.env.PERFECT_CORP_API_KEY ?? process.env.VITE_PERFECT_CORP_API_KEY;
  if (!apiKey) {
    throw new Error("Missing PERFECT_CORP_API_KEY");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  const json = await response.json().catch(() => null);

  if (!response.ok || json?.status >= 400) {
    throw new Error(json?.error ?? `Perfect Corp request failed: ${response.status}`);
  }

  return json;
}

function parseDataUrlImage(dataUrl: string): DataUrlFile {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png));base64,(.+)$/);
  if (!match) {
    throw new Error("Only base64 JPG and PNG images are supported");
  }

  const contentType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  return {
    buffer,
    contentType,
    extension: contentType === "image/png" ? "png" : "jpg",
  };
}

function isHttpImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function createLensStylePng(color: string) {
  const size = 256;
  const png = new PNG({ width: size, height: size });
  const rgb = parseHexColor(color);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (size * y + x) << 2;
      const dx = (x - size / 2) / (size / 2);
      const dy = (y - size / 2) / (size / 2);
      const distance = Math.sqrt(dx * dx + dy * dy);
      const pupil = distance < 0.24;
      const outside = distance > 0.94;
      const edge = distance > 0.76;
      const alpha = outside || pupil ? 0 : edge ? 185 : 150;

      png.data[index] = edge ? Math.max(0, rgb.r - 36) : rgb.r;
      png.data[index + 1] = edge ? Math.max(0, rgb.g - 36) : rgb.g;
      png.data[index + 2] = edge ? Math.max(0, rgb.b - 36) : rgb.b;
      png.data[index + 3] = alpha;
    }
  }

  return PNG.sync.write(png);
}

function parseHexColor(color: string) {
  const normalized = color.replace("#", "").trim();
  const safe = /^[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "8d9aa3";
  return {
    r: Number.parseInt(safe.slice(0, 2), 16),
    g: Number.parseInt(safe.slice(2, 4), 16),
    b: Number.parseInt(safe.slice(4, 6), 16),
  };
}

async function readJson(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function getTaskStatus(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  return String(data?.task_status ?? data?.status ?? record.task_status ?? "");
}

function getTaskError(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  return String(data?.error ?? data?.error_code ?? record.error ?? "") || undefined;
}

function findImageUrl(value: unknown): string | undefined {
  if (typeof value === "string") {
    return /^https?:\/\/.+\.(png|jpe?g|webp)(\?|$)/i.test(value) ? value : undefined;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const url = findImageUrl(item);
      if (url) return url;
    }
  }

  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) {
      const url = findImageUrl(nested);
      if (url) return url;
    }
  }

  return undefined;
}

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function toArrayBuffer(buffer: Buffer) {
  const arrayBuffer = new ArrayBuffer(buffer.byteLength);
  new Uint8Array(arrayBuffer).set(buffer);
  return arrayBuffer;
}
