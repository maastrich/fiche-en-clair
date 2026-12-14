// Génère tests/fixtures/bulletin-synthetique.pdf : un bulletin au format clarifié (mise en page
// type Silae) rempli de données 100 % fictives. Lancer avec `pnpm fixture`.
import { writeFile } from 'node:fs/promises';
import { PDFDocument, type PDFFont, type PDFPage, rgb, StandardFonts } from 'pdf-lib';

const HEIGHT = 842;
const BLUE = rgb(0, 0, 0.6);
const WHITE = rgb(1, 1, 1);

// Bords droits des colonnes numériques (les nombres y sont calés à droite).
const RIGHT = {
  base: 294,
  rate: 339,
  deduction: 392,
  gain: 444,
  erBase: 497,
  erRate: 542,
  erAmount: 579,
};
// Bordures verticales du tableau principal.
const BORDERS = [0, 245, 297, 343, 396, 449, 586].map((x) => x + 4);

type Cells = Partial<Record<keyof typeof RIGHT, string>>;
type BodyLine = {
  label?: string;
  bold?: boolean;
  big?: boolean;
  indent?: number;
  gap?: number;
} & Cells;

const PAGE_1: BodyLine[] = [
  { label: 'Salaire de base', base: '151.67', rate: '23.0765', gain: '3 500.00' },
  { label: 'Sous total Salaire de base', base: '151.67', gain: '3 500.00' },
  { label: "Prime d'ancienneté", gain: '70.00', gap: 8 },
  { label: 'Salaire brut', bold: true, gain: '3 570.00' },
  { label: 'Santé', bold: true, gap: 8 },
  {
    label: 'Sécurité Sociale - Mal. Mat. Inval. Décès',
    erBase: '3 570.00',
    erRate: '13.0000',
    erAmount: '464.10',
  },
  {
    label: 'Complémentaire - Incap. Inval. Décès',
    base: '3 570.00',
    rate: '0.5000',
    deduction: '17.85',
    erBase: '3 570.00',
    erRate: '1.0300',
    erAmount: '36.77',
  },
  { label: 'Complémentaire - Santé', deduction: '32.00', erAmount: '40.00' },
  {
    label: 'Accidents du travail & mal. professionnelles',
    bold: true,
    erBase: '3 570.00',
    erRate: '1.1400',
    erAmount: '40.70',
  },
  { label: 'Retraite', bold: true },
  {
    label: 'Sécurité Sociale plafonnée',
    base: '3 570.00',
    rate: '6.9000',
    deduction: '246.33',
    erBase: '3 570.00',
    erRate: '8.5500',
    erAmount: '305.24',
  },
  {
    label: 'Sécurité Sociale déplafonnée',
    base: '3 570.00',
    rate: '0.4000',
    deduction: '14.28',
    erBase: '3 570.00',
    erRate: '2.1100',
    erAmount: '75.33',
  },
  {
    label: 'Complémentaire Tranche 1',
    base: '3 570.00',
    rate: '4.1500',
    deduction: '148.16',
    erBase: '3 570.00',
    erRate: '6.2200',
    erAmount: '222.05',
  },
  { label: 'Famille', bold: true, erBase: '3 570.00', erRate: '5.2500', erAmount: '187.43' },
  { label: 'Assurance chômage', bold: true },
  { label: 'Chômage', erBase: '3 570.00', erRate: '4.2500', erAmount: '151.73' },
  {
    label: 'APEC',
    base: '3 570.00',
    rate: '0.0240',
    deduction: '0.86',
    erBase: '3 570.00',
    erRate: '0.0360',
    erAmount: '1.29',
  },
  { label: "Autres contributions dues par l'employeur", bold: true },
  {
    label: "Autres contributions dues par l'employeur",
    erBase: '3 570.00',
    erRate: '5.4960',
    erAmount: '196.21',
  },
  {
    label: "CSG déduct. de l'impôt sur le revenu",
    bold: true,
    base: '3 507.53',
    rate: '6.8000',
    deduction: '238.51',
  },
  {
    label: "CSG/CRDS non déduct. de l'impôt sur le revenu",
    bold: true,
    base: '3 507.53',
    rate: '2.9000',
    deduction: '101.72',
  },
  { label: 'Exonérations de cotisations employeur', bold: true, erAmount: '- 120.00' },
  {
    label: 'Total des cotisations et contributions',
    bold: true,
    deduction: '799.71',
    erAmount: '1 600.85',
    gap: 8,
  },
  {
    label: 'Titres-restaurant',
    base: '20.00',
    rate: '4.5000',
    deduction: '90.00',
    erBase: '20.00',
    erRate: '5.0000',
    erAmount: '100.00',
  },
  { label: 'Abonnement Transport', base: '80.00', rate: '50.0000', gain: '40.00', gap: 8 },
  { label: 'Montant net social', base: '2 770.29' },
  {
    label: 'Net à payer avant impôt sur le revenu',
    bold: true,
    big: true,
    gain: '2 720.29',
    gap: 10,
  },
  {
    label: 'Impôt sur le revenu prélevé à la source - PAS',
    base: '2 850.00',
    rate: '- 7.5000',
    deduction: '213.75',
  },
  { label: 'Taux personnalisé', indent: 60 },
  { label: 'Impôt sur le revenu : cumul PAS annuel', base: '2 137.50' },
];

