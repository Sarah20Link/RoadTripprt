import React, { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { scenePalette, type Biome, type Phase, type ScenePalette } from '../theme/time';
import { Barn, Cloud, Conifer, Lighthouse, Palm, RoundTree, Saguaro, Windpump, type PropColors } from './props';

export const propColors = (p: ScenePalette, phase: Phase): PropColors => ({
  tree: p.tree, treeShade: p.treeShade, near: p.near, nearShade: p.nearShade, ground: p.ground, groundShade: p.groundShade, night: phase === 'night',
});

const Mesa = ({ x, y, w, h, fill, shade }: { x: number; y: number; w: number; h: number; fill: string; shade: string }) => (
  <G>
    <Path d={`M${x} ${y} L${x + w * 0.1} ${y - h * 0.42} L${x + w * 0.17} ${y - h * 0.46} L${x + w * 0.19} ${y - h * 0.96} Q${x + w * 0.2} ${y - h} ${x + w * 0.26} ${y - h} H${x + w * 0.74} Q${x + w * 0.79} ${y - h} ${x + w * 0.8} ${y - h * 0.95} L${x + w * 0.83} ${y - h * 0.46} L${x + w * 0.9} ${y - h * 0.4} L${x + w} ${y} Z`} fill={fill} />
    <Path d={`M${x + w * 0.58} ${y - h} H${x + w * 0.74} Q${x + w * 0.79} ${y - h} ${x + w * 0.8} ${y - h * 0.95} L${x + w * 0.83} ${y - h * 0.46} L${x + w * 0.9} ${y - h * 0.4} L${x + w} ${y} H${x + w * 0.62} L${x + w * 0.66} ${y - h * 0.44} L${x + w * 0.56} ${y - h * 0.5} Z`} fill={shade} />
    <Path d={`M${x + w * 0.19} ${y - h * 0.8} H${x + w * 0.56} M${x + w * 0.18} ${y - h * 0.62} H${x + w * 0.5}`} stroke={shade} strokeWidth={Math.max(1, h * 0.02)} opacity={0.6} />
  </G>
);

const Peak = ({ x, y, w, h, fill, shade, snow }: { x: number; y: number; w: number; h: number; fill: string; shade: string; snow?: string }) => {
  const cx = x + w * 0.46;
  return (
    <G>
      <Path d={`M${x} ${y} L${x + w * 0.2} ${y - h * 0.42} L${x + w * 0.27} ${y - h * 0.46} L${cx} ${y - h} L${x + w * 0.66} ${y - h * 0.58} L${x + w * 0.73} ${y - h * 0.56} L${x + w} ${y} Z`} fill={fill} />
      <Path d={`M${cx} ${y - h} L${x + w * 0.66} ${y - h * 0.58} L${x + w * 0.73} ${y - h * 0.56} L${x + w} ${y} H${x + w * 0.56} L${x + w * 0.5} ${y - h * 0.44} L${x + w * 0.55} ${y - h * 0.6} Z`} fill={shade} />
      {snow && (
        <Path d={`M${cx} ${y - h} L${x + w * 0.58} ${y - h * 0.75} L${x + w * 0.53} ${y - h * 0.68} L${x + w * 0.48} ${y - h * 0.76} L${x + w * 0.42} ${y - h * 0.66} L${x + w * 0.36} ${y - h * 0.73} Z`} fill={snow} />
      )}
    </G>
  );
};

function Land({ biome, p, c, phase }: { biome: Biome; p: ScenePalette; c: PropColors; phase: Phase }) {
  const snow = phase === 'night' ? '#8FB1C4' : phase === 'dusk' ? '#FFD2C0' : '#FFFFFF';
  if (biome === 'desert') {
    return (
      <G>
        <Mesa x={-30} y={232} w={170} h={74} fill={p.far} shade={p.farShade} />
        <Mesa x={262} y={232} w={96} h={96} fill={p.far} shade={p.farShade} />
        <Path d="M0 226 Q90 212 190 222 T400 216 V300 H0 Z" fill={p.farShade} />
        <Mesa x={300} y={250} w={150} h={104} fill={p.mid} shade={p.midShade} />
        <Mesa x={40} y={244} w={74} h={78} fill={p.mid} shade={p.midShade} />
        <Path d="M0 240 Q60 230 130 240 Q230 252 400 238 V300 H0 Z" fill={p.near} />
        <Path d="M0 254 Q120 242 220 256 Q320 266 400 252 V300 H0 Z" fill={p.ground} />
        <Saguaro x={34} y={268} s={0.8} c={c} />
        <Saguaro x={352} y={272} s={0.95} c={c} />
      </G>
    );
  }
  if (biome === 'forest') {
    return (
      <G>
        <Peak x={-60} y={236} w={230} h={126} fill={p.far} shade={p.farShade} snow={snow} />
        <Peak x={196} y={236} w={250} h={150} fill={p.far} shade={p.farShade} snow={snow} />
        <Peak x={96} y={240} w={170} h={84} fill={p.mid} shade={p.midShade} />
        <Path d="M0 214 L30 204 L64 214 L104 200 L150 218 L206 206 L254 220 L300 202 L344 214 L400 198 V300 H0 Z" fill={p.near} />
        <Path d="M0 236 Q100 224 200 238 T400 232 V300 H0 Z" fill={p.nearShade} />
        <Path d="M0 254 Q120 244 210 256 T400 250 V300 H0 Z" fill={p.ground} />
        {[[8, 262, 0.9], [34, 256, 0.7], [58, 264, 1], [92, 256, 0.6], [306, 256, 0.62], [330, 264, 0.95], [358, 257, 0.75], [386, 268, 1.1]].map(([x, y, s]) => (
          <Conifer key={x} x={x} y={y} s={s} c={c} />
        ))}
      </G>
    );
  }
  if (biome === 'coast') {
    return (
      <G>
        <Rect x={0} y={196} width={400} height={104} fill={p.far} />
        <Path d="M0 214 H400 V300 H0 Z" fill={p.mid} />
        <Path d="M70 205 H112 M150 201 H176 M96 222 H150 M176 231 H236 M60 236 H92 M214 209 H244" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" opacity={phase === 'night' ? 0.25 : 0.55} />
        <Path d="M400 178 Q350 172 326 188 Q316 200 296 204 L284 214 H400 Z" fill={p.tree} />
        <Path d="M400 200 Q340 196 296 204 L276 218 Q330 224 400 222 Z" fill={p.nearShade} />
        <Lighthouse x={350} y={180} s={0.85} c={c} />
        <Path d="M0 250 Q90 238 180 248 Q300 262 400 240 V300 H0 Z" fill="#FFFFFF" opacity={phase === 'night' ? 0.2 : 0.75} />
        <Path d="M0 256 Q90 244 180 254 Q300 268 400 246 V300 H0 Z" fill={p.ground} />
        <Palm x={26} y={272} s={1.15} c={c} />
        <Palm x={62} y={264} s={0.8} c={c} />
      </G>
    );
  }
  return (
    <G>
      <Path d="M0 214 Q50 186 110 204 Q170 180 230 206 Q300 184 400 208 V300 H0 Z" fill={p.far} />
      <Path d="M0 228 Q70 204 150 224 Q250 246 400 214 V300 H0 Z" fill={p.mid} />
      <Path d="M150 224 Q250 246 400 214 V240 Q280 254 150 224 Z" fill={p.midShade} />
      <Path d="M0 244 Q110 226 210 246 Q310 262 400 240 V300 H0 Z" fill={p.near} />
      <Path d="M250 254 Q320 258 400 241 M236 249 Q320 251 400 233" stroke={p.nearShade} strokeWidth={2} fill="none" opacity={0.7} />
      <Path d="M0 256 Q120 246 220 258 T400 254 V300 H0 Z" fill={p.ground} />
      <Barn x={70} y={250} s={0.92} c={c} />
      <Windpump x={334} y={250} s={0.95} c={c} />
      <RoundTree x={24} y={256} s={0.7} c={c} />
      <RoundTree x={372} y={260} s={0.85} c={c} />
    </G>
  );
}

const STARS = [[24, 30, 1.2], [62, 74, 0.9], [96, 22, 1.4], [138, 58, 1], [170, 24, 0.8], [204, 86, 1.1], [232, 36, 1.3], [262, 66, 0.9], [318, 24, 1.1], [346, 78, 1.3], [378, 44, 0.9], [44, 120, 0.8], [118, 108, 1], [292, 112, 0.9], [366, 128, 0.8], [182, 132, 0.7]];

type Props = {
  biome: Biome;
  phase: Phase;
  width: number;
  height: number;
  /** Fill the bottom with ground so page content can sit on it. */
  sunX?: number;
  align?: 'YMid' | 'YMax';
  children?: React.ReactNode;
};

/** The view out of the windshield: sky, sun or moon, three layers of land. Drawn on a 400 by 300 stage. */
export const Backdrop = React.memo(function Backdrop({ biome, phase, width, height, sunX = 128, align = 'YMax', children }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = scenePalette(biome, phase);
  const c = propColors(p, phase);
  const sunY = phase === 'day' ? 78 : phase === 'night' ? 70 : 176;
  const sunR = phase === 'day' ? 24 : phase === 'night' ? 20 : 34;
  // The stage fills the width and extra height is more sky. Tablets would cut the sky off that way,
  // so they get more land on both sides instead.
  const fit = Math.max(width < 600 ? width / 400 : Math.min(width / 400, Math.max(height / 250, 1.2)), 0.01);
  const wide = fit < (width / 400) * 0.99;
  // Copies of the land meet on whole pixels, or a hairline would show between them.
  const scale = wide ? Math.round(200 * fit) / 200 : fit;
  const vh = height / scale;
  const vw = width / scale;
  const left = wide ? -Math.round(width / 2 - 200 * scale) / scale : 0;
  const top = align === 'YMax' ? 300 - vh : 150 - vh / 2;
  return (
    <Svg width={width} height={height} viewBox={`${left} ${top} ${vw} ${vh}`}>
      <Defs>
        <LinearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={p.skyTop} />
          <Stop offset="0.8" stopColor={p.skyLow} />
        </LinearGradient>
        <RadialGradient id={`sun${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={p.sunGlow} stopOpacity={0.9} />
          <Stop offset="1" stopColor={p.sunGlow} stopOpacity={0} />
        </RadialGradient>
        <ClipPath id={`land${id}`}>
          <Rect x={0} y={-2000} width={400} height={2600} />
        </ClipPath>
        <ClipPath id={`moon${id}`}>
          <Circle cx={sunX} cy={sunY} r={sunR} />
        </ClipPath>
      </Defs>
      <Rect x={left} y={Math.min(top, 0)} width={vw} height={240 - Math.min(top, 0)} fill={`url(#sky${id})`} />
      {p.stars && (wide ? [-1, 0, 1] : [0]).flatMap((n) => STARS.map(([x, y, r]) => <Circle key={`${n}${x}${y}`} cx={x + n * 400} cy={y + Math.min(0, top * 0.5)} r={r} fill="#EAF3F2" opacity={0.85} />))}
      <Circle cx={sunX} cy={sunY} r={sunR * 2.6} fill={`url(#sun${id})`} />
      <Circle cx={sunX} cy={sunY} r={sunR} fill={p.sun} />
      {phase === 'night' && (
        <G clipPath={`url(#moon${id})`}>
          <Circle cx={sunX + 9} cy={sunY - 4} r={sunR} fill="#0B1A33" opacity={0.18} />
          <Circle cx={sunX - 6} cy={sunY + 5} r={3.4} fill="#D5D0B4" />
          <Circle cx={sunX + 4} cy={sunY - 8} r={2.4} fill="#D5D0B4" />
        </G>
      )}
      <Cloud x={316} y={92} s={0.8} fill={p.cloud} opacity={phase === 'night' ? 0.7 : 0.95} />
      <Cloud x={64} y={132} s={0.56} fill={p.cloud} opacity={phase === 'night' ? 0.55 : 0.8} />
      <Cloud x={226} y={52} s={0.44} fill={p.cloud} opacity={phase === 'night' ? 0.5 : 0.75} />
      {wide && (
        <>
          <Cloud x={-90} y={70} s={0.7} fill={p.cloud} opacity={phase === 'night' ? 0.55 : 0.85} />
          <Cloud x={486} y={58} s={0.6} fill={p.cloud} opacity={phase === 'night' ? 0.55 : 0.85} />
          <Cloud x={560} y={118} s={0.8} fill={p.cloud} opacity={phase === 'night' ? 0.55 : 0.8} />
          {['scale(-1 1)', 'translate(800 0) scale(-1 1)', undefined].map((turn, i) => (
            <G key={i} transform={turn}><G clipPath={`url(#land${id})`}><Land biome={biome} p={p} c={c} phase={phase} /></G></G>
          ))}
        </>
      )}
      {!wide && <Land biome={biome} p={p} c={c} phase={phase} />}
      {children}
    </Svg>
  );
});
