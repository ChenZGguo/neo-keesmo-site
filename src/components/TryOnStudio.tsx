import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { renderLocalLensTryOn } from "../lib/localTryOn";
import { findLens, getLensWheelPlacement, lenses, type Lens } from "../lib/tryOn";
import logoUrl from "../../neo/试试NEO.png";
import step1Url from "../../neo/step1.png";
import step2Url from "../../neo/step2.png";
import tryBackgroundUrl from "../../neo/试戴页背景v2.png";
import blackDescriptionUrl from "../../neo/小黑环说明.png";
import brownDescriptionUrl from "../../neo/小棕环说明.png";
import blueDescriptionUrl from "../../neo/碎钻蓝环说明.png";
import mistDescriptionUrl from "../../neo/甜雾棕环说明.png";
import goldDescriptionUrl from "../../neo/香槟金环说明.png";
import samplePortraitUrl from "../../neo/图片视频/ChatGPT Image 2026年5月15日 16_21_00.png";
import blackRingUrl from "../../neo/图片视频/美瞳圆形mask/小黑环.png";
import brownRingUrl from "../../neo/图片视频/美瞳圆形mask/小棕环.png";
import blueRingUrl from "../../neo/图片视频/美瞳圆形mask/碎钻蓝环.png";
import mistRingUrl from "../../neo/图片视频/美瞳圆形mask/甜雾棕环.png";
import goldRingUrl from "../../neo/图片视频/美瞳圆形mask/香槟金环.png";
import blackRingTransparentUrl from "../../neo/图片视频/美瞳圆形mask/小黑环_透明.png";
import brownRingTransparentUrl from "../../neo/图片视频/美瞳圆形mask/小棕环_透明.png";
import blueRingTransparentUrl from "../../neo/图片视频/美瞳圆形mask/碎钻蓝环_透明.png";
import mistRingTransparentUrl from "../../neo/图片视频/美瞳圆形mask/甜雾棕环_透明.png";
import goldRingTransparentUrl from "../../neo/图片视频/美瞳圆形mask/香槟金环_透明.png";

const PERFECT_CORP_TRY_ON_ENDPOINT = "/api/try-on/perfect-corp";
const TRY_ON_INTENSITY = 70;
const LENS_FEEDBACK_DURATION_MS = 460;
const ENABLE_AI_TRY_ON = true;
const MOCK_TRY_ON_DELAY_MS = 2800;
const BOW_LOADING_PATH =
  "M171.72,9.09c-15.31-10.13-34.5-11.9-51.29-4.77-8.93,3.71-16.63,10-22.35,17.74-5.73-7.74-13.42-14.02-22.35-17.74C58.93-2.81,39.75-1.04,24.44,9.09,9.14,19.21,0,36.16,0,54.44v.03c0,18.28,9.13,35.23,24.43,45.35,15.31,10.13,34.5,11.9,51.33,4.75,2.58-1.07,5.05-2.36,7.41-3.84l-55.42,89.03,9.22,5.64,61.12-107.77,61.12,107.77,9.22-5.64-55.42-89.03c2.36,1.47,4.83,2.77,7.41,3.84,16.83,7.16,36.02,5.38,51.33-4.75,15.3-10.12,24.43-27.07,24.43-45.35v-.03c0-18.27-9.14-35.23-24.44-45.35ZM57.23,100.73c-23.62,0-43.09-17.7-45.92-40.56-.01-.1-.03-.21-.04-.31-.04-.35-.08-.7-.11-1.05-.06-.61-.1-1.21-.14-1.83,0-.12-.01-.25-.02-.37-.03-.69-.05-1.39-.05-2.09,0,0,0-.05,0-.07,0,0,0,0,0,0,0,0,0,0,0,0h0c0-.69.02-1.36.05-2.04,0-.19.02-.39.03-.58.03-.53.07-1.06.12-1.59C13.28,26.65,33.09,8.17,57.23,8.17c15.39,0,29.02,7.52,37.43,19.08-4.7,8.07-7.4,17.3-7.4,26.66v.54s0,.55,0,.55c0,9.36,2.7,18.58,7.4,26.66-8.41,11.56-22.04,19.08-37.43,19.08ZM98.08,32.69c3.46,6.49,5.43,13.89,5.43,21.76s-1.97,15.27-5.43,21.76c-3.46-6.49-5.43-13.89-5.43-21.76s1.97-15.27,5.43-21.76ZM185.21,54.52c0,.7-.02,1.4-.05,2.09,0,.12-.01.25-.02.37-.03.61-.08,1.22-.14,1.83-.03.35-.07.7-.11,1.05-.01.1-.03.21-.04.31-2.82,22.86-22.29,40.56-45.92,40.56-15.39,0-29.02-7.52-37.43-19.08,4.7-8.07,7.4-17.29,7.4-26.66v-.55s0-.54,0-.54c0-9.36-2.69-18.58-7.39-26.66,8.41-11.56,22.04-19.08,37.43-19.08,24.14,0,43.95,18.48,46.08,42.06.05.53.09,1.06.12,1.59.01.19.02.39.03.58.03.68.05,1.35.05,2.03h0s0,0,0,0c0,0,0,0,0,0,0,.02,0,.07,0,.07Z";

