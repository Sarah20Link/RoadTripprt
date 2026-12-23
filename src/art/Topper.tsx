import React from 'react';
import { Circle, Ellipse, G, Path, Rect, Text as T } from 'react-native-svg';

/**
 * Things to tie to the roof. Each one stands on (0, 0) and is about 44 wide and 27 tall.
 * They are earned with bumper stickers, never bought.
 */
export const toppers = [
  { id: 'propeller', name: 'Propeller', need: 1 },
  { id: 'duck', name: 'Rubber duck', need: 2 },
  { id: 'donut', name: 'Giant donut', need: 3 },
  { id: 'antlers', name: 'Antlers', need: 4 },
  { id: 'fin', name: 'Shark fin', need: 6 },
  { id: 'tree', name: 'Pine tree', need: 8 },
  { id: 'canoe', name: 'Canoe', need: 10 },
  { id: 'taxi', name: 'Taxi sign', need: 12 },
  { id: 'disco', name: 'Disco ball', need: 14 },
  { id: 'dino', name: 'Dinosaur', need: 17 },
  { id: 'crown', name: 'Crown', need: 20 },
  { id: 'ufo', name: 'Flying saucer', need: 24 },
] as const;
export type TopperId = (typeof toppers)[number]['id'];
export const isTopper = (id: unknown): id is TopperId => toppers.some((t) => t.id === id);

