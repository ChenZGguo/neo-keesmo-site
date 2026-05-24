import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const EXPECTED_OFFICIAL_LINKS = {
  taobaoUrl:
    "https://neoyxyj.tmall.com/?ali_refid=a3_420434_1006:1679656049:H:EQzQlY5o%2FnrpwmACfXBp3w%3D%3D:a8aecd1a70f7db4d6d371d9ed63a72e7&ali_trackid=282_a8aecd1a70f7db4d6d371d9ed63a72e7&spm=a21n57.1.1.1&pisk=gramhj43WooXc8pP-dufqoL0e7S-qqgscRLtBVHN4YkWkckOcRmgB8iakqFYEAyLIfUYWPqWSWN_ksgOGqNj5VWdpwQgGSgskOGikr0r4XFy3fkN24WvaVbRpwQLZiljW7WLXcv2RXGp7Voq30-rFfvw0cyZ4blZUElwufJPZfMr7ElZ7U8rGjvwQmyaa_csUAuZ7RuPZfMrQVuZ_cxsK-wLz9asOg_Zb2UoimDUZMTwS28K0vrrUFW_rjvILSkk7FDXCya3ZSBDR73bkJcLHa80KSrUQkyPrEm7074iAP9VaVoZFD44QK-qtqDmYroy9F3qbu4okrW6A7Fo3D082g6xXq20AviVVTwgZxeao0JceAELwrouLTLuCcq4nbuF44xyYtfy5b5Tzhts0bGopNlCc54GrgAhZ_xCzmlSGaflZhts0bGop_fkY3oqNj_l.&mm_sceneid=1_0_3662323754_0",
  jdUrl:
    "https://mall.jd.com/index-1000082882.html?from=pc&spmTag=YTAyMTkuYjAwMjM1Ni5jMDAwMDcyMTAua2V5d29yZF9lbnRlciU0MDE3Nzk2Mjc4MDg3NDElMjMxNzY0ODQ0NjMxMjAwMTcyNzY5MjY2MSUyMzY0OTc1MjE3NSUyQ2EwMjQwLmIwMDI0OTMuYzAwMDA0MDI3LjIlMjNlbnRlcl9zaG9wJTQwMTc3OTYyNzgxMzUyMSUyMzE3NjQ4NDQ2MzEyMDAxNzI3NjkyNjYxJTIzMzMzMjQzODEy",
  xiaohongshuUrl:
    "https://www.xiaohongshu.com/user/profile/55877658a75c955b2d03cff4?xsec_token=ABQMaLp7duLSoVxfXurRxQb853ytbwIDZrac6sR7j56p0%3D&xsec_source=pc_search",
};

describe("App", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("ends at the try-on page without rendering the contact footer", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<App />);

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    expect(document.title).toBe("NEO keesmo");
    expect(favicon).toHaveAttribute("type", "image/svg+xml");
    expect(favicon?.href).toContain("data:image/svg+xml");
    expect(screen.getByLabelText("美瞳试戴")).toBeInTheDocument();
    expect(screen.queryByText("Luma Iris")).not.toBeInTheDocument();
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
  });

  it("uses the official account links on the contact reveal page", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<App />);
    fireEvent(window, new CustomEvent("neo:open-contact"));

    expect(screen.getByRole("link", { name: "淘宝/天猫旗舰店" })).toHaveAttribute(
      "href",
      EXPECTED_OFFICIAL_LINKS.taobaoUrl,
    );
    expect(screen.getByRole("link", { name: "京东旗舰店" })).toHaveAttribute("href", EXPECTED_OFFICIAL_LINKS.jdUrl);
    expect(screen.getByRole("link", { name: "小红书官号" })).toHaveAttribute(
      "href",
      EXPECTED_OFFICIAL_LINKS.xiaohongshuUrl,
    );
  });
});
