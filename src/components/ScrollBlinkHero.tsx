import { useEffect, useRef, useState, type MouseEvent } from "react";
import homeLogoSvg from "../../neo/SVG/neokeesmologo.svg?raw";
import closingVideoUrl from "../../neo/图片视频/闭眼/闭眼-1(1).mp4";
import openingVideoUrl from "../../neo/图片视频/睁眼/睁眼-1(1).mp4";

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

type BlinkPhase = "open" | "closing" | "closed" | "opening";
type ActiveBlinkVideo = "closing" | "opening";

const SEGMENT_END_OFFSET_SECONDS = 0.04;
const OPEN_CONTACT_EVENT = "neo:open-contact";

function canSeekVideo(video: HTMLVideoElement | null): video is HTMLVideoElement {
  return Boolean(video && Number.isFinite(video.duration) && video.duration > 0);
}

function segmentEndTime(video: HTMLVideoElement) {
  return Math.max(video.duration - SEGMENT_END_OFFSET_SECONDS, 0);
}

function seekVideo(video: HTMLVideoElement, time: number) {
  if (Math.abs(video.currentTime - time) > 0.025) {
    video.currentTime = time;
  }
}

export function ScrollBlinkHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const closingVideoRef = useRef<HTMLVideoElement | null>(null);
  const openingVideoRef = useRef<HTMLVideoElement | null>(null);
  const blinkPhaseRef = useRef<BlinkPhase>("open");
  const lastProgressRef = useRef(0);
  const lastRawProgressRef = useRef(0);
  const lastScrollDirectionRef = useRef<"down" | "up">("down");
  const [activeVideo, setActiveVideo] = useState<ActiveBlinkVideo>("closing");

  function handleContactNavClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent(OPEN_CONTACT_EVENT));
  }

  useEffect(() => {
    let animationFrame = 0;

    function readScrollProgress() {
      const section = sectionRef.current;
      if (!section) return { progress: 0, rawProgress: 0 };
      const rect = section.getBoundingClientRect();
      const scrollRange = Math.max(section.offsetHeight - window.innerHeight, window.innerHeight * 0.45);
      const rawProgress = -rect.top / scrollRange;
      return { progress: clamp(rawProgress), rawProgress };
    }

    function resetToOpenEyes() {
      const closingVideo = closingVideoRef.current;
      const openingVideo = openingVideoRef.current;
      closingVideo?.pause();
      openingVideo?.pause();
      if (closingVideo) {
        seekVideo(closingVideo, 0);
      }
      setActiveVideo("closing");
      blinkPhaseRef.current = "open";
      lastProgressRef.current = 0;
      lastRawProgressRef.current = 0;
      lastScrollDirectionRef.current = "down";
    }

    function holdSegmentEnd(video: HTMLVideoElement, phase: Extract<BlinkPhase, "open" | "closed">) {
      video.pause();
      video.currentTime = segmentEndTime(video);
      blinkPhaseRef.current = phase;
      if (phase === "closed") {
        scheduleSync();
      }
    }

    function playSegment(phase: Extract<BlinkPhase, "closing" | "opening">) {
      const activeRef = phase === "closing" ? closingVideoRef : openingVideoRef;
      const inactiveVideo = phase === "closing" ? openingVideoRef.current : closingVideoRef.current;
      const video = activeRef.current;
      if (!canSeekVideo(video)) return;

      inactiveVideo?.pause();
      if (inactiveVideo && phase === "opening") {
        seekVideo(inactiveVideo, 0);
      }
      if (blinkPhaseRef.current !== phase) {
        seekVideo(video, 0);
      }
      setActiveVideo(phase);
      blinkPhaseRef.current = phase;
      video.playbackRate = 1;
      void video.play().catch(() => {
        blinkPhaseRef.current = phase === "closing" ? "open" : "closed";
      });
    }

    function syncVideoToScroll() {
      animationFrame = 0;
      const { progress, rawProgress } = readScrollProgress();
      const previousRawProgress = lastRawProgressRef.current;
      if (Math.abs(rawProgress - previousRawProgress) > 0.001) {
        lastScrollDirectionRef.current = rawProgress > previousRawProgress ? "down" : "up";
      }
      lastProgressRef.current = progress;
      lastRawProgressRef.current = rawProgress;

      if (blinkPhaseRef.current === "closing" || blinkPhaseRef.current === "opening") {
        return;
      }

      if (progress <= 0.02) {
        if (blinkPhaseRef.current === "closed" && lastScrollDirectionRef.current === "up") {
          playSegment("opening");
          return;
        }
        if (blinkPhaseRef.current === "open") {
          return;
        }
        resetToOpenEyes();
        return;
      }

      if (lastScrollDirectionRef.current === "down" && blinkPhaseRef.current !== "closed") {
        playSegment("closing");
      }
      if (lastScrollDirectionRef.current === "up" && blinkPhaseRef.current !== "open") {
        playSegment("opening");
      }
    }

    function scheduleSync() {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(syncVideoToScroll);
    }

    function handleClosingTimeUpdate() {
      const video = closingVideoRef.current;
      if (blinkPhaseRef.current !== "closing" || !canSeekVideo(video)) return;
      if (video.currentTime >= segmentEndTime(video)) {
        holdSegmentEnd(video, "closed");
      }
    }

    function handleOpeningTimeUpdate() {
      const video = openingVideoRef.current;
      if (blinkPhaseRef.current !== "opening" || !canSeekVideo(video)) return;
      if (video.currentTime >= segmentEndTime(video)) {
        holdSegmentEnd(video, "open");
      }
    }

    const closingVideo = closingVideoRef.current;
    const openingVideo = openingVideoRef.current;
    closingVideo?.addEventListener("loadedmetadata", resetToOpenEyes);
    closingVideo?.addEventListener("timeupdate", handleClosingTimeUpdate);
    closingVideo?.addEventListener("ended", handleClosingTimeUpdate);
    openingVideo?.addEventListener("timeupdate", handleOpeningTimeUpdate);
    openingVideo?.addEventListener("ended", handleOpeningTimeUpdate);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    syncVideoToScroll();

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      closingVideo?.removeEventListener("loadedmetadata", resetToOpenEyes);
      closingVideo?.removeEventListener("timeupdate", handleClosingTimeUpdate);
      closingVideo?.removeEventListener("ended", handleClosingTimeUpdate);
      openingVideo?.removeEventListener("timeupdate", handleOpeningTimeUpdate);
      openingVideo?.removeEventListener("ended", handleOpeningTimeUpdate);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, []);

  return (
    <section className="entry-screen scroll-blink-hero" aria-label="品牌进入页" data-testid="scroll-blink-hero" id="top" ref={sectionRef}>
      <div className="scroll-blink-video-shell">
        <video
          aria-hidden="true"
          className={activeVideo === "closing" ? "scroll-blink-video is-active" : "scroll-blink-video"}
          data-blink-video="closing"
          muted
          playsInline
          preload="auto"
          ref={closingVideoRef}
          src={closingVideoUrl}
        />
        <video
          aria-hidden="true"
          className={activeVideo === "opening" ? "scroll-blink-video is-active" : "scroll-blink-video"}
          data-blink-video="opening"
          muted
          playsInline
          preload="auto"
          ref={openingVideoRef}
          src={openingVideoUrl}
        />
      </div>
      <nav aria-label="首页导航" className="home-navigation" data-testid="home-navigation">
        <a href="#top">home</a>
        <a href="#try-on">try</a>
        <a href="#contact" onClick={handleContactNavClick}>
          contact
        </a>
      </nav>
      <a aria-label="NEO keesmo 首页" className="home-logo" href="#top">
        <span
          aria-label="NEO keesmo"
          className="home-logo-svg"
          dangerouslySetInnerHTML={{ __html: homeLogoSvg }}
          role="img"
        />
      </a>
    </section>
  );
}
