import React from 'react';
import Svg, { G, Path } from 'react-native-svg';
import { scenePalette, type Biome, type Phase } from '../theme/time';
import { propColors } from './Backdrop';
import { Bush, Conifer, Cow, Fence, Palm, Rock, RoundTree, Saguaro, Tent, type PropColors } from './props';

/** All home-screen geometry is in a 390-wide space and scaled to the phone. */
export const HORIZON = 268;
const FLAT = 470;
export const NODE_GAP = 164;
export const SWING = 80;

/** side: which side of the road the sign stands on. x: where the middle of the road is. */
export type Node = { y: number; side: -1 | 1; x: number };

/** The road leaves the horizon as a thread, widens to full size, then swings away from each sign. */
export function makeRoad(nodes: Node[], end: number, w: number) {
  const mid = w / 2;
  const pts: { y: number; x: number }[] = [
    { y: HORIZON, x: mid + 43 },
    { y: 318, x: mid + 13 },
    { y: 410, x: mid - 3 },
    ...nodes.map((n) => ({ y: n.y, x: n.x })),
    { y: end + 40, x: mid },
  ];
  const x = (y: number) => {
    if (y <= pts[0].y) return pts[0].x;
    for (let i = 0; i < pts.length - 1; i++) {
      if (y <= pts[i + 1].y) {
        const t = (y - pts[i].y) / (pts[i + 1].y - pts[i].y);
        const e = (1 - Math.cos(Math.PI * t)) / 2;
        return pts[i].x + (pts[i + 1].x - pts[i].x) * e;
      }
    }
    return pts[pts.length - 1].x;
  };
  const breadth = (y: number) => {
    const t = Math.min(1, Math.max(0, (y - HORIZON) / (FLAT - HORIZON)));
    return 5 + 83 * Math.pow(t, 1.25);
  };
  return { x, w: breadth };
}

type Section = { from: number; biome: Biome };

const Scenery = ({ biome, x, y, s, k, c }: { biome: Biome; x: number; y: number; s: number; k: number; c: PropColors }) => {
  const i = k % 5;
  if (biome === 'desert') return i === 1 || i === 3 ? <Rock x={x} y={y} s={s} c={c} /> : i === 4 ? <Bush x={x} y={y} s={s * 0.7} c={c} /> : <Saguaro x={x} y={y} s={s} c={c} />;
  if (biome === 'forest') return i === 3 ? <Rock x={x} y={y} s={s * 0.8} c={c} /> : <Conifer x={x} y={y} s={s * (i === 1 ? 0.8 : 1.1)} c={c} />;
  if (biome === 'coast') return i === 2 ? <Rock x={x} y={y} s={s * 0.8} c={c} /> : <Palm x={x} y={y} s={s} c={c} />;
  return i === 1 ? <Bush x={x} y={y} s={s} c={c} /> : i === 3 ? <Cow x={x} y={y} s={s} c={c} /> : <RoundTree x={x} y={y} s={s} c={c} />;
};

/** Trees, cows and rocks for the land beyond the signs. Always in the same places, back to front. */
const wild = (height: number) =>
  Array.from({ length: Math.ceil((height - HORIZON - 70) / 46) * 2 }, (_, k) => {
    const row = Math.floor(k / 2);
    const jitter = (n: number) => ((row * 73 + (k % 2) * 131 + n * 57) % 100) / 100;
    return { k, side: (k % 2 ? 1 : -1) as -1 | 1, y: HORIZON + 78 + row * 46 + jitter(1) * 22, out: 6 + ((row * 97 + (k % 2) * 61) % 330), s: Math.min(1.25, 0.6 + row * 0.12) * (0.8 + jitter(2) * 0.35) };
  });

type Props = { /** In screen pixels. */ width: number; /** Size of one map unit, and how many of them the signs need. */ unit: number; w: number; height: number; phase: Phase; nodes: Node[]; sections: Section[]; road: ReturnType<typeof makeRoad> };

