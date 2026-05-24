import { useEffect } from "react";
import { ClickBloomCursor } from "./components/ClickBloomCursor";
import { ContactReveal } from "./components/ContactReveal";
import { ScrollBlinkHero } from "./components/ScrollBlinkHero";
import { TryOnStudio } from "./components/TryOnStudio";
import neoKeesmoLogoSvg from "../neo/SVG/neokeesmologo.svg?raw";

const officialLinks = {
  jdUrl:
    "https://mall.jd.com/index-1000082882.html?from=pc&spmTag=YTAyMTkuYjAwMjM1Ni5jMDAwMDcyMTAua2V5d29yZF9lbnRlciU0MDE3Nzk2Mjc4MDg3NDElMjMxNzY0ODQ0NjMxMjAwMTcyNzY5MjY2MSUyMzY0OTc1MjE3NSUyQ2EwMjQwLmIwMDI0OTMuYzAwMDA0MDI3LjIlMjNlbnRlcl9zaG9wJTQwMTc3OTYyNzgxMzUyMSUyMzE3NjQ4NDQ2MzEyMDAxNzI3NjkyNjYxJTIzMzMzMjQzODEy",
  taobaoUrl:
    "https://neoyxyj.tmall.com/?ali_refid=a3_420434_1006:1679656049:H:EQzQlY5o%2FnrpwmACfXBp3w%3D%3D:a8aecd1a70f7db4d6d371d9ed63a72e7&ali_trackid=282_a8aecd1a70f7db4d6d371d9ed63a72e7&spm=a21n57.1.1.1&pisk=gramhj43WooXc8pP-dufqoL0e7S-qqgscRLtBVHN4YkWkckOcRmgB8iakqFYEAyLIfUYWPqWSWN_ksgOGqNj5VWdpwQgGSgskOGikr0r4XFy3fkN24WvaVbRpwQLZiljW7WLXcv2RXGp7Voq30-rFfvw0cyZ4blZUElwufJPZfMr7ElZ7U8rGjvwQmyaa_csUAuZ7RuPZfMrQVuZ_cxsK-wLz9asOg_Zb2UoimDUZMTwS28K0vrrUFW_rjvILSkk7FDXCya3ZSBDR73bkJcLHa80KSrUQkyPrEm7074iAP9VaVoZFD44QK-qtqDmYroy9F3qbu4okrW6A7Fo3D082g6xXq20AviVVTwgZxeao0JceAELwrouLTLuCcq4nbuF44xyYtfy5b5Tzhts0bGopNlCc54GrgAhZ_xCzmlSGaflZhts0bGop_fkY3oqNj_l.&mm_sceneid=1_0_3662323754_0",
  xiaohongshuUrl:
    "https://www.xiaohongshu.com/user/profile/55877658a75c955b2d03cff4?xsec_token=ABQMaLp7duLSoVxfXurRxQb853ytbwIDZrac6sR7j56p0%3D&xsec_source=pc_search",
};

const PAGE_TITLE = "NEO keesmo";
const BRAND_COLOR = "#522705";

function buildThemedSvgDataUrl(svg: string) {
  const themedSvg = svg.replace(/<svg\b([^>]*)>/, `<svg$1><style>path{fill:${BRAND_COLOR};}</style>`);
  return `data:image/svg+xml,${encodeURIComponent(themedSvg)}`;
}

export function App() {
  useEffect(() => {
    document.title = PAGE_TITLE;

    let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }

    favicon.type = "image/svg+xml";
    favicon.href = buildThemedSvgDataUrl(neoKeesmoLogoSvg);
  }, []);

  return (
    <main className="brand-site">
      <ClickBloomCursor />
      <ScrollBlinkHero />

      <section className="try-on-section" id="try-on">
        <TryOnStudio />
      </section>

      <ContactReveal {...officialLinks} />
    </main>
  );
}