const lensArtworkById: Record<string, string> = {
  "brown-ring": brownRingUrl,
  "black-ring": blackRingUrl,
  "diamond-blue": blueRingUrl,
  "sweet-mist-brown": mistRingUrl,
  "champagne-gold": goldRingUrl,
};

const lensAiReferenceById: Record<string, string> = {
  "brown-ring": brownRingTransparentUrl,
  "black-ring": blackRingTransparentUrl,
  "diamond-blue": blueRingTransparentUrl,
  "sweet-mist-brown": mistRingTransparentUrl,
  "champagne-gold": goldRingTransparentUrl,
};

const lensDescriptionById: Record<string, string> = {
  "brown-ring": brownDescriptionUrl,
  "black-ring": blackDescriptionUrl,
  "diamond-blue": blueDescriptionUrl,
  "sweet-mist-brown": mistDescriptionUrl,
  "champagne-gold": goldDescriptionUrl,
};

function readBlobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function BowLoadingIndicator() {
  return (
    <span className="try-loading-overlay" role="status" aria-label="生图加载中">
      <svg className="try-bow-loader" viewBox="0 0 196.15 195.39" aria-hidden="true">
        <path className="try-bow-base" d={BOW_LOADING_PATH} />
      </svg>
    </span>
  );
}

export function TryOnStudio() {
  const [selectedLensId, setSelectedLensId] = useState(lenses[2].id);
  const [previewImageUrl, setPreviewImageUrl] = useState("");
  const [generatedImageUrl, setGeneratedImageUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [feedbackLensId, setFeedbackLensId] = useState("");
  const [tryOnStatus, setTryOnStatus] = useState("请先上传照片，再选择美瞳生成试戴效果。");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const wheelTrackRef = useRef<HTMLDivElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const mockTryOnTimerRef = useRef<number | null>(null);
  const lensImageDataUrlCacheRef = useRef(new Map<string, string>());
  const selectedLens = useMemo(() => findLens(selectedLensId), [selectedLensId]);
  const selectedLensDescriptionUrl = lensDescriptionById[selectedLens.id];
  const displayedImageUrl = generatedImageUrl || previewImageUrl || samplePortraitUrl;
  const selectedLensIndex = useMemo(
    () => Math.max(0, lenses.findIndex((lens) => lens.id === selectedLensId)),
    [selectedLensId],
  );

  function handleUpload(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const image = String(reader.result);
      setPreviewImageUrl(image);
      setGeneratedImageUrl("");
      setTryOnStatus("照片已上传，选择美瞳后开始生成。");
    };
    reader.readAsDataURL(file);
  }

  const triggerLensFeedback = useCallback((lensId: string) => {
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }

    setFeedbackLensId(lensId);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackLensId("");
      feedbackTimerRef.current = null;
    }, LENS_FEEDBACK_DURATION_MS);
  }, []);

  const requestPerfectCorpTryOn = useCallback(
    async (lens: Lens) => {
      if (!previewImageUrl) {
        setTryOnStatus("请先上传照片，再选择美瞳生成试戴效果。");
        return;
      }

      setIsGenerating(true);
      setTryOnStatus(`${lens.name} 试戴生成中。`);

      if (!ENABLE_AI_TRY_ON) {
        await new Promise<void>((resolve) => {
          mockTryOnTimerRef.current = window.setTimeout(() => {
            mockTryOnTimerRef.current = null;
            resolve();
          }, MOCK_TRY_ON_DELAY_MS);
        });
        setTryOnStatus(`${lens.name} 动画测试完成。`);
        setIsGenerating(false);
        return;
      }

      try {
        let lensImageDataUrl = lensImageDataUrlCacheRef.current.get(lens.id);
        if (!lensImageDataUrl) {
          const lensImageResponse = await fetch(lensAiReferenceById[lens.id]);
          if (!lensImageResponse.ok) {
            throw new Error(`Failed to load lens artwork: ${lens.id}`);
          }

          lensImageDataUrl = await readBlobAsDataUrl(await lensImageResponse.blob());
          lensImageDataUrlCacheRef.current.set(lens.id, lensImageDataUrl);
        }

        const response = await fetch(PERFECT_CORP_TRY_ON_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            imageDataUrl: previewImageUrl,
            lensImageDataUrl,
            lensColor: lens.color,
            intensity: TRY_ON_INTENSITY,
          }),
        });
        const payload = (await response.json().catch(() => null)) as { resultImageUrl?: string; error?: string } | null;

        if (!response.ok) {
          throw new Error(payload?.error ?? "Perfect Corp try-on request failed");
        }

        if (!payload?.resultImageUrl) {
          throw new Error("Perfect Corp did not return a result image");
        }

        setGeneratedImageUrl(payload.resultImageUrl);
        setTryOnStatus(`${lens.name} 试戴完成。`);
      } catch {
        try {
          setTryOnStatus("云端试戴失败，正在使用本地试戴效果。");
          const localResultImageUrl = await renderLocalLensTryOn(previewImageUrl, lens);
          setGeneratedImageUrl(localResultImageUrl);
          setTryOnStatus(`${lens.name} 本地试戴完成。`);
        } catch {
          setTryOnStatus("试戴生成失败，请稍后重试。");
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [previewImageUrl],
  );

  const chooseLens = useCallback((lens: Lens) => {
    if (isGenerating) return;

    setSelectedLensId(lens.id);
    triggerLensFeedback(lens.id);
    void requestPerfectCorpTryOn(lens);
  }, [isGenerating, requestPerfectCorpTryOn, triggerLensFeedback]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (mockTryOnTimerRef.current) {
        window.clearTimeout(mockTryOnTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const wheelTrack = wheelTrackRef.current;
    if (!wheelTrack) return;

    function handleWheel(event: WheelEvent) {
      if (Math.abs(event.deltaY) < 8) return;
      event.preventDefault();
      event.stopPropagation();
      if (isGenerating) return;

      setSelectedLensId((currentLensId) => {
        const currentIndex = Math.max(0, lenses.findIndex((lens) => lens.id === currentLensId));
        const nextIndex = Math.min(lenses.length - 1, Math.max(0, currentIndex + (event.deltaY > 0 ? 1 : -1)));
        return lenses[nextIndex]?.id ?? currentLensId;
      });
    }

    wheelTrack.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      wheelTrack.removeEventListener("wheel", handleWheel);
    };
  }, [isGenerating]);

  return (
    <div
      className="try-design-stage"
      aria-label="美瞳试戴"
      style={{ "--try-background-image": `url("${tryBackgroundUrl}")` } as CSSProperties}
    >
      <img className="try-logo" src={logoUrl} alt="试试 NEO" />
      <img className="try-step-one" src={step1Url} alt="step1 上传清晰正面照" />
      <img className="try-step-two" src={step2Url} alt="step2 选择一款美瞳，看看它上眼的样子" />
      <img className="try-lens-description" src={selectedLensDescriptionUrl} alt={`${selectedLens.name}说明`} />

      <div className={isGenerating ? "try-lens-wheel is-generating" : "try-lens-wheel"}>
        <div className="try-lens-wheel-track" aria-disabled={isGenerating} aria-label="美瞳滚轮" ref={wheelTrackRef}>
          {lenses.map((lens, index) => (
            <button
              aria-label={`${lens.name} ${lens.tone}`}
              aria-pressed={lens.id === selectedLensId}
              className={[
                "try-lens-wheel-item",
                lens.id === selectedLensId ? "active" : "",
                lens.id === feedbackLensId ? "is-feedback" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={isGenerating}
              key={lens.id}
              style={getLensWheelPlacement(index, selectedLensIndex) as CSSProperties}
              type="button"
              onClick={() => chooseLens(lens)}
            >
              <img src={lensArtworkById[lens.id]} alt="" />
            </button>
          ))}
        </div>
      </div>

      <button
        className={isGenerating ? "try-photo-orb is-loading" : "try-photo-orb"}
        type="button"
        aria-label="上传正脸照片"
        onClick={() => fileInputRef.current?.click()}
        style={{ "--try-photo-image": `url("${displayedImageUrl}")` } as CSSProperties}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          disabled={isGenerating}
          onChange={(event) => handleUpload(event.target.files?.[0])}
        />
        <span className="try-photo-soft-edge" aria-hidden="true" />
        <span
          className="try-photo-image"
          role="img"
          aria-label={generatedImageUrl ? "AI试戴结果预览" : previewImageUrl ? "已上传照片预览" : "上传照片区域预览"}
        />
        {isGenerating ? <BowLoadingIndicator /> : null}
      </button>
      <p className="try-on-status" aria-live="polite">
        {tryOnStatus}
      </p>
    </div>
  );
}
