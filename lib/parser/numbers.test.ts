import { describe, expect, it } from 'vitest';
import { classifyContribution } from './families.ts';
import { normalize, parseAmount, parseNumber } from './numbers.ts';

describe('parseNumber', () => {
  it.each([
    ['5 300.46', 5300.46],
    ['1 234,56', 1234.56],
    ['63 953.14', 63953.14],
    ['- 49.79', -49.79],
    ['−13.1000', -13.1],
    ['25', 25],
    ['0.0240', 0.024],
  ])('%s → %s', (raw, expected) => {
    expect(parseNumber(raw)).toBe(expected);
  });

  it.each(['', 'Cadre', '19/09/2022', '7312Z', '3.2.1', 'FR76 1751'])('rejette « %s »', (raw) => {
    expect(parseNumber(raw)).toBeUndefined();
  });

  it('parseAmount exige des décimales', () => {
    expect(parseAmount('2026')).toBeUndefined();
    expect(parseAmount('20.00')).toBe(20);
  });
});

describe('normalize', () => {
  it('retire accents et casse', () => {
    expect(normalize('  Net à payer  avant IMPÔT ')).toBe('net a payer avant impot');
  });
});

describe('classifyContribution', () => {
  it.each([
    ['Sécurité Sociale - Mal. Mat. Inval. Décès', 'Santé', 'sante'],
    ['Sécurité Sociale plafonnée', 'Retraite', 'retraite'],
    ['Famille', 'Retraite', 'famille'],
    ['APEC', 'Assurance chômage', 'chomage'],
    ["CSG/CRDS non déduct. de l'impôt sur le revenu", 'Autres', 'csg'],
    ['Exonération sociale sur HC/HS', undefined, 'exonerations'],
    ['Cot. statutaires ou prévues par la conv. coll.', 'Cot. statutaires', 'autres'],
    ['Accidents du travail & mal. professionnelles', 'Santé', 'accident'],
  ])('%s (%s) → %s', (label, section, expected) => {
    expect(classifyContribution(label, section)).toBe(expected);
  });
});
