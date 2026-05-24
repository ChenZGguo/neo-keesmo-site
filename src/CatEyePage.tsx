import { useEffect, useRef, type RefObject } from "react";

type PointerState = {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

function createSourcePlate(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  ctx.fillStyle = "#e9e3d7";
  ctx.fillRect(0, 0, width, height);

  const centerX = width * 0.5;
  const centerY = height * 0.52;
  const dash = Math.max(4, width * 0.009);

  ctx.save();
  ctx.setLineDash([dash, dash * 0.8]);
  ctx.lineWidth = Math.max(1, width * 0.0018);
  ctx.strokeStyle = "rgba(40, 41, 37, 0.62)";

  ctx.beginPath();
  ctx.moveTo(centerX, height * 0.13);
  ctx.lineTo(centerX, height * 0.88);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.08, centerY - height * 0.055);
  ctx.bezierCurveTo(width * 0.31, centerY - height * 0.025, width * 0.64, centerY - height * 0.02, width * 0.92, centerY - height * 0.07);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.08, centerY + height * 0.17);
  ctx.bezierCurveTo(width * 0.33, centerY + height * 0.23, width * 0.62, centerY + height * 0.19, width * 0.92, centerY + height * 0.15);
  ctx.stroke();
  ctx.restore();

  ctx.font = `${Math.floor(height * 0.1)}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(69, 67, 42, 0.88)";
  ctx.fillText("0°", centerX, height * 0.21);

  ctx.save();
  ctx.font = `${Math.floor(height * 0.48)}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = "#5d5a37";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("n", centerX, centerY + height * 0.03);
  ctx.restore();

  ctx.save();
  ctx.translate(centerX + width * 0.55, centerY - height * 0.01);
  ctx.rotate(-0.03);
  ctx.scale(0.82, 1.08);
  ctx.font = `italic ${Math.floor(height * 0.43)}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = "rgba(75, 72, 44, 0.8)";
  ctx.fillText("n", 0, 0);
  ctx.restore();

  return ctx.getImageData(0, 0, width, height);
}

function sampleChannel(source: ImageData, x: number, y: number, channel: 0 | 1 | 2) {
  const px = Math.round(clamp(x, 0, source.width - 1));
  const py = Math.round(clamp(y, 0, source.height - 1));
  return source.data[(py * source.width + px) * 4 + channel];
}

function renderCatEye(ctx: CanvasRenderingContext2D, source: ImageData, pointer: PointerState) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const output = ctx.createImageData(width, height);
  const dest = output.data;
  const cx = width * 0.5;
  const cy = height * 0.51;
  const lensW = width * 0.88;
  const lensH = height * 0.82;
  const sxScale = source.width / width;
  const syScale = source.height / height;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const nx = (x - cx) / (lensW * 0.5);
      const ny = (y - cy) / (lensH * 0.5);
      const radius = nx * nx + ny * ny;
      const distance = Math.sqrt(radius);
      const aperture = 1 - smoothstep(0.88, 1.08, distance);
      const inside = aperture > 0;

      if (!inside) {
        const halo = Math.max(0, 1 - (distance - 1.04) * 3.2);
        dest[index] = 1 + halo * 11;
        dest[index + 1] = 1 + halo * 11;
        dest[index + 2] = 1 + halo * 10;
        dest[index + 3] = 255;
        continue;
      }

      const edge = smoothstep(0.76, 1.02, distance);
      const depressionX = 0.015 + radius * 0.16;
      const depressionY = 0.008 + radius * 0.105;
      const tiltShiftX = -pointer.x * width * 0.14;
      const tiltShiftY = -pointer.y * height * 0.06;
      const linearShearX = -pointer.x * (y - cy) * 0.095;
      const linearShearY = pointer.y * (x - cx) * 0.032;
      const pinchX = -nx * radius * width * 0.01;
      const baseX = cx + (x - cx) * (1 + depressionX) + tiltShiftX + linearShearX + pinchX;
      const baseY = cy + (y - cy) * (1 + depressionY) + tiltShiftY + linearShearY;
      const aberration = (0.75 + edge * 6.6 + Math.abs(pointer.x) * 1.2) * (0.18 + radius);
      const sourceX = baseX * sxScale;
      const sourceY = baseY * syScale;
      const caX = nx * aberration * sxScale;
      const caY = ny * aberration * syScale * 0.28;
      const vignette = (1 - edge * 0.18) * (0.72 + aperture * 0.28);
      const outside = 2 + aperture * 7;

      dest[index] = sampleChannel(source, sourceX + caX, sourceY + caY, 0) * vignette * aperture + outside * (1 - aperture);
      dest[index + 1] =
        sampleChannel(source, sourceX - caX * 0.22, sourceY, 1) * (vignette + edge * 0.02) * aperture + outside * (1 - aperture);
      dest[index + 2] = sampleChannel(source, sourceX - caX, sourceY - caY, 2) * vignette * aperture + outside * (1 - aperture);
      dest[index + 3] = 255;
    }
  }

  ctx.putImageData(output, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glintX = cx + pointer.x * width * 0.18;
  const glintY = cy - lensH * 0.45 + pointer.y * height * 0.06;
  const glint = ctx.createLinearGradient(glintX - width * 0.06, glintY, glintX + width * 0.05, glintY + height * 0.16);
  glint.addColorStop(0, "rgba(255,255,255,0)");
  glint.addColorStop(0.48, "rgba(255,255,255,0.22)");
  glint.addColorStop(1, "rgba(255,255,255,0)");
  ctx.strokeStyle = glint;
  ctx.lineWidth = width * 0.01;
  ctx.beginPath();
  ctx.moveTo(glintX - width * 0.055, glintY - height * 0.035);
  ctx.bezierCurveTo(glintX - width * 0.035, glintY + height * 0.02, glintX + width * 0.035, glintY + height * 0.08, glintX + width * 0.07, glintY + height * 0.18);
  ctx.stroke();
  ctx.restore();

}

function useCatEyeRenderer(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = canvas?.parentElement;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const params = new URLSearchParams(window.location.search);
    const initialX = clamp(Number(params.get("x") ?? 0) || 0, -1, 1);
    const initialY = clamp(Number(params.get("y") ?? 0) || 0, -1, 1);
    const pointer: PointerState = { x: initialX, y: initialY, targetX: initialX, targetY: initialY };
    let source = createSourcePlate(720, 900);
    let raf = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio, 1);
      const width = Math.max(360, Math.round(rect.width * dpr));
      const height = Math.max(450, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      source = createSourcePlate(width, height);
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = clamp(((clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      pointer.targetY = clamp(((clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    };

    const animate = (time: number) => {
      const delta = Math.min(48, time - lastTime);
      lastTime = time;
      const response = 1 - Math.exp(-delta / 42);
      pointer.x += (pointer.targetX - pointer.x) * response;
      pointer.y += (pointer.targetY - pointer.y) * response;
      renderCatEye(ctx, source, pointer);
      raf = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (event: PointerEvent) => updatePointer(event.clientX, event.clientY);
    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    wrapper.addEventListener("pointermove", onPointerMove);
    wrapper.addEventListener("pointerleave", onPointerLeave);
    resize();
    raf = window.requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      wrapper.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(raf);
    };
  }, [canvasRef]);
}

export function CatEyePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useCatEyeRenderer(canvasRef);

  return (
    <main className="cat-page">
      <section className="cat-stage" aria-label="猫眼折射交互原型">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="cat-overlay">
          <div className="cat-topline">
            <a href="/" aria-label="返回试戴页">
              Luma Iris
            </a>
            <span>cat-eye distortion prototype</span>
            <span>move pointer</span>
          </div>
          <div className="cat-caption">
            <p>视觉拆解</p>
            <h1>猫眼折射、边缘色散、视角偏转</h1>
            <span>Canvas pixel remap / RGB split / pointer-driven parallax</span>
          </div>
        </div>
      </section>
    </main>
  );
}
