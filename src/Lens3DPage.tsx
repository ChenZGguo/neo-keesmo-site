import { ExternalLink, Pause, Play, RotateCcw } from "lucide-react";
import type { PointerEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type LensVariant = {
  id: string;
  name: string;
  description: string;
  limbal: string;
  iris: string;
  accent: string;
  glow: string;
};

const variants: LensVariant[] = [
  {
    id: "mist-gray",
    name: "雾感灰绿",
    description: "参考图的灰绿外圈、浅金放射纹和柔焦点阵边缘。",
    limbal: "#1c3438",
    iris: "#84aeb0",
    accent: "#d7c46f",
    glow: "#e7faf4",
  },
  {
    id: "daily-brown",
    name: "日常榛棕",
    description: "暖棕内圈加低对比放射纹，更接近日常通勤款。",
    limbal: "#3f2f27",
    iris: "#a5794e",
    accent: "#ead18f",
    glow: "#fff4dc",
  },
  {
    id: "ice-blue",
    name: "冷调蓝灰",
    description: "偏冷蓝灰环和银白高光，适合海报视觉展示。",
    limbal: "#172c44",
    iris: "#6f9cc2",
    accent: "#d5eff7",
    glow: "#eefaff",
  },
];

function createLensGeometry(innerRadius: number, outerRadius: number, curveDepth: number) {
  const radialSegments = 44;
  const angularSegments = 192;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let rIndex = 0; rIndex <= radialSegments; rIndex += 1) {
    const t = rIndex / radialSegments;
    const radius = innerRadius + (outerRadius - innerRadius) * t;
    const normalized = radius / outerRadius;
    const z = curveDepth * (1 - normalized * normalized);

    for (let aIndex = 0; aIndex <= angularSegments; aIndex += 1) {
      const angle = (aIndex / angularSegments) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      positions.push(x, y, z);
      uvs.push(0.5 + x / (outerRadius * 2), 0.5 + y / (outerRadius * 2));
    }
  }

  const stride = angularSegments + 1;
  for (let rIndex = 0; rIndex < radialSegments; rIndex += 1) {
    for (let aIndex = 0; aIndex < angularSegments; aIndex += 1) {
      const a = rIndex * stride + aIndex;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createPatternTexture(variant: LensVariant) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  const center = size / 2;
  const outer = size * 0.47;
  const pupil = size * 0.14;

  ctx.clearRect(0, 0, size, size);

  const irisGradient = ctx.createRadialGradient(center, center, pupil, center, center, outer);
  irisGradient.addColorStop(0, "rgba(255,255,255,0)");
  irisGradient.addColorStop(0.16, `${variant.glow}dd`);
  irisGradient.addColorStop(0.42, `${variant.iris}e8`);
  irisGradient.addColorStop(0.73, `${variant.iris}cc`);
  irisGradient.addColorStop(0.92, `${variant.limbal}ef`);
  irisGradient.addColorStop(1, `${variant.limbal}00`);
  ctx.fillStyle = irisGradient;
  ctx.beginPath();
  ctx.arc(center, center, outer, 0, Math.PI * 2);
  ctx.arc(center, center, pupil, 0, Math.PI * 2, true);
  ctx.fill("evenodd");

  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < 148; i += 1) {
    const angle = (i / 148) * Math.PI * 2;
    const length = outer * (0.34 + Math.random() * 0.5);
    const start = pupil * (1.2 + Math.random() * 0.6);
    ctx.strokeStyle = i % 5 === 0 ? `${variant.accent}8a` : "rgba(255,255,255,0.18)";
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(center + Math.cos(angle) * start, center + Math.sin(angle) * start);
    ctx.lineTo(center + Math.cos(angle) * length, center + Math.sin(angle) * length);
    ctx.stroke();
  }

  for (let ring = 0; ring < 5; ring += 1) {
    const dots = 190 + ring * 36;
    const radius = outer * (0.74 + ring * 0.045);
    const dotSize = 2.4 + ring * 0.9;
    for (let i = 0; i < dots; i += 1) {
      const jitter = (Math.random() - 0.5) * 0.035;
      const angle = (i / dots) * Math.PI * 2 + jitter;
      const alpha = 0.12 + ring * 0.09;
      ctx.fillStyle = ring > 2 ? `${variant.limbal}${Math.floor(alpha * 255).toString(16)}` : "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius, dotSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const innerGlow = ctx.createRadialGradient(center, center, pupil * 0.6, center, center, pupil * 2.8);
  innerGlow.addColorStop(0, "rgba(255,255,255,0)");
  innerGlow.addColorStop(0.55, `${variant.accent}8c`);
  innerGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = innerGlow;
  ctx.beginPath();
  ctx.arc(center, center, pupil * 2.8, 0, Math.PI * 2);
  ctx.arc(center, center, pupil * 0.82, 0, Math.PI * 2, true);
  ctx.fill("evenodd");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function createHighlightTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(255,255,255,0.74)";
  ctx.lineCap = "round";
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.ellipse(size * 0.35, size * 0.31, size * 0.19, size * 0.055, -0.72, Math.PI * 0.92, Math.PI * 1.52);
  ctx.stroke();
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.ellipse(size * 0.29, size * 0.39, size * 0.12, size * 0.035, -0.75, Math.PI * 0.92, Math.PI * 1.46);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.beginPath();
  ctx.arc(size * 0.69, size * 0.34, 25, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function disposeMaterial(material: THREE.Material) {
  Object.values(material).forEach((value: unknown) => {
    if (value instanceof THREE.Texture) value.dispose();
  });
  material.dispose();
}

function LensViewport({
  variant,
  opacity,
  curvature,
  spinning,
}: {
  variant: LensVariant;
  opacity: number;
  curvature: number;
  spinning: boolean;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const spinningRef = useRef(spinning);
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    group: THREE.Group;
    clearLens: THREE.Mesh;
    patternLens: THREE.Mesh;
    raf: number;
  } | null>(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, rx: -0.46, ry: 0.42 });

  useEffect(() => {
    spinningRef.current = spinning;
  }, [spinning]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 7.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.rotation.set(dragRef.current.rx, dragRef.current.ry, -0.1);
    scene.add(group);

    const clearMaterial = new THREE.MeshPhysicalMaterial({
      color: "#f7ffff",
      roughness: 0.08,
      metalness: 0,
      transmission: 0.72,
      transparent: true,
      opacity,
      thickness: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const patternMaterial = new THREE.MeshBasicMaterial({
      map: createPatternTexture(variant),
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const clearLens = new THREE.Mesh(createLensGeometry(0, 2.32, curvature), clearMaterial);
    const patternLens = new THREE.Mesh(createLensGeometry(0.62, 2.08, curvature + 0.03), patternMaterial);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(2.26, 0.035, 14, 192),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.36 }),
    );
    const highlight = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({
        map: createHighlightTexture(),
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
      }),
    );
    highlight.position.z = 0.18;

    group.add(clearLens, patternLens, rim, highlight);

    const ambient = new THREE.AmbientLight("#ffffff", 1.25);
    const key = new THREE.DirectionalLight("#ffffff", 1.9);
    key.position.set(3.4, 3.8, 5.6);
    scene.add(ambient, key);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const tick = () => {
      if (spinningRef.current && !dragRef.current.active) {
        group.rotation.y += 0.004;
        dragRef.current.ry = group.rotation.y;
      }
      renderer.render(scene, camera);
      sceneRef.current!.raf = window.requestAnimationFrame(tick);
    };

    sceneRef.current = { renderer, scene, camera, group, clearLens, patternLens, raf: 0 };
    resize();
    tick();

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(sceneRef.current?.raf ?? 0);
      host.removeChild(renderer.domElement);
      scene.traverse((object: THREE.Object3D) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(disposeMaterial);
        }
      });
      renderer.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;

    const material = state.patternLens.material as THREE.MeshBasicMaterial;
    material.map?.dispose();
    material.map = createPatternTexture(variant);
    material.needsUpdate = true;
  }, [variant]);

  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;

    const material = state.clearLens.material as THREE.MeshPhysicalMaterial;
    material.opacity = opacity;
    material.needsUpdate = true;
  }, [opacity]);

  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;

    state.clearLens.geometry.dispose();
    state.patternLens.geometry.dispose();
    state.clearLens.geometry = createLensGeometry(0, 2.32, curvature);
    state.patternLens.geometry = createLensGeometry(0.62, 2.08, curvature + 0.03);
  }, [curvature]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.x = event.clientX;
    dragRef.current.y = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const state = sceneRef.current;
    if (!state || !dragRef.current.active) return;

    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current.x = event.clientX;
    dragRef.current.y = event.clientY;
    dragRef.current.ry += dx * 0.008;
    dragRef.current.rx += dy * 0.008;
    dragRef.current.rx = Math.max(-1.1, Math.min(0.75, dragRef.current.rx));
    state.group.rotation.x = dragRef.current.rx;
    state.group.rotation.y = dragRef.current.ry;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <div
      className="lens-viewport"
      ref={hostRef}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="img"
      aria-label={`3D ${variant.name}美瞳镜片`}
    />
  );
}