const PAGE_2: BodyLine[] = [{ label: 'Net payé', gain: '2 506.54' }];

const CUMUL_HEADERS = [
  'Heures',
  'Heures suppl.',
  'Brut',
  'Plafond S.S.',
  'Net imposable',
  'Ch. patronales',
  'Coût Global',
  'Total versé',
  'Allègements',
];
const CUMUL_BORDERS = [0, 36, 97, 157, 218, 278, 338, 398, 459, 519, 586].map((x) => x + 4);
const MENSUEL = [
  '151.67',
  '',
  '3 570.00',
  '3 925.00',
  '2 850.00',
  '1 700.85',
  '5 270.85',
  '2 506.54',
  '120.00',
];
const ANNUEL = [
  '1 516.70',
  '',
  '35 700.00',
  '39 250.00',
  '28 500.00',
  '17 008.50',
  '52 708.50',
  '25 065.40',
  '1 200.00',
];
const LEAVE_HEADERS = ['Congés N-1', 'Congés N', 'Jours RTT'];
const ACQUIS = ['25.00', '10.40', '6.00'];
const PRIS = ['20.00', '', '2.00'];
const SOLDE = ['5.00', '10.40', '4.00'];

const pdf = await PDFDocument.create();
pdf.setTitle('Bulletin synthétique (données fictives)');
pdf.setCreationDate(new Date('2025-01-01T00:00:00Z'));
pdf.setModificationDate(new Date('2025-01-01T00:00:00Z'));
const regular = await pdf.embedFont(StandardFonts.TimesRoman);
const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);

function text(
  page: PDFPage,
  value: string,
  x: number,
  y: number,
  size = 8,
  font: PDFFont = regular,
  color = rgb(0, 0, 0),
) {
  page.drawText(value, { x, y: HEIGHT - y, size, font, color });
}
function right(
  page: PDFPage,
  value: string,
  edge: number,
  y: number,
  size = 8,
  font: PDFFont = regular,
) {
  text(page, value, edge - font.widthOfTextAtSize(value, size), y, size, font);
}
function centered(
  page: PDFPage,
  value: string,
  from: number,
  to: number,
  y: number,
  size: number,
  font: PDFFont,
  color = WHITE,
) {
  text(
    page,
    value,
    (from + to) / 2 - font.widthOfTextAtSize(value, size) / 2,
    y,
    size,
    font,
    color,
  );
}
function band(page: PDFPage, y: number, height: number) {
  page.drawRectangle({ x: 4, y: HEIGHT - y - height, width: 586, height, color: BLUE });
}

