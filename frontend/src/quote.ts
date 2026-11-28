export const layouts = {
  rectangle: { label: 'Rectangle', width: 96, height: 30 },
  l: { label: 'L-shape', width: 120, height: 84 },
  u: { label: 'U-shape', width: 120, height: 84 },
} as const;

export const materials = { Granite: 65, Quartz: 82, Marble: 100 };
export const profiles = { Eased: 0, Bevel: 15, Bullnose: 22, Ogee: 32 };
export const sinks = { None: 0, 'Drop-in': 125, Undermount: 210 };
export const cornerRate = 45;
export const cornerRadius = 3;

export interface Design {
  shape: keyof typeof layouts;
  width: number;
  height: number;
  depth: number;
  profile: keyof typeof profiles;
  sink: keyof typeof sinks;
  finished: number[];
  rounded: number[];
}

export type Point = [number, number];

export function layoutDesign(shape: Design['shape'], current?: Design): Design {
  const { width, height } = layouts[shape];
  return {
    shape, width, height, depth: 25.5,
    profile: current?.profile ?? 'Bevel',
    sink: current?.sink ?? 'Undermount',
    finished: shape === 'rectangle' ? [1, 2, 3] : shape === 'l' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6],
    rounded: [],
  };
}

export function readDesign(json?: string | null): Design {
  if (json) {
    try {
      const d = JSON.parse(json) as Design;
      if (d && Object.hasOwn(layouts, d.shape) && Object.hasOwn(profiles, d.profile) &&
          Object.hasOwn(sinks, d.sink) && [d.width, d.height, d.depth].every(Number.isFinite) &&
          Array.isArray(d.finished) && Array.isArray(d.rounded)) return d;
    } catch {
      return layoutDesign('l');
    }
  }
  return layoutDesign('l');
}

export function issue({ shape, width, height, depth }: Design) {
  if ([width, height].some(v => !Number.isFinite(v) || v < 12 || v > 360) ||
      (shape !== 'rectangle' && (!Number.isFinite(depth) || depth < 12 || depth > 360))) {
    return 'Enter dimensions between 12 and 360 inches.';
  }
  if (shape !== 'rectangle' && (height - depth < 6 || width - depth * (shape === 'u' ? 2 : 1) < 6)) {
    return 'Leave at least 6 inches beyond the run depth for each return and the opening.';
  }
  return '';
}

export function outline({ shape, width: w, height: h, depth: d }: Design): Point[] {
  if (shape === 'rectangle') return [[0, 0], [w, 0], [w, h], [0, h]];
  if (shape === 'l') return [[0, 0], [w, 0], [w, d], [d, d], [d, h], [0, h]];
  return [[0, 0], [w, 0], [w, h], [w - d, h], [w - d, d], [d, d], [d, h], [0, h]];
}

export function geometry(design: Design) {
  const points = outline(design);
  const edges = points.map((start, index) => {
    const end = points[(index + 1) % points.length];
    return { start, end, length: distance(start, end), index };
  });
  const corners = edges.map(({ start: point, end }, index) => {
    const before = edges.at(index - 1)!.start;
    const cross = (point[0] - before[0]) * (end[1] - point[1]) - (point[1] - before[1]) * (end[0] - point[0]);
    return { point, index, outside: cross > 0 };
  });
  const rounded = corners.filter(c => c.outside && design.rounded.includes(c.index));
  const area = edges.reduce((sum, { start: a, end: b }) => sum + a[0] * b[1] - b[0] * a[1], 0) / 2;
  const areaFeet = (area - rounded.length * cornerRadius ** 2 * (1 - Math.PI / 4)) / 144;
  const edgeFeet = edges.filter(e => design.finished.includes(e.index)).reduce((sum, e) => sum + e.length, 0) / 12;
  return { edges, corners, rounded, areaFeet, edgeFeet };
}

export function distance(a: Point, b: Point) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

export function toward(a: Point, b: Point, amount: number): Point {
  const ratio = amount / distance(a, b);
  return [a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio];
}

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format;
export const measure = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format;
export const lineAmount = (quantity: number, rate: number) => Math.round(quantity * rate * 100) / 100;