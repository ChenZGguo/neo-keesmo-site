var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var DEFAULT_API_BASE = "https://yce-api-01.makeupar.com";
export function getTryOnProviderState(config) {
    var _a;
    if (!config.apiKey) {
        return {
            provider: "local",
            reason: "未配置 Perfect Corp API Key，当前使用本地可调试试戴效果。",
        };
    }
    return {
        provider: "perfect-corp",
        apiBaseUrl: (_a = config.apiBaseUrl) !== null && _a !== void 0 ? _a : DEFAULT_API_BASE,
    };
}
export function normalizeEyeColorIntensity(value) {
    if (!Number.isFinite(value))
        return 70;
    return Math.min(100, Math.max(1, Math.round(value)));
}
export function buildEyeColorTaskPayload(input) {
    if (!input.srcFileId && !input.srcFileUrl) {
        throw new Error("Eye color task requires srcFileId or srcFileUrl");
    }
    if (!input.refFileId && !input.refFileUrl) {
        throw new Error("Eye color task requires refFileId or refFileUrl");
    }
    return __assign(__assign(__assign({}, (input.srcFileId ? { src_file_id: input.srcFileId } : { src_file_url: input.srcFileUrl })), (input.refFileId ? { ref_file_id: input.refFileId } : { ref_file_url: input.refFileUrl })), { version: "1.0", effect: {
            intensity: normalizeEyeColorIntensity(input.intensity),
        } });
}
