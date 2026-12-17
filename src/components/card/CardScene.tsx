import type { ReactNode } from "react";
import { mulberry32, type SceneKind, type SceneSpec } from "@/lib/cardArt";

const f = (value: number) => Math.round(value * 10) / 10;

/* ------------------------------------------------------------------ */
/* Primitives de paysage                                               */
/* ------------------------------------------------------------------ */

function smoothPath(points: [number, number][], base = 700): string {
  if (points.length === 0) return "";
  let d = `M ${f(points[0][0])} ${f(points[0][1])}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${f(cp1x)} ${f(cp1y)}, ${f(cp2x)} ${f(cp2y)}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d} L 500 ${base} L 0 ${base} Z`;
}

function hillPath(seed: number, baseY: number, amp: number, count: number): string {
  const rand = mulberry32(seed);
  const points: [number, number][] = [[-30, baseY + (rand() - 0.5) * amp]];
  for (let index = 1; index <= count; index += 1) {
    const x = (500 / count) * index;
    const drift = Math.sin(index * 1.7 + seed) * amp * 0.25;
    const y = baseY - drift + (rand() - 0.5) * amp;
    points.push([x, y]);
  }
  points.push([530, baseY + (rand() - 0.5) * amp]);
  return smoothPath(points);
}

function ridgePath(seed: number, baseY: number, amp: number, peaks: number): string {
  const rand = mulberry32(seed);
  const startY = baseY + (rand() - 0.5) * amp * 0.3;
  let d = `M -20 700 L -20 ${f(startY)}`;
  let x = -20;
  const step = 540 / (peaks * 2);
  for (let index = 0; index < peaks * 2; index += 1) {
    x += step;
    const isPeak = index % 2 === 1;
    const factor = isPeak ? -0.35 - rand() * 0.65 : 0.12 + rand() * 0.35;
    const y = baseY + factor * amp;
    d += ` L ${f(x)} ${f(y)}`;
  }
  d += ` L 520 700 Z`;
  return d;
}

function CloudBank({
  seed,
  color,
  count = 4,
  minY = 70,
  maxY = 240,
  opacity = 0.6,
  scale = 1,
}: {
  seed: number;
  color: string;
  count?: number;
  minY?: number;
  maxY?: number;
  opacity?: number;
  scale?: number;
}) {
  const rand = mulberry32(seed);
  return (
    <>
      {Array.from({ length: count }).map((_, index) => {
        const cx = -40 + rand() * 580;
        const cy = minY + rand() * (maxY - minY);
        const s = scale * (0.55 + rand() * 0.9);
        const o = opacity * (0.55 + rand() * 0.45);
        return (
          <g key={index} transform={`translate(${f(cx)} ${f(cy)}) scale(${f(s)})`} opacity={o} fill={color}>
            <ellipse cx="0" cy="0" rx="62" ry="18" />
            <ellipse cx="-38" cy="7" rx="36" ry="12" />
            <ellipse cx="34" cy="8" rx="42" ry="13" />
            <ellipse cx="-10" cy="-11" rx="30" ry="16" />
          </g>
        );
      })}
    </>
  );
}

function Pines({
  seed,
  baseY,
  count,
  color,
  opacity = 1,
  minH = 42,
  maxH = 92,
  spread = 500,
  offset = 0,
}: {
  seed: number;
  baseY: number;
  count: number;
  color: string;
  opacity?: number;
  minH?: number;
  maxH?: number;
  spread?: number;
  offset?: number;
}) {
  const rand = mulberry32(seed);
  return (
    <g fill={color} opacity={opacity}>
      {Array.from({ length: count }).map((_, index) => {
        const x = offset + rand() * spread;
        const h = minH + rand() * (maxH - minH);
        const y = baseY + (rand() - 0.5) * 18;
        return (
          <g key={index} transform={`translate(${f(x)} ${f(y)})`}>
            <polygon points={`0,${f(-h)} ${f(h * 0.32)},${f(-h * 0.58)} ${f(h * 0.16)},${f(-h * 0.58)} ${f(h * 0.44)},${f(-h * 0.24)} ${f(h * 0.22)},${f(-h * 0.24)} ${f(h * 0.56)},0 ${f(-h * 0.56)},0 ${f(-h * 0.22)},${f(-h * 0.24)} ${f(-h * 0.44)},${f(-h * 0.24)} ${f(-h * 0.16)},${f(-h * 0.58)} ${f(-h * 0.32)},${f(-h * 0.58)}`} />
          </g>
        );
      })}
    </g>
  );
}

function RoundTrees({
  seed,
  baseY,
  count,
  color,
  trunk,
  opacity = 1,
  minR = 18,
  maxR = 34,
  spread = 520,
  offset = -10,
}: {
  seed: number;
  baseY: number;
  count: number;
  color: string;
  trunk?: string;
  opacity?: number;
  minR?: number;
  maxR?: number;
  spread?: number;
  offset?: number;
}) {
  const rand = mulberry32(seed);
  const trees = Array.from({ length: count }).map(() => {
    const x = offset + rand() * spread;
    const r = minR + rand() * (maxR - minR);
    const y = baseY + (rand() - 0.5) * 20;
    return { x, y, r };
  });
  trees.sort((a, b) => a.y - b.y);
  return (
    <g opacity={opacity}>
      {trees.map((tree, index) => (
        <g key={index} transform={`translate(${f(tree.x)} ${f(tree.y)})`}>
          {trunk ? (
            <rect x={-tree.r * 0.08} y={-tree.r * 0.7} width={tree.r * 0.16} height={tree.r * 0.9} fill={trunk} />
          ) : null}
          <circle cx={-tree.r * 0.35} cy={-tree.r * 0.72} r={tree.r * 0.62} fill={color} />
          <circle cx={tree.r * 0.4} cy={-tree.r * 0.68} r={tree.r * 0.55} fill={color} />
          <circle cx="0" cy={-tree.r * 1.05} r={tree.r * 0.72} fill={color} />
          <circle cx="0" cy={-tree.r * 0.55} r={tree.r * 0.7} fill={color} />
        </g>
      ))}
    </g>
  );
}

function GrassTufts({
  seed,
  baseY,
  count,
  color,
  width = 520,
  offset = -10,
  height = 26,
  opacity = 1,
}: {
  seed: number;
  baseY: number;
  count: number;
  color: string;
  width?: number;
  offset?: number;
  height?: number;
  opacity?: number;
}) {
  const rand = mulberry32(seed);
  let d = "";
  for (let index = 0; index < count; index += 1) {
    const x = offset + rand() * width;
    const y = baseY + (rand() - 0.5) * 24;
    const h = height * (0.55 + rand() * 0.75);
    const lean = (rand() - 0.5) * h * 0.6;
    d += `M ${f(x - 2)} ${f(y)} Q ${f(x + lean * 0.4 - 4)} ${f(y - h * 0.6)} ${f(x + lean)} ${f(y - h)} Q ${f(x + lean * 0.4 + 2)} ${f(y - h * 0.55)} ${f(x + 2)} ${f(y)} Z `;
  }
  return <path d={d} fill={color} opacity={opacity} />;
}

function Flowers({
  seed,
  minY,
  maxY,
  count,
  colors,
  size = 4.2,
}: {
  seed: number;
  minY: number;
  maxY: number;
  count: number;
  colors: string[];
  size?: number;
}) {
  const rand = mulberry32(seed);
  return (
    <g>
      {Array.from({ length: count }).map((_, index) => {
        const x = 8 + rand() * 484;
        const y = minY + rand() * (maxY - minY);
        const color = colors[Math.floor(rand() * colors.length)];
        const s = size * (0.6 + rand() * 0.8);
        return (
          <g key={index} transform={`translate(${f(x)} ${f(y)})`} opacity={0.85}>
            <circle cx={-s * 0.55} cy="0" r={s * 0.55} fill={color} />
            <circle cx={s * 0.55} cy="0" r={s * 0.55} fill={color} />
            <circle cx="0" cy={-s * 0.55} r={s * 0.55} fill={color} />
            <circle cx="0" cy={s * 0.55} r={s * 0.55} fill={color} />
            <circle cx="0" cy="0" r={s * 0.45} fill="#fff3b0" />
          </g>
        );
      })}
    </g>
  );
}

function StarPath({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r * 0.28;
  return `M ${f(x)} ${f(y - r)} L ${f(x + k)} ${f(y - k)} L ${f(x + r)} ${f(y)} L ${f(x + k)} ${f(y + k)} L ${f(x)} ${f(y + r)} L ${f(x - k)} ${f(y + k)} L ${f(x - r)} ${f(y)} L ${f(x - k)} ${f(y - k)} Z`;
}

function Stars({
  seed,
  count,
  color,
  opacity = 0.8,
  maxY = 420,
  size = 1.6,
}: {
  seed: number;
  count: number;
  color: string;
  opacity?: number;
  maxY?: number;
  size?: number;
}) {
  const rand = mulberry32(seed);
  return (
    <g fill={color} opacity={opacity}>
      {Array.from({ length: count }).map((_, index) => {
        const x = rand() * 500;
        const y = rand() * maxY;
        const r = size * (0.35 + rand() * 0.85);
        return <circle key={index} cx={f(x)} cy={f(y)} r={f(r)} opacity={0.35 + rand() * 0.65} />;
      })}
    </g>
  );
}

function LightBeams({
  sunX,
  sunY,
  count = 4,
  opacity = 0.16,
  gradient,
}: {
  sunX: number;
  sunY: number;
  count?: number;
  opacity?: number;
  gradient: string;
}) {
  return (
    <g fill={`url(#${gradient})`} opacity={opacity}>
      {Array.from({ length: count }).map((_, index) => {
        const spread = -120 + index * (240 / Math.max(1, count - 1));
        const width = 20 + (index % 2) * 18;
        return (
          <path
            key={index}
            d={`M ${f(sunX)} ${f(sunY)} L ${f(sunX + spread - width)} 700 L ${f(sunX + spread + width)} 700 Z`}
          />
        );
      })}
    </g>
  );
}

function Fern({
  x,
  y,
  rotate,
  scale = 1,
  color,
  opacity = 1,
}: {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  color: string;
  opacity?: number;
}) {
  const leaves = [];
  for (let index = 0; index < 9; index += 1) {
    const t = index / 8;
    const stemX = t * 120;
    const stemY = -Math.sin(t * Math.PI * 0.78) * 46;
    const size = 22 * (1 - t * 0.72);
    leaves.push(
      <g key={index} transform={`translate(${f(stemX)} ${f(stemY)})`}>
        <ellipse cx={-size * 0.55} cy={-size * 0.28} rx={size * 0.68} ry={size * 0.24} transform={`rotate(-32 ${-size * 0.55} ${-size * 0.28})`} fill={color} />
        <ellipse cx={size * 0.55} cy={-size * 0.28} rx={size * 0.68} ry={size * 0.24} transform={`rotate(32 ${size * 0.55} ${-size * 0.28})`} fill={color} />
      </g>,
    );
  }
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rotate)}) scale(${f(scale)})`} opacity={opacity}>
      <path d="M 0 0 Q 56 -46 120 -4" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {leaves}
    </g>
  );
}

function Leaf({
  x,
  y,
  rotate,
  scale = 1,
  color,
  opacity = 1,
}: {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  color: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rotate)}) scale(${f(scale)})`} opacity={opacity}>
      <path d="M 0 0 C 26 -28 72 -26 96 0 C 70 24 26 26 0 0 Z" fill={color} />
      <path d="M 2 0 C 32 -4 64 -4 90 0" fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="2" />
    </g>
  );
}