const K = '#20262A';
const art: Record<TopperId, React.ReactElement> = {
  propeller: <G><Path d="M-13 0 Q-13 -13 0 -13 Q13 -13 13 0 Z" fill="#3478DC" /><Path d="M-4.500 0 Q-5 -13 0 -13 Q5 -13 4.500 0 Z" fill="#FFC62B" /><Path d="M4.500 0 Q5 -13 0 -13 Q13 -13 13 0 Z" fill="#D8352A" /><Rect x={-1.400} y={-19} width={2.800} height={7} fill={K} /><Path d="M0 -20 Q-10 -27 -19 -21 Q-10 -16 0 -20 Q10 -24 19 -19 Q10 -13 0 -20 Z" fill="#FFC62B" stroke="#C98B00" strokeWidth={0.800} /><Circle cx={0} cy={-20} r={2.200} fill="#D8352A" /></G>,
  duck: <G><Path d="M-17 -9 Q-20 -13 -21 -17 Q-14 -14 -8 -13 Q10 -14 15 -9 Q18 0 8 0 H-9 Q-17 0 -17 -9 Z" fill="#FFC62B" /><Path d="M-15 -4 Q-9 0 -9 0 H8 Q15 0 15.500 -5 Q2 -1 -15 -4 Z" fill="#DB9A00" /><Circle cx={8} cy={-18} r={8} fill="#FFC62B" /><Path d="M14.500 -18.500 Q22 -19 22.500 -16.500 Q20 -13.500 14 -14.500 Z" fill="#F47A1F" /><Circle cx={10} cy={-20} r={1.700} fill={K} /><Path d="M-8 -9 Q0 -11 3 -7 Q-3 -3 -8 -9 Z" fill="#DB9A00" /></G>,
  donut: <G><Circle cx={0} cy={-13} r={13} fill="#D99A55" /><Path d="M-12.500 -14 Q-12 -25.500 0 -25.500 Q12 -25.500 12.500 -14 Q11 -9 8 -11 Q6 -6 2 -9 Q-2 -4 -5 -9 Q-10 -7 -12.500 -14 Z" fill="#F4799B" /><Circle cx={0} cy={-14} r={4.300} fill="#8C5A28" /><Path d="M-8 -18 l2 -2 M-2 -22 l3 0 M6 -20 l1 2 M9 -15 l-2 1 M-7 -12 l2 1" stroke="#FFF" strokeWidth={1.700} strokeLinecap="round" /></G>,
  antlers: <G><Path d="M-6 0 Q-9 -9 -18 -12 Q-22 -16 -21 -24 M-12 -10 Q-13 -18 -10 -23 M-17 -12 Q-23 -12 -25 -17 M6 0 Q9 -9 18 -12 Q22 -16 21 -24 M12 -10 Q13 -18 10 -23 M17 -12 Q23 -12 25 -17" stroke="#8A5E3B" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" /><Rect x={-10} y={-2.500} width={20} height={3} rx={1.500} fill="#D8352A" /></G>,
  fin: <G><Path d="M-16 0 Q-12 -20 13 -26 Q6 -14 15 0 Z" fill="#7C95A3" /><Path d="M4 0 Q0 -13 13 -26 Q6 -14 15 0 Z" fill="#5C7583" /></G>,
  tree: <G><Path d="M-23 -5 L16 -5" stroke="#7A4F2B" strokeWidth={5} /><Path d="M-15 -5 L-10 -14 L-11 -9 L-3 -17 L-4 -11 L5 -17 L4 -10 L24 -5 L4 0 L5 4 L-4 0 L-3 3 L-11 0 L-10 2 Z" fill="#1F7A4D" /><Path d="M-15 -5 L24 -5 L4 0 L5 4 L-4 0 L-3 3 L-11 0 L-10 2 Z" fill="#145C38" /><Path d="M-6 -15 V2 M7 -13 V2" stroke="#F3E9D0" strokeWidth={1.600} /></G>,
  canoe: <G><Path d="M-16 0 V-4 M16 0 V-4" stroke={K} strokeWidth={3} /><Path d="M-28 -12 Q-24 -3 -12 -3 H12 Q24 -3 28 -12 Q14 -8 0 -8 Q-14 -8 -28 -12 Z" fill="#D8352A" /><Path d="M-28 -12 Q-14 -8 0 -8 Q14 -8 28 -12 Q18 -13 0 -12 Q-18 -13 -28 -12 Z" fill="#8E1F17" /><Path d="M-21 -20 L17 -10" stroke="#C98B4E" strokeWidth={2.400} strokeLinecap="round" /><Path d="M-28 -23 L-19 -20.500 L-21 -17 L-29 -20 Z" fill="#C98B4E" /></G>,
  taxi: <G><Rect x={-5} y={-3} width={10} height={3} fill={K} /><Path d="M-20 -3 L-17 -17 Q-16.500 -19 -14 -19 H14 Q16.500 -19 17 -17 L20 -3 Z" fill="#FFC62B" stroke={K} strokeWidth={1.600} strokeLinejoin="round" /><T x={0} y={-6.500} fontSize={10.500} fontFamily="Overpass_900Black" fill={K} textAnchor="middle">TAXI</T></G>,
  disco: <G><Rect x={-3} y={-4} width={6} height={4} fill={K} /><Circle cx={0} cy={-15} r={11.500} fill="#C9D5DE" /><Path d="M0 -26.500 A11.500 11.500 0 0 1 0 -3.500 Q8 -9 8 -15 Q8 -21 0 -26.500 Z" fill="#8FA3B2" /><Path d="M-11 -18.500 H11 M-11 -11.500 H11 M0 -26.500 V-3.500 M-4 -26 Q-9 -15 -4 -4 M4 -26 Q9 -15 4 -4" stroke="#6E8393" strokeWidth={0.900} fill="none" /><Path d="M-7 -22 h3 v3 h-3 Z M1 -18 h3 v3 h-3 Z M-4 -11 h3 v3 h-3 Z" fill="#FFF" /><Path d="M-18 -24 l1.500 3 l3 1.500 l-3 1.500 l-1.500 3 l-1.500 -3 l-3 -1.500 l3 -1.500 Z M17 -12 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1 l2 -1 Z" fill="#FFE27A" /></G>,
  dino: <G><Path d="M-24 -3 Q-16 -4 -13 -10 Q-8 -16 2 -15 Q8 -16 8 -23 Q8 -28 14 -28 H20 Q24 -28 24 -24 Q24 -21 20 -21 H15 Q16 -8 10 -3 V0 H5 V-3 H-4 V0 H-9 V-3 Q-16 0 -24 -3 Z" fill="#6BBE5A" /><Path d="M-13 -10 L-14 -14 L-9 -13.500 L-8 -18 L-3 -15.500 L0 -19 L3 -15.500 Z" fill="#2F8A4B" /><Circle cx={15.500} cy={-25} r={1.300} fill={K} /></G>,
  crown: <G><Path d="M-17 0 L-20 -19 L-10 -10 L0 -25 L10 -10 L20 -19 L17 0 Z" fill="#FFC62B" strokeLinejoin="round" stroke="#D09300" strokeWidth={1.400} /><Rect x={-17} y={-5} width={34} height={5} fill="#D09300" /><Circle cx={0} cy={-26} r={2.600} fill="#D8352A" /><Circle cx={-20} cy={-20} r={2.200} fill="#3478DC" /><Circle cx={20} cy={-20} r={2.200} fill="#3478DC" /><Circle cx={0} cy={-9} r={2.600} fill="#D8352A" /></G>,
  ufo: <G><Path d="M-6 0 L-3 -8 H3 L6 0 Z" fill="#BFF7D0" opacity={0.75} /><Path d="M-11 -15 Q-10 -26 0 -26 Q10 -26 11 -15 Z" fill="#BFE6F2" /><Path d="M-3 -16 Q-3 -21 0 -21 Q3 -21 3 -16 Z" fill="#59C46E" /><Ellipse cx={0} cy={-13} rx={23} ry={5.600} fill="#8B9BA6" /><Ellipse cx={0} cy={-14.500} rx={23} ry={4.600} fill="#C5D0D7" />{[-15, -5, 5, 15].map((x) => <Circle key={x} cx={x} cy={-11.500} r={1.600} fill="#FFE27A" />)}</G>,
};

export const Topper = ({ id, x, y, s = 1 }: { id: TopperId; x: number; y: number; s?: number }) => <G transform={`translate(${x} ${y}) scale(${s})`}>{art[id]}</G>;
