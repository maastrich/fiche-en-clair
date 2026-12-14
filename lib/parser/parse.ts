import { classifyContribution, FAMILIES } from './families.ts';
import { buildLines, type Cell, type Line } from './layout.ts';
import { normalize, parseAmount, parseNumber, round2 } from './numbers.ts';
import {
  type Adjustment,
  type Contribution,
  type Cumul,
  type Earning,
  type FamilyTotal,
  type IncomeTax,
  type Leave,
  type PageText,
  type Payslip,
  PayslipParseError,
  type Period,
} from './types.ts';

type ColumnKey = 'base' | 'rate' | 'deduction' | 'gain' | 'employer';

const COLUMN_HEADERS: [ColumnKey, RegExp][] = [
  ['base', /^base$/],
  ['rate', /^taux$/],
  ['deduction', /^(a deduire|retenues?|part salari\w*|cotisations salariales)$/],
  ['gain', /^(a payer|gains?)$/],
  ['employer', /^(charges? patronales?|part (employeur|patronale)|cotisations patronales)$/],
];

interface Column {
  key: ColumnKey;
  left: number;
}

interface NumberCell {
  value: number;
  text: string;
  right: number;
  left: number;
}

interface Row {
  label: string;
  base?: number;
  rate?: number;
  deduction?: number;
  gain?: number;
  employer: NumberCell[];
}

const MONTHS = [
  'janvier',
  'fevrier',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'aout',
  'septembre',
  'octobre',
  'novembre',
  'decembre',
];
const MONTH_LABELS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export function periodFromParts(year: number, month: number): Period {
  return { year, month, label: `${MONTH_LABELS[month - 1] ?? '?'} ${year}` };
}

function findColumns(line: Line): Column[] | undefined {
  const found: { key: ColumnKey; cell: Cell }[] = [];
  for (const cell of line.cells) {
    const text = normalize(cell.text);
    const match = COLUMN_HEADERS.find(([, pattern]) => pattern.test(text));
    if (match && !found.some((entry) => entry.key === match[0]))
      found.push({ key: match[0], cell });
  }
  const keys = new Set(found.map((entry) => entry.key));
  if (!keys.has('base') || !keys.has('rate') || !(keys.has('deduction') || keys.has('gain')))
    return undefined;

  found.sort((a, b) => a.cell.left - b.cell.left);
  return found.map((entry, index) => {
    const previous = found[index - 1];
    const next = found[index + 1];
    if (previous) return { key: entry.key, left: (previous.cell.right + entry.cell.left) / 2 };
    // Première colonne : on suppose la même marge à gauche qu'entre elle et la suivante.
    const padding = next ? (next.cell.left - entry.cell.right) / 2 : 10;
    return { key: entry.key, left: entry.cell.left - padding };
  });
}

function isFooterStart(line: Line): boolean {
  const text = normalize(line.text);
  return (
    /^(mensuel|annuel)\b/.test(text) ||
    text.startsWith('dans votre interet') ||
    line.cells.some((cell) => /^(heures|plafond\b.*|net imposable)$/.test(normalize(cell.text)))
  );
}

function toRow(line: Line, columns: Column[]): Row {
  const firstLeft = columns[0]?.left ?? Number.POSITIVE_INFINITY;
  const row: Row = { label: '', employer: [] };
  const labelParts: string[] = [];
  for (const cell of line.cells) {
    if (cell.center < firstLeft) {
      labelParts.push(cell.text);
      continue;
    }
    const value = parseAmount(cell.text);
    if (value === undefined) continue;
    const column = columns.findLast((candidate) => cell.center >= candidate.left);
    if (!column) continue;
    if (column.key === 'employer')
      row.employer.push({ value, text: cell.text, left: cell.left, right: cell.right });
    else row[column.key] = value;
  }
  row.label = labelParts.join(' ').trim();
  return row;
}

function extractRows(pages: Line[][]): Row[] {
  const rows: Row[] = [];
  for (const lines of pages) {
    let columns: Column[] | undefined;
    for (const line of lines) {
      if (!columns) {
        columns = findColumns(line);
        continue;
      }
      if (isFooterStart(line)) break;
      const row = toRow(line, columns);
      if (row.label) rows.push(row);
    }
  }
  return rows;
}

/** Dans la zone patronale, le montant est calé à droite ; base et taux le précèdent. */
function splitEmployer(cells: NumberCell[], amountRight: number) {
  const sorted = [...cells].sort((a, b) => a.left - b.left);
  const result: { base?: number; rate?: number; amount?: number } = {};
  const last = sorted.at(-1);
  if (last && last.right >= amountRight - 4) {
    result.amount = last.value;
    sorted.pop();
  }
  if (sorted.length >= 2) {
    result.base = sorted[0]?.value;
    result.rate = sorted[1]?.value;
  } else if (sorted[0]) {
    if (/[.,]\d{3,}\s*$/.test(sorted[0].text)) result.rate = sorted[0].value;
    else result.base = sorted[0].value;
  }
  return result;
}

