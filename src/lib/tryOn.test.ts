import { describe, expect, it } from "vitest";
import { buildLensOverlayStyle, findLens, getLensWheelPlacement, lenses } from "./tryOn";

describe("lens try-on behavior", () => {
  it("builds visible overlay styles from the selected lens and user controls", () => {
    const lens = findLens("black-ring");

    expect(lens.name).toBe("小黑环");
    expect(
      buildLensOverlayStyle(lens, {
        x: 42,
        y: 38,
        size: 17,
        opacity: 0.72,
      }),
    ).toMatchObject({
      left: "42%",
      top: "38%",
      width: "17%",
      aspectRatio: "1 / 1",
      opacity: 0.72,
    });
  });

  it("falls back to the first lens when a lens id is unknown", () => {
    expect(findLens("not-real")).toEqual(lenses[0]);
  });

  it("places visible lens options on a circular arc around the photo", () => {
    const placements = lenses.map((_, index) => getLensWheelPlacement(index, 2));

    expect(placements.map((placement) => placement["--wheel-offset"])).toEqual([
      "-15.208vw",
      "-8.49vw",
      "0vw",
      "8.021vw",
      "12.656vw",
    ]);
    expect(placements.map((placement) => placement["--wheel-x"])).toEqual(["2.552vw", "-0.365vw", "0vw", "4.219vw", "10.313vw"]);
    expect(placements[0]["--wheel-opacity"]).toBe("0.5");
    expect(placements[2]["--wheel-scale"]).toBe("1.04");
  });
});
