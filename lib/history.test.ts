import { describe, expect, it } from 'vitest';
import { type History, type HistoryStore, previousEntry, remember, toEntry } from './history.ts';
import { periodFromParts } from './parser/parse.ts';
import type { Payslip } from './parser/types.ts';
import { isPdf, payslipIdFromHash } from './route.ts';

function payslip(year: number, month: number, netPaid: number): Payslip {
  return {
    period: periodFromParts(year, month),
    gross: 3000,
    earnings: [],
    contributions: [],
    families: [],
    totalEmployee: 600,
    totalEmployer: 1200,
    adjustments: [],
    netBeforeTax: 2400,
    tax: { amount: 100 },
    netPaid,
    leaves: [],
    cumuls: [],
    infos: [],
    consistent: true,
  };
}

function memoryStore(): HistoryStore & { data: History } {
  const store = {
    data: {} as History,
    read: async () => ({ ...store.data }),
    write: async (history: History) => {
      store.data = history;
    },
  };
  return store;
}

describe('historique', () => {
  it('ne garde que des montants, indexés par mois', () => {
    const entry = toEntry(payslip(2025, 3, 2300), new Date('2025-04-01T00:00:00Z'));
    expect(entry).toEqual({
      key: '2025-03',
      label: 'Mars 2025',
      gross: 3000,
      totalEmployee: 600,
      netBeforeTax: 2400,
      tax: 100,
      netPaid: 2300,
      employerCost: undefined,
      savedAt: '2025-04-01T00:00:00.000Z',
    });
  });

  it('sans période, rien à enregistrer', () => {
    expect(toEntry({ ...payslip(2025, 3, 1), period: undefined })).toBeUndefined();
  });

  it('retrouve le mois précédent connu, même avec un trou ou un changement d’année', async () => {
    const store = memoryStore();
    expect(await remember(store, payslip(2025, 11, 2200))).toBeUndefined();
    expect((await remember(store, payslip(2026, 1, 2300)))?.key).toBe('2025-11');
    // Rouvrir une fiche plus ancienne ne la compare pas à une fiche plus récente.
    expect(await remember(store, payslip(2025, 11, 2200))).toBeUndefined();
    expect(Object.keys(store.data).sort()).toEqual(['2025-11', '2026-01']);
    expect(previousEntry(store.data, '2026-02')?.netPaid).toBe(2300);
  });
});

describe('route et détection PDF', () => {
  it('reconnaît l’aperçu d’une fiche de paie (iframe et page hôte)', () => {
    const id = '00000000-0000-7000-8000-000000000001';
    expect(payslipIdFromHash(`#/payslips-documents/preview/${id}?apiUrl=x`)).toBe(id);
    expect(payslipIdFromHash(`#/drive/payslips-documents/preview/${id}`)).toBe(id);
    expect(payslipIdFromHash('#/payslips-documents')).toBeUndefined();
    expect(payslipIdFromHash(`#/user-documents/preview/${id}`)).toBeUndefined();
  });

  it('reconnaît un PDF à sa signature', () => {
    expect(isPdf(new TextEncoder().encode('%PDF-1.7 …'))).toBe(true);
    expect(isPdf(new TextEncoder().encode('{"json":true}'))).toBe(false);
    expect(isPdf(new Uint8Array())).toBe(false);
  });
});
