import type { PageText, TextItem } from './types.ts';

export interface Cell {
  text: string;
  left: number;
  right: number;
  center: number;
}

export interface Line {
  y: number;
  cells: Cell[];
  text: string;
}

const LINE_TOLERANCE = 2.5;

/** Regroupe les fragments en lignes, puis en cellules (fragments quasi contigus fusionnés). */
export function buildLines(page: PageText): Line[] {
  const items = page.items
    .filter((item) => item.str.trim() !== '')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  const rows: TextItem[][] = [];
  for (const item of items) {
    const row = rows.at(-1);
    const rowY = row?.[0]?.y;
    if (row && rowY !== undefined && Math.abs(item.y - rowY) <= LINE_TOLERANCE) row.push(item);
    else rows.push([item]);
  }

  return rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    const cells: Cell[] = [];
    let previous: TextItem | undefined;
    for (const item of row) {
      const last = cells.at(-1);
      const gap = previous ? item.x - (previous.x + previous.width) : Number.POSITIVE_INFINITY;
      const size = Math.max(item.height, previous?.height ?? 0) || 8;
      if (last && gap < size * 0.4) {
        const glue = gap > size * 0.1 && !last.text.endsWith(' ') ? ' ' : '';
        last.text += glue + item.str;
        last.right = Math.max(last.right, item.x + item.width);
        last.center = (last.left + last.right) / 2;
      } else {
        const right = item.x + item.width;
        cells.push({ text: item.str, left: item.x, right, center: (item.x + right) / 2 });
      }
      previous = item;
    }
    for (const cell of cells) cell.text = cell.text.replace(/\s+/g, ' ').trim();
    return {
      y: row[0]?.y ?? 0,
      cells,
      text: cells.map((cell) => cell.text).join(' '),
    };
  });
}
