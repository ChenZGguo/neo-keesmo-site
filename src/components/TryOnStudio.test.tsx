import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderLocalLensTryOn } from "../lib/localTryOn";
import { TryOnStudio } from "./TryOnStudio";

vi.mock("../lib/localTryOn", () => ({
  renderLocalLensTryOn: vi.fn(),
}));

const renderLocalLensTryOnMock = vi.mocked(renderLocalLensTryOn);

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

async function uploadPhoto() {
  const uploadButton = screen.getByLabelText("上传正脸照片");
  const input = uploadButton.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("Upload input was not rendered");

  const file = new File(["face"], "face.png", { type: "image/png" });
  fireEvent.change(input, { target: { files: [file] } });

  await waitFor(() => {
    expect(screen.getByRole("img", { name: "已上传照片预览" })).toBeInTheDocument();
  });
}

describe("TryOnStudio", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("uses the v2 lens description artwork and does not request AI before a photo is uploaded", () => {
    const fetchSpy = vi.spyOn(window, "fetch");

    const { container } = render(<TryOnStudio />);

    expect(screen.getByLabelText("上传正脸照片")).toBeInTheDocument();
    expect(screen.getByLabelText("美瞳滚轮")).toBeInTheDocument();
    expect(screen.getByAltText("碎钻蓝环说明")).toBeInTheDocument();
    expect(container.querySelector(".try-feedback")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /小黑环/ }));

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByAltText("小黑环说明")).toBeInTheDocument();
    expect(screen.queryByText(/测试模式/)).not.toBeInTheDocument();
  });

  it("requests the Perfect Corp try-on after upload and shows loading until the result returns", async () => {
    const response = createDeferred<Response>();
    const fetchSpy = vi.spyOn(window, "fetch").mockImplementation((input) => {
      if (String(input) === "/api/try-on/perfect-corp") return response.promise;

      return Promise.resolve({
        ok: true,
        blob: async () => new Blob(["lens"], { type: "image/png" }),
      } as Response);
    });

    render(<TryOnStudio />);
    await uploadPhoto();

    const wheel = screen.getByLabelText("美瞳滚轮");
    const lensButton = screen.getByRole("button", { name: /小黑环/ });
    const uploadButton = screen.getByLabelText("上传正脸照片");
    fireEvent.click(lensButton);

    expect(screen.getByRole("status", { name: "生图加载中" })).toBeInTheDocument();

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        "/api/try-on/perfect-corp",
        expect.objectContaining({
          method: "POST",
        }),
      );
    });

    const referenceImageCall = fetchSpy.mock.calls.find(([input]) => decodeURIComponent(String(input)).includes("小黑环"));
    expect(decodeURIComponent(String(referenceImageCall?.[0]))).toContain("小黑环_透明.png");

    const apiCall = fetchSpy.mock.calls.find(([input]) => input === "/api/try-on/perfect-corp");
    const requestBody = JSON.parse(String(apiCall?.[1]?.body));
    expect(requestBody).toMatchObject({
      lensColor: "#4b4037",
      intensity: 70,
    });
    expect(requestBody.imageDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(requestBody.lensImageDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(uploadButton).toHaveClass("is-loading");
    expect(lensButton).toHaveClass("is-feedback");
    expect(lensButton).toBeDisabled();
    expect(wheel).toHaveAttribute("aria-disabled", "true");

    fireEvent.wheel(wheel, { deltaY: 120 });
    expect(screen.getByRole("button", { name: /小黑环/ })).toHaveAttribute("aria-pressed", "true");

    response.resolve({
      ok: true,
      json: async () => ({ resultImageUrl: "https://cdn.example/generated.png" }),
    } as Response);

    await waitFor(() => {
      expect(screen.getByLabelText("上传正脸照片").style.getPropertyValue("--try-photo-image")).toContain(
        "https://cdn.example/generated.png",
      );
      expect(screen.queryByRole("status", { name: "生图加载中" })).not.toBeInTheDocument();
      expect(uploadButton).not.toHaveClass("is-loading");
      expect(lensButton).not.toBeDisabled();
      expect(wheel).toHaveAttribute("aria-disabled", "false");
    });
  });

  it("falls back to local try-on when the Perfect Corp endpoint is unavailable", async () => {
    vi.spyOn(window, "fetch").mockImplementation((input) => {
      if (String(input) === "/api/try-on/perfect-corp") {
        return Promise.resolve({
          ok: false,
          json: async () => ({ error: "Not Found" }),
        } as Response);
      }

      return Promise.resolve({
        ok: true,
        blob: async () => new Blob(["lens"], { type: "image/png" }),
      } as Response);
    });
    renderLocalLensTryOnMock.mockResolvedValue("data:image/jpeg;base64,local-result");

    render(<TryOnStudio />);
    await uploadPhoto();

    fireEvent.click(screen.getByRole("button", { name: /小黑环/ }));

    await waitFor(() => {
      expect(renderLocalLensTryOnMock).toHaveBeenCalledWith(expect.stringMatching(/^data:image\/png;base64,/), expect.objectContaining({
        id: "black-ring",
      }));
      expect(screen.getByLabelText("上传正脸照片").style.getPropertyValue("--try-photo-image")).toContain(
        "data:image/jpeg;base64,local-result",
      );
      expect(screen.getByText("小黑环 本地试戴完成。")).toBeInTheDocument();
    });
  });

  it("changes lenses from the wheel without requesting document scrolling", () => {
    const scrollIntoViewSpy = vi.fn();
    Object.defineProperty(window.HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoViewSpy,
    });

    render(<TryOnStudio />);

    expect(screen.getAllByRole("button", { name: /碎钻蓝环/ }).at(-1)).toHaveAttribute("aria-pressed", "true");

    fireEvent.wheel(screen.getByLabelText("美瞳滚轮"), { deltaY: 120 });

    expect(screen.getByRole("button", { name: /甜雾棕环/ })).toHaveAttribute("aria-pressed", "true");
    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
  });
});
