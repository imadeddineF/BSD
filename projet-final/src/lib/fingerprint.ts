export type GrayImage = { width: number; height: number; data: Uint8Array };
export type Match = { score: number; angle: number; x: number; y: number; size: number };
type Template = { angle: number; image: GrayImage };
type Position = { x: number; y: number; score: number };

const MAX_ANGLE = 60;
const ANGLE_STEP = 3;
const COARSE_STEP = 4;
const CANDIDATES = 100;

function createImage(width: number, height: number, pixel: (x: number, y: number) => number) {
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) data[y * width + x] = Math.round(pixel(x, y));
  }
  return { width, height, data };
}

// chaque pixel devient la moyenne d'un carré de 2 × 2
export function halve({ width, height, data }: GrayImage): GrayImage {
  return createImage(Math.floor(width / 2), Math.floor(height / 2), (x, y) => {
    const i = 2 * (y * width + x);
    return (data[i] + data[i + 1] + data[i + width] + data[i + width + 1]) / 4;
  });
}

// pour chaque pixel d'arrivée, on lit la valeur au point d'origine entre ses 4 voisins
export function rotate(image: GrayImage, degrees: number): GrayImage {
  const { width, height, data } = image;
  const cos = Math.cos((degrees * Math.PI) / 180);
  const sin = Math.sin((degrees * Math.PI) / 180);
  const centerX = width / 2;
  const centerY = height / 2;

  function read(x: number, y: number) {
    const column = Math.min(width - 1, Math.max(0, x));
    const row = Math.min(height - 1, Math.max(0, y));
    return data[row * width + column];
  }

  return createImage(width, height, (x, y) => {
    const sourceX = cos * (x - centerX) - sin * (y - centerY) + centerX;
    const sourceY = sin * (x - centerX) + cos * (y - centerY) + centerY;
    const left = Math.floor(sourceX);
    const top = Math.floor(sourceY);
    const dx = sourceX - left;
    const dy = sourceY - top;
    return (
      (read(left, top) * (1 - dx) + read(left + 1, top) * dx) * (1 - dy) +
      (read(left, top + 1) * (1 - dx) + read(left + 1, top + 1) * dx) * dy
    );
  });
}

function cropCenter({ width, height, data }: GrayImage): GrayImage {
  const left = Math.floor(width / 4);
  const top = Math.floor(height / 4);
  const right = Math.floor((3 * width) / 4);
  const bottom = Math.floor((3 * height) / 4);
  return createImage(right - left, bottom - top, (x, y) => data[(top + y) * width + left + x]);
}

// corrélation entre -1 et 1, en lisant un pixel sur `step` dans chaque direction
function createScorer(template: GrayImage, print: GrayImage, step: number) {
  const offsets: number[] = [];
  const values: number[] = [];
  for (let y = 0; y < template.height; y += step) {
    for (let x = 0; x < template.width; x += step) {
      offsets.push(y * print.width + x);
      values.push(template.data[y * template.width + x]);
    }
  }
  const count = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / count;
  const centered = Float64Array.from(values, (value) => value - mean);
  const shifts = Int32Array.from(offsets);
  const energy = centered.reduce((total, value) => total + value * value, 0);

  return (x: number, y: number) => {
    const start = y * print.width + x;
    let sum = 0;
    let squares = 0;
    let product = 0;
    for (let i = 0; i < count; i++) {
      const value = print.data[start + shifts[i]];
      sum += value;
      squares += value * value;
      product += value * centered[i];
    }
    const spread = Math.sqrt(energy * (squares - (sum * sum) / count));
    return spread > 0 ? product / spread : 0;
  };
}

// premier passage rapide sur toutes les positions, puis score exact des meilleures
function findBestPosition(template: GrayImage, print: GrayImage): Position {
  const coarseScore = createScorer(template, print, COARSE_STEP);
  const exactScore = createScorer(template, print, 1);
  const best: Position[] = [];

  for (let y = 0; y <= print.height - template.height; y++) {
    for (let x = 0; x <= print.width - template.width; x++) {
      const score = coarseScore(x, y);
      if (best.length === CANDIDATES && score <= best[CANDIDATES - 1].score) continue;
      best.push({ x, y, score });
      best.sort((a, b) => b.score - a.score);
      best.length = Math.min(best.length, CANDIDATES);
    }
  }

  return best
    .map(({ x, y }) => ({ x, y, score: exactScore(x, y) }))
    .reduce((a, b) => (b.score > a.score ? b : a));
}

export function prepareTrace(trace: GrayImage): Template[] {
  const small = halve(trace);
  const count = (2 * MAX_ANGLE) / ANGLE_STEP + 1;
  return Array.from({ length: count }, (_, i) => {
    const angle = i * ANGLE_STEP - MAX_ANGLE;
    return { angle, image: cropCenter(rotate(small, angle)) };
  });
}

export function matchPrint(templates: Template[], print: GrayImage): Match {
  const small = halve(print);
  return templates
    .map(({ angle, image }) => {
      const { x, y, score } = findBestPosition(image, small);
      return { score, angle, x: 2 * x, y: 2 * y, size: 2 * image.width };
    })
    .reduce((a, b) => (b.score > a.score ? b : a));
}

// « Team 48 · clé TILLEUL.png » ou « team48_TILLEUL.png » donne Team 48 et TILLEUL
export function parseFileName(fileName: string) {
  const name = fileName.normalize("NFC").replace(/\.\w+$/, "").replace(/\s*\(\d+\)$/, "");
  const parts = name.match(/^(.+?)[\s·_-]+(?:clé[\s_]+)?(\p{L}+)$/iu);
  return parts ? { name: parts[1], key: parts[2].toUpperCase() } : { name, key: "" };
}
