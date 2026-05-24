import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const styles = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");

function cssRule(selector: string) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{(?<body>[^}]*)\\}`));
  return match?.groups?.body ?? "";
}

function cssCustomProperty(ruleBody: string, property: string) {
  const escapedProperty = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return ruleBody.match(new RegExp(`${escapedProperty}:\\s*(?<value>[^;]+);`))?.groups?.value ?? "";
}

function percentages(value: string) {
  return Array.from(value.matchAll(/(\d+(?:\.\d+)?)%/g), (match) => Number(match[1]));
}

describe("page layout styles", () => {
  it("uses normal document scrolling without page-level snap or smooth-scroll overrides", () => {
    expect(cssRule("html")).toBe("");
    expect(cssRule("html")).not.toContain("scroll-snap-type: y mandatory");
    expect(cssRule("html")).not.toContain("scroll-behavior: smooth");
    expect(cssRule("html.is-snapping-to-try-on")).toBe("");
    expect(cssRule(".entry-screen")).not.toContain("scroll-snap-align: start");
    expect(cssRule(".try-on-section")).not.toContain("scroll-snap-align: start");
    expect(cssRule(".try-on-section")).not.toContain("scroll-snap-stop: always");
  });

  it("keeps the entry screen attached to the try-on page without an extra blank scroll area", () => {
    expect(cssRule(".entry-screen")).toContain("min-height: 100vh");
  });

  it("keeps the home-to-try transition fade local to the bottom of the entry screen", () => {
    expect(cssRule(".entry-screen")).toContain("--entry-bottom-fade-height: 13vh");
    expect(cssRule(".entry-screen::after")).toContain("height: var(--entry-bottom-fade-height)");
    expect(cssRule(".entry-screen::after")).toContain("rgba(255, 255, 255, 0) 100%");
    expect(cssRule(".entry-screen::after")).not.toContain("rgba(247, 244, 239, 0)");
    expect(cssRule(".entry-screen::after")).toContain("transform: translateZ(0)");
  });

  it("positions the home navigation and logo using the exported homepage design language", () => {
    expect(styles).toContain("@font-face");
    expect(styles).toContain("../neo/OPPOSans-B.ttf");
    expect(cssRule(".home-navigation")).toContain("position: absolute");
    expect(cssRule(".home-navigation")).toContain("font-family: \"OPPOSans Home\"");
    expect(cssRule(".home-navigation")).toContain("color: #522705");
    expect(cssRule(".home-navigation")).toContain("--home-nav-glow-opacity: 0.96");
    expect(cssRule(".home-navigation::before")).toContain("#FEDDEB");
    expect(cssRule(".home-navigation::before")).toContain("filter: blur");
    expect(cssRule(".home-navigation::before")).toContain("opacity: var(--home-nav-glow-opacity)");
    expect(cssRule(".home-logo")).toContain("position: absolute");
    expect(cssRule(".home-logo")).toContain("right: 11.75vw");
    expect(cssRule(".home-logo-svg")).toContain("color: #522705");
    expect(cssRule(".home-logo svg path")).toContain("fill: currentColor");
  });

  it("does not apply a cooling filter to the home hero videos", () => {
    expect(cssRule('.scroll-blink-video[data-blink-video="closing"]')).toBe("");
    expect(cssRule(".scroll-blink-video")).not.toContain("filter:");
    expect(styles).not.toContain("--blink-video-filter");
    expect(styles).not.toContain("hue-rotate");
    expect(styles).not.toContain("saturate(0.84)");
  });

  it("does not wash the try-on artboard edges with page-level white gradients", () => {
    expect(cssRule(".try-design-stage")).not.toContain("linear-gradient(90deg");
    expect(cssRule(".try-design-stage")).not.toContain("linear-gradient(180deg");
    expect(cssRule(".try-design-stage::before")).toBe("");
    expect(cssRule(".try-design-stage::after")).toBe("");
  });

  it("feathers the upload photo edge instead of hard-clipping the portrait", () => {
    const photoOrbRule = cssRule(".try-photo-orb");
    const featherMask = cssCustomProperty(photoOrbRule, "--try-photo-feather-mask");
    const featherStops = percentages(featherMask);

    expect(cssRule(".try-photo-orb::after")).toBe("");
    expect(cssRule(".try-photo-glow")).toBe("");
    expect(cssRule(".try-photo-orb::before")).toContain("radial-gradient(circle");
    expect(cssRule(".try-photo-orb::before")).toContain("filter: blur");
    expect(photoOrbRule).toContain("--try-photo-halo-blur");
    expect(photoOrbRule).toContain("--try-photo-edge-blur");
    expect(photoOrbRule).toContain("--try-photo-feather-mask");
    expect(photoOrbRule).toContain("circle closest-side");
    expect(featherStops).toEqual([...featherStops].sort((a, b) => a - b));
    expect(cssRule(".try-photo-image")).toContain("background-image: var(--try-photo-image)");
    expect(cssRule(".try-photo-image")).toContain("border-radius: 0");
    expect(cssRule(".try-photo-image")).toContain("mask-image: var(--try-photo-feather-mask)");
    expect(cssRule(".try-photo-soft-edge")).toContain("filter: blur");
    expect(cssRule(".try-photo-soft-edge")).toContain("opacity: var(--try-photo-edge-opacity)");
    expect(cssRule(".try-photo-soft-edge")).toContain("border-radius: 0");
    expect(cssRule(".try-photo-soft-edge")).toContain("mask-image: var(--try-photo-feather-mask)");
  });

  it("positions the v2 exported prompt and selected-lens description artwork around the portrait", () => {
    expect(cssRule(".try-step-one")).toContain("left: 19.01vw");
    expect(cssRule(".try-lens-description")).toContain("left: 62.7vw");
    expect(cssRule(".try-lens-description")).toContain("width: clamp(96px, 6.667vw, 136px)");
  });

  it("renders the lens selector on an arc track", () => {
    expect(cssRule(".try-lens-wheel::before")).toContain("border-radius: 999px");
    expect(cssRule(".try-lens-wheel-track")).toContain("mask-image: linear-gradient");
    expect(cssRule(".try-lens-wheel-track")).toContain("clip-path: ellipse");
    expect(cssRule(".try-lens-wheel-item")).toContain("var(--wheel-x)");
    expect(cssRule(".try-lens-wheel-item.active")).toContain("rgba(255, 255, 255");
  });

  it("keeps the contact reveal out of the normal page flow and sharpens lens links on hover", () => {
    expect(cssRule(".contact-reveal")).toContain("position: fixed");
    expect(cssRule(".contact-reveal")).toContain("--contact-gradient-height: 82vh");
    expect(cssRule(".contact-reveal")).toContain("transform: translate3d(0, 100%, 0)");
    expect(cssRule(".contact-reveal.is-open")).toContain("transform: translate3d(0, 0, 0)");
    expect(cssRule(".contact-reveal-gradient")).toContain("height: var(--contact-gradient-height)");
    expect(cssRule(".contact-reveal-gradient")).toContain("bottom: 0");
    expect(cssRule(".contact-floating-copy-item")).toContain("animation: contact-copy-float");
    expect(cssRule(".contact-lens-link-clear")).toContain("opacity: 0");
    expect(cssRule(".contact-lens-link:hover .contact-lens-link-clear")).toContain("opacity: 1");
    expect(cssRule(".contact-lens-link:hover .contact-lens-link-blur")).toContain("opacity: 0");
    expect(cssRule(".click-bloom-magnifier-content .contact-reveal")).toBe("");
    expect(cssRule(".click-bloom-magnifier-content .contact-reveal.is-open")).toBe("");
    expect(cssRule(".click-bloom-magnifier-content .contact-reveal.is-open::before")).toBe("");
    expect(cssRule(".contact-lens-link.is-magnified-hover .contact-lens-link-clear")).toBe("");
  });
});
