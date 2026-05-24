import { describe, expect, it } from "vitest";
import { estimateEyeAnchors, recolorIrisPixel, type FaceLandmark } from "./localTryOn";

describe("local try-on eye anchor estimation", () => {
  it("uses iris landmarks when they are available", () => {
    const landmarks = Array.from({ length: 478 }, () => ({ x: 0, y: 0 }));
    landmarks[468] = { x: 0.4, y: 0.42 };
    landmarks[469] = { x: 0.42, y: 0.42 };
    landmarks[470] = { x: 0.4, y: 0.44 };
    landmarks[471] = { x: 0.38, y: 0.42 };
    landmarks[472] = { x: 0.4, y: 0.4 };
    landmarks[473] = { x: 0.6, y: 0.42 };
    landmarks[474] = { x: 0.62, y: 0.42 };
    landmarks[475] = { x: 0.6, y: 0.44 };
    landmarks[476] = { x: 0.58, y: 0.42 };
    landmarks[477] = { x: 0.6, y: 0.4 };

    const anchors = estimateEyeAnchors(landmarks);

    expect(anchors.left.x).toBeCloseTo(0.4);
    expect(anchors.left.y).toBeCloseTo(0.42);
    expect(anchors.right.x).toBeCloseTo(0.6);
    expect(anchors.right.y).toBeCloseTo(0.42);
  });

  it("keeps iris radius in image pixel space for wide portraits", () => {
    const landmarks = Array.from({ length: 478 }, () => ({ x: 0, y: 0 }));
    landmarks[468] = { x: 0.4, y: 0.42 };
    landmarks[469] = { x: 0.42, y: 0.42 };
    landmarks[470] = { x: 0.4, y: 0.46 };
    landmarks[471] = { x: 0.38, y: 0.42 };
    landmarks[472] = { x: 0.4, y: 0.38 };
    landmarks[473] = { x: 0.6, y: 0.42 };
    landmarks[474] = { x: 0.62, y: 0.42 };
    landmarks[475] = { x: 0.6, y: 0.46 };
    landmarks[476] = { x: 0.58, y: 0.42 };
    landmarks[477] = { x: 0.6, y: 0.38 };

    const squareAnchors = estimateEyeAnchors(landmarks);
    const wideAnchors = estimateEyeAnchors(landmarks, { width: 1680, height: 945 });

    expect(wideAnchors.left.radius).toBeLessThan(squareAnchors.left.radius);
    expect(wideAnchors.left.radius).toBeLessThan(0.032);
  });

  it("falls back to eye corners when iris landmarks are absent", () => {
    const landmarks = [] as FaceLandmark[];
    landmarks[33] = { x: 0.32, y: 0.45 };
    landmarks[133] = { x: 0.44, y: 0.45 };
    landmarks[362] = { x: 0.56, y: 0.45 };
    landmarks[263] = { x: 0.68, y: 0.45 };

    const anchors = estimateEyeAnchors(landmarks);

    expect(anchors.left.x).toBeCloseTo(0.38);
    expect(anchors.right.x).toBeCloseTo(0.62);
    expect(anchors.left.radius).toBeGreaterThan(0.03);
  });
});

describe("local try-on iris recoloring", () => {
  it("changes iris pixels toward the selected lens color", () => {
    const brownIris = { r: 112, g: 68, b: 34, a: 255 };

    const recolored = recolorIrisPixel(brownIris, "#8d9aa3", 1);

    expect(recolored.b).toBeGreaterThan(brownIris.b);
    expect(recolored.r).toBeLessThan(brownIris.r);
    expect(recolored.g).toBeGreaterThanOrEqual(brownIris.g);
  });

  it("preserves dark pupil pixels and bright catchlights", () => {
    const pupil = { r: 14, g: 12, b: 10, a: 255 };
    const catchlight = { r: 236, g: 242, b: 248, a: 255 };

    expect(recolorIrisPixel(pupil, "#8d9aa3", 1)).toEqual(pupil);
    expect(recolorIrisPixel(catchlight, "#8d9aa3", 1)).toEqual(catchlight);
  });
});
