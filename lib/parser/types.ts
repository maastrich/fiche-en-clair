/** Un fragment de texte positionné, tel qu'extrait du PDF (origine en haut à gauche, en points). */
export interface TextItem {
  str: string;
  x: number;
  /** Ligne de base, mesurée depuis le haut de la page. */
  y: number;
  width: number;
  height: number;
}

export interface PageText {
  width: number;
  height: number;
  items: TextItem[];
}

export type FamilyId =
  'sante' | 'accident' | 'retraite' | 'famille' | 'chomage' | 'csg' | 'autres' | 'exonerations';

export interface Earning {
  label: string;
  base?: number;
  rate?: number;
  /** Positif = gain, négatif = retenue (absence…). */
  amount: number;
}

export interface Contribution {
  label: string;
  section?: string;
  family: FamilyId;
  base?: number;
  rate?: number;
  /** Part salariale (positive = retenue sur le salaire). */
  employee: number;
  employerBase?: number;
  employerRate?: number;
  /** Part patronale. */
  employer: number;
}

export interface FamilyTotal {
  family: FamilyId;
  employee: number;
  employer: number;
  lines: Contribution[];
}

/** Ligne après le total des cotisations qui modifie le net (titres-restaurant, transport…). */
export interface Adjustment {
  label: string;
  base?: number;
  rate?: number;
  /** Effet sur le net : positif = ajouté, négatif = retenu. */
  amount: number;
  employer: number;
}

export interface IncomeTax {
  base?: number;
  /** Taux en pourcentage (ex. 7.5). */
  rate?: number;
  amount: number;
  yearToDate?: number;
}

export interface Leave {
  label: string;
  acquired?: number;
  taken?: number;
  balance?: number;
}

export interface Cumul {
  label: string;
  monthly?: number;
  annual?: number;
}

export interface Period {
  year: number;
  /** 1–12 */
  month: number;
  label: string;
}

export interface Payslip {
  period?: Period;
  paymentDate?: string;
  paymentMethod?: string;
  gross: number;
  earnings: Earning[];
  contributions: Contribution[];
  families: FamilyTotal[];
  totalEmployee: number;
  totalEmployer: number;
  adjustments: Adjustment[];
  netBeforeTax: number;
  tax?: IncomeTax;
  netPaid: number;
  netSocial?: number;
  netTaxable?: number;
  /** Coût total pour l'employeur sur le mois. */
  employerCost?: number;
  leaves: Leave[];
  cumuls: Cumul[];
  /** Lignes informatives (base seule) situées après le total des cotisations. */
  infos: { label: string; value: number }[];
  /** Vrai si brut − cotisations ± ajustements − impôt retombe bien sur le net payé. */
  consistent: boolean;
}

export class PayslipParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PayslipParseError';
  }
}
