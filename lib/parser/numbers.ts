const SPACES = /[    ]/g;
const NUMBER = /^[-−–]?\d{1,3}(?:\d{3})*(?:[.,]\d+)?$|^[-−–]?\d+(?:[.,]\d+)?$/;

/**
 * Lit un nombre de fiche de paie : « 5 300.46 », « 1 234,56 », « - 49.79 ».
 * Renvoie `undefined` si le texte n'est pas un nombre.
 */
export function parseNumber(raw: string): number | undefined {
  const compact = raw.replace(SPACES, '');
  if (!NUMBER.test(compact)) return undefined;
  const value = Number(compact.replace(/[−–]/, '-').replace(',', '.'));
  return Number.isFinite(value) ? value : undefined;
}

/** Un montant a toujours une partie décimale : évite de prendre un code ou un matricule pour un nombre. */
export function parseAmount(raw: string): number | undefined {
  return /[.,]\d+\s*$/.test(raw) ? parseNumber(raw) : undefined;
}

/** Minuscules, sans accents, espaces normalisés : sert à comparer les libellés. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
