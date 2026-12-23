export const bingoItems = [
  ['cow', 'Cow'], ['horse', 'Horse'], ['tower', 'Water tower'], ['rv', 'RV'], ['moto', 'Motorcycle'], ['police', 'Police car'],
  ['barn', 'Barn'], ['turbine', 'Wind turbine'], ['bridge', 'Bridge'], ['train', 'Train'], ['tractor', 'Tractor'], ['billboard', 'Billboard'],
  ['fuel', 'Gas station'], ['cone', 'Roadwork'], ['stop', 'Stop sign'], ['church', 'Church'], ['bus', 'School bus'], ['flag', 'Flag'],
  ['plane', 'Plane'], ['tunnel', 'Tunnel'], ['dog', 'Dog in a car'], ['bike', 'Bike on a rack'], ['boat', 'Boat on a trailer'], ['river', 'River'],
  ['hay', 'Hay bales'], ['pond', 'Lake'], ['deer', 'Deer sign'], ['truck', 'Big truck'],
] as const;

export type BingoId = (typeof bingoItems)[number][0];
export const bingoName = (id: string) => bingoItems.find(([k]) => k === id)?.[1] ?? id;

export function freshCard(): string[] {
  const pool = bingoItems.map(([id]) => id as string);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 16);
}