/** The ground, the road and everything growing beside it. Static, so it is drawn once. */
export const RoadMap = React.memo(function RoadMap({ width, unit, w, height, phase, nodes, sections, road }: Props) {
  // Land to the left and right of the signs, when the window is wider than they need.
  const spare = (width / unit - w) / 2;
  const x0 = -spare;
  const x1 = w + spare;
  const pal = scenePalette(sections[0].biome, phase);

  // Tablets have a sign on both sides of every bend.
  const signs = w > 390 ? nodes.flatMap((n) => [n, { ...n, side: 1 as const }]) : nodes;

  const edge = (side: -1 | 1, extra = 0) => {
    const out: string[] = [];
    for (let y = HORIZON; y <= height + 20; y += y < 340 ? 3 : 8) out.push(`${(road.x(y) + side * (road.w(y) / 2 + extra * Math.min(1, road.w(y) / 60))).toFixed(1)} ${y}`);
    return out;
  };
  const band = (extra: number) => `M${edge(-1, extra).join('L')}L${edge(1, extra).reverse().join('L')}Z`;
  const line = (inset: number) => `M${edge(-1, -inset).join('L')}M${edge(1, -inset).join('L')}`;

  const dashes: string[] = [];
  for (let y = HORIZON + 14; y < height; ) {
    const k = road.w(y) / 88;
    const len = 6 + 24 * k;
    const half = 0.5 + 2.4 * k;
    const y2 = y + len;
    dashes.push(`M${road.x(y) - half} ${y}L${road.x(y) + half} ${y}L${road.x(y2) + half} ${y2}L${road.x(y2) - half} ${y2}Z`);
    y = y2 + 4 + 20 * k;
  }

  return (
    <Svg width={width} height={(height - HORIZON) * unit} viewBox={`${x0} ${HORIZON} ${width / unit} ${height - HORIZON}`}>
      {sections.map((s, i) => {
        const p = scenePalette(s.biome, phase);
        const y = i === 0 ? HORIZON - 10 : s.from;
        // The same rise and fall as a phone shows, repeated for as long as the window is wide.
        const waves = Math.max(1, Math.round((x1 - x0) / 420));
        const span = (x1 - x0) / waves;
        const hill = (n: number) => { const a = x0 + n * span; const at = (t: number) => (a + (span * t) / 390).toFixed(1); return `C${at(70)} ${y - 26} ${at(130)} ${y + 20} ${at(205)} ${y - 4} S${at(330)} ${y - 26} ${at(390)} ${y}`; };
        const wave = `M${x0} ${y} ${Array.from({ length: waves }, (_, n) => hill(n)).join(' ')}`;
        return (
          <G key={i}>
            {i > 0 && <Path d={`${wave} V${height + 20} H${x0} Z`} fill={p.groundShade} transform="translate(0 -9)" />}
            <Path d={`${wave} V${height + 20} H${x0} Z`} fill={p.ground} />
          </G>
        );
      })}
      {/* soft patches so big fields of ground don't read as flat color */}
      {signs.map((n, i) => {
        const s = [...sections].reverse().find((q) => q.from <= n.y) ?? sections[0];
        const p = scenePalette(s.biome, phase);
        const cx = n.side === -1 ? 96 : w - 96;
        return <Path key={i} d={`M${cx - 92} ${n.y + 62} Q${cx - 70} ${n.y + 44} ${cx} ${n.y + 48} T${cx + 92} ${n.y + 64} Q${cx + 40} ${n.y + 80} ${cx - 20} ${n.y + 76} T${cx - 92} ${n.y + 62} Z`} fill={p.groundShade} opacity={0.55} />;
      })}
      <Path d={band(9)} fill="#000" opacity={0.09} />
      <Path d={band(3)} fill="#000" opacity={0.12} transform="translate(3 0)" />
      <Path d={band(0)} fill={pal.road} />
      <Path d={line(6)} stroke={pal.paint} strokeWidth={2} fill="none" opacity={0.9} />
      <Path d={dashes.join('')} fill="#FFC91F" />
      {signs.flatMap((n, i) => {
        const s = [...sections].reverse().find((q) => q.from <= n.y) ?? sections[0];
        const c = propColors(scenePalette(s.biome, phase), phase);
        const far = n.side === -1 ? w : 0;
        const dir = n.side === -1 ? -1 : 1;
        return [
          <Scenery key={`a${i}`} biome={s.biome} x={far + dir * 26} y={n.y - 18} s={0.95} k={i * 2} c={c} />,
          <Scenery key={`b${i}`} biome={s.biome} x={far + dir * 40} y={n.y + 46} s={0.72} k={i * 2 + 1} c={c} />,
          <Scenery key={`c${i}`} biome={s.biome} x={n.side === -1 ? 12 : w - 12} y={n.y - 62} s={0.66} k={i + 2} c={c} />,
        ];
      })}
      {spare > 24 && wild(height).map(({ y, out, side, s, k }) => {
        const x = side === -1 ? -out : w + out;
        if (x < x0 + 14 || x > x1 - 14) return null;
        const at = [...sections].reverse().find((q) => q.from <= y - 30) ?? sections[0];
        return <Scenery key={`w${k}`} biome={at.biome} x={x} y={y} s={s} k={k} c={propColors(scenePalette(at.biome, phase), phase)} />;
      })}
      {sections[0].biome === 'plains' && <Fence x={w - 104} y={352} s={0.9} w={105} c={propColors(pal, phase)} />}
      {sections[0].biome === 'forest' && <Tent x={w - 60} y={372} s={1.1} c={propColors(pal, phase)} />}
      {sections[0].biome === 'desert' && <Saguaro x={w - 48} y={378} s={1.1} c={propColors(pal, phase)} />}
      {sections[0].biome === 'coast' && <Palm x={w - 50} y={378} s={1.05} c={propColors(pal, phase)} />}
    </Svg>
  );
});
