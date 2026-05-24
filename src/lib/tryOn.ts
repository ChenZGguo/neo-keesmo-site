import type { CSSProperties } from "react";

export type Lens = {
  id: string;
  name: string;
  tone: string;
  color: string;
  description: string;
};

export type LensControl = {
  x: number;
  y: number;
  size: number;
  opacity: number;
};

export type LensWheelPlacement = CSSProperties & {
  "--wheel-offset": string;
  "--wheel-x": string;
  "--wheel-scale": string;
  "--wheel-opacity": string;
  "--wheel-z": number;
};

const lensWheelSlots = {
  "-2": { x: 49, y: -292, scale: 0.74, opacity: "0.5" },
  "-1": { x: -7, y: -163, scale: 0.94, opacity: "1" },
  "0": { x: 0, y: 0, scale: 1.04, opacity: "1" },
  "1": { x: 81, y: 154, scale: 0.94, opacity: "1" },
  "2": { x: 198, y: 243, scale: 0.74, opacity: "0.5" },
} as const;

function toDesignViewportWidth(value: number) {
  return `${Number((value / 19.2).toFixed(3))}vw`;
}

export const lenses: Lens[] = [
  {
    id: "brown-ring",
    name: "小棕环",
    tone: "自然放大",
    color: "#9b6b45",
    description: "清透棕色外环，保留日常妆面的柔和感。",
  },
  {
    id: "black-ring",
    name: "小黑环",
    tone: "清透玻璃感",
    color: "#4b4037",
    description: "低饱和黑灰外圈，增强瞳孔边界与清澈感。",
  },
  {
    id: "diamond-blue",
    name: "碎钻蓝环",
    tone: "清透玻璃海",
    color: "#7f8f99",
    description: "蓝灰颗粒外环，适合清冷感与近景妆面。",
  },
  {
    id: "sweet-mist-brown",
    name: "甜雾棕环",
    tone: "甜雾感",
    color: "#b59a86",
    description: "雾面棕灰层次，适合柔焦甜感妆容。",
  },
  {
    id: "champagne-gold",
    name: "香槟金环",
    tone: "灵动闪光",
    color: "#c9a66a",
    description: "柔金颗粒叠加浅棕外环，适合灵动闪光妆面。",
  },
];

export function findLens(id: string): Lens {
  return lenses.find((lens) => lens.id === id) ?? lenses[0];
}

export function getLensWheelPlacement(index: number, selectedIndex: number): LensWheelPlacement {
  const distance = index - selectedIndex;
  const distanceFromActive = Math.abs(distance);

  if (distanceFromActive > 2) {
    const hiddenY = distance < 0 ? -380 : 340;
    const hiddenX = distance < 0 ? 72 : 250;

    return {
      "--wheel-offset": toDesignViewportWidth(hiddenY),
      "--wheel-x": toDesignViewportWidth(hiddenX),
      "--wheel-scale": "0.72",
      "--wheel-opacity": "0",
      "--wheel-z": 0,
    };
  }

  const slot = lensWheelSlots[String(distance) as keyof typeof lensWheelSlots];

  return {
    "--wheel-offset": toDesignViewportWidth(slot.y),
    "--wheel-x": toDesignViewportWidth(slot.x),
    "--wheel-scale": String(slot.scale),
    "--wheel-opacity": slot.opacity,
    "--wheel-z": 10 - distanceFromActive,
  };
}

export function buildLensOverlayStyle(lens: Lens, control: LensControl): CSSProperties {
  return {
    left: `${control.x}%`,
    top: `${control.y}%`,
    width: `${control.size}%`,
    aspectRatio: "1 / 1",
    opacity: control.opacity,
    borderRadius: "999px",
    transform: "translate(-50%, -50%)",
    background: [
      "radial-gradient(circle at 50% 50%, transparent 0 22%, rgba(18, 19, 20, 0.22) 23% 28%, transparent 29%)",
      `radial-gradient(circle at 50% 50%, ${lens.color} 0 42%, rgba(255,255,255,0.22) 43% 54%, ${lens.color} 55% 72%, rgba(20,20,20,0.24) 73% 100%)`,
    ].join(", "),
    boxShadow: `0 0 0 1px color-mix(in srgb, ${lens.color} 70%, #111 30%), inset 0 0 12px rgba(255,255,255,0.42)`,
    mixBlendMode: "multiply",
    pointerEvents: "none",
    position: "absolute",
  };
}
