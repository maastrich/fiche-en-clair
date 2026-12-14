import type { HistoryEntry } from '../history.ts';
import { FAMILIES } from '../parser/families.ts';
import type { Contribution, FamilyTotal, Payslip } from '../parser/types.ts';

const EURO = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const PLAIN = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const RATE = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 });

export const euro = (value: number) => EURO.format(value);
const signed = (value: number) => `${value < 0 ? '−' : '+'} ${EURO.format(Math.abs(value))}`;
const optional = (value: number | undefined, format: (value: number) => string) =>
  value === undefined ? '' : format(value);

type Child = Node | string | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children) if (child) node.append(child);
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function svg(tag: string, attributes: Record<string, string | number>, ...children: Node[]) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  node.append(...children);
  return node;
}

function card(title: string, subtitle: string | undefined, ...children: Child[]) {
  return el(
    'section',
    'card',
    el('h2', undefined, title),
    subtitle && el('p', 'muted', subtitle),
    ...children,
  );
}

/** Carte du haut de page : icône, titre, valeur facultative à droite. */
function panel(icon: string, title: string, aside: Child, ...children: Child[]) {
  const badge = el('span', 'panel-icon', icon);
  badge.setAttribute('aria-hidden', 'true');
  return el(
    'section',
    'card panel',
    el('header', 'panel-head', badge, el('h2', undefined, title), aside),
    ...children,
  );
}

function line(label: string, value: string, options: { hint?: string; strong?: boolean } = {}) {
  return el(
    'div',
    `line${options.strong ? ' strong' : ''}`,
    el(
      'div',
      'line-text',
      el('span', undefined, label),
      options.hint && el('span', 'muted', options.hint),
    ),
    el('span', 'line-value', value),
  );
}

