export type BloomPetal = {
  id: number;
  dx: number;
  dy: number;
  orbit: number;
  delay: number;
};

type PetalDirection = {
  x: number;
  y: number;
  offsetY?: number;
};

const PETAL_DIRECTIONS = [
  { x: 0, y: -1 },
  { x: -1, y: -0.15, offsetY: 0 },
  { x: -0.72, y: 0.78 },
  { x: 0.72, y: 0.78 },
  { x: 1, y: -0.15, offsetY: 0 },
];
const BLOOM_ASPECT = {
  x: 1,
  y: 1,
};
const BLOOM_ORBIT_DEGREES = 1080;

export function createBloomPetals(distance = 27): BloomPetal[] {
  return PETAL_DIRECTIONS.map((direction, index) => {
    const unit = normalize(direction);

    return {
      id: index,
      dx: round(unit.x * distance * BLOOM_ASPECT.x),
      dy: round(unit.y * distance * BLOOM_ASPECT.y + (direction.offsetY ?? 0)),
      orbit: BLOOM_ORBIT_DEGREES,
      delay: 0,
    };
  });
}

function normalize(direction: PetalDirection): PetalDirection {
  const length = Math.hypot(direction.x, direction.y);
  return {
    x: direction.x / length,
    y: direction.y / length,
  };
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