function drawPage(lines: BodyLine[], filledFooter: boolean) {
  const page = pdf.addPage([595, HEIGHT]);
  text(page, 'ACME DÉMO SAS', 8, 30, 10, bold);
  text(page, '1 rue de la Fixture', 8, 40, 9);
  text(page, '75000 PARIS', 8, 50, 9);
  text(page, 'BULLETIN DE SALAIRE', 335, 38, 14, bold);
  text(page, 'Période :', 335, 54, 9);
  text(page, 'Octobre 2025', 372, 54, 9, bold);
  right(page, 'Emploi :', 96, 150, 8);
  text(page, 'Testeuse de bulletins', 101, 150, 8, bold);
  text(page, 'Madame Camille EXEMPLE', 305, 150, 9, bold);
  text(page, '2 avenue des Tests', 305, 163, 9, bold);
  text(page, '69000 LYON', 305, 176, 9, bold);

  band(page, 244, 24);
  const headers = [
    'Eléments de paie',
    'Base',
    'Taux',
    'A déduire',
    'A payer',
    'Charges patronales',
  ];
  headers.forEach((header, index) => {
    centered(page, header, BORDERS[index] ?? 0, BORDERS[index + 1] ?? 0, 259, 9, bold);
  });

  let y = 284;
  for (const line of lines) {
    y += line.gap ?? 0;
    const size = line.big ? 12 : 8;
    const font = line.bold ? bold : regular;
    if (line.label) text(page, line.label, 41 + (line.indent ?? 0), y, size, font);
    for (const key of Object.keys(RIGHT) as (keyof typeof RIGHT)[]) {
      const value = line[key];
      if (value)
        right(
          page,
          value,
          RIGHT[key],
          y,
          key === 'gain' ? size : 8,
          key === 'gain' ? font : regular,
        );
    }
    y += line.big ? 11 : 10;
  }

  band(page, 706, 12);
  CUMUL_HEADERS.forEach((header, index) => {
    centered(
      page,
      header,
      CUMUL_BORDERS[index + 1] ?? 0,
      CUMUL_BORDERS[index + 2] ?? 0,
      715,
      8,
      regular,
    );
  });
  const row = (label: string, values: string[], rowY: number, labelX = 8) => {
    text(page, label, labelX, rowY, 8);
    if (!filledFooter) return;
    values.forEach((value, index) => {
      if (value) right(page, value, (CUMUL_BORDERS[index + 2] ?? 0) - 3, rowY, 7);
    });
  };
  row('Mensuel', MENSUEL, 727);
  row('Annuel', ANNUEL, 739);
  band(page, 743, 12);
  LEAVE_HEADERS.forEach((header, index) => {
    centered(
      page,
      header,
      CUMUL_BORDERS[index + 1] ?? 0,
      CUMUL_BORDERS[index + 2] ?? 0,
      752,
      8,
      regular,
    );
  });
  row('Acquis', ACQUIS, 765, 10);
  row('Pris', PRIS, 777, 10);
  row('Solde', SOLDE, 789, 10);
  if (filledFooter) {
    centered(page, 'Net payé : 2 506.54 euros', 402, 590, 771, 11, bold, rgb(0, 0, 0));
    centered(page, 'Paiement le 31/10/2025 par Virement', 402, 590, 789, 7, regular, rgb(0, 0, 0));
  }
  text(
    page,
    'Dans votre intérêt, et pour vous aider à faire valoir vos droits, conservez ce bulletin de paie sans limitation de durée.',
    8,
    800,
    7,
  );
}

drawPage(PAGE_1, false);
drawPage(PAGE_2, true);

const out = new URL('../tests/fixtures/bulletin-synthetique.pdf', import.meta.url);
await writeFile(out, await pdf.save());
console.log(`Fixture écrite : ${out.pathname}`);
