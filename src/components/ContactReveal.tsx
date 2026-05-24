import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import gradientUrl from "../../neo/联系页ui元素/neo网站联系页白色渐变.png";
import moreUrl from "../../neo/联系页ui元素/更多.png";
import purchaseUrl from "../../neo/联系页ui元素/购买信息.png";
import welcomeUrl from "../../neo/联系页ui元素/欢迎.png";
import jdLabelUrl from "../../neo/联系页ui元素/京东旗舰店.png";
import beforeUrl from "../../neo/联系页ui元素/前.png";
import eyeEffectUrl from "../../neo/联系页ui元素/上眼效果.png";
import taobaoLabelUrl from "../../neo/联系页ui元素/淘宝_天猫旗舰店.png";
import mistLensUrl from "../../neo/联系页ui元素/甜雾棕环.png";
import mistLensBlurUrl from "../../neo/联系页ui元素/甜雾棕环模糊.png";
import towardUrl from "../../neo/联系页ui元素/往.png";
import blackLensUrl from "../../neo/联系页ui元素/小黑环.png";
import blackLensBlurUrl from "../../neo/联系页ui元素/小黑环模糊.png";
import xiaohongshuLabelUrl from "../../neo/联系页ui元素/小红书官号.png";
import brownLensUrl from "../../neo/联系页ui元素/小棕环.png";
import brownLensBlurUrl from "../../neo/联系页ui元素/小棕环模糊.png";
import shape18Url from "../../neo/联系页ui元素/形状 18.png";
import shape19Url from "../../neo/联系页ui元素/形状 19.png";
import shape20Url from "../../neo/联系页ui元素/形状 20.png";
import shape21Url from "../../neo/联系页ui元素/形状 21.png";
import shape22Url from "../../neo/联系页ui元素/形状 22.png";
import shape23Url from "../../neo/联系页ui元素/形状 23.png";
import shape24Url from "../../neo/联系页ui元素/形状 24.png";
import shape25Url from "../../neo/联系页ui元素/形状 25.png";
import shape26Url from "../../neo/联系页ui元素/形状 26.png";
import shape27Url from "../../neo/联系页ui元素/形状 27.png";
import makeupUrl from "../../neo/联系页ui元素/妆容灵感.png";

type ContactRevealProps = {
  jdUrl: string;
  taobaoUrl: string;
  xiaohongshuUrl: string;
};

type FloatingAsset = {
  src: string;
  alt: string;
  x: number;
  y: number;
  width: number;
  delay?: number;
  distance?: number;
  duration?: number;
};

type ContactLensLink = {
  href: string;
  label: string;
  labelSrc: string;
  clearSrc: string;
  blurredSrc: string;
  centerX: number;
  iconTop: number;
  iconSize: number;
  labelTop: number;
  labelWidth: number;
  arrowTop: number;
  arrowWidth: number;
  clearScale?: number;
};

const CONTACT_LENS_GROUP_X_OFFSET = 0;
const CONTACT_LENS_ICON_X_OFFSET = -3;
const CONTACT_COPY_LOWER_LIMIT_SHIFT = -10;
const CONTACT_COPY_FLOAT_SPEED_MULTIPLIER = 0.9;
const OPEN_CONTACT_EVENT = "neo:open-contact";

