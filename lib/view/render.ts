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

function card(title: string, subtitle: string | undefined, ...children: Child[]) {
  return el(
    'section',
    'card',
    el('h2', undefined, title),
    subtitle && el('p', 'muted', subtitle),
    ...children,
  );
}

function hero(payslip: Payslip, previous?: HistoryEntry) {
  const paid = [
    payslip.paymentDate && `Versé le ${payslip.paymentDate}`,
    payslip.paymentMethod && `par ${payslip.paymentMethod.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(' ');
  const delta = previous ? payslip.netPaid - previous.netPaid : undefined;
  const stat = (label: string, value: number | undefined) =>
    value !== undefined &&
    el('div', 'stat', el('span', 'muted', label), el('strong', undefined, euro(value)));

  return el(
    'section',
    'hero',
    el('p', 'eyebrow', `Fiche de paie${payslip.period ? ` · ${payslip.period.label}` : ''}`),
    el('p', 'hero-label', 'Net payé'),
    el('p', 'hero-amount', euro(payslip.netPaid)),
    paid && el('p', 'hero-sub', paid),
    delta !== undefined &&
      previous &&
      el(
        'p',
        `chip ${Math.abs(delta) < 0.005 ? '' : delta > 0 ? 'up' : 'down'}`,
        Math.abs(delta) < 0.005
          ? `Identique à ${previous.label}`
          : `${signed(delta)} par rapport à ${previous.label}`,
      ),
    el(
      'div',
      'stats',
      stat('Brut', payslip.gross),
      stat('Net avant impôt', payslip.netBeforeTax),
      stat('Coût pour l’employeur', payslip.employerCost),
    ),
  );
}

interface Step {
  label: string;
  hint?: string;
  /** Variation (négative = retenue) ; `undefined` pour un palier. */
  delta?: number;
  /** Niveau atteint après l'étape. */
  level: number;
}

function cascade(payslip: Payslip) {
  const steps: Step[] = [{ label: 'Salaire brut', level: payslip.gross }];
  let level = payslip.gross;
  const push = (label: string, delta: number, hint?: string) => {
    level += delta;
    steps.push({ label, delta, level, hint });
  };
  push('Cotisations salariales', -payslip.totalEmployee, 'santé, retraite, chômage, CSG…');
  for (const line of payslip.adjustments) if (line.amount !== 0) push(line.label, line.amount);
  steps.push({ label: 'Net avant impôt', level: payslip.netBeforeTax });
  level = payslip.netBeforeTax;
  if (payslip.tax) {
    push(
      'Impôt sur le revenu',
      -payslip.tax.amount,
      payslip.tax.rate === undefined
        ? 'prélevé à la source'
        : `prélevé à la source, taux ${RATE.format(payslip.tax.rate)} %`,
    );
  }
  steps.push({ label: 'Net payé', level: payslip.netPaid });

  const scale = Math.max(payslip.gross, ...steps.map((step) => step.level), 1);
  const percent = (value: number) => `${Math.max(0, (value / scale) * 100).toFixed(2)}%`;

  const rows = steps.map((step) => {
    const bar = el('span', 'bar');
    if (step.delta === undefined) {
      bar.style.width = percent(step.level);
    } else {
      bar.style.marginLeft = percent(Math.min(step.level, step.level - step.delta));
      bar.style.width = percent(Math.abs(step.delta));
    }
    const kind = step.delta === undefined ? 'total' : step.delta < 0 ? 'minus' : 'plus';
    return el(
      'li',
      `step ${kind}`,
      el(
        'div',
        'step-text',
        el('span', 'step-label', step.label),
        step.hint && el('span', 'muted', step.hint),
      ),
      el('div', 'track', bar),
      el('strong', 'step-amount', step.delta === undefined ? euro(step.level) : signed(step.delta)),
    );
  });

  return card(
    'Du brut au net',
    undefined,
    el('ol', 'cascade', ...rows),
    !payslip.consistent &&
      el(
        'p',
        'warning',
        'Les montants lus ne retombent pas exactement sur le net payé : vérifiez sur le bulletin original.',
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

function taxes(payslip: Payslip) {
  const { tax } = payslip;
  if (!tax && payslip.netTaxable === undefined && payslip.netSocial === undefined) return undefined;
  return card(
    'Impôt et montants de référence',
    undefined,
    definitionList([
      ['Impôt prélevé ce mois', optional(tax?.amount, euro)],
      ['Taux de prélèvement', tax?.rate === undefined ? undefined : `${RATE.format(tax.rate)} %`],
      ['Net imposable', optional(payslip.netTaxable, euro)],
      ['Impôt prélevé depuis janvier', optional(tax?.yearToDate, euro)],
      ['Montant net social', optional(payslip.netSocial, euro)],
    ]),
    payslip.netSocial !== undefined &&
      el(
        'p',
        'muted',
        'Le montant net social est celui à déclarer pour la prime d’activité ou le RSA.',
      ),
  );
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

function leaves(payslip: Payslip) {
  if (payslip.leaves.length === 0) return undefined;
  const days = (value: number | undefined) => optional(value, (v) => `${PLAIN.format(v)} j`);
  return card(
    'Congés et RTT',
    undefined,
    el(
      'div',
      'leaves',
      ...payslip.leaves.map((leave) =>
        el(
          'div',
          'leave',
          el('span', 'muted', leave.label),
          el('strong', undefined, days(leave.balance) || '—'),
          el(
            'span',
            'muted',
            [
              leave.acquired !== undefined && `acquis ${days(leave.acquired)}`,
              leave.taken !== undefined && `pris ${days(leave.taken)}`,
            ]
              .filter(Boolean)
              .join(' · '),
          ),
        ),
      ),
    ),
  );
}

function cumuls(payslip: Payslip) {
  if (payslip.cumuls.length === 0 && payslip.infos.length === 0) return undefined;
  return card(
    'Cumuls',
    undefined,
    payslip.cumuls.length > 0 &&
      table(
        ['', 'Ce mois', 'Depuis janvier'],
        payslip.cumuls.map((cumul) => [
          cumul.label,
          optional(cumul.monthly, PLAIN.format),
          optional(cumul.annual, PLAIN.format),
        ]),
      ),
    payslip.infos.length > 0 &&
      table(
        ['Autres montants du bulletin', ''],
        payslip.infos.map((info) => [info.label, PLAIN.format(info.value)]),
      ),
  );
}

/** Construit la vue lisible. Uniquement du DOM créé à la main : aucun HTML issu du PDF n'est interprété. */
export function renderPayslip(payslip: Payslip, previous?: HistoryEntry): HTMLElement {
  return el(
    'article',
    'payslip',
    hero(payslip, previous),
    cascade(payslip),
    contributions(payslip),
    earnings(payslip),
    taxes(payslip),
    employerCost(payslip),
    leaves(payslip),
    cumuls(payslip),
    el(
      'p',
      'footnote',
      'Vue calculée dans votre navigateur à partir du bulletin original, qui seul fait foi. Aucune donnée n’est envoyée.',
    ),
  );
}
