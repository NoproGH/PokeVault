// Génère les icônes PNG de l'application (aucune dépendance externe).
// Usage : node scripts/make-icons.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ------------------------------------------------------------------ PNG ---- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // profondeur
  header[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filtre none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* --------------------------------------------------------------- dessin ---- */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, t) => a + (b - a) * t;

function lerpColor(a, b, t) {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

function insideRoundedSquare(x, y, radius) {
  const dx = Math.max(Math.abs(x) - (1 - radius), 0);
  const dy = Math.max(Math.abs(y) - (1 - radius), 0);
  return Math.hypot(dx, dy) <= radius;
}

const VIOLET = [167, 139, 250];
const CYAN = [34, 211, 238];

/**
 * Rend un point de l'icône, coordonnées normalisées [-1, 1].
 * @returns {[number, number, number, number]} RGBA 0..1
 */
function shade(x, y, { rounded }) {
  if (rounded && !insideRoundedSquare(x, y, 0.42)) return [0, 0, 0, 0];

  // Fond : dégradé vertical + halo violet au centre.
  const depth = clamp01((y + 1) / 2);
  let bg = lerpColor([11, 18, 38], [4, 6, 14], depth);
  const halo = Math.max(0, 1 - Math.hypot(x, y) / 1.1) ** 2 * 0.35;
  bg = [bg[0] + halo * 40, bg[1] + halo * 24, bg[2] + halo * 70];

  const d = Math.hypot(x, y);
  const ring = Math.abs(d - 0.6) <= 0.04;
  const band = Math.abs(y) <= 0.075 && d <= 0.6;
  const core = Math.abs(d - 0.212) <= 0.038;
  const dot = d <= 0.07;
  const coreWell = d <= 0.25;

  const t = clamp01((x + y + 2) / 4);
  const color = lerpColor(VIOLET, CYAN, t);
  // Léger éclat sur la moitié haute du liseré.
  const glow = 1 + Math.max(0, -y) * 0.22;

  if (dot || core) {
    return [
      clamp01((color[0] * glow) / 255),
      clamp01((color[1] * glow) / 255),
      clamp01((color[2] * glow) / 255),
      1,
    ];
  }
  // Creux central sombre : sépare le bandeau du bouton.
  if (coreWell) return [bg[0] / 255, bg[1] / 255, bg[2] / 255, 1];
  if (band) {
    const dim = 0.82;
    return [(color[0] * dim) / 255, (color[1] * dim) / 255, (color[2] * dim) / 255, 1];
  }
  if (ring) {
    return [
      clamp01((color[0] * glow) / 255),
      clamp01((color[1] * glow) / 255),
      clamp01((color[2] * glow) / 255),
      1,
    ];
  }
  return [bg[0] / 255, bg[1] / 255, bg[2] / 255, 1];
}

function render(size, options, samples = 4) {
  const rgba = Buffer.alloc(size * size * 4);
  const step = 2 / (size * samples);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = -1 + (px * samples + sx + 0.5) * step;
          const y = -1 + (py * samples + sy + 0.5) * step;
          const [cr, cg, cb, ca] = shade(x, y, options);
          r += cr * ca;
          g += cg * ca;
          b += cb * ca;
          a += ca;
        }
      }
      const count = samples * samples;
      const alpha = a / count;
      const i = (py * size + px) * 4;
      if (alpha > 0) {
        rgba[i] = Math.round(clamp01(r / a) * 255);
        rgba[i + 1] = Math.round(clamp01(g / a) * 255);
        rgba[i + 2] = Math.round(clamp01(b / a) * 255);
      }
      rgba[i + 3] = Math.round(clamp01(alpha) * 255);
    }
  }
  return encodePng(size, size, rgba);
}

/* ---------------------------------------------------------------- sortie ---- */

const targets = [
  ["public/icon-192.png", 192, { rounded: true }],
  ["public/icon-512.png", 512, { rounded: true }],
  ["public/icon-maskable-512.png", 512, { rounded: false }],
  ["public/apple-icon.png", 180, { rounded: false }],
];

for (const [file, size, options] of targets) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, render(size, options));
  console.log(`✓ ${file} (${size}×${size})`);
}
