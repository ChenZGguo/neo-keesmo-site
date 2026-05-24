export type PerfectCorpConfig = {
  apiKey?: string;
  apiBaseUrl?: string;
};

export type EyeColorTaskInput = {
  srcFileId?: string;
  srcFileUrl?: string;
  refFileId?: string;
  refFileUrl?: string;
  intensity: number;
};

export type TryOnProviderState =
  | { provider: "local"; reason: string }
  | { provider: "perfect-corp"; apiBaseUrl: string };

const DEFAULT_API_BASE = "https://yce-api-01.makeupar.com";

export function getTryOnProviderState(config: PerfectCorpConfig): TryOnProviderState {
  if (!config.apiKey) {
    return {
      provider: "local",
      reason: "未配置 Perfect Corp API Key，当前使用本地可调试试戴效果。",
    };
  }

  return {
    provider: "perfect-corp",
    apiBaseUrl: config.apiBaseUrl ?? DEFAULT_API_BASE,
  };
}

export function normalizeEyeColorIntensity(value: number): number {
  if (!Number.isFinite(value)) return 70;
  return Math.min(100, Math.max(1, Math.round(value)));
}

export function buildEyeColorTaskPayload(input: EyeColorTaskInput) {
  if (!input.srcFileId && !input.srcFileUrl) {
    throw new Error("Eye color task requires srcFileId or srcFileUrl");
  }

  if (!input.refFileId && !input.refFileUrl) {
    throw new Error("Eye color task requires refFileId or refFileUrl");
  }

  return {
    ...(input.srcFileId ? { src_file_id: input.srcFileId } : { src_file_url: input.srcFileUrl }),
    ...(input.refFileId ? { ref_file_id: input.refFileId } : { ref_file_url: input.refFileUrl }),
    version: "1.0",
    effect: {
      intensity: normalizeEyeColorIntensity(input.intensity),
    },
  };
}
