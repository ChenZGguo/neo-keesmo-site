import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollBlinkHero } from "./ScrollBlinkHero";

describe("ScrollBlinkHero", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the opening screen with the home navigation, logo, and updated blink videos", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);

    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");

    expect(screen.getByRole("navigation", { name: "首页导航" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "home" })).toHaveAttribute("href", "#top");
    expect(screen.getByRole("link", { name: "try" })).toHaveAttribute("href", "#try-on");
    expect(screen.getByRole("link", { name: "contact" })).toHaveAttribute("href", "#contact");
    const homeLogo = screen.getByRole("img", { name: "NEO keesmo" });
    expect(homeLogo).toHaveClass("home-logo-svg");
    expect(homeLogo.querySelector("svg")).toBeInTheDocument();
    expect(hero.querySelectorAll("video")).toHaveLength(2);
    expect(closingVideo).toHaveClass("is-active");
    expect(decodeURI(closingVideo.getAttribute("src") ?? "")).toContain("闭眼-1(1).mp4");
    expect(decodeURI(openingVideo.getAttribute("src") ?? "")).toContain("睁眼-1(1).mp4");
  });

  it("dispatches the contact reveal event when the contact nav item is clicked", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const dispatchEventSpy = vi.spyOn(window, "dispatchEvent");

    render(<ScrollBlinkHero />);
    screen.getByRole("link", { name: "contact" }).click();

    expect(dispatchEventSpy).toHaveBeenCalledWith(expect.objectContaining({ type: "neo:open-contact" }));
  });

  it("plays the dedicated closing video at its native frame rate as the page scrolls down", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    const closingPlay = vi.spyOn(closingVideo, "play").mockResolvedValue();
    const openingPlay = vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1600 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    hero.getBoundingClientRect = () =>
      ({
        bottom: 1000,
        height: 1600,
        left: 0,
        right: 1000,
        top: -600,
        width: 1000,
        x: 0,
        y: -600,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
    });

    expect(closingVideo.currentTime).toBe(0);
    expect(pause).toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });

    expect(closingPlay).toHaveBeenCalledTimes(1);
    expect(openingPlay).not.toHaveBeenCalled();
    expect(closingVideo.currentTime).toBe(0);

    act(() => {
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
    });

    expect(closingVideo.currentTime).toBeCloseTo(1.96, 2);
  });

  it("plays the dedicated opening video when scrolling back up from the lower page", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    const closingPlay = vi.spyOn(closingVideo, "play").mockResolvedValue();
    const openingPlay = vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1600 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    let top = -600;
    hero.getBoundingClientRect = () =>
      ({
        bottom: top + 1600,
        height: 1600,
        left: 0,
        right: 1000,
        top,
        width: 1000,
        x: 0,
        y: top,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
    });
    expect(closingPlay).toHaveBeenCalledTimes(1);
    expect(openingPlay).not.toHaveBeenCalled();
    expect(closingVideo.currentTime).toBeCloseTo(1.96, 2);

    top = -300;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });

    expect(openingPlay).toHaveBeenCalledTimes(1);
    expect(openingVideo.currentTime).toBe(0);
    expect(openingVideo).toHaveClass("is-active");

    act(() => {
      openingVideo.currentTime = 1.98;
      openingVideo.dispatchEvent(new Event("timeupdate"));
    });

    expect(openingVideo.currentTime).toBeCloseTo(1.96, 2);
  });

  it("keeps the open-eye frame visible after the opening segment finishes at the top of the page", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    vi.spyOn(closingVideo, "play").mockResolvedValue();
    vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1600 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    let top = -600;
    hero.getBoundingClientRect = () =>
      ({
        bottom: top + 1600,
        height: 1600,
        left: 0,
        right: 1000,
        top,
        width: 1000,
        x: 0,
        y: top,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
    });

    top = -300;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });
    expect(openingVideo).toHaveClass("is-active");
    expect(closingVideo.currentTime).toBe(0);

    top = 0;
    act(() => {
      openingVideo.currentTime = 1.98;
      openingVideo.dispatchEvent(new Event("timeupdate"));
      frameCallback?.(0);
    });

    expect(openingVideo).toHaveClass("is-active");
    expect(closingVideo).not.toHaveClass("is-active");
    expect(openingVideo.currentTime).toBeCloseTo(1.96, 2);
  });

  it("starts opening when scrolling upward even while the hero progress is still clamped at the lower page", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    const closingPlay = vi.spyOn(closingVideo, "play").mockResolvedValue();
    const openingPlay = vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1000 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    let top = -1080;
    hero.getBoundingClientRect = () =>
      ({
        bottom: top + 1000,
        height: 1000,
        left: 0,
        right: 1000,
        top,
        width: 1000,
        x: 0,
        y: top,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
    });
    expect(closingPlay).toHaveBeenCalledTimes(1);

    top = -720;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });

    expect(openingPlay).toHaveBeenCalledTimes(1);
    expect(openingVideo).toHaveClass("is-active");
  });

  it("does not interrupt the current blink segment during fast opposite scrolling", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    const closingPlay = vi.spyOn(closingVideo, "play").mockResolvedValue();
    const openingPlay = vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1600 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    let top = -600;
    hero.getBoundingClientRect = () =>
      ({
        bottom: top + 1600,
        height: 1600,
        left: 0,
        right: 1000,
        top,
        width: 1000,
        x: 0,
        y: top,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });
    expect(closingPlay).toHaveBeenCalledTimes(1);

    act(() => {
      closingVideo.currentTime = 0.4;
      top = 0;
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });

    expect(closingVideo.currentTime).toBe(0.4);
    expect(closingPlay).toHaveBeenCalledTimes(1);
    expect(openingPlay).not.toHaveBeenCalled();

    act(() => {
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
      frameCallback?.(0);
    });

    expect(openingPlay).toHaveBeenCalledTimes(1);
    expect(openingVideo.currentTime).toBe(0);
  });

  it("does not interrupt the opening segment during fast downward scrolling", () => {
    let frameCallback: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallback = callback;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ScrollBlinkHero />);
    const hero = screen.getByTestId("scroll-blink-hero");
    const closingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="closing"]');
    const openingVideo = hero.querySelector<HTMLVideoElement>('[data-blink-video="opening"]');
    if (!closingVideo || !openingVideo) throw new Error("Expected hero videos to render.");
    const closingPlay = vi.spyOn(closingVideo, "play").mockResolvedValue();
    const openingPlay = vi.spyOn(openingVideo, "play").mockResolvedValue();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 1000 });
    Object.defineProperty(hero, "offsetHeight", { configurable: true, value: 1600 });
    Object.defineProperty(closingVideo, "duration", { configurable: true, value: 2 });
    Object.defineProperty(openingVideo, "duration", { configurable: true, value: 2 });

    let top = -600;
    hero.getBoundingClientRect = () =>
      ({
        bottom: top + 1600,
        height: 1600,
        left: 0,
        right: 1000,
        top,
        width: 1000,
        x: 0,
        y: top,
        toJSON: () => undefined,
      }) as DOMRect;

    act(() => {
      closingVideo.dispatchEvent(new Event("loadedmetadata"));
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
      closingVideo.currentTime = 1.98;
      closingVideo.dispatchEvent(new Event("timeupdate"));
    });

    top = -300;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });
    expect(closingPlay).toHaveBeenCalledTimes(1);
    expect(openingPlay).toHaveBeenCalledTimes(1);

    act(() => {
      openingVideo.currentTime = 1.2;
      top = -600;
      window.dispatchEvent(new Event("scroll"));
      frameCallback?.(0);
    });

    expect(openingVideo.currentTime).toBe(1.2);
    expect(closingPlay).toHaveBeenCalledTimes(1);
    expect(openingPlay).toHaveBeenCalledTimes(1);
  });
});
