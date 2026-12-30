export interface Rect<T> { item: T; x: number; y: number; w: number; h: number }

/** Squarified treemap (Bruls, Huizing and van Wijk): fills a box with rectangles kept close to square. */
export function treemap<T>(items: T[], value: (item: T) => number, x: number, y: number, w: number, h: number): Rect<T>[] {
  const left = items.map((item) => ({ item, v: value(item) })).filter((i) => i.v > 0).sort((a, b) => b.v - a.v);
  let total = left.reduce((n, i) => n + i.v, 0);
  const out: Rect<T>[] = [];

  while (left.length) {
    const side = Math.min(w, h);
    const scale = (w * h) / total;
    const worst = (n: number) => {
      const row = left.slice(0, n);
      const depth = (row.reduce((s, i) => s + i.v, 0) * scale) / side;
      return Math.max(...row.map((i) => { const len = (i.v * scale) / depth; return Math.max(len / depth, depth / len); }));
    };
    let n = 1;
    while (n < left.length && worst(n + 1) <= worst(n)) n++;

    const row = left.splice(0, n);
    const sum = row.reduce((s, i) => s + i.v, 0);
    const depth = (sum * scale) / side;
    let at = 0;
    for (const { item, v } of row) {
      const len = (v / sum) * side;
      out.push(w >= h ? { item, x, y: y + at, w: depth, h: len } : { item, x: x + at, y, w: len, h: depth });
      at += len;
    }
    if (w >= h) { x += depth; w -= depth; } else { y += depth; h -= depth; }
    total -= sum;
  }
  return out;
}
