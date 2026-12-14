import { readFile } from 'node:fs/promises';
import { beforeAll, describe, expect, it } from 'vitest';
import { extractPages } from '../pdf/extract.ts';
import { parsePayslip } from './parse.ts';
import { type Payslip, PayslipParseError } from './types.ts';

let payslip: Payslip;

beforeAll(async () => {
  const file = await readFile(
    new URL('../../tests/fixtures/bulletin-synthetique.pdf', import.meta.url),
  );
  payslip = parsePayslip(await extractPages(new Uint8Array(file)));
});

describe('parsePayslip (bulletin synthétique)', () => {
  it('lit la période et le paiement', () => {
    expect(payslip.period).toEqual({ year: 2025, month: 10, label: 'Octobre 2025' });
    expect(payslip.paymentDate).toBe('31/10/2025');
    expect(payslip.paymentMethod).toBe('Virement');
  });

  it('lit les grands montants', () => {
    expect(payslip.gross).toBe(3570);
    expect(payslip.totalEmployee).toBe(799.71);
    expect(payslip.totalEmployer).toBe(1600.85);
    expect(payslip.netBeforeTax).toBe(2720.29);
    expect(payslip.netPaid).toBe(2506.54);
    expect(payslip.netSocial).toBe(2770.29);
    expect(payslip.netTaxable).toBe(2850);
    expect(payslip.employerCost).toBe(5270.85);
  });

  it("lit l'impôt prélevé à la source", () => {
    expect(payslip.tax).toEqual({ base: 2850, rate: 7.5, amount: 213.75, yearToDate: 2137.5 });
  });

  it('retombe sur le net payé (brut − cotisations ± ajustements − impôt)', () => {
    expect(payslip.consistent).toBe(true);
  });

  it('liste les éléments de rémunération sans les sous-totaux', () => {
    expect(payslip.earnings).toEqual([
      { label: 'Salaire de base', base: 151.67, rate: 23.0765, amount: 3500 },
      { label: "Prime d'ancienneté", base: undefined, rate: undefined, amount: 70 },
    ]);
  });

  it('regroupe les cotisations par famille', () => {
    const totals = Object.fromEntries(
      payslip.families.map((family) => [family.family, [family.employee, family.employer]]),
    );
    expect(totals).toEqual({
      sante: [49.85, 540.87],
      accident: [0, 40.7],
      retraite: [408.77, 602.62],
      famille: [0, 187.43],
      chomage: [0.86, 153.02],
      csg: [340.23, 0],
      autres: [0, 196.21],
      exonerations: [0, -120],
    });
  });

  it('les familles totalisent le total des cotisations', () => {
    const employee = payslip.families.reduce((sum, family) => sum + family.employee, 0);
    const employer = payslip.families.reduce((sum, family) => sum + family.employer, 0);
    expect(employee).toBeCloseTo(payslip.totalEmployee, 2);
    expect(employer).toBeCloseTo(payslip.totalEmployer, 2);
  });

  it('sépare base, taux et montant de la part patronale', () => {
    const line = payslip.contributions.find((c) => c.label === 'Complémentaire Tranche 1');
    expect(line).toMatchObject({
      section: 'Retraite',
      base: 3570,
      rate: 4.15,
      employee: 148.16,
      employerBase: 3570,
      employerRate: 6.22,
      employer: 222.05,
    });
    const flat = payslip.contributions.find((c) => c.label === 'Complémentaire - Santé');
    expect(flat).toMatchObject({ employee: 32, employer: 40, employerBase: undefined });
  });

  it('lit les ajustements après cotisations', () => {
    expect(payslip.adjustments).toEqual([
      { label: 'Titres-restaurant', base: 20, rate: 4.5, amount: -90, employer: 100 },
      { label: 'Abonnement Transport', base: 80, rate: 50, amount: 40, employer: 0 },
    ]);
  });

  it('lit les congés et RTT', () => {
    expect(payslip.leaves).toEqual([
      { label: 'Congés N-1', acquired: 25, taken: 20, balance: 5 },
      { label: 'Congés N', acquired: 10.4, taken: undefined, balance: 10.4 },
      { label: 'Jours RTT', acquired: 6, taken: 2, balance: 4 },
    ]);
  });

  it('lit les cumuls mensuels et annuels', () => {
    const byLabel = Object.fromEntries(payslip.cumuls.map((c) => [c.label, c]));
    expect(byLabel.Brut).toMatchObject({ monthly: 3570, annual: 35700 });
    expect(byLabel['Net imposable']).toMatchObject({ monthly: 2850, annual: 28500 });
    expect(byLabel['Coût Global']).toMatchObject({ monthly: 5270.85, annual: 52708.5 });
    expect(byLabel['Heures suppl.']).toBeUndefined();
  });
});

describe('parsePayslip (documents non reconnus)', () => {
  it('échoue proprement sur un PDF qui n’est pas un bulletin', () => {
    const page = {
      width: 595,
      height: 842,
      items: [{ str: 'Contrat de travail', x: 40, y: 40, width: 80, height: 10 }],
    };
    expect(() => parsePayslip([page])).toThrow(PayslipParseError);
    expect(() => parsePayslip([])).toThrow(PayslipParseError);
  });
});
