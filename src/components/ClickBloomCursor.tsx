import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createBloomPetals } from "../lib/clickBloom";

type PointerPosition = {
  x: number;
  y: number;
};

type BloomBurst = {
  id: number;
  x: number;
  y: number;
  theme: CursorTheme;
};

type BloomVisibility = "visible" | "hidden";
type CursorTheme = "default" | "home";

const PETAL_PATHS = [
  "M49.18,16.49c-.63-11.28-12.04-18.87-22.61-14.63-5.92,2.34-10.08,8.29-10.39,14.63-.06-4.3,1.76-8.58,4.79-11.62C25.53.13,33-1.31,39.04,1.25c6.02,2.45,10.26,8.72,10.15,15.23h0Z",
  "M21.59,12.57C10.66,9.68-.08,18.18.68,29.55c.39,6.35,4.77,12.15,10.71,14.41-4.11-1.27-7.62-4.32-9.57-8.14C-1.27,30.01-.33,22.46,3.96,17.51c4.19-4.97,11.47-7.06,17.62-4.94h0Z",
  "M9.33,37.6c-6.12,9.5-1.36,22.34,9.69,25.13,6.16,1.59,13.03-.78,17.01-5.73-2.47,3.51-6.46,5.91-10.7,6.59-6.47,1.15-13.36-2.08-16.74-7.7-3.43-5.52-3.17-13.09.74-18.29h0Z",
  "M29.36,56.99c7.14,8.76,20.83,8.19,26.89-1.45,3.41-5.37,3.28-12.63-.19-17.95,2.58,3.44,3.62,7.97,2.96,12.22-.91,6.51-6.11,12.06-12.49,13.54-6.31,1.56-13.43-1.03-17.16-6.36h0Z",
  "M53.98,43.94c10.54-4.09,14.23-17.28,6.93-26.03-4.05-4.9-11-7.03-17.13-5.36,4.07-1.39,8.7-.98,12.53.96,5.91,2.88,9.59,9.54,9.02,16.07-.47,6.49-5.13,12.46-11.35,14.36h0Z",
];

const BLOOM_ANIMATION_DURATION_MS = 520;
const BLOOM_BURST_LIFETIME_MS = 660;
const CURSOR_REAPPEAR_DELAY_MS = BLOOM_ANIMATION_DURATION_MS;
const HOME_GRADIENT_ID = "click-bloom-home-gradient";

function getCursorThemeAtPoint(x: number, y: number): CursorTheme {
  const elementAtPoint = typeof document.elementFromPoint === "function" ? document.elementFromPoint(x, y) : null;
  return elementAtPoint?.closest(".entry-screen") ? "home" : "default";
}

function HomeCursorGradient() {
  return (
    <defs>
      <linearGradient id={HOME_GRADIENT_ID} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="63.82">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#d7f0ff" />
      </linearGradient>
    </defs>
  );
}

export function ClickBloomCursor() {
  const petals = useMemo(() => createBloomPetals(), []);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const cursorThemeRef = useRef<CursorTheme>("default");
  const latestPointerRef = useRef<PointerPosition>({
    x: 0,
    y: 0,
  });
  const pointerFrameRef = useRef<number | null>(null);
  const hasPointerRef = useRef(false);
  const [hasPointer, setHasPointer] = useState(false);
  const [bursts, setBursts] = useState<BloomBurst[]>([]);
  const [cursorVisibility, setCursorVisibility] = useState<BloomVisibility>("visible");
  const [cursorTheme, setCursorTheme] = useState<CursorTheme>("default");

  function applyPointerStyles() {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const pointer = latestPointerRef.current;
    cursor.style.left = `${pointer.x}px`;
    cursor.style.top = `${pointer.y}px`;
  }

  function schedulePointerStyleUpdate() {
    if (pointerFrameRef.current !== null) return;

    pointerFrameRef.current = window.requestAnimationFrame(() => {
      pointerFrameRef.current = null;
      applyPointerStyles();
    });
  }

  function updatePointerPosition(x: number, y: number) {
    const nextTheme = getCursorThemeAtPoint(x, y);
    cursorThemeRef.current = nextTheme;
    setCursorTheme((currentTheme) => (currentTheme === nextTheme ? currentTheme : nextTheme));
    latestPointerRef.current = {
      x,
      y,
    };

    if (!hasPointerRef.current) {
      hasPointerRef.current = true;
      setHasPointer(true);
    }

    schedulePointerStyleUpdate();
  }

  useEffect(() => {
    hasPointerRef.current = hasPointer;
    if (hasPointer) {
      applyPointerStyles();
    }
  }, [hasPointer]);

  useEffect(() => {
    let nextBurstId = 0;
    let cursorTimer: number | undefined;

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      updatePointerPosition(event.clientX, event.clientY);
      if (!cursorTimer) {
        setCursorVisibility("visible");
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType === "touch" || event.button !== 0) return;

      const id = nextBurstId;
      nextBurstId += 1;
      updatePointerPosition(event.clientX, event.clientY);
      setCursorVisibility("hidden");
      if (cursorTimer) window.clearTimeout(cursorTimer);
      cursorTimer = window.setTimeout(() => {
        setCursorVisibility("visible");
        cursorTimer = undefined;
      }, CURSOR_REAPPEAR_DELAY_MS);
      setBursts((current) => [...current, { id, x: event.clientX, y: event.clientY, theme: cursorThemeRef.current }]);
      window.setTimeout(() => {
        setBursts((current) => current.filter((burst) => burst.id !== id));
      }, BLOOM_BURST_LIFETIME_MS);
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      if (cursorTimer) window.clearTimeout(cursorTimer);
      if (pointerFrameRef.current !== null) {
        window.cancelAnimationFrame(pointerFrameRef.current);
        pointerFrameRef.current = null;
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const renderPointer = latestPointerRef.current;

  return (
    <div className="click-bloom-layer" aria-hidden="true">
      {hasPointer ? (
        <span
          ref={cursorRef}
          className={[
            "click-bloom-cursor",
            cursorVisibility === "hidden" ? "hidden" : "",
            cursorTheme === "home" ? "home-theme" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={
            {
              left: renderPointer.x,
              top: renderPointer.y,
            } as CSSProperties
          }
        >
          <svg className="click-bloom-cursor-outline" viewBox="0 0 65.39 63.82">
            <HomeCursorGradient />
            {PETAL_PATHS.map((path) => (
              <path d={path} key={path} />
            ))}
          </svg>
        </span>
      ) : null}

      {bursts.map((burst) => (
        <span
          className={["click-bloom-orbit", burst.theme === "home" ? "home-theme" : ""].filter(Boolean).join(" ")}
          key={burst.id}
          style={
            {
              left: burst.x,
              top: burst.y,
              "--bloom-orbit": `${petals[0].orbit}deg`,
              "--bloom-delay": `${petals[0].delay}ms`,
            } as CSSProperties
          }
        >
          {PETAL_PATHS.map((path, index) => (
            <svg
              className="click-bloom-burst-petal"
              key={`${burst.id}-${index}`}
              viewBox="0 0 65.39 63.82"
              style={
                {
                  "--bloom-dx": `${petals[index].dx}px`,
                  "--bloom-dy": `${petals[index].dy}px`,
                } as CSSProperties
              }
            >
              <HomeCursorGradient />
              <path d={path} />
            </svg>
          ))}
        </span>
      ))}
    </div>
  );
}