const bottomFloatingAssets: FloatingAsset[] = [
  { src: moreUrl, alt: "更多", x: 85, y: 956, width: 41, delay: 0, distance: 18, duration: 4.6 },
  { src: shape19Url, alt: "", x: 151, y: 965, width: 21, delay: -0.9, distance: 23, duration: 5.2 },
  { src: eyeEffectUrl, alt: "上眼效果", x: 195, y: 956, width: 85, delay: -1.4, distance: 19, duration: 4.9 },
  { src: shape21Url, alt: "", x: 305, y: 965, width: 20, delay: -2.2, distance: 25, duration: 5.5 },
  { src: shape20Url, alt: "", x: 283, y: 991, width: 19, delay: -0.4, distance: 19, duration: 4.5 },
  { src: makeupUrl, alt: "妆容灵感", x: 388, y: 1006, width: 86, delay: -1.8, distance: 22, duration: 5.7 },
  { src: shape22Url, alt: "", x: 454, y: 963, width: 19, delay: -0.7, distance: 21, duration: 5.1 },
  { src: shape23Url, alt: "", x: 548, y: 1016, width: 15, delay: -2.6, distance: 17, duration: 4.4 },
  { src: purchaseUrl, alt: "购买信息", x: 586, y: 956, width: 85, delay: -2.9, distance: 18, duration: 4.8 },
  { src: shape24Url, alt: "", x: 690, y: 1017, width: 15, delay: -1.1, distance: 23, duration: 5.4 },
  { src: shape25Url, alt: "", x: 797, y: 980, width: 12, delay: -2.1, distance: 20, duration: 4.7 },
  { src: welcomeUrl, alt: "欢迎", x: 824, y: 1006, width: 43, delay: -0.3, distance: 21, duration: 5.6 },
  { src: shape26Url, alt: "", x: 920, y: 1001, width: 27, delay: -1.6, distance: 19, duration: 5.0 },
  { src: beforeUrl, alt: "前", x: 1045, y: 956, width: 20, delay: -2.4, distance: 20, duration: 4.6 },
  { src: shape27Url, alt: "", x: 1138, y: 961, width: 18, delay: -0.8, distance: 22, duration: 5.3 },
  { src: towardUrl, alt: "往", x: 1232, y: 956, width: 21, delay: -1.9, distance: 18, duration: 4.9 },
];

const contactLensLinks: ContactLensLink[] = [
  {
    href: "",
    label: "淘宝/天猫旗舰店",
    labelSrc: taobaoLabelUrl,
    clearSrc: brownLensUrl,
    blurredSrc: brownLensBlurUrl,
    centerX: 1386.5 + CONTACT_LENS_GROUP_X_OFFSET,
    iconTop: 858,
    iconSize: 129,
    labelTop: 1008,
    labelWidth: 157,
    arrowTop: 861,
    arrowWidth: 112,
  },
  {
    href: "",
    label: "京东旗舰店",
    labelSrc: jdLabelUrl,
    clearSrc: blackLensUrl,
    blurredSrc: blackLensBlurUrl,
    centerX: 1586.5 + CONTACT_LENS_GROUP_X_OFFSET,
    iconTop: 858,
    iconSize: 129,
    labelTop: 1008,
    labelWidth: 107,
    arrowTop: 861,
    arrowWidth: 112,
  },
  {
    href: "",
    label: "小红书官号",
    labelSrc: xiaohongshuLabelUrl,
    clearSrc: mistLensUrl,
    blurredSrc: mistLensBlurUrl,
    centerX: 1771.5 + CONTACT_LENS_GROUP_X_OFFSET,
    iconTop: 858,
    iconSize: 129,
    labelTop: 1008,
    labelWidth: 107,
    arrowTop: 861,
    arrowWidth: 112,
  },
];

function contactLensLinkStyle(link: ContactLensLink): CSSProperties {
  const iconLeft = link.centerX - link.iconSize / 2 + CONTACT_LENS_ICON_X_OFFSET;
  const labelLeft = link.centerX - link.labelWidth / 2;
  const arrowLeft = link.centerX - link.arrowWidth / 2;
  const arrowHeight = (94 / 113) * link.arrowWidth;
  const labelHeight = 25;
  const hitLeft = Math.min(iconLeft, labelLeft, arrowLeft);
  const hitTop = Math.min(link.iconTop, link.arrowTop, link.labelTop);
  const hitRight = Math.max(iconLeft + link.iconSize, labelLeft + link.labelWidth, arrowLeft + link.arrowWidth);
  const hitBottom = Math.max(link.iconTop + link.iconSize, link.arrowTop + arrowHeight, link.labelTop + labelHeight);

  return {
    "--contact-x": `${(hitLeft / 1920) * 100}vw`,
    "--contact-y": `${(hitTop / 1080) * 100}vh`,
    "--contact-width": `${((hitRight - hitLeft) / 1920) * 100}vw`,
    "--contact-height": `${((hitBottom - hitTop) / 1080) * 100}vh`,
    "--contact-icon-x": `${((iconLeft - hitLeft) / 1920) * 100}vw`,
    "--contact-icon-y": `${((link.iconTop - hitTop) / 1080) * 100}vh`,
    "--contact-icon-size": `${(link.iconSize / 1920) * 100}vw`,
    "--contact-arrow-x": `${((arrowLeft - hitLeft) / 1920) * 100}vw`,
    "--contact-arrow-y": `${((link.arrowTop - hitTop) / 1080) * 100}vh`,
    "--contact-arrow-width": `${(link.arrowWidth / 1920) * 100}vw`,
    "--contact-label-x": `${((labelLeft - hitLeft) / 1920) * 100}vw`,
    "--contact-label-y": `${((link.labelTop - hitTop) / 1080) * 100}vh`,
    "--contact-label-width": `${(link.labelWidth / 1920) * 100}vw`,
    "--contact-clear-scale": link.clearScale ?? 0.89,
  } as CSSProperties;
}

