import type { Lens } from "./tryOn";

export type FaceLandmark = {
  x: number;
  y: number;
  z?: number;
};

export type EyeAnchor = {
  x: number;
  y: number;
  radius: number;
};

export type EyeAnchors = {
  left: EyeAnchor;
  right: EyeAnchor;
};

export type RgbaPixel = {
  r: number;
  g: number;
  b: number;
  a: number;
};

type ImageSize = {
  width: number;
  height: number;
};

const LEFT_IRIS = [468, 469, 470, 471, 472];
const RIGHT_IRIS = [473, 474, 475, 476, 477];
const LEFT_CORNERS = [33, 133];
const RIGHT_CORNERS = [362, 263];
const MEDIAPIPE_VERSION = "0.10.35";

export function estimateEyeAnchors(landmarks: FaceLandmark[], imageSize: ImageSize = { width: 1, height: 1 }): EyeAnchors {
  return {
    left: estimateAnchor(landmarks, LEFT_IRIS, LEFT_CORNERS, imageSize),
    right: estimateAnchor(landmarks, RIGHT_IRIS, RIGHT_CORNERS, imageSize),
  };
}

export async function renderLocalLensTryOn(imageSource: string, lens: Lens): Promise<string> {
  const image = await loadImage(imageSource);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("无法创建试戴画布。");
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const anchors = await detectEyeAnchors(image);
  recolorIris(context, anchors.left, lens, canvas.width, canvas.height);
  recolorIris(context, anchors.right, lens, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.94);
}

async function detectEyeAnchors(image: HTMLImageElement): Promise<EyeAnchors> {
  const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const vision = await FilesetResolver.forVisionTasks(
    `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`,
  );
  const landmarker = await createFaceLandmarker(FaceLandmarker, vision);

  const result = landmarker.detect(image);
  landmarker.close();

  const landmarks = result.faceLandmarks[0];
  if (!landmarks) {
    throw new Error("没有识别到清晰正脸，请换一张光线更好的照片。");
  }

  return estimateEyeAnchors(landmarks, {
    width: image.naturalWidth || image.width,
    height: image.naturalHeight || image.height,
  });
}

async function createFaceLandmarker(
  FaceLandmarker: typeof import("@mediapipe/tasks-vision").FaceLandmarker,
  vision: Awaited<ReturnType<typeof import("@mediapipe/tasks-vision").FilesetResolver.forVisionTasks>>,
) {
  const options = {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
    },
    numFaces: 1,
    runningMode: "IMAGE" as const,
  };

  try {
    return await FaceLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "GPU" },
    });
  } catch {
    return FaceLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "CPU" },
    });
  }
}

function estimateAnchor(
  landmarks: FaceLandmark[],
  irisIndices: number[],
  cornerIndices: number[],
  imageSize: ImageSize,
): EyeAnchor {
  const iris = irisIndices.map((index) => landmarks[index]).filter(isValidLandmark);

  if (iris.length === irisIndices.length) {
    const center = average(iris);
    const radius = Math.max(5, averagePixelDistance(iris, center, imageSize) * 1.42) / imageSize.width;
    return { ...center, radius };
  }

  const corners = cornerIndices.map((index) => landmarks[index]).filter(isValidLandmark);
  if (corners.length === 2) {
    const center = average(corners);
    const radius = Math.max(6, pixelDistance(corners[0], corners[1], imageSize) * 0.19) / imageSize.width;
    return { ...center, radius };
  }

  throw new Error("没有识别到眼部位置，请换一张正脸照片。");
}

function recolorIris(
  context: CanvasRenderingContext2D,
  anchor: EyeAnchor,
  lens: Lens,
  canvasWidth: number,
  canvasHeight: number,
) {
  const x = anchor.x * canvasWidth;
  const y = anchor.y * canvasHeight;
  const radius = anchor.radius * canvasWidth;
  const radiusX = radius * 1.02;
  const radiusY = radius * 0.86;
  const left = Math.max(0, Math.floor(x - radiusX - 2));
  const top = Math.max(0, Math.floor(y - radiusY - 2));
  const right = Math.min(canvasWidth, Math.ceil(x + radiusX + 2));
  const bottom = Math.min(canvasHeight, Math.ceil(y + radiusY + 2));
  const imageData = context.getImageData(left, top, right - left, bottom - top);
  const data = imageData.data;

  for (let row = 0; row < imageData.height; row += 1) {
    for (let column = 0; column < imageData.width; column += 1) {
      const pixelX = left + column + 0.5;
      const pixelY = top + row + 0.5;
      const normalizedX = (pixelX - x) / radiusX;
      const normalizedY = (pixelY - y) / radiusY;
      const distanceFromCenter = Math.hypot(normalizedX, normalizedY);

      if (distanceFromCenter > 1) {
        continue;
      }

      const index = (row * imageData.width + column) * 4;
      const pixel = {
        r: data[index],
        g: data[index + 1],
        b: data[index + 2],
        a: data[index + 3],
      };
      const edgeStrength = 1 - smoothstep(0.84, 1, distanceFromCenter);
      const pupilStrength = smoothstep(0.26, 0.4, distanceFromCenter);
      const strength = edgeStrength * pupilStrength;
      const recolored = recolorIrisPixel(pixel, lens.color, strength);

      data[index] = recolored.r;
      data[index + 1] = recolored.g;
      data[index + 2] = recolored.b;
      data[index + 3] = recolored.a;
    }
  }

  context.putImageData(imageData, left, top);
}