function hero(payslip: Payslip, previous?: HistoryEntry) {
  const period = payslip.period?.label.toLowerCase();
  const intro = el('p', 'hero-intro', 'Voici votre bulletin de paie');
  if (period) {
    intro.append(/^[aeiouyéèh]/.test(period) ? ' d’' : ' de ', el('strong', undefined, period));
  }
  intro.append(', en euros');

  const paid = [
    payslip.paymentDate && `Versement le ${payslip.paymentDate}`,
    payslip.paymentMethod && `par ${payslip.paymentMethod.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(' ');
  const delta = previous ? payslip.netPaid - previous.netPaid : undefined;
  const row = (label: string, value: number, hint?: string, hintValue?: string) =>
    el(
      'div',
      'hero-row',
      el('div', 'hero-line', el('strong', undefined, label), el('strong', 'num', euro(value))),
      hint && el('div', 'hero-line sub', el('span', undefined, hint), el('span', 'num', hintValue)),
    );

  return el(
    'section',
    'hero',
    el(
      'div',
      'hero-top',
      el('h1', undefined, 'Bonjour !'),
      intro,
      row(
        'Votre salaire avant impôt',
        payslip.netBeforeTax,
        payslip.tax &&
          `Prélèvement à la source${payslip.tax.rate === undefined ? '' : ` (${PLAIN.format(payslip.tax.rate)} %)`}`,
        payslip.tax && euro(payslip.tax.amount),
      ),
      payslip.netSocial !== undefined &&
        row(
          'Votre montant net social',
          payslip.netSocial,
          'Ce montant sert au calcul de vos aides sociales',
        ),
    ),
    el(
      'div',
      'hero-bottom',
      el(
        'div',
        'hero-line total',
        el('strong', undefined, 'Votre salaire après impôt'),
        el('strong', 'num', euro(payslip.netPaid)),
      ),
      paid && el('p', 'hero-note', paid),
      delta !== undefined &&
        previous &&
        el(
          'p',
          `chip ${Math.abs(delta) < 0.005 ? '' : delta > 0 ? 'up' : 'down'}`,
          Math.abs(delta) < 0.005
            ? `Identique à ${previous.label}`
            : `${signed(delta)} par rapport à ${previous.label}`,
        ),
    ),
  );
}

function netCalculation(payslip: Payslip) {
  const bonuses = payslip.earnings
    .filter((earning) => /prime|bonus|gratification/i.test(earning.label) && earning.amount > 0)
    .reduce((sum, earning) => sum + earning.amount, 0);
  const detail = (lines: Payslip['adjustments']) =>
    `Dont ${lines.map((item) => `${item.label.toLowerCase()} (${euro(Math.abs(item.amount))})`).join(', ')}`;
  const added = payslip.adjustments.filter((item) => item.amount > 0);
  const withheld = payslip.adjustments.filter((item) => item.amount < 0);
  const total = (lines: Payslip['adjustments']) =>
    lines.reduce((sum, item) => sum + Math.abs(item.amount), 0);
  const minus = (value: number) => `− ${euro(value)}`;

  return panel(
    '💰',
    'Calcul du net',
    undefined,
    el(
      'div',
      'lines',
      line('Rémunération brute', euro(payslip.gross), {
        strong: true,
        hint: bonuses > 0 ? `Dont ${euro(bonuses)} de primes` : undefined,
      }),
      line('Cotisations et contributions salariales', minus(payslip.totalEmployee)),
      added.length > 0 &&
        line('Indemnités non soumises', `+ ${euro(total(added))}`, { hint: detail(added) }),
      withheld.length > 0 &&
        line('Autres retenues', minus(total(withheld)), { hint: detail(withheld) }),
      payslip.tax && line('Prélèvement à la source', minus(payslip.tax.amount)),
    ),
    line('Net à payer', euro(payslip.netPaid), { strong: true }),
    !payslip.consistent &&
      el(
        'p',
        'warning',
        'Les montants lus ne retombent pas exactement sur le net payé : vérifiez sur le bulletin original.',
      ),
  );
}

const days = (value: number | undefined) => (value === undefined ? '' : `${PLAIN.format(value)} j`);

function leaves(payslip: Payslip) {
  if (payslip.leaves.length === 0) return undefined;
  const balance = payslip.leaves.reduce((sum, leave) => sum + (leave.balance ?? 0), 0);
  return panel(
    '🌴',
    'Solde de congés',
    el('strong', 'panel-aside', `${PLAIN.format(balance)} jours`),
    table(
      ['Type', 'Pris', 'Acquis', 'Restant'],
      payslip.leaves.map((leave) => [
        leave.label,
        days(leave.taken),
        days(leave.acquired),
        days(leave.balance),
      ]),
    ),
  );
}

function cumuls(payslip: Payslip) {
  const annual = (pattern: RegExp) =>
    payslip.cumuls.find((cumul) => pattern.test(cumul.label))?.annual;
  const gross = annual(/^brut/i);
  const hours = annual(/^heures$/i);
  const overtime = annual(/^heures suppl/i);
  const taxable = annual(/net imposable/i);
  const tax = payslip.tax?.yearToDate;
  if ([gross, hours, overtime, taxable, tax].every((value) => value === undefined))
    return undefined;
  const year = payslip.period?.year;
  return panel(
    '🔎',
    year ? `Cumuls depuis janv. ${year}` : 'Cumuls annuels',
    undefined,
    el(
      'div',
      'lines',
      gross !== undefined && line('Salaire brut', euro(gross), { strong: true }),
      tax !== undefined && line('Prélèvement à la source', euro(tax)),
      overtime !== undefined &&
        overtime !== 0 &&
        line('Heures supplémentaires', `${PLAIN.format(overtime)} h`),
      hours !== undefined && line('Temps travaillé', `${PLAIN.format(hours)} h`),
    ),
    taxable !== undefined && line('Net imposable', euro(taxable), { strong: true }),
  );
}

function taxChart(payslip: Payslip) {
  if (payslip.gross <= 0) return undefined;
  const health = payslip.families.find((total) => total.family === 'sante')?.employee ?? 0;
  const tax = payslip.tax?.amount ?? 0;
  const net = Math.max(0, Math.min(payslip.netPaid, payslip.gross));
  const others = Math.max(0, payslip.gross - net - tax - Math.max(0, health));
  const slices = [
    { label: 'Salaire net', value: net, color: 'var(--slice-1)' },
    { label: 'Prélèvement à la source', value: tax, color: 'var(--slice-2)' },
    { label: 'Santé', value: Math.max(0, health), color: 'var(--slice-3)' },
    { label: 'Autres cotisations', value: others, color: 'var(--slice-4)' },
  ];
  const sum = slices.reduce((total, slice) => total + slice.value, 0) || 1;
  const share = (value: number) => (value / sum) * 100;

  let offset = 0;
  const arcs = slices.map((slice) => {
    const length = share(slice.value);
    const arc = svg('circle', {
      cx: 60,
      cy: 60,
      r: 50,
      fill: 'none',
      stroke: slice.color,
      'stroke-width': 9,
      pathLength: 100,
      'stroke-dasharray': `${length} ${100 - length}`,
      'stroke-dashoffset': -offset,
    });
    offset += length;
    return arc;
  });
  const chart = svg('svg', { viewBox: '0 0 120 120', class: 'donut', role: 'img' }, ...arcs);
  chart.setAttribute('aria-label', 'Répartition du salaire brut');

  return panel(
    '🧮',
    'Calcul des taxes',
    undefined,
    el('div', 'donut-wrap', chart),
    el(
      'ul',
      'legend',
      ...slices.map((slice) => {
        const dot = el('span', 'dot');
        dot.style.background = slice.color;
        return el(
          'li',
          undefined,
          dot,
          el('span', undefined, slice.label),
          el('span', 'muted', `(${PLAIN.format(share(slice.value))} %)`),
        );
      }),
    ),
  );
}

function table(head: string[], rows: (string | undefined)[][], numericFrom = 1) {
  const cell = (tag: 'th' | 'td', value: string | undefined, index: number) =>
    el(tag, index >= numericFrom ? 'num' : undefined, value ?? '');
  return el(
    'div',
    'table-wrap',
    el(
      'table',
      undefined,
      el('thead', undefined, el('tr', undefined, ...head.map((h, i) => cell('th', h, i)))),
      el(
        'tbody',
        undefined,
        ...rows.map((row) => el('tr', undefined, ...row.map((value, i) => cell('td', value, i)))),
      ),
    ),
  );
}

function earnings(payslip: Payslip) {
  if (payslip.earnings.length === 0) return undefined;
  return card(
    'Rémunération brute',
    undefined,
    table(
      ['Élément', 'Base', 'Taux', 'Montant'],
      [
        ...payslip.earnings.map((line) => [
          line.label,
          optional(line.base, PLAIN.format),
          optional(line.rate, RATE.format),
          euro(line.amount),
        ]),
        ['Salaire brut', '', '', euro(payslip.gross)],
      ],
    ),
  );
}

function contributionRow(line: Contribution) {
  return [
    line.label,
    optional(line.base ?? line.employerBase, PLAIN.format),
    line.rate === undefined ? '' : `${RATE.format(line.rate)} %`,
    line.employee === 0 ? '' : euro(line.employee),
    line.employerRate === undefined ? '' : `${RATE.format(line.employerRate)} %`,
    line.employer === 0 ? '' : euro(line.employer),
  ];
}

function family(total: FamilyTotal) {
  const info = FAMILIES.find((candidate) => candidate.id === total.family);
  return el(
    'details',
    'family',
    el(
      'summary',
      undefined,
      el(
        'div',
        'family-text',
        el('span', 'family-label', info?.label ?? total.family),
        el('span', 'muted', info?.explanation ?? ''),
      ),
      el(
        'div',
        'family-amounts',
        el('strong', undefined, total.employee === 0 ? '—' : euro(total.employee)),
        el('span', 'muted', `employeur ${euro(total.employer)}`),
      ),
    ),
    table(
      ['Ligne', 'Base', 'Taux', 'Vous', 'Taux empl.', 'Employeur'],
      total.lines.map(contributionRow),
    ),
  );
}

function contributions(payslip: Payslip) {
  if (payslip.families.length === 0) return undefined;
  return card(
    'Cotisations et contributions',
    `Vous : ${euro(payslip.totalEmployee)} · votre employeur : ${euro(payslip.totalEmployer)}. Cliquez sur une famille pour le détail.`,
    ...payslip.families.map(family),
  );
}

function definitionList(entries: [string, string | undefined][]) {
  const list = el('dl', 'facts');
  for (const [term, value] of entries) {
    if (value === undefined || value === '') continue;
    list.append(el('div', undefined, el('dt', 'muted', term), el('dd', undefined, value)));
  }
  return list;
}

function employerCost(payslip: Payslip) {
  if (payslip.employerCost === undefined) return undefined;
  const ratio = payslip.netPaid > 0 ? payslip.employerCost / payslip.netPaid : undefined;
  const others = payslip.employerCost - payslip.gross - payslip.totalEmployer;
  return card(
    'Ce que vous coûtez à votre employeur',
    ratio === undefined
      ? undefined
      : `Pour 1 € versé sur votre compte, votre employeur dépense ${PLAIN.format(ratio)} €.`,
    definitionList([
      ['Salaire brut', euro(payslip.gross)],
      ['Charges patronales', euro(payslip.totalEmployer)],
      ['Autres (titres-restaurant…)', Math.abs(others) < 0.005 ? undefined : euro(others)],
      ['Coût total', euro(payslip.employerCost)],
    ]),
  );
}

/** Construit la vue lisible. Uniquement du DOM créé à la main : aucun HTML issu du PDF n'est interprété. */
export function renderPayslip(payslip: Payslip, previous?: HistoryEntry): HTMLElement {
  const others = payslip.infos.length
    ? card(
        'Autres montants du bulletin',
        undefined,
        table(
          ['Libellé', 'Montant'],
          payslip.infos.map((info) => [info.label, PLAIN.format(info.value)]),
        ),
      )
    : undefined;
  return el(
    'article',
    'payslip',
    hero(payslip, previous),
    el(
      'div',
      'columns',
      el('div', 'column', netCalculation(payslip), cumuls(payslip)),
      el('div', 'column', leaves(payslip), taxChart(payslip)),
    ),
    el('h2', 'section-title', 'Le détail'),
    contributions(payslip),
    earnings(payslip),
    employerCost(payslip),
    others,
    el(
      'p',
      'footnote',
      'Vue calculée dans votre navigateur à partir du bulletin original, qui seul fait foi. Aucune donnée n’est envoyée.',
    ),
  );
}