function Crystal({
  x,
  y,
  scale = 1,
  color,
  highlight,
  opacity = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  color: string;
  highlight: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(scale)})`} opacity={opacity}>
      <polygon points="0,-64 17,-18 12,22 -12,22 -19,-14" fill={color} />
      <polygon points="0,-64 17,-18 12,22 0,8" fill={highlight} opacity="0.55" />
      <polygon points="-8,-42 -14,-10 -5,10 -2,-32" fill="#ffffff" opacity="0.18" />
    </g>
  );
}

function Mushroom({
  x,
  y,
  scale = 1,
  cap,
  stem,
  spots,
}: {
  x: number;
  y: number;
  scale?: number;
  cap: string;
  stem: string;
  spots: string;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(scale)})`}>
      <path d="M -9 0 C -7 -26 -11 -52 -6 -76 L 7 -76 C 12 -48 8 -22 11 0 Z" fill={stem} />
      <path d="M -58 -72 C -48 -128 48 -128 58 -72 C 34 -60 -34 -60 -58 -72 Z" fill={cap} />
      <ellipse cx="-22" cy="-94" rx="11" ry="7" fill={spots} opacity="0.8" />
      <ellipse cx="16" cy="-104" rx="9" ry="6" fill={spots} opacity="0.72" />
      <ellipse cx="34" cy="-80" rx="7" ry="4.5" fill={spots} opacity="0.65" />
    </g>
  );
}

function BareTree({
  x,
  y,
  scale = 1,
  color,
  opacity = 1,
  flip = false,
}: {
  x: number;
  y: number;
  scale?: number;
  color: string;
  opacity?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -f(scale) : f(scale)} ${f(scale)})`} opacity={opacity}>
      <path
        d="M -13 0 C -7 -44 -13 -82 -4 -120 C -18 -148 -44 -164 -66 -190 C -42 -178 -19 -164 -2 -148 C 4 -172 1 -198 -6 -224 C 8 -202 12 -178 8 -152 C 25 -170 43 -184 66 -192 C 47 -174 27 -158 14 -134 C 20 -94 13 -44 17 0 Z"
        fill={color}
      />
      <path d="M -2 -148 C -22 -158 -34 -170 -44 -182 M 8 -152 C 23 -158 35 -168 47 -176 M -6 -80 C -20 -92 -28 -104 -34 -118 M 9 -96 C 23 -104 31 -114 39 -128" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Décors par type                                                     */
/* ------------------------------------------------------------------ */

type Ctx = {
  s: SceneSpec;
  g: (name: string) => string;
  p: SceneSpec["palette"];
  ts: number;
  ds: number;
};

function NormalScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} minY={70} maxY={250} opacity={0.88} count={4} />
      <circle cx={s.sunX} cy={s.sunY} r="74" fill={`url(#${g("sun")})`} opacity="0.75" />
      <circle cx={s.sunX} cy={s.sunY} r="26" fill={p.sun} opacity="0.95" />
      <path d={hillPath(ts + 2, 452, 46, 5)} fill={p.far} opacity="0.72" />
      <Pines seed={ts + 3} baseY={462} count={8} color={p.far} opacity={0.55} minH={38} maxH={68} />
      <path d={hillPath(ts + 4, 512, 42, 4)} fill={p.mid} opacity="0.95" />
      <RoundTrees seed={ts + 5} baseY={530} count={5} color={p.near} trunk={p.dark} minR={20} maxR={34} opacity={0.85} />
      <path d="M 214 700 C 206 610 322 566 272 506 C 256 486 266 476 256 462 L 276 462 C 286 482 276 494 292 512 C 340 574 250 622 272 700 Z" fill={p.accent} opacity="0.35" />
      <path d="M -10 552 C 120 520 330 566 510 532 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d={hillPath(ts + 6, 600, 26, 4)} fill={p.near} opacity="0.5" />
      <Flowers seed={ts + 7} minY={545} maxY={650} count={18} colors={[p.accent, p.accent2, "#ffffff"]} size={4} />
      <GrassTufts seed={ts + 8} baseY={620} count={38} color={p.near} opacity={0.75} height={22} />
    </>
  );
}

function FireScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <rect width="500" height="430" fill={`url(#${g("emberSky")})`} opacity="0.6" />
      <CloudBank seed={ts + 1} color={p.cloud} count={5} minY={58} maxY={220} opacity={0.6} />
      <circle cx={s.sunX} cy={418} r="190" fill={`url(#${g("sun")})`} opacity="0.9" />
      <circle cx={s.sunX} cy={426} r="48" fill={p.sun} opacity="0.85" />
      <path d={ridgePath(ts + 2, 452, 130, 5)} fill={p.far} opacity="0.9" />
      <path d={ridgePath(ts + 3, 506, 100, 4)} fill={p.mid} opacity="0.96" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined}>
        <path d="M 40 590 L 168 354 L 208 334 L 254 350 L 402 590 Z" fill={p.near} />
        <ellipse cx="208" cy="338" rx="42" ry="14" fill={p.accent} opacity="0.85" />
        <ellipse cx="208" cy="332" rx="76" ry="30" fill={p.glow} opacity="0.28" />
        <path d="M 190 344 C 166 400 130 434 96 472 M 224 346 C 242 404 276 446 302 492" fill="none" stroke={p.accent2} strokeWidth="7" strokeLinecap="round" opacity="0.75" />
        <path d="M 194 346 C 170 398 138 430 110 464 M 224 350 C 240 404 270 442 294 486" fill="none" stroke={p.accent} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      </g>
      <ellipse cx="256" cy="278" rx="42" ry="22" fill={p.cloud} opacity="0.4" />
      <ellipse cx="282" cy="226" rx="58" ry="28" fill={p.cloud} opacity="0.28" />
      <ellipse cx="252" cy="166" rx="76" ry="34" fill={p.cloud} opacity="0.18" />
      <path d="M -10 512 C 90 490 210 526 290 512 C 370 498 450 520 510 504 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 42 598 C 110 584 152 618 208 606 M 300 632 C 356 606 414 630 470 610 M 104 664 C 180 642 230 670 304 654" fill="none" stroke={p.accent2} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
      <path d="M 60 552 L 110 512 L 136 548 L 168 520 L 198 566 M 380 562 L 414 518 L 446 552 L 480 506 L 512 548" fill="none" stroke={p.near} strokeWidth="9" opacity="0.55" />
      <path d="M 190 700 C 236 640 292 620 400 606" fill="none" stroke={p.accent} strokeWidth="10" opacity="0.2" />
    </>
  );
}

function WaterScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={60} maxY={240} opacity={0.8} />
      <circle cx={s.sunX} cy={s.sunY} r="96" fill={`url(#${g("sun")})`} opacity="0.8" />
      <circle cx={s.sunX} cy={s.sunY} r="30" fill={p.sun} opacity="0.95" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined}>
        <path d="M -20 448 C 50 402 128 396 196 446 Z" fill={p.far} opacity="0.8" />
        <path d="M 84 430 C 104 398 138 390 166 420 C 142 420 114 424 84 430 Z" fill={p.near} opacity="0.8" />
        <path d="M 318 446 C 340 372 376 356 410 360 C 438 364 464 390 486 446 Z" fill={p.far} opacity="0.72" />
      </g>
      <path d="M 130 476 L 152 394 L 168 376 L 186 396 L 202 476 Z" fill={p.near} opacity="0.9" />
      <path d="M 342 474 L 360 410 L 378 394 L 392 420 L 406 474 Z" fill={p.near} opacity="0.82" />
      <rect x="0" y="440" width="500" height="262" fill={`url(#${g("water")})`} />
      <ellipse cx={s.sunX} cy="520" rx="54" ry="180" fill={`url(#${g("reflect")})`} opacity="0.7" />
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <path
          key={index}
          d={smoothPath(
            [[-20, 476 + index * 34], [90, 470 + index * 34], [210, 482 + index * 34], [350, 472 + index * 34], [520, 482 + index * 34]],
            482 + index * 34,
          )}
          fill="none"
          stroke={index % 2 === 0 ? p.accent : p.cloud}
          strokeWidth={index < 2 ? 2 : 3}
          opacity={0.18 + index * 0.045}
        />
      ))}
      <path d="M 46 566 C 96 538 142 544 184 570 C 150 560 100 576 58 590 Z" fill={p.cloud} opacity="0.28" />
      <path d="M 314 616 C 366 588 414 594 458 622 C 416 612 366 630 326 640 Z" fill={p.cloud} opacity="0.24" />
      <path d="M 70 642 C 128 630 166 654 222 646 L 248 700 L 58 700 Z" fill={p.near} opacity="0.72" />
      <path d="M 366 660 C 412 640 450 654 500 634 L 500 700 L 342 700 Z" fill={p.near} opacity="0.68" />
      <circle cx="128" cy="184" r="2.4" fill={p.cloud} opacity="0.8" />
      <circle cx="372" cy="156" r="2" fill={p.cloud} opacity="0.75" />
      <path d="M 214 204 q 6 -7 12 0 q 6 -7 12 0 M 286 172 q 5 -6 10 0 q 5 -6 10 0" fill="none" stroke={p.dark} strokeWidth="2" opacity="0.4" />
    </>
  );
}

function ElectricScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={5} minY={46} maxY={214} opacity={0.62} />
      <CloudBank seed={ts + 2} color={p.near} count={4} minY={150} maxY={300} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY} r="130" fill={`url(#${g("sun")})`} opacity="0.55" />
      <g stroke={p.accent} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M 126 120 L 104 208 L 132 206 L 96 314" strokeWidth="6" opacity="0.28" />
        <path d="M 126 120 L 104 208 L 132 206 L 96 314" strokeWidth="2.5" opacity="0.95" />
        <path d="M 374 84 L 356 166 L 382 162 L 350 256" stroke={p.accent2} strokeWidth="6" opacity="0.22" />
        <path d="M 374 84 L 356 166 L 382 162 L 350 256" stroke={p.accent2} strokeWidth="2.2" opacity="0.9" />
      </g>
      <path d={ridgePath(ts + 3, 476, 72, 5)} fill={p.far} opacity="0.85" />
      <g fill={p.near} opacity="0.92">
        <rect x="82" y="350" width="22" height="150" />
        <rect x="72" y="380" width="42" height="8" />
        <rect x="72" y="418" width="42" height="8" />
        <path d="M 70 350 L 93 316 L 116 350 Z" />
        <rect x="398" y="368" width="18" height="132" />
        <rect x="390" y="400" width="34" height="7" />
        <rect x="390" y="434" width="34" height="7" />
        <path d="M 389 368 L 407 336 L 425 368 Z" />
      </g>
      <ellipse cx="250" cy="430" rx="128" ry="44" fill="none" stroke={p.accent2} strokeWidth="2" opacity="0.25" />
      <ellipse cx="250" cy="430" rx="82" ry="28" fill="none" stroke={p.accent} strokeWidth="1.6" opacity="0.3" />
      <path d="M -10 516 C 96 484 198 512 292 500 C 386 488 446 512 510 494 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 52 564 L 152 526 L 230 550 L 322 520 L 420 554 L 510 530 M 94 616 L 204 582 L 302 606 L 424 576" fill="none" stroke={p.accent2} strokeWidth="2.4" opacity="0.32" />
      <circle cx="152" cy="526" r="3.5" fill={p.accent} />
      <circle cx="322" cy="520" r="3.5" fill={p.accent} />
      <circle cx="420" cy="554" r="3" fill={p.accent2} />
    </>
  );
}

function GrassScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <rect width="500" height="700" fill={`url(#${g("canopy")})`} opacity="0.5" />
      <circle cx={s.sunX} cy={s.sunY} r="112" fill={`url(#${g("sun")})`} opacity="0.85" />
      <circle cx={s.sunX} cy={s.sunY} r="30" fill={p.sun} opacity="0.85" />
      <LightBeams sunX={s.sunX} sunY={s.sunY} count={5} opacity={0.2} gradient={g("beam")} />
      <path d={hillPath(ts + 1, 446, 46, 5)} fill={p.far} opacity="0.72" />
      <Pines seed={ts + 2} baseY={458} count={12} color={p.far} opacity={0.75} minH={36} maxH={74} />
      <path d={hillPath(ts + 3, 500, 44, 4)} fill={p.mid} opacity="0.96" />
      <g fill={p.near} opacity="0.95">
        <ellipse cx="42" cy="336" rx="104" ry="78" />
        <ellipse cx="118" cy="398" rx="88" ry="64" />
        <ellipse cx="462" cy="316" rx="112" ry="86" />
        <ellipse cx="392" cy="390" rx="88" ry="64" />
      </g>
      <g fill={p.mid} opacity="0.75">
        <ellipse cx="48" cy="304" rx="62" ry="40" />
        <ellipse cx="458" cy="284" rx="72" ry="46" />
      </g>
      <Leaf x={-16} y={64} rotate={18} scale={0.95} color={p.near} opacity={0.85} />
      <Leaf x={510} y={88} rotate={162} scale={1.05} color={p.near} opacity={0.8} />
      <Leaf x={-30} y={188} rotate={32} scale={0.72} color={p.mid} opacity={0.72} />
      <Leaf x={526} y={214} rotate={148} scale={0.78} color={p.mid} opacity={0.68} />
      <path d="M -10 530 C 110 490 230 548 310 528 C 390 508 456 536 510 516 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 224 700 C 214 622 294 574 264 512 C 254 492 260 482 248 470 L 270 470 C 284 488 276 500 292 522 C 332 580 252 624 268 700 Z" fill={p.accent2} opacity="0.24" />
      <Flowers seed={ts + 4} minY={548} maxY={668} count={26} colors={[p.accent, p.accent2, "#ffffff", "#c4b5fd"]} size={4.4} />
      <GrassTufts seed={ts + 5} baseY={626} count={44} color={p.near} opacity={0.8} height={26} />
      <Fern x={-14} y={650} rotate={-18} scale={0.8} color={p.foreground} opacity={0.85} />
      <Fern x={516} y={670} rotate={-160} scale={0.78} color={p.foreground} opacity={0.82} />
    </>
  );
}

function IceScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <path d="M -20 180 C 90 100 190 134 270 92 C 350 50 430 104 520 70" fill="none" stroke={p.accent} strokeWidth="36" opacity="0.12" />
      <path d="M -20 220 C 120 150 220 182 306 138 C 392 94 452 142 520 116" fill="none" stroke={p.accent2} strokeWidth="22" opacity="0.12" />
      <CloudBank seed={ts + 1} color={p.cloud} count={3} minY={70} maxY={220} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY} r="92" fill={`url(#${g("sun")})`} opacity="0.7" />
      <circle cx={s.sunX} cy={s.sunY} r="26" fill={p.sun} opacity="0.95" />
      <path d={ridgePath(ts + 2, 448, 150, 5)} fill={p.far} opacity="0.82" />
      <path d="M 54 432 L 112 302 L 154 356 L 208 270 L 268 378 L 318 310 L 382 412 L 430 340 L 478 432 L 510 438 L 510 480 L 0 480 L 0 438 Z" fill={p.mid} opacity="0.95" />
      <path d="M 84 356 L 112 302 L 142 346 L 120 340 L 112 354 L 100 340 Z M 178 318 L 208 270 L 242 326 L 214 314 L 202 334 L 194 316 Z M 292 344 L 318 310 L 350 360 L 328 346 L 316 364 L 306 346 Z M 406 374 L 430 340 L 458 390 L 438 376 L 426 394 L 418 378 Z" fill={p.cloud} opacity="0.86" />
      <Pines seed={ts + 3} baseY={488} count={9} color={p.near} opacity={0.85} minH={40} maxH={78} />
      <path d="M -10 490 C 120 476 320 500 510 480 L 510 700 L -10 700 Z" fill={`url(#${g("iceGround")})`} />
      <g fill="none" stroke={p.accent2} strokeWidth="2" opacity="0.4">
        <path d="M 120 540 L 176 560 L 150 606 L 220 628" />
        <path d="M 366 520 L 328 566 L 384 594 L 350 646" />
        <path d="M 250 500 L 262 552 L 232 588" />
      </g>
      <polygon points="196,628 280,606 338,642 294,676 204,668" fill={p.accent} opacity="0.24" />
      <polygon points="328,566 372,556 396,578 360,592" fill={p.accent2} opacity="0.26" />
      <Crystal x={44} y={664} scale={1.05} color={p.near} highlight={p.accent} opacity={0.9} />
      <Crystal x={92} y={680} scale={0.68} color={p.mid} highlight={p.cloud} opacity={0.85} />
      <Crystal x={462} y={670} scale={1.14} color={p.near} highlight={p.accent} opacity={0.9} />
      <Crystal x={414} y={686} scale={0.6} color={p.mid} highlight={p.cloud} opacity={0.82} />
    </>
  );
}

function FightingScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={80} maxY={250} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY + 40} r="156" fill={`url(#${g("sun")})`} opacity="0.85" />
      <circle cx={s.sunX} cy={s.sunY + 40} r="58" fill={p.sun} opacity="0.92" />
      <path d={ridgePath(ts + 2, 452, 90, 4)} fill={p.far} opacity="0.72" />
      <path d="M -20 520 L -20 402 L 66 392 L 78 430 L 108 434 L 116 498 L -20 548 Z" fill={p.mid} opacity="0.95" />
      <path d="M 520 520 L 520 386 L 430 378 L 414 424 L 386 430 L 374 500 L 520 552 Z" fill={p.mid} opacity="0.95" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined}>
        <path d="M 150 470 L 204 398 L 296 398 L 350 470 Z" fill={p.near} opacity="0.92" />
        <path d="M 144 404 C 180 386 320 386 356 404 L 340 420 C 300 408 200 408 160 420 Z" fill={p.near} />
        <path d="M 168 380 C 200 364 300 364 332 380 L 320 394 C 286 384 214 384 180 394 Z" fill={p.near} />
        <rect x="242" y="420" width="12" height="40" fill={p.dark} opacity="0.8" />
        <rect x="286" y="420" width="12" height="40" fill={p.dark} opacity="0.8" />
        <rect x="190" y="404" width="120" height="8" fill={p.dark} opacity="0.5" />
      </g>
      <path d="M -10 522 C 120 484 350 512 510 482 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <ellipse cx="112" cy="610" rx="92" ry="22" fill={p.cloud} opacity="0.16" />
      <ellipse cx="386" cy="634" rx="104" ry="24" fill={p.cloud} opacity="0.14" />
      <path d="M 48 560 L 84 528 L 118 560 L 134 604 L 72 616 Z M 358 542 L 392 508 L 428 542 L 444 586 L 382 598 Z" fill={p.near} opacity="0.85" />
      <path d="M 70 556 L 98 540 L 112 576 M 380 536 L 408 522 L 422 558" fill="none" stroke={p.accent} strokeWidth="2.4" opacity="0.4" />
      <GrassTufts seed={ts + 4} baseY={646} count={30} color={p.foreground} opacity={0.75} height={20} />
      <path d="M 10 692 L 84 628 L 152 686 L 218 642 L 286 694 L 370 648 L 436 700 L 490 664 L 500 700 L 0 700 Z" fill={p.foreground} opacity="0.84" />
    </>
  );
}

function PoisonScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={70} maxY={230} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY} r="110" fill={`url(#${g("sun")})`} opacity="0.65" />
      <circle cx={s.sunX} cy={s.sunY} r="34" fill={p.sun} opacity="0.85" />
      <path d="M -20 470 C 120 452 330 474 520 452" fill="none" stroke={p.cloud} strokeWidth="30" opacity="0.12" />
      <path d={hillPath(ts + 2, 474, 36, 4)} fill={p.far} opacity="0.78" />
      <EllipseMist color={p.cloud} opacity={0.22} y={420} />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined}>
        <path d="M 68 534 C 74 474 60 430 72 378 C 66 340 44 318 26 288 C 54 308 66 330 78 358 C 86 330 96 314 116 294 C 102 322 94 344 90 376 C 100 430 88 478 98 534 Z" fill={p.near} opacity="0.9" />
        <path d="M 380 520 C 386 476 378 448 386 416 M 384 448 C 360 430 350 412 342 392 M 384 462 C 408 446 418 430 428 408" fill="none" stroke={p.near} strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      </g>
      <Mushroom x={74} y={556} scale={1.08} cap={p.accent} stem={p.cloud} spots={p.accent2} />
      <Mushroom x={432} y={574} scale={0.92} cap={p.accent2} stem={p.cloud} spots={p.accent} />
      <Mushroom x={132} y={594} scale={0.58} cap={p.accent} stem={p.cloud} spots={p.glow} />
      <path d="M -10 554 C 120 526 390 552 510 526 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <ellipse cx="280" cy="604" rx="152" ry="34" fill={p.accent2} opacity="0.18" />
      <ellipse cx="280" cy="604" rx="112" ry="22" fill={p.accent} opacity="0.22" />
      <path d="M 0 618 C 60 590 96 584 144 614 M 356 642 C 408 612 454 610 500 636" fill="none" stroke={p.near} strokeWidth="4" opacity="0.7" />
      <g stroke={p.foreground} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M 42 700 C 46 650 38 622 46 592 M 58 700 C 60 658 68 636 78 610 M 452 700 C 448 656 456 628 446 600 M 470 700 C 470 664 462 644 482 620" />
      </g>
      <circle cx="54" cy="586" r="5" fill={p.foreground} />
      <circle cx="78" cy="606" r="4" fill={p.foreground} />
      <ellipse cx="446" cy="596" rx="5" ry="12" fill={p.foreground} />
    </>
  );
}

function EllipseMist({ color, opacity, y }: { color: string; opacity: number; y: number }) {
  return (
    <g fill={color} opacity={opacity}>
      <ellipse cx="90" cy={y} rx="140" ry="22" />
      <ellipse cx="390" cy={y + 24} rx="150" ry="24" />
      <ellipse cx="250" cy={y + 48} rx="170" ry="20" />
    </g>
  );
}

function GroundScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={70} maxY={220} opacity={0.62} />
      <circle cx={s.sunX} cy={s.sunY} r="116" fill={`url(#${g("sun")})`} opacity="0.8" />
      <circle cx={s.sunX} cy={s.sunY} r="34" fill={p.sun} opacity="0.95" />
      <path d="M -20 466 L -20 402 L 74 396 L 96 420 L 142 422 L 158 470 Z" fill={p.far} opacity="0.72" />
      <path d="M 346 464 L 368 408 L 414 404 L 430 426 L 476 422 L 520 466 Z" fill={p.far} opacity="0.72" />
      <path d={hillPath(ts + 2, 496, 26, 4)} fill={p.mid} opacity="0.95" />
      <path d="M -10 548 C 110 508 220 544 310 526 C 400 508 456 532 510 514 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 0 606 C 130 570 260 628 390 590 C 440 576 480 584 510 574" fill="none" stroke={p.accent} strokeWidth="22" opacity="0.16" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined} fill={p.near} opacity="0.9">
        <rect x="66" y="440" width="22" height="86" rx="10" />
        <path d="M 56 484 L 56 458 C 56 448 72 448 72 458 L 72 470 L 66 470 L 66 460 L 62 462 L 62 484 Z" />
        <path d="M 88 476 L 88 454 C 88 444 76 444 76 454 L 76 464 L 80 466 L 80 456 L 84 456 L 84 476 Z" />
        <rect x="412" y="462" width="18" height="68" rx="8" />
        <path d="M 430 496 L 430 478 C 430 470 420 470 420 478 L 420 486 L 424 486 L 424 478 L 426 480 L 426 496 Z" />
      </g>
      <path d="M 48 674 L 116 634 L 176 682 L 242 650 L 326 692 L 398 652 L 470 700 L 500 676 L 500 700 L 0 700 Z" fill={p.foreground} opacity="0.86" />
      <path d="M 100 592 C 168 580 220 596 280 590 M 296 628 C 350 612 402 624 450 610" fill="none" stroke={p.accent2} strokeWidth="3" opacity="0.35" />
    </>
  );
}

function FlyingScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={5} minY={60} maxY={250} opacity={0.8} />
      <circle cx={s.sunX} cy={s.sunY} r="118" fill={`url(#${g("sun")})`} opacity="0.7" />
      <circle cx={s.sunX} cy={s.sunY} r="34" fill={p.sun} opacity="0.9" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined}>
        <g opacity="0.95">
          <path d="M 36 310 C 76 278 160 272 210 302 C 174 308 142 318 118 332 C 146 366 152 394 152 414 C 130 388 104 366 74 352 C 60 342 48 328 36 310 Z" fill={p.mid} />
          <path d="M 42 306 C 84 278 158 276 202 300 C 146 294 92 300 42 306 Z" fill={p.near} />
          <path d="M 92 334 C 106 356 110 380 112 400 M 122 346 C 132 368 138 388 140 406" fill="none" stroke={p.accent2} strokeWidth="3" opacity="0.45" />
        </g>
        <g opacity="0.85">
          <path d="M 332 400 C 362 372 428 366 478 392 C 446 400 416 410 396 422 C 416 446 420 468 420 484 C 402 462 382 446 360 436 C 350 428 342 416 332 400 Z" fill={p.mid} />
          <path d="M 336 398 C 370 374 428 370 472 392 C 424 386 380 392 336 398 Z" fill={p.near} />
        </g>
      </g>
      <g fill="none" stroke={p.cloud} strokeWidth="5" opacity="0.22" strokeLinecap="round">
        <path d="M 42 220 C 140 190 238 196 330 172" />
        <path d="M 128 350 C 220 322 304 336 402 302" />
        <path d="M 64 470 C 170 444 268 458 368 432" />
      </g>
      <g fill="none" stroke={p.dark} strokeWidth="2" opacity="0.45">
        <path d="M 198 178 q 7 -7 14 0 q 7 -7 14 0 M 354 226 q 6 -6 12 0 q 6 -6 12 0 M 86 276 q 6 -6 12 0 q 6 -6 12 0" />
      </g>
      <path d="M -10 520 C 80 470 170 504 250 486 C 340 466 420 510 510 470 L 510 700 L -10 700 Z" fill={`url(#${g("cloudSea")})`} opacity="0.96" />
      <CloudBank seed={ts + 3} color={p.cloud} count={5} minY={540} maxY={650} opacity={0.48} scale={1.5} />
      <ellipse cx="250" cy="620" rx="240" ry="70" fill={p.cloud} opacity="0.18" />
    </>
  );
}

function PsychicScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <ellipse cx="120" cy="230" rx="180" ry="110" fill={p.accent} opacity="0.16" />
      <ellipse cx="396" cy="360" rx="180" ry="120" fill={p.accent2} opacity="0.13" />
      <Stars seed={ts + 1} count={46} color={p.particle} opacity={0.85} maxY={430} size={1.8} />
      <circle cx={s.sunX} cy={s.sunY} r="140" fill={`url(#${g("sun")})`} opacity="0.45" />
      <g transform={`translate(${s.flip ? 112 : 382} 164)`}>
        <ellipse rx="76" ry="20" fill="none" stroke={p.accent} strokeWidth="7" opacity="0.5" transform="rotate(-18)" />
        <circle r="48" fill={`url(#${g("planet")})`} />
        <ellipse rx="76" ry="20" fill="none" stroke={p.accent2} strokeWidth="2.4" opacity="0.7" transform="rotate(-18)" />
        <path d="M -48 0 A 48 48 0 0 1 48 0" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.28" />
      </g>
      <g transform="rotate(-14 250 390)">
        <ellipse cx="250" cy="390" rx="230" ry="72" fill="none" stroke={p.accent} strokeWidth="2" opacity="0.22" />
        <ellipse cx="250" cy="390" rx="168" ry="50" fill="none" stroke={p.accent2} strokeWidth="1.6" opacity="0.26" />
        <ellipse cx="250" cy="390" rx="104" ry="30" fill="none" stroke={p.accent} strokeWidth="1.4" opacity="0.25" />
      </g>
      <path d={ridgePath(ts + 2, 512, 70, 4)} fill={p.far} opacity="0.7" />
      <g opacity="0.85">
        <polygon points="86,520 120,438 154,520" fill={p.mid} />
        <polygon points="120,438 154,520 128,520" fill={p.near} />
        <polygon points="356,530 398,412 440,530" fill={p.mid} />
        <polygon points="398,412 440,530 404,530" fill={p.near} />
        <polygon points="206,536 232,474 258,536" fill={p.far} />
      </g>
      <Crystal x={74} y={560} scale={1.15} color={p.accent} highlight={p.glow} opacity={0.72} />
      <Crystal x={428} y={556} scale={1.28} color={p.accent2} highlight={p.glow} opacity={0.66} />
      <path d="M -10 566 L 510 534 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <g stroke={p.accent} strokeWidth="1.5" opacity="0.26">
        <path d="M 250 548 L 40 700 M 250 548 L 160 700 M 250 548 L 250 700 M 250 548 L 340 700 M 250 548 L 460 700" />
        <path d="M 20 606 L 480 586 M 0 646 L 500 626 M 0 686 L 500 668" />
      </g>
      <path d="M 66 692 L 110 622 L 154 686 M 360 680 L 398 616 L 442 676" fill="none" stroke={p.foreground} strokeWidth="16" strokeLinejoin="round" opacity="0.6" />
    </>
  );
}

function BugScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <circle cx={s.sunX} cy={s.sunY} r="118" fill={`url(#${g("sun")})`} opacity="0.78" />
      <circle cx={s.sunX} cy={s.sunY} r="32" fill={p.sun} opacity="0.85" />
      <LightBeams sunX={s.sunX} sunY={s.sunY} count={4} opacity={0.24} gradient={g("beam")} />
      <path d={hillPath(ts + 1, 470, 32, 5)} fill={p.far} opacity="0.65" />
      <g opacity="0.9">
        <rect x="344" y="410" width="152" height="52" rx="26" fill={p.near} transform="rotate(-7 420 436)" />
        <ellipse cx="496" cy="428" rx="38" ry="30" fill={p.foreground} />
        <path d="M 352 416 C 392 404 438 402 476 410" fill="none" stroke={p.mid} strokeWidth="4" opacity="0.6" />
      </g>
      <Leaf x={-12} y={50} rotate={24} scale={1.2} color={p.near} opacity={0.9} />
      <Leaf x={512} y={42} rotate={158} scale={1.25} color={p.near} opacity={0.88} />
      <Fern x={-30} y={330} rotate={-34} scale={1.15} color={p.mid} opacity={0.75} />
      <Fern x={532} y={318} rotate={-148} scale={1.18} color={p.mid} opacity={0.72} />
      <path d="M -10 548 C 120 510 260 556 360 530 C 430 512 470 534 510 520 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <Flowers seed={ts + 3} minY={566} maxY={662} count={12} colors={[p.accent, "#ffffff", p.accent2]} size={5} />
      <GrassTufts seed={ts + 4} baseY={632} count={42} color={p.near} opacity={0.85} height={24} />
      <Fern x={-18} y={690} rotate={-18} scale={0.92} color={p.foreground} opacity={0.92} />
      <Fern x={518} y={700} rotate={-164} scale={0.95} color={p.foreground} opacity={0.9} />
      <Leaf x={40} y={648} rotate={-32} scale={0.62} color={p.foreground} opacity={0.9} />
      <Leaf x={462} y={650} rotate={210} scale={0.58} color={p.foreground} opacity={0.86} />
    </>
  );
}

function RockScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={68} maxY={220} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY} r="108" fill={`url(#${g("sun")})`} opacity="0.72" />
      <circle cx={s.sunX} cy={s.sunY} r="30" fill={p.sun} opacity="0.9" />
      <path d="M -20 520 L -20 356 L 44 338 L 86 372 L 120 364 L 156 434 L 180 520 Z" fill={p.far} opacity="0.78" />
      <path d="M 520 520 L 520 342 L 462 328 L 420 366 L 382 358 L 348 430 L 322 520 Z" fill={p.far} opacity="0.78" />
      <path d={ridgePath(ts + 2, 480, 56, 5)} fill={p.mid} opacity="0.94" />
      <g opacity="0.82">
        <Crystal x={110} y={496} scale={1.55} color={p.accent} highlight={p.glow} />
        <Crystal x={150} y={510} scale={1.05} color={p.accent2} highlight={p.glow} />
        <Crystal x={404} y={502} scale={1.5} color={p.accent2} highlight={p.glow} />
        <Crystal x={366} y={516} scale={0.95} color={p.accent} highlight={p.glow} />
      </g>
      <path d="M -10 548 C 120 518 250 548 350 530 C 430 514 480 532 510 524 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 40 582 L 124 556 L 196 590 L 280 570 L 362 600 L 444 574 L 500 592" fill="none" stroke={p.near} strokeWidth="10" opacity="0.32" />
      <path d="M 30 690 L 96 626 L 154 664 L 222 608 L 286 668 L 352 620 L 420 678 L 474 640 L 500 700 L 0 700 Z" fill={p.foreground} opacity="0.9" />
      <Crystal x={64} y={684} scale={0.85} color={p.accent} highlight={p.glow} opacity={0.7} />
      <Crystal x={444} y={690} scale={0.9} color={p.accent2} highlight={p.glow} opacity={0.7} />
    </>
  );
}

function GhostScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <Stars seed={ts + 1} count={38} color={p.particle} opacity={0.8} maxY={380} size={1.7} />
      <circle cx={s.sunX} cy={s.sunY} r="150" fill={`url(#${g("sun")})`} opacity="0.62" />
      <circle cx={s.sunX} cy={s.sunY} r="52" fill={p.sun} opacity="0.92" />
      <circle cx={s.sunX + 18} cy={s.sunY - 12} r="12" fill={p.sky[0]} opacity="0.25" />
      <circle cx={s.sunX - 14} cy={s.sunY + 16} r="8" fill={p.sky[0]} opacity="0.2" />
      <path d="M -20 300 C 60 280 110 292 160 282 C 220 270 280 290 340 280 C 400 270 460 286 520 276" fill="none" stroke={p.cloud} strokeWidth="28" opacity="0.2" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined} fill={p.near} opacity="0.95">
        <path d="M 30 510 L 30 368 L 60 368 L 60 336 L 92 336 L 92 376 L 122 376 L 122 402 L 146 402 L 146 510 Z" />
        <path d="M 18 372 L 46 330 L 74 372 Z M 76 340 L 100 296 L 124 340 Z" />
        <rect x="56" y="404" width="14" height="22" fill={p.accent} opacity="0.7" />
        <rect x="98" y="418" width="14" height="22" fill={p.accent} opacity="0.5" />
      </g>
      <path d={hillPath(ts + 2, 512, 46, 4)} fill={p.mid} opacity="0.94" />
      <BareTree x={402} y={548} scale={0.78} color={p.near} opacity={0.9} flip />
      <BareTree x={64} y={572} scale={0.6} color={p.near} opacity={0.85} />
      <g fill={p.near} opacity="0.9">
        <rect x="238" y="466" width="22" height="54" rx="11" />
        <rect x="230" y="480" width="38" height="8" rx="4" />
        <rect x="284" y="486" width="18" height="42" rx="9" />
      </g>
      <EllipseMist color={p.cloud} opacity={0.2} y={520} />
      <path d="M -10 570 C 120 540 270 574 360 556 C 430 542 476 560 510 548 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <EllipseMist color={p.accent} opacity={0.1} y={610} />
      <g fill={p.foreground} opacity="0.95">
        <path d="M 24 700 L 34 604 L 58 588 L 82 604 L 92 700 Z" />
        <path d="M 40 604 C 40 572 76 572 76 604 Z" />
        <path d="M 408 700 L 418 612 L 444 596 L 470 612 L 482 700 Z" />
        <path d="M 426 612 C 426 580 462 580 462 612 Z" />
      </g>
      <g fill="none" stroke={p.accent} strokeWidth="2" opacity="0.5">
        <path d="M 196 590 C 210 574 232 580 230 598 C 228 612 206 610 200 598" />
      </g>
      <circle cx="216" cy="588" r="4" fill={p.glow} opacity="0.8" />
      <circle cx="330" cy="624" r="3" fill={p.glow} opacity="0.7" />
    </>
  );
}

function DragonScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={5} minY={50} maxY={230} opacity={0.55} />
      <circle cx={s.sunX} cy={s.sunY + 60} r="168" fill={`url(#${g("sun")})`} opacity="0.75" />
      <circle cx={s.sunX} cy={s.sunY + 60} r="48" fill={p.sun} opacity="0.9" />
      <path d={ridgePath(ts + 2, 462, 138, 5)} fill={p.far} opacity="0.82" />
      <path d="M -20 532 L 54 458 L 96 486 L 150 430 L 206 500 L 250 466 L 292 510 L 346 462 L 410 518 L 466 470 L 520 520 L 520 560 L -20 560 Z" fill={p.mid} opacity="0.95" />
      <g transform={s.flip ? "translate(500 0) scale(-1 1)" : undefined} fill={p.near} opacity="0.95">
        <path d="M 312 540 L 338 446 L 456 446 L 480 540 Z" />
        <path d="M 318 448 C 344 430 450 430 476 448 L 462 464 C 430 452 364 452 332 464 Z" />
        <path d="M 332 420 C 358 404 436 404 462 420 L 450 434 C 422 424 372 424 344 434 Z" />
        <path d="M 346 394 C 366 380 430 380 450 394 L 440 406 C 418 398 380 398 356 406 Z" />
        <rect x="342" y="468" width="108" height="72" fill={p.dark} opacity="0.55" />
        <rect x="358" y="484" width="14" height="26" fill={p.accent} opacity="0.85" />
        <rect x="394" y="484" width="14" height="26" fill={p.accent} opacity="0.85" />
        <rect x="430" y="484" width="14" height="26" fill={p.accent} opacity="0.85" />
      </g>
      <g fill="none" stroke={p.accent} strokeWidth="2.4" opacity="0.5" strokeLinecap="round">
        <path d="M 84 262 C 120 240 158 248 186 222 C 200 208 198 190 180 184" />
        <path d="M 376 284 C 404 262 438 270 462 244" />
        <path d="M 120 330 C 156 312 190 320 214 300" stroke={p.accent2} />
      </g>
      <path d="M -10 560 C 110 530 222 566 312 544 C 402 524 468 554 510 538 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <g fill={p.foreground} opacity="0.94">
        <path d="M 46 700 L 46 574 L 66 558 L 86 574 L 86 700 Z" />
        <path d="M 36 576 L 56 548 L 76 576 Z" />
        <path d="M 58 548 L 66 520 L 74 548 Z" fill={p.accent} opacity="0.7" />
        <path d="M 34 604 L 98 604 L 98 622 L 34 622 Z" />
      </g>
      <g fill={p.accent} opacity="0.5">
        <ellipse cx="66" cy="590" rx="8" ry="14" />
      </g>
      <circle cx="218" cy="616" r="3" fill={p.glow} opacity="0.8" />
      <circle cx="344" cy="580" r="2.4" fill={p.glow} opacity="0.7" />
      <circle cx="430" cy="632" r="3.2" fill={p.glow} opacity="0.7" />
    </>
  );
}

function DarkScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <Stars seed={ts + 1} count={26} color={p.particle} opacity={0.55} maxY={330} size={1.5} />
      <circle cx={s.sunX} cy={s.sunY + 40} r="160" fill={`url(#${g("sun")})`} opacity="0.65" />
      <circle cx={s.sunX} cy={s.sunY + 40} r="58" fill={p.sun} opacity="0.86" />
      <path d="M -20 280 C 70 258 130 272 186 262 C 250 250 310 270 384 258 C 436 250 478 264 520 256" fill="none" stroke={p.cloud} strokeWidth="26" opacity="0.2" />
      <path d={ridgePath(ts + 2, 488, 64, 4)} fill={p.far} opacity="0.85" />
      <g fill={p.mid} opacity="0.95">
        <path d="M 62 560 L 62 398 C 62 368 130 368 130 398 L 130 560 L 112 560 L 112 410 C 112 390 80 390 80 410 L 80 560 Z" />
        <path d="M 332 560 L 332 414 C 332 384 402 384 402 414 L 402 560 L 384 560 L 384 426 C 384 406 350 406 350 426 L 350 560 Z" />
        <rect x="142" y="472" width="24" height="88" />
        <rect x="132" y="458" width="44" height="12" />
        <rect x="324" y="452" width="26" height="108" />
        <rect x="314" y="438" width="46" height="12" />
      </g>
      <BareTree x={428} y={566} scale={0.8} color={p.near} opacity={0.95} flip />
      <BareTree x={38} y={566} scale={0.66} color={p.near} opacity={0.9} />
      <EllipseMist color={p.cloud} opacity={0.16} y={512} />
      <path d="M -10 572 C 110 544 230 578 330 556 C 410 538 472 562 510 550 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 96 604 C 140 592 180 610 230 600 M 296 636 C 346 620 398 638 452 624" fill="none" stroke={p.accent} strokeWidth="3" opacity="0.28" />
      <g fill={p.foreground} opacity="0.96">
        <path d="M 28 700 L 38 592 L 58 576 L 78 592 L 88 700 Z" />
        <path d="M 34 592 C 34 558 82 558 82 592 Z" fill="none" stroke={p.foreground} strokeWidth="8" />
        <path d="M 436 700 L 446 608 L 466 592 L 486 608 L 496 700 Z" />
        <path d="M 442 608 C 442 576 490 576 490 608 Z" fill="none" stroke={p.foreground} strokeWidth="7" />
      </g>
      <g fill={p.accent} opacity="0.55">
        <circle cx="226" cy="602" r="4" />
        <circle cx="356" cy="580" r="3" />
      </g>
    </>
  );
}

function SteelScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={50} maxY={200} opacity={0.45} />
      <circle cx={s.sunX} cy={s.sunY + 160} r="170" fill={`url(#${g("sun")})`} opacity="0.38" />
      <circle cx={s.sunX} cy={s.sunY + 120} r="110" fill={`url(#${g("forge")})`} opacity="0.5" />
      <g opacity="0.86">
        <Gear cx={92} cy={330} r={54} teeth={10} color={p.far} />
        <Gear cx={420} cy={386} r={72} teeth={12} color={p.far} />
        <Gear cx={168} cy={428} r={34} teeth={8} color={p.mid} />
      </g>
      <path d={ridgePath(ts + 2, 478, 58, 5)} fill={p.mid} opacity="0.85" />
      <g fill={p.near} opacity="0.96">
        <rect x="40" y="366" width="30" height="142" />
        <path d="M 32 366 L 55 334 L 78 366 Z" />
        <rect x="78" y="404" width="48" height="104" />
        <rect x="76" y="396" width="52" height="10" />
        <rect x="352" y="382" width="26" height="126" />
        <path d="M 344 382 L 365 348 L 386 382 Z" />
        <rect x="394" y="416" width="66" height="92" />
        <rect x="392" y="408" width="70" height="10" />
        <rect x="182" y="428" width="120" height="80" />
        <rect x="178" y="420" width="128" height="10" />
      </g>
      <g fill={p.accent} opacity="0.72">
        <rect x="92" y="422" width="8" height="12" />
        <rect x="108" y="422" width="8" height="12" />
        <rect x="410" y="436" width="8" height="12" />
        <rect x="430" y="436" width="8" height="12" />
        <rect x="228" y="448" width="10" height="14" />
        <rect x="258" y="448" width="10" height="14" />
      </g>
      <g fill="none" stroke={p.accent2} strokeWidth="2" opacity="0.35">
        <path d="M 16 448 L 486 448 M 16 462 L 486 462" />
        <path d="M 56 368 L 56 440 M 378 384 L 378 440" />
      </g>
      <path d="M -10 520 C 110 500 200 520 280 510 C 370 498 440 516 510 504 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 0 566 L 500 546 M 0 580 L 500 560" fill="none" stroke={p.accent2} strokeWidth="2.4" opacity="0.28" />
      <g fill={p.foreground} opacity="0.95">
        <rect x="30" y="628" width="132" height="22" rx="11" />
        <rect x="54" y="606" width="18" height="42" rx="5" />
        <rect x="88" y="678" width="126" height="18" rx="9" />
        <rect x="354" y="662" width="128" height="24" rx="12" />
        <rect x="402" y="634" width="20" height="48" rx="6" />
      </g>
      <Gear cx={432} cy={682} r={30} teeth={9} color={p.foreground} />
      <Gear cx={74} cy={676} r={22} teeth={8} color={p.foreground} />
    </>
  );
}

function Gear({
  cx,
  cy,
  r,
  teeth,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  color: string;
}) {
  return (
    <g transform={`translate(${f(cx)} ${f(cy)})`}>
      {Array.from({ length: teeth }).map((_, index) => (
        <rect
          key={index}
          x={-r * 0.13}
          y={-r * 1.18}
          width={r * 0.26}
          height={r * 0.36}
          rx={r * 0.05}
          fill={color}
          transform={`rotate(${(360 / teeth) * index})`}
        />
      ))}
      <circle r={r} fill={color} />
      <circle r={r * 0.56} fill="#0b1220" opacity="0.45" />
      <circle r={r * 0.28} fill={color} />
    </g>
  );
}

function FairyScene({ s, g, p, ts }: Ctx) {
  return (
    <>
      <CloudBank seed={ts + 1} color={p.cloud} count={4} minY={70} maxY={230} opacity={0.62} />
      <circle cx={s.sunX} cy={s.sunY} r="118" fill={`url(#${g("sun")})`} opacity="0.72" />
      <circle cx={s.sunX} cy={s.sunY} r="34" fill={p.sun} opacity="0.9" />
      <g fill="none" opacity="0.24" strokeLinecap="round">
        <path d="M 62 470 C 130 260 370 260 438 470" stroke="#f9a8d4" strokeWidth="18" />
        <path d="M 84 470 C 146 288 354 288 416 470" stroke="#fde68a" strokeWidth="14" />
        <path d="M 106 470 C 162 316 338 316 394 470" stroke="#a5f3fc" strokeWidth="10" />
      </g>
      <path d={hillPath(ts + 2, 480, 40, 4)} fill={p.far} opacity="0.68" />
      <path d={hillPath(ts + 3, 528, 38, 4)} fill={p.mid} opacity="0.9" />
      <Flower x={84} y={536} scale={1.12} height={128} petal={p.accent} center={p.accent2} stem={p.near} />
      <Flower x={416} y={548} scale={0.94} height={104} petal="#c4b5fd" center={p.accent2} stem={p.near} />
      <Flower x={170} y={562} scale={0.58} height={66} petal={p.accent2} center="#ffffff" stem={p.near} />
      <path d="M -10 552 C 120 520 260 566 360 540 C 430 522 474 544 510 530 L 510 700 L -10 700 Z" fill={`url(#${g("ground")})`} />
      <path d="M 86 700 C 154 652 196 676 248 642 C 306 604 366 666 420 638 C 458 618 486 646 510 626" fill="none" stroke={p.cloud} strokeWidth="16" opacity="0.12" />
      <Flowers seed={ts + 4} minY={594} maxY={676} count={18} colors={[p.accent, p.accent2, "#ffffff", "#c4b5fd"]} size={4.6} />
      <Leaf x={2} y={672} rotate={-24} scale={0.68} color={p.foreground} opacity={0.85} />
      <Leaf x={470} y={684} rotate={204} scale={0.66} color={p.foreground} opacity={0.85} />
      <Flower x={462} y={696} scale={0.64} height={74} petal={p.accent} center={p.accent2} stem={p.foreground} />
    </>
  );
}