export function recolorIrisPixel(pixel: RgbaPixel, lensColor: string, strength: number): RgbaPixel {
  const alpha = clamp(strength, 0, 1);
  if (alpha <= 0 || pixel.a === 0 || isPupilPixel(pixel) || isCatchlightPixel(pixel)) {
    return pixel;
  }

  const sourceHsl = rgbToHsl(pixel.r, pixel.g, pixel.b);
  const target = hexToRgb(lensColor);
  const targetHsl = rgbToHsl(target.r, target.g, target.b);
  const targetSaturation = targetHsl.s < 0.18 ? 0.22 : Math.max(targetHsl.s, 0.38);
  const targetLightness = clamp(sourceHsl.l * 1.08 + 0.035, 0, 0.82);
  const tinted = hslToRgb(targetHsl.h, targetSaturation, targetLightness);
  const colorAlpha = alpha * 0.88;

  return {
    r: Math.round(lerp(pixel.r, tinted.r, colorAlpha)),
    g: Math.round(lerp(pixel.g, tinted.g, colorAlpha)),
    b: Math.round(lerp(pixel.b, tinted.b, colorAlpha)),
    a: pixel.a,
  };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("照片加载失败。"));
    image.src = src;
  });
}

function average(points: FaceLandmark[]) {
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  };
}

function averagePixelDistance(points: FaceLandmark[], center: Pick<FaceLandmark, "x" | "y">, imageSize: ImageSize) {
  return points.reduce((sum, point) => sum + pixelDistance(point, center, imageSize), 0) / points.length;
}

function pixelDistance(a: Pick<FaceLandmark, "x" | "y">, b: Pick<FaceLandmark, "x" | "y">, imageSize: ImageSize) {
  return Math.hypot((a.x - b.x) * imageSize.width, (a.y - b.y) * imageSize.height);
}

function isValidLandmark(point: FaceLandmark | undefined): point is FaceLandmark {
  return Boolean(point && Number.isFinite(point.x) && Number.isFinite(point.y));
}

function isPupilPixel(pixel: RgbaPixel) {
  return luminance(pixel) < 46;
}

function isCatchlightPixel(pixel: RgbaPixel) {
  return luminance(pixel) > 218;
}

function luminance(pixel: Pick<RgbaPixel, "r" | "g" | "b">) {
  return pixel.r * 0.2126 + pixel.g * 0.7152 + pixel.b * 0.0722;
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const value = /^[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "8d9aa3";
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l: lightness };
  }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;

  if (max === red) {
    hue = ((green - blue) / delta) % 6;
  } else if (max === green) {
    hue = (blue - red) / delta + 2;
  } else {
    hue = (red - green) / delta + 4;
  }

  return { h: (hue * 60 + 360) % 360, s: saturation, l: lightness };
}

function hslToRgb(h: number, s: number, l: number) {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const hue = h / 60;
  const x = chroma * (1 - Math.abs((hue % 2) - 1));
  const m = l - chroma / 2;
  let [r, g, b] = [0, 0, 0];

  if (hue >= 0 && hue < 1) {
    [r, g, b] = [chroma, x, 0];
  } else if (hue < 2) {
    [r, g, b] = [x, chroma, 0];
  } else if (hue < 3) {
    [r, g, b] = [0, chroma, x];
  } else if (hue < 4) {
    [r, g, b] = [0, x, chroma];
  } else if (hue < 5) {
    [r, g, b] = [x, 0, chroma];
  } else {
    [r, g, b] = [chroma, 0, x];
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(start: number, end: number, amount: number) {
  return start + (end - start) * amount;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