function atDocumentBottom() {
  const documentElement = document.documentElement;
  return window.scrollY + window.innerHeight >= documentElement.scrollHeight - 8;
}

function wheelStartedInsideLensWheel(event: WheelEvent) {
  return event.target instanceof Element && Boolean(event.target.closest(".try-lens-wheel"));
}

export function ContactReveal({ jdUrl, taobaoUrl, xiaohongshuUrl }: ContactRevealProps) {
  const [isOpen, setIsOpen] = useState(false);
  const linkUrls = [taobaoUrl, jdUrl, xiaohongshuUrl];

  function handleBackdropClick(event: MouseEvent<HTMLElement>) {
    if (event.target === event.currentTarget) {
      setIsOpen(false);
    }
  }

  useEffect(() => {
    function handleOpenContact() {
      setIsOpen(true);
    }

    function handleWheel(event: WheelEvent) {
      if (event.defaultPrevented || wheelStartedInsideLensWheel(event)) return;

      if (!isOpen && event.deltaY > 8 && atDocumentBottom()) {
        event.preventDefault();
        setIsOpen(true);
        return;
      }

      if (isOpen && event.deltaY < -8) {
        event.preventDefault();
        setIsOpen(false);
      }
    }

    window.addEventListener(OPEN_CONTACT_EVENT, handleOpenContact);
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener(OPEN_CONTACT_EVENT, handleOpenContact);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [isOpen]);

  return (
    <section
      aria-hidden={!isOpen}
      aria-label="官方账号联系页"
      className={isOpen ? "contact-reveal is-open" : "contact-reveal"}
      data-testid="contact-reveal"
      id="contact"
      onClick={handleBackdropClick}
      style={{ "--contact-gradient-image": `url("${gradientUrl}")` } as CSSProperties}
    >
      <img className="contact-reveal-gradient" src={gradientUrl} alt="" />

      <div className="contact-floating-copy" aria-label="更多上眼效果、妆容灵感与购买信息，欢迎前往">
        {bottomFloatingAssets.map((asset) => (
          <img
            alt={asset.alt}
            className="contact-floating-copy-item"
            key={`${asset.src}-${asset.x}-${asset.y}`}
            src={asset.src}
            style={
              {
                "--contact-x": `${(asset.x / 1920) * 100}vw`,
                "--contact-y": `${(asset.y / 1080) * 100}vh`,
                "--contact-width": `${(asset.width / 1920) * 100}vw`,
                "--contact-float-distance": `${asset.distance ?? 20}px`,
                "--contact-float-lower-shift": `${CONTACT_COPY_LOWER_LIMIT_SHIFT}px`,
                "--contact-float-delay": `${asset.delay ?? 0}s`,
                "--contact-float-duration": `${(asset.duration ?? 5) * CONTACT_COPY_FLOAT_SPEED_MULTIPLIER}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <nav aria-label="官方账号入口" className="contact-lens-links">
        {contactLensLinks.map((link, index) => (
          <a
            aria-label={link.label}
            className="contact-lens-link"
            href={linkUrls[index]}
            key={link.label}
            rel="noreferrer"
            style={contactLensLinkStyle(link)}
            target="_blank"
          >
            <span className="contact-lens-link-art">
              <img className="contact-lens-link-blur" src={link.blurredSrc} alt="" />
              <img className="contact-lens-link-clear" src={link.clearSrc} alt="" />
            </span>
            <img className="contact-lens-link-arrow" src={shape18Url} alt="" />
            <img className="contact-lens-link-label" src={link.labelSrc} alt="" />
          </a>
        ))}
      </nav>
    </section>
  );
}
