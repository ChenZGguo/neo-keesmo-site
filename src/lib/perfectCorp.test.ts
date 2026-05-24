import { describe, expect, it } from "vitest";
import { buildEyeColorTaskPayload, normalizeEyeColorIntensity } from "./perfectCorp";

describe("Perfect Corp eye color task payload", () => {
  it("builds the required eye-color-vto payload shape", () => {
    expect(
      buildEyeColorTaskPayload({
        srcFileId: "selfie-file",
        refFileId: "lens-file",
        intensity: 68.4,
      }),
    ).toEqual({
      src_file_id: "selfie-file",
      ref_file_id: "lens-file",
      version: "1.0",
      effect: {
        intensity: 68,
      },
    });
  });

  it("can build a task from a hosted result image URL", () => {
    expect(
      buildEyeColorTaskPayload({
        srcFileUrl: "https://example.com/result.jpg?signature=abc",
        refFileId: "lens-file",
        intensity: 82,
      }),
    ).toMatchObject({
      src_file_url: "https://example.com/result.jpg?signature=abc",
      ref_file_id: "lens-file",
      version: "1.0",
      effect: {
        intensity: 82,
      },
    });
  });

  it("keeps intensity inside the documented 1 to 100 range", () => {
    expect(normalizeEyeColorIntensity(-10)).toBe(1);
    expect(normalizeEyeColorIntensity(125)).toBe(100);
    expect(normalizeEyeColorIntensity(Number.NaN)).toBe(70);
  });
});