export function Lens3DPage() {
  const [variantId, setVariantId] = useState(variants[0].id);
  const [opacity, setOpacity] = useState(0.38);
  const [curvature, setCurvature] = useState(0.42);
  const [spinning, setSpinning] = useState(true);
  const activeVariant = useMemo(
    () => variants.find((variant) => variant.id === variantId) ?? variants[0],
    [variantId],
  );

  return (
    <main className="lens-page">
      <header className="topbar lens-topbar">
        <a className="brand" href="/" aria-label="返回 Luma Iris 首页">
          <span>Luma</span>
          <strong>Iris 3D Lens</strong>
        </a>
        <a className="provider-pill" href="/" aria-label="返回试戴页">
          返回试戴页
        </a>
      </header>

      <section className="lens-hero">
        <div className="lens-scene">
          <LensViewport variant={activeVariant} opacity={opacity} curvature={curvature} spinning={spinning} />
        </div>

        <aside className="lens-controls-panel">
          <p className="eyebrow">3D color lens prototype</p>
          <h1>网页里的 3D 美瞳</h1>
          <p>
            这个版本没有外部模型依赖：镜片是透明弧面几何，花纹是实时生成的点阵、放射纹和柔焦环。
            鼠标或手指可拖拽旋转，用来验证电商详情页、海报首屏或款式展示的视觉方向。
          </p>

          <div className="lens-variant-list" aria-label="选择美瞳款式">
            {variants.map((variant) => (
              <button
                className={variant.id === activeVariant.id ? "lens-variant active" : "lens-variant"}
                key={variant.id}
                onClick={() => setVariantId(variant.id)}
                type="button"
              >
                <span
                  className="lens-mini"
                  style={{
                    background: `radial-gradient(circle, #fff 0 18%, ${variant.accent} 19% 31%, ${variant.iris} 32% 68%, ${variant.limbal} 69% 100%)`,
                  }}
                />
                <strong>{variant.name}</strong>
                <small>{variant.description}</small>
              </button>
            ))}
          </div>

          <label className="control">
            <span>
              镜片透明度 <output>{Math.round(opacity * 100)}%</output>
            </span>
            <input
              min="0.18"
              max="0.72"
              step="0.01"
              type="range"
              value={opacity}
              onChange={(event) => setOpacity(Number(event.target.value))}
            />
          </label>

          <label className="control">
            <span>
              弧面曲率 <output>{curvature.toFixed(2)}</output>
            </span>
            <input
              min="0.16"
              max="0.72"
              step="0.01"
              type="range"
              value={curvature}
              onChange={(event) => setCurvature(Number(event.target.value))}
            />
          </label>

          <div className="lens-actions">
            <button type="button" onClick={() => setSpinning((value) => !value)}>
              {spinning ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              {spinning ? "暂停旋转" : "继续旋转"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpacity(0.38);
                setCurvature(0.42);
                setVariantId(variants[0].id);
              }}
            >
              <RotateCcw size={18} aria-hidden="true" />
              重置
            </button>
          </div>

          <a className="model-link" href="https://sketchfab.com/search?features=downloadable&q=contact%20lens&type=models" target="_blank" rel="noreferrer">
            <ExternalLink size={18} aria-hidden="true" />
            搜索可下载 Contact Lens 模型
          </a>
        </aside>
      </section>
    </main>
  );
}
