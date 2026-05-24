import { describe, expect, it } from "vitest";
import { createBloomPetals } from "./clickBloom";

describe("click bloom petals", () => {
  it("keeps the default scatter radius in proportion with the enlarged cursor", () => {
    const petals = createBloomPetals();

    expect(petals[0]).toMatchObject({ dx: 0, dy: -27 });
  });

  it("creates five petals that scatter around the click point", () => {
    const petals = createBloomPetals(80);

    expect(petals).toHaveLength(5);
    expect(petals[0]).toMatchObject({ dx: 0, dy: -80, orbit: 1080 });
    expect(petals[1].dx).toBeLessThan(-64);
    expect(petals[1].dy).toBeLessThan(-10);
    expect(petals[1].dy).toBeGreaterThan(-14);
    expect(petals[2].dx).toBeLessThan(-44);
    expect(petals[2].dy).toBeGreaterThan(55);
    expect(petals[3].dx).toBeGreaterThan(44);
    expect(petals[3].dy).toBeGreaterThan(55);
    expect(petals[4].dx).toBeGreaterThan(64);
    expect(petals[4].dy).toBeLessThan(-10);
    expect(petals[4].dy).toBeGreaterThan(-14);
  });
});
