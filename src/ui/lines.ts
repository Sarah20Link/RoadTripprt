/** Breaks a long name over two lines, as near the middle as the words allow. */
export function twoLines(text: string, fits: number): string[] {
  if (text.length <= fits || !text.includes(' ')) return [text];
  const words = text.split(' ');
  let best = [text];
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    if (Math.abs(a.length - b.length) < gap) {
      gap = Math.abs(a.length - b.length);
      best = [a, b];
    }
  }
  return best;
}
