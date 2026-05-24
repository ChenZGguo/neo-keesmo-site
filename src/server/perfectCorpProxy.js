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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
var _a;
import { PNG } from "pngjs";
import { buildEyeColorTaskPayload, normalizeEyeColorIntensity } from "../lib/perfectCorp";
var API_BASE_URL = (_a = process.env.PERFECT_CORP_API_BASE_URL) !== null && _a !== void 0 ? _a : "https://yce-api-01.makeupar.com";
var MAX_FILE_BYTES = 10 * 1024 * 1024;
export function configurePerfectCorpProxy(server) {
    var _this = this;
    server.middlewares.use(function (req, res, next) { return __awaiter(_this, void 0, void 0, function () {
        var path, error_1;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    path = (_a = req.url) === null || _a === void 0 ? void 0 : _a.split("?")[0];
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 6, , 7]);
                    if (!(req.method === "GET" && path === "/api/perfect-corp/units")) return [3 /*break*/, 3];
                    return [4 /*yield*/, handleUnits(res)];
                case 2:
                    _b.sent();
                    return [2 /*return*/];
                case 3:
                    if (!(req.method === "POST" && path === "/api/try-on/perfect-corp")) return [3 /*break*/, 5];
                    return [4 /*yield*/, handleTryOn(req, res)];
                case 4:
                    _b.sent();
                    return [2 /*return*/];
                case 5: return [3 /*break*/, 7];
                case 6:
                    error_1 = _b.sent();
                    sendJson(res, 500, {
                        error: error_1 instanceof Error ? error_1.message : "Unexpected Perfect Corp proxy error",
                    });
                    return [2 /*return*/];
                case 7:
                    next();
                    return [2 /*return*/];
            }
        });
    }); });
}
function handleUnits(res) {
    return __awaiter(this, void 0, void 0, function () {
        var units;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, perfectCorpFetch("/s2s/v1.0/client/credit")];
                case 1:
                    units = _a.sent();
                    sendJson(res, 200, units);
                    return [2 /*return*/];
            }
        });
    });
}
function handleTryOn(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var body, lensFile, source, task, taskId, result, resultImageUrl;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, readJson(req)];
                case 1:
                    body = (_d.sent());
                    if (!body.imageDataUrl) {
                        sendJson(res, 400, { error: "Missing imageDataUrl" });
                        return [2 /*return*/];
                    }
                    lensFile = body.lensImageDataUrl
                        ? dataUrlImageToUploadFile(body.lensImageDataUrl, "lens-style")
                        : {
                            contentType: "image/png",
                            fileName: "lens-style.png",
                            buffer: createLensStylePng((_a = body.lensColor) !== null && _a !== void 0 ? _a : "#8d9aa3"),
                        };
                    return [4 /*yield*/, prepareSourceAndLens(body.imageDataUrl, lensFile)];
                case 2:
                    source = _d.sent();
                    return [4 /*yield*/, perfectCorpFetch("/s2s/v2.0/task/eye-color-vto", {
                            method: "POST",
                            body: JSON.stringify(buildEyeColorTaskPayload(__assign(__assign({}, source), { intensity: normalizeEyeColorIntensity((_b = body.intensity) !== null && _b !== void 0 ? _b : 70) }))),
                        })];
                case 3:
                    task = _d.sent();
                    taskId = (_c = task === null || task === void 0 ? void 0 : task.data) === null || _c === void 0 ? void 0 : _c.task_id;
                    if (!taskId) {
                        sendJson(res, 502, { error: "Perfect Corp did not return a task_id", details: task });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, pollTask(taskId)];
                case 4:
                    result = _d.sent();
                    resultImageUrl = findImageUrl(result);
                    sendJson(res, 200, {
                        taskId: taskId,
                        resultImageUrl: resultImageUrl,
                        result: result,
                    });
                    return [2 /*return*/];
            }
        });
    });
}
function prepareSourceAndLens(imageSource, lensFile) {
    return __awaiter(this, void 0, void 0, function () {
        var refFileId_1, selfie, _a, srcFileId, refFileId;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!isHttpImageUrl(imageSource)) return [3 /*break*/, 2];
                    return [4 /*yield*/, registerAndUploadFiles([lensFile])];
                case 1:
                    refFileId_1 = (_b.sent())[0];
                    return [2 /*return*/, {
                            srcFileUrl: imageSource,
                            refFileId: refFileId_1,
                        }];
                case 2:
                    selfie = parseDataUrlImage(imageSource);
                    return [4 /*yield*/, registerAndUploadFiles([
                            {
                                contentType: selfie.contentType,
                                fileName: "selfie.".concat(selfie.extension),
                                buffer: selfie.buffer,
                            },
                            lensFile,
                        ])];
                case 3:
                    _a = _b.sent(), srcFileId = _a[0], refFileId = _a[1];
                    return [2 /*return*/, {
                            srcFileId: srcFileId,
                            refFileId: refFileId,
                        }];
            }
        });
    });
}
function dataUrlImageToUploadFile(dataUrl, baseName) {
    var image = parseDataUrlImage(dataUrl);
    return {
        contentType: image.contentType,
        fileName: "".concat(baseName, ".").concat(image.extension),
        buffer: image.buffer,
    };
}
function registerAndUploadFiles(files) {
    return __awaiter(this, void 0, void 0, function () {
        var _i, files_1, file, init, registered;
        var _this = this;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    for (_i = 0, files_1 = files; _i < files_1.length; _i++) {
                        file = files_1[_i];
                        if (file.buffer.byteLength > MAX_FILE_BYTES) {
                            throw new Error("".concat(file.fileName, " exceeds the 10MB API limit"));
                        }
                    }
                    return [4 /*yield*/, perfectCorpFetch("/s2s/v2.0/file/eye-color-vto", {
                            method: "POST",
                            body: JSON.stringify({
                                files: files.map(function (file) { return ({
                                    content_type: file.contentType,
                                    file_name: file.fileName,
                                    file_size: file.buffer.byteLength,
                                }); }),
                            }),
                        })];
                case 1:
                    init = (_b.sent());
                    registered = (_a = init.data) === null || _a === void 0 ? void 0 : _a.files;
                    if (!registered || registered.length !== files.length) {
                        throw new Error("Perfect Corp did not return upload URLs for every file");
                    }
                    return [4 /*yield*/, Promise.all(registered.map(function (file, index) { return __awaiter(_this, void 0, void 0, function () {
                            var request, upload;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        request = file.requests[0];
                                        return [4 /*yield*/, fetch(request.url, {
                                                method: request.method,
                                                headers: request.headers,
                                                body: toArrayBuffer(files[index].buffer),
                                            })];
                                    case 1:
                                        upload = _a.sent();
                                        if (!upload.ok) {
                                            throw new Error("Upload failed for ".concat(files[index].fileName, ": ").concat(upload.status));
                                        }
                                        return [2 /*return*/];
                                }
                            });
                        }); }))];
                case 2:
                    _b.sent();
                    return [2 /*return*/, registered.map(function (file) { return file.file_id; })];
            }
        });
    });
}
function pollTask(taskId) {
    return __awaiter(this, void 0, void 0, function () {
        var lastResult, attempt, status_1;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    lastResult = null;
                    attempt = 0;
                    _b.label = 1;
                case 1:
                    if (!(attempt < 18)) return [3 /*break*/, 6];
                    if (!(attempt > 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, wait(2500)];
                case 2:
                    _b.sent();
                    _b.label = 3;
                case 3: return [4 /*yield*/, perfectCorpFetch("/s2s/v2.0/task/eye-color-vto/".concat(encodeURIComponent(taskId)))];
                case 4:
                    lastResult = _b.sent();
                    status_1 = getTaskStatus(lastResult);
                    if (status_1 === "success")
                        return [2 /*return*/, lastResult];
                    if (status_1 === "error") {
                        throw new Error((_a = getTaskError(lastResult)) !== null && _a !== void 0 ? _a : "Perfect Corp task failed");
                    }
                    _b.label = 5;
                case 5:
                    attempt += 1;
                    return [3 /*break*/, 1];
                case 6: throw new Error("Perfect Corp task timed out: ".concat(JSON.stringify(lastResult)));
            }
        });
    });
}
function perfectCorpFetch(path_1) {
    return __awaiter(this, arguments, void 0, function (path, init) {
        var apiKey, response, json;
        var _a, _b;
        if (init === void 0) { init = {}; }
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    apiKey = (_a = process.env.PERFECT_CORP_API_KEY) !== null && _a !== void 0 ? _a : process.env.VITE_PERFECT_CORP_API_KEY;
                    if (!apiKey) {
                        throw new Error("Missing PERFECT_CORP_API_KEY");
                    }
                    return [4 /*yield*/, fetch("".concat(API_BASE_URL).concat(path), __assign(__assign({}, init), { headers: __assign({ Authorization: "Bearer ".concat(apiKey), "Content-Type": "application/json" }, init.headers) }))];
                case 1:
                    response = _c.sent();
                    return [4 /*yield*/, response.json().catch(function () { return null; })];
                case 2:
                    json = _c.sent();
                    if (!response.ok || (json === null || json === void 0 ? void 0 : json.status) >= 400) {
                        throw new Error((_b = json === null || json === void 0 ? void 0 : json.error) !== null && _b !== void 0 ? _b : "Perfect Corp request failed: ".concat(response.status));
                    }
                    return [2 /*return*/, json];
            }
        });
    });
}
function parseDataUrlImage(dataUrl) {
    var match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png));base64,(.+)$/);
    if (!match) {
        throw new Error("Only base64 JPG and PNG images are supported");
    }
    var contentType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
    var buffer = Buffer.from(match[2], "base64");
    return {
        buffer: buffer,
        contentType: contentType,
        extension: contentType === "image/png" ? "png" : "jpg",
    };
}
function isHttpImageUrl(value) {
    try {
        var url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    }
    catch (_a) {
        return false;
    }
}
function createLensStylePng(color) {
    var size = 256;
    var png = new PNG({ width: size, height: size });
    var rgb = parseHexColor(color);
    for (var y = 0; y < size; y += 1) {
        for (var x = 0; x < size; x += 1) {
            var index = (size * y + x) << 2;
            var dx = (x - size / 2) / (size / 2);
            var dy = (y - size / 2) / (size / 2);
            var distance = Math.sqrt(dx * dx + dy * dy);
            var pupil = distance < 0.24;
            var outside = distance > 0.94;
            var edge = distance > 0.76;
            var alpha = outside || pupil ? 0 : edge ? 185 : 150;
            png.data[index] = edge ? Math.max(0, rgb.r - 36) : rgb.r;
            png.data[index + 1] = edge ? Math.max(0, rgb.g - 36) : rgb.g;
            png.data[index + 2] = edge ? Math.max(0, rgb.b - 36) : rgb.b;
            png.data[index + 3] = alpha;
        }
    }
    return PNG.sync.write(png);
}
function parseHexColor(color) {
    var normalized = color.replace("#", "").trim();
    var safe = /^[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "8d9aa3";
    return {
        r: Number.parseInt(safe.slice(0, 2), 16),
        g: Number.parseInt(safe.slice(2, 4), 16),
        b: Number.parseInt(safe.slice(4, 6), 16),
    };
}
function readJson(req) {
    return __awaiter(this, void 0, void 0, function () {
        var chunks, chunk, e_1_1;
        var _a, req_1, req_1_1;
        var _b, e_1, _c, _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    chunks = [];
                    _e.label = 1;
                case 1:
                    _e.trys.push([1, 6, 7, 12]);
                    _a = true, req_1 = __asyncValues(req);
                    _e.label = 2;
                case 2: return [4 /*yield*/, req_1.next()];
                case 3:
                    if (!(req_1_1 = _e.sent(), _b = req_1_1.done, !_b)) return [3 /*break*/, 5];
                    _d = req_1_1.value;
                    _a = false;
                    chunk = _d;
                    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
                    _e.label = 4;
                case 4:
                    _a = true;
                    return [3 /*break*/, 2];
                case 5: return [3 /*break*/, 12];
                case 6:
                    e_1_1 = _e.sent();
                    e_1 = { error: e_1_1 };
                    return [3 /*break*/, 12];
                case 7:
                    _e.trys.push([7, , 10, 11]);
                    if (!(!_a && !_b && (_c = req_1.return))) return [3 /*break*/, 9];
                    return [4 /*yield*/, _c.call(req_1)];
                case 8:
                    _e.sent();
                    _e.label = 9;
                case 9: return [3 /*break*/, 11];
                case 10:
                    if (e_1) throw e_1.error;
                    return [7 /*endfinally*/];
                case 11: return [7 /*endfinally*/];
                case 12: return [2 /*return*/, JSON.parse(Buffer.concat(chunks).toString("utf8"))];
            }
        });
    });
}
function sendJson(res, statusCode, payload) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(payload));
}
function getTaskStatus(value) {
    var _a, _b, _c;
    if (!value || typeof value !== "object")
        return undefined;
    var record = value;
    var data = record.data;
    return String((_c = (_b = (_a = data === null || data === void 0 ? void 0 : data.task_status) !== null && _a !== void 0 ? _a : data === null || data === void 0 ? void 0 : data.status) !== null && _b !== void 0 ? _b : record.task_status) !== null && _c !== void 0 ? _c : "");
}
function getTaskError(value) {
    var _a, _b, _c;
    if (!value || typeof value !== "object")
        return undefined;
    var record = value;
    var data = record.data;
    return String((_c = (_b = (_a = data === null || data === void 0 ? void 0 : data.error) !== null && _a !== void 0 ? _a : data === null || data === void 0 ? void 0 : data.error_code) !== null && _b !== void 0 ? _b : record.error) !== null && _c !== void 0 ? _c : "") || undefined;
}
function findImageUrl(value) {
    if (typeof value === "string") {
        return /^https?:\/\/.+\.(png|jpe?g|webp)(\?|$)/i.test(value) ? value : undefined;
    }
    if (Array.isArray(value)) {
        for (var _i = 0, value_1 = value; _i < value_1.length; _i++) {
            var item = value_1[_i];
            var url = findImageUrl(item);
            if (url)
                return url;
        }
    }
    if (value && typeof value === "object") {
        for (var _a = 0, _b = Object.values(value); _a < _b.length; _a++) {
            var nested = _b[_a];
            var url = findImageUrl(nested);
            if (url)
                return url;
        }
    }
    return undefined;
}
function wait(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms);
    });
}
function toArrayBuffer(buffer) {
    var arrayBuffer = new ArrayBuffer(buffer.byteLength);
    new Uint8Array(arrayBuffer).set(buffer);
    return arrayBuffer;
}
