import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClickBloomCursor } from "./ClickBloomCursor";

describe("ClickBloomCursor", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, "elementFromPoint");
    cleanup();
    document.body.innerHTML = "";
  });

  it("shows a flower cursor without a magnifier and removes the click burst after the animation", () => {
    vi.useFakeTimers();
    const { container } = render(<ClickBloomCursor />);

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 100, clientY: 120 }));
    });

    const cursor = container.querySelector(".click-bloom-cursor");
    expect(cursor).toBeInTheDocument();
    expect(container.querySelector(".click-bloom-magnifier")).toBeNull();
    expect(container.querySelector(".click-bloom-magnifier-content")).toBeNull();
    expect(container.querySelectorAll(".click-bloom-cursor-outline path")).toHaveLength(5);

    act(() => {
      window.dispatchEvent(new MouseEvent("pointerdown", { button: 0, clientX: 140, clientY: 160 }));
    });
    expect(container.querySelectorAll(".click-bloom-burst-petal")).toHaveLength(5);
    expect(container.querySelectorAll(".click-bloom-orbit")).toHaveLength(1);
    expect(cursor).toHaveClass("hidden");

    act(() => {
      vi.advanceTimersByTime(510);
    });
    expect(cursor).toHaveClass("hidden");

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(cursor).not.toHaveClass("hidden");

    act(() => {
      vi.advanceTimersByTime(130);
    });
    expect(container.querySelectorAll(".click-bloom-burst-petal")).toHaveLength(0);
  });

  it("uses the glowing gradient cursor only while the pointer is over the home screen", () => {
    const entryScreen = document.createElement("section");
    entryScreen.className = "entry-screen";
    const tryOnSection = document.createElement("section");
    tryOnSection.className = "try-on-section";
    Object.defineProperty(document, "elementFromPoint", {
      configurable: true,
      value: vi.fn().mockReturnValueOnce(entryScreen).mockReturnValueOnce(tryOnSection),
    });
    const { container } = render(<ClickBloomCursor />);

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 100, clientY: 120 }));
    });
    expect(container.querySelector(".click-bloom-cursor")).toHaveClass("home-theme");
    const homeGradient = container.querySelector("#click-bloom-home-gradient");
    expect(homeGradient).toHaveAttribute("gradientUnits", "userSpaceOnUse");
    expect(homeGradient).toHaveAttribute("y2", "63.82");

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 100, clientY: 720 }));
    });
    expect(container.querySelector(".click-bloom-cursor")).not.toHaveClass("home-theme");
  });

  it("coalesces rapid pointer moves into one animation-frame style update", () => {
    const animationFrames: FrameRequestCallback[] = [];
    const originalRequestAnimationFrame = window.requestAnimationFrame;
    const originalCancelAnimationFrame = window.cancelAnimationFrame;
    const requestAnimationFrameSpy = vi.fn((callback: FrameRequestCallback) => {
      animationFrames.push(callback);
      return animationFrames.length;
    });

    Object.defineProperty(window, "requestAnimationFrame", {
      configurable: true,
      value: requestAnimationFrameSpy,
    });
    Object.defineProperty(window, "cancelAnimationFrame", {
      configurable: true,
      value: vi.fn(),
    });

    const { container } = render(<ClickBloomCursor />);

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 100, clientY: 120 }));
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 180, clientY: 220 }));
    });
    expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(1);

    act(() => {
      animationFrames[0](0);
    });

    const cursor = container.querySelector<HTMLElement>(".click-bloom-cursor");
    expect(cursor).toHaveStyle({
      left: "180px",
      top: "220px",
    });

    Object.defineProperty(window, "requestAnimationFrame", {
      configurable: true,
      value: originalRequestAnimationFrame,
    });
    Object.defineProperty(window, "cancelAnimationFrame", {
      configurable: true,
      value: originalCancelAnimationFrame,
    });
  });

  it("styles the cursor and click burst with stable brown ink and no magnifier layer", () => {
    const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");

    expect(css).toContain("--click-bloom-ink: #522705;");
    expect(css).toContain("--click-bloom-cursor-size: 78px;");
    expect(css).toContain("--click-bloom-petal-size: 78px;");
    expect(css).toContain("--click-bloom-duration: 520ms;");
    expect(css).toMatch(/--click-bloom-motion-ease:\s*cubic-bezier\([^)]+\);/);
    expect(css).toMatch(/\.click-bloom-orbit\s*\{[\s\S]*?animation:\s*click-bloom-orbit var\(--click-bloom-duration\) var\(--click-bloom-motion-ease\)/);
    expect(css).toMatch(/\.click-bloom-burst-petal\s*\{[\s\S]*?animation:\s*click-bloom-scatter var\(--click-bloom-duration\) var\(--click-bloom-motion-ease\)/);
    expect(css).toMatch(/\.click-bloom-layer,\s*\.click-bloom-layer \*\s*\{[\s\S]*?pointer-events:\s*none !important;/);
    expect(css).toMatch(/\.click-bloom-cursor\.hidden\s*\{[\s\S]*?transition:\s*none;/);
    expect(css).toMatch(/@keyframes click-bloom-scatter\s*\{[\s\S]*?0%\s*\{[\s\S]*?opacity:\s*1;/);
    expect(css).not.toContain("click-bloom-magnifier");
    expect(css).not.toContain("magnifier-ready");
    expect(css).not.toContain("--click-bloom-mask");
    expect(css).not.toContain("--lens-client-x");
    expect(css).not.toContain("--lens-scroll-y");
    expect(css).not.toContain("--click-bloom-magnifier-zoom");
    expect(css).not.toContain("is-magnified-hover");
    expect(css).toContain("--click-bloom-home-glow: #fff8d3;");
    expect(css).toContain("--click-bloom-home-cursor-glow:");
    expect(css).toContain("--click-bloom-home-burst-glow:");
    expect(css).toMatch(
      /\.click-bloom-cursor\.home-theme \.click-bloom-cursor-outline\s*\{[\s\S]*?filter:\s*var\(--click-bloom-home-cursor-glow\)/,
    );
    expect(css).toMatch(/\.click-bloom-orbit\.home-theme \.click-bloom-burst-petal\s*\{[\s\S]*?filter:\s*var\(--click-bloom-home-burst-glow\)/);
    expect(css).toMatch(/\.click-bloom-cursor\.home-theme \.click-bloom-cursor-outline path\s*\{[\s\S]*?url\(#click-bloom-home-gradient\)/);
    expect(css).not.toMatch(/\.click-bloom-cursor-outline\s*\{[^}]*mix-blend-mode:\s*difference/s);
    expect(css).not.toMatch(/\.click-bloom-orbit\s*\{[^}]*mix-blend-mode:\s*difference/s);
  });
});