function parsePeriod(lines: Line[]): Period | undefined {
  for (const line of lines) {
    const text = normalize(line.text);
    const named = text.match(/periode ?:? ?(?:de |du mois de )?([a-z]+) (\d{4})/);
    if (named) {
      const month = MONTHS.indexOf(named[1] ?? '') + 1;
      if (month > 0) return periodFromParts(Number(named[2]), month);
    }
    const range = text.match(/du \d{2}\/\d{2}\/\d{4} au \d{2}\/(\d{2})\/(\d{4})/);
    if (range) return periodFromParts(Number(range[2]), Number(range[1]));
  }
  return undefined;
}

/** Tableaux de pied de page : une ligne d'en-têtes, puis des lignes « libellé + valeurs » alignées dessous. */
function readGrid(lines: Line[], isHeader: (line: Line) => boolean, rowLabel: RegExp) {
  const headerIndex = lines.findIndex(isHeader);
  const header = lines[headerIndex];
  const grid = new Map<string, Map<string, number>>();
  if (!header) return { headers: [] as string[], grid };
  const headers = header.cells.filter((cell) => parseNumber(cell.text) === undefined);
  for (const line of lines.slice(headerIndex + 1, headerIndex + 6)) {
    const label = normalize(line.cells[0]?.text ?? '');
    if (!rowLabel.test(label)) continue;
    const values = new Map<string, number>();
    for (const cell of line.cells.slice(1)) {
      const value = parseNumber(cell.text);
      if (value === undefined) continue;
      let nearest: Cell | undefined;
      for (const candidate of headers) {
        if (
          !nearest ||
          Math.abs(candidate.center - cell.center) < Math.abs(nearest.center - cell.center)
        )
          nearest = candidate;
      }
      // Les valeurs sont calées à droite de la colonne, l'en-tête est centré : tolérance large.
      if (nearest && Math.abs(nearest.center - cell.center) < 45) values.set(nearest.text, value);
    }
    grid.set(label, values);
  }
  return { headers: headers.map((cell) => cell.text), grid };
}

function parseCumuls(lines: Line[]): Cumul[] {
  const { headers, grid } = readGrid(
    lines,
    (line) => {
      const cells = line.cells.map((cell) => normalize(cell.text));
      return cells.includes('brut') && cells.some((cell) => cell.startsWith('net imposable'));
    },
    /^(mensuel|annuel)$/,
  );
  return headers
    .map((label) => ({
      label,
      monthly: grid.get('mensuel')?.get(label),
      annual: grid.get('annuel')?.get(label),
    }))
    .filter((cumul) => cumul.monthly !== undefined || cumul.annual !== undefined);
}

function parseLeaves(lines: Line[]): Leave[] {
  const { headers, grid } = readGrid(
    lines,
    (line) => line.cells.some((cell) => /^(conges|cp)\b/.test(normalize(cell.text))),
    /^(acquis|pris|solde)$/,
  );
  return headers
    .map((label) => ({
      label,
      acquired: grid.get('acquis')?.get(label),
      taken: grid.get('pris')?.get(label),
      balance: grid.get('solde')?.get(label),
    }))
    .filter(
      (leave) =>
        leave.acquired !== undefined || leave.taken !== undefined || leave.balance !== undefined,
    );
}

function cumulValue(cumuls: Cumul[], pattern: RegExp): number | undefined {
  return cumuls.find((cumul) => pattern.test(normalize(cumul.label)))?.monthly;
}

const GROSS = /^(salaire brut|total brut|brut)$/;
const TOTAL = /^total des (cotisations|retenues)/;
const NET_BEFORE_TAX = /^net a payer avant impot/;
const TAX = /^impot sur le revenu preleve a la source/;
const TAX_YTD = /cumul pas annuel/;
const NET_SOCIAL = /^montant net social/;
const NET_PAID = /^(net paye|net a payer)( |$)/;

