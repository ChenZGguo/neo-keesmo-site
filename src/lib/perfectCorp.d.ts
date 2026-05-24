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
export type TryOnProviderState = {
    provider: "local";
    reason: string;
} | {
    provider: "perfect-corp";
    apiBaseUrl: string;
};
export declare function getTryOnProviderState(config: PerfectCorpConfig): TryOnProviderState;
export declare function normalizeEyeColorIntensity(value: number): number;
export declare function buildEyeColorTaskPayload(input: EyeColorTaskInput): {
    version: string;
    effect: {
        intensity: number;
    };
    ref_file_id: string;
    src_file_id: string;
} | {
    version: string;
    effect: {
        intensity: number;
    };
    ref_file_url: string | undefined;
    src_file_id: string;
} | {
    version: string;
    effect: {
        intensity: number;
    };
    ref_file_id: string;
    src_file_url: string | undefined;
} | {
    version: string;
    effect: {
        intensity: number;
    };
    ref_file_url: string | undefined;
    src_file_url: string | undefined;
};
