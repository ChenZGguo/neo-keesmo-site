import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ContactReveal } from "./ContactReveal";

function setScrollState({ scrollY, innerHeight, scrollHeight }: { scrollY: number; innerHeight: number; scrollHeight: number }) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: scrollY });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: innerHeight });
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: scrollHeight });
}

describe("ContactReveal", () => {
  afterEach(() => {
    cleanup();
  });

  it("slides up only after the user wheels down at the bottom of the page", () => {
    setScrollState({ scrollY: 400, innerHeight: 800, scrollHeight: 1800 });

    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);

    const reveal = screen.getByTestId("contact-reveal");
    expect(reveal).not.toHaveClass("is-open");

    fireEvent.wheel(window, { deltaY: 120 });
    expect(reveal).not.toHaveClass("is-open");

    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    fireEvent.wheel(window, { deltaY: 120 });
    expect(reveal).toHaveClass("is-open");
  });

  it("does not slide up from wheel events that belong to the try-on lens wheel", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);

    const lensWheel = document.createElement("div");
    lensWheel.className = "try-lens-wheel";
    document.body.appendChild(lensWheel);

    fireEvent.wheel(lensWheel, { deltaY: 120, bubbles: true });

    expect(screen.getByTestId("contact-reveal")).not.toHaveClass("is-open");
  });

  it("opens when the home contact navigation dispatches the contact reveal event", () => {
    setScrollState({ scrollY: 0, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);

    const reveal = screen.getByTestId("contact-reveal");
    expect(reveal).not.toHaveClass("is-open");

    fireEvent(window, new CustomEvent("neo:open-contact"));

    expect(reveal).toHaveClass("is-open");
  });

  it("closes when the user clicks the empty contact backdrop but keeps official links interactive", () => {
    setScrollState({ scrollY: 0, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);

    const reveal = screen.getByTestId("contact-reveal");
    fireEvent(window, new CustomEvent("neo:open-contact"));
    expect(reveal).toHaveClass("is-open");

    fireEvent.click(screen.getByRole("link", { name: "淘宝/天猫旗舰店" }));
    expect(reveal).toHaveClass("is-open");

    fireEvent.click(reveal);
    expect(reveal).not.toHaveClass("is-open");
  });

  it("renders the exported contact copy and three lens links", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);
    fireEvent.wheel(window, { deltaY: 120 });

    expect(screen.getByTestId("contact-reveal").style.getPropertyValue("--contact-gradient-image")).toContain("url(");
    expect(screen.getByLabelText("更多上眼效果、妆容灵感与购买信息，欢迎前往")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "淘宝/天猫旗舰店" })).toHaveAttribute("href", "https://taobao.example");
    expect(screen.getByRole("link", { name: "京东旗舰店" })).toHaveAttribute("href", "https://jd.example");
    expect(screen.getByRole("link", { name: "小红书官号" })).toHaveAttribute("href", "https://xhs.example");
  });

  it("aligns every official lens icon and label on shared design baselines", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);
    fireEvent.wheel(window, { deltaY: 120 });

    const links = [
      screen.getByRole("link", { name: "淘宝/天猫旗舰店" }),
      screen.getByRole("link", { name: "京东旗舰店" }),
      screen.getByRole("link", { name: "小红书官号" }),
    ];

    links.forEach((link) => {
      expect(link).toHaveStyle({
        "--contact-icon-size": `${(129 / 1920) * 100}vw`,
        "--contact-icon-y": "0vh",
        "--contact-label-y": `${(150 / 1080) * 100}vh`,
        "--contact-arrow-width": `${(112 / 1920) * 100}vw`,
      });
      expect(link.querySelector(".contact-lens-link-arrow")).toBeInTheDocument();
    });
  });

  it("can offset only the lens artwork without moving the labels", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);
    fireEvent.wheel(window, { deltaY: 120 });

    const taobaoLink = screen.getByRole("link", { name: "淘宝/天猫旗舰店" });
    expect(taobaoLink).toHaveStyle({
      "--contact-icon-x": `${(11 / 1920) * 100}vw`,
      "--contact-label-x": "0vw",
    });
  });

  it("keeps the floating copy lower bound adjustable", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);
    fireEvent.wheel(window, { deltaY: 120 });

    expect(screen.getByAltText("更多")).toHaveStyle({
      "--contact-float-lower-shift": "-10px",
    });
  });

  it("keeps the floating copy speed adjustable", () => {
    setScrollState({ scrollY: 1000, innerHeight: 800, scrollHeight: 1800 });
    render(<ContactReveal jdUrl="https://jd.example" taobaoUrl="https://taobao.example" xiaohongshuUrl="https://xhs.example" />);
    fireEvent.wheel(window, { deltaY: 120 });

    expect(screen.getByAltText("更多")).toHaveStyle({
      "--contact-float-duration": "4.14s",
    });
  });
});