/** Transforme le texte positionné d'un bulletin (format clarifié, type Silae) en fiche structurée. */
export function parsePayslip(pages: PageText[]): Payslip {
  const pageLines = pages.map(buildLines);
  const allLines = pageLines.flat();
  const rows = extractRows(pageLines);
  if (rows.length === 0)
    throw new PayslipParseError('Tableau « Base / Taux / A déduire / A payer » introuvable.');

  const amountRight = Math.max(0, ...rows.flatMap((row) => row.employer.map((cell) => cell.right)));

  const earnings: Earning[] = [];
  const contributions: Contribution[] = [];
  const adjustments: Adjustment[] = [];
  const infos: { label: string; value: number }[] = [];
  let gross: number | undefined;
  let totalEmployee: number | undefined;
  let totalEmployer: number | undefined;
  let netBeforeTax: number | undefined;
  let netPaid: number | undefined;
  let netSocial: number | undefined;
  let tax: IncomeTax | undefined;
  let taxYearToDate: number | undefined;
  let zone: 'earnings' | 'contributions' | 'after' | 'tax' = 'earnings';
  let section: string | undefined;

  for (const row of rows) {
    const label = normalize(row.label);
    const employer = splitEmployer(row.employer, amountRight);
    const hasNumbers =
      row.base !== undefined ||
      row.rate !== undefined ||
      row.deduction !== undefined ||
      row.gain !== undefined ||
      row.employer.length > 0;

    if (GROSS.test(label) && row.gain !== undefined) {
      gross = row.gain;
      zone = 'contributions';
    } else if (TOTAL.test(label)) {
      totalEmployee = row.deduction;
      totalEmployer = employer.amount;
      zone = 'after';
    } else if (NET_BEFORE_TAX.test(label)) {
      netBeforeTax = row.gain ?? row.base;
      zone = 'tax';
    } else if (TAX.test(label)) {
      tax = {
        base: row.base,
        rate: row.rate === undefined ? undefined : Math.abs(row.rate),
        amount: row.deduction ?? 0,
      };
    } else if (TAX_YTD.test(label)) {
      taxYearToDate = row.base ?? row.deduction;
    } else if (NET_SOCIAL.test(label)) {
      netSocial = row.base ?? row.gain;
    } else if (NET_PAID.test(label)) {
      netPaid = row.gain ?? netPaid;
    } else if (zone === 'earnings') {
      if (/^sous[- ]total/.test(label)) continue;
      const amount = (row.gain ?? 0) - (row.deduction ?? 0);
      if (row.gain !== undefined || row.deduction !== undefined)
        earnings.push({ label: row.label, base: row.base, rate: row.rate, amount });
    } else if (zone === 'contributions') {
      if (!hasNumbers) {
        section = row.label;
        continue;
      }
      contributions.push({
        label: row.label,
        section,
        family: classifyContribution(row.label, section),
        base: row.base,
        rate: row.rate,
        employee: (row.deduction ?? 0) - (row.gain ?? 0),
        employerBase: employer.base,
        employerRate: employer.rate,
        employer: employer.amount ?? 0,
      });
    } else if (zone === 'after') {
      if (row.deduction !== undefined || row.gain !== undefined || employer.amount !== undefined) {
        adjustments.push({
          label: row.label,
          base: row.base,
          rate: row.rate,
          amount: (row.gain ?? 0) - (row.deduction ?? 0),
          employer: employer.amount ?? 0,
        });
      } else if (row.base !== undefined) {
        infos.push({ label: row.label, value: row.base });
      }
    }
  }

  let paymentDate: string | undefined;
  let paymentMethod: string | undefined;
  for (const line of allLines) {
    const paid = normalize(line.text).match(
      /net (?:paye|a payer) ?: ?([-−]? ?[\d ]+[.,]\d{2}) ?(?:euros?|€)/,
    );
    if (paid?.[1]) netPaid = parseNumber(paid[1]) ?? netPaid;
    const payment = line.text.match(/Paiement le (\d{2}\/\d{2}\/\d{4})(?: par (.+))?/i);
    if (payment) {
      paymentDate = payment[1];
      paymentMethod = payment[2]?.trim();
    }
  }

  const cumuls = pageLines.map(parseCumuls).reduce((a, b) => (b.length ? b : a), []);
  const leaves = pageLines.map(parseLeaves).reduce((a, b) => (b.length ? b : a), []);

  gross ??= cumulValue(cumuls, /^brut$/);
  if (gross === undefined) throw new PayslipParseError('Salaire brut introuvable.');

  totalEmployee ??= round2(contributions.reduce((sum, line) => sum + line.employee, 0));
  totalEmployer ??= round2(contributions.reduce((sum, line) => sum + line.employer, 0));
  const adjustmentsTotal = adjustments.reduce((sum, line) => sum + line.amount, 0);
  netBeforeTax ??= round2(gross - totalEmployee + adjustmentsTotal);
  if (tax && taxYearToDate !== undefined) tax.yearToDate = taxYearToDate;
  netPaid ??= cumulValue(cumuls, /^total verse$/);
  if (netPaid === undefined) throw new PayslipParseError('Net payé introuvable.');

  const families: FamilyTotal[] = FAMILIES.map(({ id }) => {
    const lines = contributions.filter((line) => line.family === id);
    return {
      family: id,
      employee: round2(lines.reduce((sum, line) => sum + line.employee, 0)),
      employer: round2(lines.reduce((sum, line) => sum + line.employer, 0)),
      lines,
    };
  }).filter((family) => family.lines.length > 0);

  const expected = gross - totalEmployee + adjustmentsTotal - (tax?.amount ?? 0);
  const employerExtras = adjustments.reduce((sum, line) => sum + line.employer, 0);

  return {
    period: parsePeriod(allLines),
    paymentDate,
    paymentMethod,
    gross,
    earnings,
    contributions,
    families,
    totalEmployee,
    totalEmployer,
    adjustments,
    netBeforeTax,
    tax,
    netPaid,
    netSocial,
    netTaxable: cumulValue(cumuls, /^net imposable$/) ?? tax?.base,
    employerCost:
      cumulValue(cumuls, /^cout global$/) ?? round2(gross + totalEmployer + employerExtras),
    leaves,
    cumuls,
    infos,
    consistent: Math.abs(expected - netPaid) < 0.05,
  };
}