function Flower({
  x,
  y,
  scale = 1,
  height = 100,
  petal,
  center,
  stem,
}: {
  x: number;
  y: number;
  scale?: number;
  height?: number;
  petal: string;
  center: string;
  stem: string;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(scale)})`}>
      <path d={`M 0 0 C -10 -${height * 0.35} 8 -${height * 0.7} 0 -${height}`} fill="none" stroke={stem} strokeWidth="7" strokeLinecap="round" />
      <path d={`M -4 -${height * 0.42} C -30 -${height * 0.5} -40 -${height * 0.56} -46 -${height * 0.68} C -24 -${height * 0.62} -10 -${height * 0.54} -4 -${height * 0.42} Z`} fill={stem} />
      <g transform={`translate(0 -${height})`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <ellipse key={index} cx="0" cy="-24" rx="15" ry="26" fill={petal} transform={`rotate(${index * 60})`} opacity="0.92" />
        ))}
        <circle r="15" fill={center} />
        <circle r="7" fill="#ffffff" opacity="0.35" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Particules et premier plan                                          */
/* ------------------------------------------------------------------ */

function ParticleField({ s, p }: { s: SceneSpec; p: SceneSpec["palette"] }) {
  const rand = mulberry32(s.detailSeed);
  const kinds: Record<SceneKind, "embers" | "bubbles" | "sparks" | "petals" | "snow" | "stars" | "dust" | "wisps"> = {
    normal: "petals",
    fire: "embers",
    water: "bubbles",
    electric: "sparks",
    grass: "petals",
    ice: "snow",
    fighting: "dust",
    poison: "bubbles",
    ground: "dust",
    flying: "petals",
    psychic: "stars",
    bug: "dust",
    rock: "dust",
    ghost: "wisps",
    dragon: "embers",
    dark: "wisps",
    steel: "sparks",
    fairy: "stars",
  };
  const kind = kinds[s.kind];
  const count = kind === "stars" ? 20 : 16;
  return (
    <g>
      {Array.from({ length: count }).map((_, index) => {
        const x = 18 + rand() * 464;
        const y = 90 + rand() * 470;
        const r = 1.4 + rand() * 2.4;
        const delay = rand() * 5;
        const duration = 4 + rand() * 4;
        const style = { animationDelay: `${f(delay)}s`, animationDuration: `${f(duration)}s` };
        if (kind === "embers") {
          return <circle key={index} className="pv-scene-particle" style={style} cx={f(x)} cy={f(y)} r={f(r * 0.8)} fill={p.particle} opacity={0.85} />;
        }
        if (kind === "bubbles") {
          return <circle key={index} className="pv-scene-particle" style={style} cx={f(x)} cy={f(y)} r={f(r + 1.2)} fill="none" stroke={p.particle} strokeWidth="1.2" opacity={0.55} />;
        }
        if (kind === "sparks") {
          return <path key={index} className="pv-scene-particle" style={style} d={StarPath({ x, y, r: r * 1.9 })} fill={p.particle} opacity={0.82} />;
        }
        if (kind === "petals") {
          const rot = rand() * 180;
          return <ellipse key={index} className="pv-scene-particle" style={style} cx={f(x)} cy={f(y)} rx={f(r * 1.9)} ry={f(r * 0.7)} fill={index % 3 === 0 ? p.accent : p.particle} opacity={0.72} transform={`rotate(${f(rot)} ${f(x)} ${f(y)})`} />;
        }
        if (kind === "snow") {
          return index % 3 === 0 ? (
            <path key={index} className="pv-scene-particle" style={style} d={StarPath({ x, y, r: r * 1.8 })} fill={p.particle} opacity={0.8} />
          ) : (
            <circle key={index} className="pv-scene-particle" style={style} cx={f(x)} cy={f(y)} r={f(r * 0.75)} fill={p.particle} opacity={0.75} />
          );
        }
        if (kind === "stars") {
          return <path key={index} className="pv-scene-particle" style={style} d={StarPath({ x, y, r: r * 2.2 })} fill={p.particle} opacity={0.82} />;
        }
        if (kind === "wisps") {
          return (
            <g key={index} className="pv-scene-particle" style={style} opacity={0.7}>
              <circle cx={f(x)} cy={f(y)} r={f(r * 1.7)} fill={p.glow} opacity="0.28" />
              <circle cx={f(x)} cy={f(y)} r={f(r * 0.55)} fill={p.particle} />
            </g>
          );
        }
        return <circle key={index} className="pv-scene-particle" style={style} cx={f(x)} cy={f(y)} r={f(r * 0.65)} fill={p.particle} opacity={0.55} />;
      })}
    </g>
  );
}

function Foreground({ s, p, ts }: Ctx) {
  switch (s.kind) {
    case "normal":
      return (
        <>
          <path d="M 0 700 L 0 636 C 42 612 82 632 120 650 C 96 664 84 684 84 700 Z" fill={p.foreground} opacity="0.88" />
          <path d="M 500 700 L 500 618 C 456 600 418 622 386 642 C 416 660 430 682 430 700 Z" fill={p.foreground} opacity="0.86" />
          <GrassTufts seed={ts + 20} baseY={692} count={40} color={p.foreground} opacity={0.95} height={30} />
          <Flowers seed={ts + 21} minY={648} maxY={686} count={8} colors={[p.accent, p.accent2, "#fff"]} size={5} />
        </>
      );
    case "fire":
      return (
        <>
          <path d="M 0 700 L 0 600 L 48 562 L 86 620 L 122 590 L 158 700 Z" fill={p.foreground} opacity="0.95" />
          <path d="M 500 700 L 500 592 L 454 554 L 420 614 L 386 584 L 342 700 Z" fill={p.foreground} opacity="0.95" />
          <path d="M 0 700 L 0 662 L 86 686 L 180 672 L 242 700 Z M 500 700 L 500 652 L 420 682 L 310 664 L 268 700 Z" fill={p.dark} opacity="0.85" />
        </>
      );
    case "water":
      return (
        <>
          <path d="M 0 700 L 0 660 C 52 632 104 644 152 668 C 176 680 192 690 204 700 Z" fill={p.foreground} opacity="0.9" />
          <path d="M 500 700 L 500 652 C 448 630 402 642 356 666 C 334 678 320 690 310 700 Z" fill={p.foreground} opacity="0.9" />
          <path d="M 0 672 C 80 648 148 662 208 684 M 500 662 C 430 642 370 656 312 678" fill="none" stroke={p.accent} strokeWidth="4" opacity="0.5" strokeLinecap="round" />
          <circle cx="34" cy="660" r="4" fill={p.cloud} opacity="0.35" />
          <circle cx="470" cy="642" r="3" fill={p.cloud} opacity="0.35" />
        </>
      );
    case "electric":
      return (
        <>
          <path d="M 0 700 L 0 610 L 42 574 L 78 626 L 112 592 L 150 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 500 700 L 500 602 L 454 566 L 420 622 L 384 588 L 338 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 112 592 L 98 628 L 114 626 L 100 660 M 384 588 L 398 626 L 382 624 L 398 662" fill="none" stroke={p.accent} strokeWidth="2.2" opacity="0.55" />
        </>
      );
    case "grass":
      return (
        <>
          <Fern x={-24} y={710} rotate={-16} scale={1.02} color={p.foreground} opacity={0.96} />
          <Fern x={528} y={714} rotate={-164} scale={1.02} color={p.foreground} opacity={0.94} />
          <GrassTufts seed={ts + 22} baseY={696} count={46} color={p.foreground} opacity={0.96} height={32} />
          <Flowers seed={ts + 23} minY={638} maxY={686} count={9} colors={[p.accent, p.accent2, "#fff"]} size={5.2} />
        </>
      );
    case "ice":
      return (
        <>
          <Crystal x={34} y={682} scale={1.28} color={p.foreground} highlight={p.near} opacity={0.95} />
          <Crystal x={88} y={702} scale={0.86} color={p.near} highlight={p.cloud} opacity={0.92} />
          <Crystal x={468} y={686} scale={1.36} color={p.foreground} highlight={p.near} opacity={0.95} />
          <Crystal x={414} y={704} scale={0.78} color={p.near} highlight={p.cloud} opacity={0.9} />
          <path d="M 0 700 C 60 676 120 690 176 700 Z M 500 700 C 440 672 376 686 318 700 Z" fill={p.cloud} opacity="0.2" />
        </>
      );
    case "fighting":
      return (
        <>
          <path d="M 0 700 L 0 640 L 40 604 L 74 638 L 106 612 L 148 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 500 700 L 500 628 L 456 596 L 424 630 L 392 606 L 344 700 Z" fill={p.foreground} opacity="0.96" />
          <GrassTufts seed={ts + 24} baseY={692} count={24} color={p.foreground} opacity={0.9} height={22} />
        </>
      );
    case "poison":
      return (
        <>
          <path d="M 0 700 L 0 648 C 26 630 48 644 60 662 L 74 700 Z M 500 700 L 500 646 C 472 628 452 646 440 664 L 426 700 Z" fill={p.foreground} opacity="0.95" />
          <Mushroom x={28} y={704} scale={0.82} cap={p.accent} stem={p.cloud} spots={p.accent2} />
          <Mushroom x={474} y={704} scale={0.74} cap={p.accent2} stem={p.cloud} spots={p.accent} />
          <g stroke={p.foreground} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.95">
            <path d="M 96 700 C 102 660 94 636 106 610 M 116 700 C 116 670 124 654 134 634 M 388 700 C 384 664 392 640 384 616 M 410 700 C 412 674 404 654 422 636" />
          </g>
        </>
      );
    case "ground":
      return (
        <>
          <path d="M 0 700 L 0 650 C 54 624 102 652 158 670 C 110 678 84 690 74 700 Z" fill={p.foreground} opacity="0.9" />
          <path d="M 500 700 L 500 636 C 446 618 404 650 352 664 C 400 676 424 690 430 700 Z" fill={p.foreground} opacity="0.88" />
          <path d="M 86 700 L 124 650 L 158 676 L 204 642 L 248 700 Z" fill={p.foreground} opacity="0.8" />
        </>
      );
    case "flying":
      return (
        <>
          <CloudBank seed={ts + 25} color={p.foreground} count={2} minY={610} maxY={660} opacity={0.42} scale={1.7} />
          <path d="M 26 700 C 48 660 84 650 118 666 C 148 646 190 660 196 700 Z" fill={p.foreground} opacity="0.35" />
          <path d="M 500 700 C 478 654 444 648 410 664 C 378 642 336 658 330 700 Z" fill={p.foreground} opacity="0.35" />
          <ellipse cx="94" cy="630" rx="10" ry="3.4" fill={p.cloud} opacity="0.6" transform="rotate(-24 94 630)" />
          <ellipse cx="414" cy="614" rx="9" ry="3" fill={p.cloud} opacity="0.55" transform="rotate(28 414 614)" />
        </>
      );
    case "psychic":
      return (
        <>
          <Crystal x={30} y={690} scale={1.2} color={p.foreground} highlight={p.accent} opacity={0.92} />
          <Crystal x={82} y={704} scale={0.76} color={p.near} highlight={p.accent2} opacity={0.86} />
          <Crystal x={470} y={694} scale={1.28} color={p.foreground} highlight={p.accent2} opacity={0.92} />
          <Crystal x={420} y={706} scale={0.7} color={p.near} highlight={p.accent} opacity={0.84} />
        </>
      );
    case "bug":
      return (
        <>
          <Fern x={-22} y={706} rotate={-18} scale={1.06} color={p.foreground} opacity={0.97} />
          <Fern x={526} y={708} rotate={-163} scale={1.06} color={p.foreground} opacity={0.95} />
          <Leaf x={-10} y={644} rotate={28} scale={0.86} color={p.foreground} opacity={0.92} />
          <Leaf x={510} y={632} rotate={152} scale={0.82} color={p.foreground} opacity={0.9} />
          <GrassTufts seed={ts + 26} baseY={692} count={34} color={p.foreground} opacity={0.95} height={28} />
        </>
      );
    case "rock":
      return (
        <>
          <path d="M 0 700 L 0 634 L 40 604 L 78 638 L 112 618 L 154 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 500 700 L 500 626 L 456 596 L 420 634 L 388 612 L 340 700 Z" fill={p.foreground} opacity="0.96" />
          <Crystal x={110} y={690} scale={0.7} color={p.accent} highlight={p.glow} opacity={0.6} />
        </>
      );
    case "ghost":
      return (
        <>
          <BareTree x={26} y={700} scale={0.72} color={p.foreground} opacity={0.96} />
          <BareTree x={482} y={706} scale={0.76} color={p.foreground} opacity={0.96} flip />
          <path d="M 0 700 L 0 644 C 32 630 56 648 68 670 L 80 700 Z M 500 700 L 500 646 C 470 630 446 648 436 670 L 424 700 Z" fill={p.foreground} opacity="0.95" />
        </>
      );
    case "dragon":
      return (
        <>
          <path d="M 0 700 L 0 614 L 38 578 L 72 626 L 106 604 L 146 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 500 700 L 500 610 L 462 574 L 430 624 L 398 602 L 354 700 Z" fill={p.foreground} opacity="0.96" />
          <g fill={p.foreground} opacity="0.96">
            <rect x="64" y="610" width="30" height="90" />
            <rect x="54" y="596" width="50" height="16" />
            <path d="M 78 590 L 102 562 L 126 590 L 112 580 L 104 598 L 92 582 Z" fill={p.accent} opacity="0.5" />
          </g>
        </>
      );
    case "dark":
      return (
        <>
          <path d="M 0 700 L 0 622 L 34 594 L 64 632 L 96 612 L 138 700 Z" fill={p.foreground} opacity="0.96" />
          <path d="M 500 700 L 500 618 L 466 590 L 434 634 L 402 610 L 358 700 Z" fill={p.foreground} opacity="0.96" />
          <BareTree x={28} y={700} scale={0.64} color={p.foreground} opacity={0.94} />
        </>
      );
    case "steel":
      return (
        <>
          <rect x="0" y="654" width="190" height="46" rx="12" fill={p.foreground} opacity="0.96" />
          <rect x="44" y="620" width="22" height="80" rx="7" fill={p.foreground} opacity="0.96" />
          <rect x="310" y="662" width="190" height="38" rx="12" fill={p.foreground} opacity="0.96" />
          <rect x="430" y="628" width="22" height="72" rx="7" fill={p.foreground} opacity="0.96" />
          <Gear cx={112} cy={682} r={34} teeth={10} color={p.foreground} />
          <Gear cx={398} cy={686} r={30} teeth={9} color={p.foreground} />
        </>
      );
    case "fairy":
      return (
        <>
          <path d="M 0 700 L 0 646 C 38 628 66 650 78 674 L 86 700 Z M 500 700 L 500 640 C 462 622 434 648 422 672 L 414 700 Z" fill={p.foreground} opacity={0.9} />
          <Flower x={34} y={706} scale={0.78} height={86} petal={p.accent} center={p.accent2} stem={p.foreground} />
          <Flower x={468} y={708} scale={0.74} height={80} petal="#c4b5fd" center={p.accent2} stem={p.foreground} />
          <Leaf x={132} y={700} rotate={-26} scale={0.52} color={p.foreground} opacity={0.9} />
        </>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Rendu                                                               */
/* ------------------------------------------------------------------ */

function SceneContent({ ctx }: { ctx: Ctx }) {
  switch (ctx.s.kind) {
    case "normal":
      return <NormalScene {...ctx} />;
    case "fire":
      return <FireScene {...ctx} />;
    case "water":
      return <WaterScene {...ctx} />;
    case "electric":
      return <ElectricScene {...ctx} />;
    case "grass":
      return <GrassScene {...ctx} />;
    case "ice":
      return <IceScene {...ctx} />;
    case "fighting":
      return <FightingScene {...ctx} />;
    case "poison":
      return <PoisonScene {...ctx} />;
    case "ground":
      return <GroundScene {...ctx} />;
    case "flying":
      return <FlyingScene {...ctx} />;
    case "psychic":
      return <PsychicScene {...ctx} />;
    case "bug":
      return <BugScene {...ctx} />;
    case "rock":
      return <RockScene {...ctx} />;
    case "ghost":
      return <GhostScene {...ctx} />;
    case "dragon":
      return <DragonScene {...ctx} />;
    case "dark":
      return <DarkScene {...ctx} />;
    case "steel":
      return <SteelScene {...ctx} />;
    case "fairy":
      return <FairyScene {...ctx} />;
    default:
      return null;
  }
}

export function CardScene({ spec, layer }: { spec: SceneSpec; layer: "back" | "front" }) {
  const p = spec.palette;
  const id = `pv-sc-${spec.seed.toString(36)}`;
  const g = (name: string) => `${id}-${name}`;
  const ctx: Ctx = {
    s: spec,
    g,
    p,
    ts: spec.terrainSeed,
    ds: spec.detailSeed,
  };

  if (layer === "front") {
    return (
      <svg
        className="pv-scene-svg pv-scene-svg-front"
        viewBox="0 0 500 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <Foreground {...ctx} />
        <ParticleField s={spec} p={p} />
      </svg>
    );
  }

  return (
    <>
      <svg
        className="pv-scene-svg pv-scene-svg-back"
        viewBox="0 0 500 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="0.58" stopColor={p.sky[1]} />
            <stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
          <linearGradient id={g("emberSky")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.accent2} stopOpacity="0.1" />
            <stop offset="0.6" stopColor={p.accent2} stopOpacity="0.28" />
            <stop offset="1" stopColor={p.accent} stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={g("canopy")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.near} stopOpacity="0.55" />
            <stop offset="1" stopColor={p.near} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={g("sun")}>
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="0.22" stopColor={p.sun} stopOpacity="0.8" />
            <stop offset="0.62" stopColor={p.sun} stopOpacity="0.18" />
            <stop offset="1" stopColor={p.sun} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={g("forge")}>
            <stop offset="0" stopColor={p.accent2} stopOpacity="0.8" />
            <stop offset="1" stopColor={p.accent2} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={g("halo")} cx="50%" cy="48%" r="55%">
            <stop offset="0" stopColor={p.glow} stopOpacity="0.46" />
            <stop offset="0.5" stopColor={p.glow} stopOpacity="0.12" />
            <stop offset="1" stopColor={p.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={g("ground")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.ground[0]} />
            <stop offset="1" stopColor={p.ground[1]} />
          </linearGradient>
          <linearGradient id={g("water")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.ground[0]} />
            <stop offset="1" stopColor={p.ground[1]} />
          </linearGradient>
          <linearGradient id={g("iceGround")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.ground[0]} />
            <stop offset="1" stopColor={p.ground[1]} />
          </linearGradient>
          <linearGradient id={g("cloudSea")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.cloud} stopOpacity="0.42" />
            <stop offset="1" stopColor={p.far} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={g("reflect")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
            <stop offset="1" stopColor={p.sun} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g("beam")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.glow} stopOpacity="0.65" />
            <stop offset="1" stopColor={p.glow} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={g("planet")} cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor={p.glow} />
            <stop offset="0.45" stopColor={p.accent} />
            <stop offset="1" stopColor={p.mid} />
          </radialGradient>
        </defs>
        <rect width="500" height="700" fill={`url(#${g("sky")})`} />
        <SceneContent ctx={ctx} />
        <rect width="500" height="700" fill={`url(#${g("halo")})`} />
      </svg>
      <span className={`pv-scene-mood pv-mood-${spec.mood}`} aria-hidden />
    </>
  );
}

export default CardScene;
export type { ReactNode };
