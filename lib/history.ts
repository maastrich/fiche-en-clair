import type { Payslip } from './parser/types.ts';

/** Ce qui est gardé d'une fiche : uniquement des montants, jamais le PDF ni d'identité. */
export interface HistoryEntry {
  /** « AAAA-MM » */
  key: string;
  label: string;
  gross: number;
  totalEmployee: number;
  netBeforeTax: number;
  tax: number;
  netPaid: number;
  employerCost?: number;
  savedAt: string;
}

export type History = Record<string, HistoryEntry>;

export interface HistoryStore {
  read(): Promise<History>;
  write(history: History): Promise<void>;
}

const STORAGE_KEY = 'history';

export function toEntry(payslip: Payslip, now = new Date()): HistoryEntry | undefined {
  if (!payslip.period) return undefined;
  const { year, month, label } = payslip.period;
  return {
    key: `${year}-${String(month).padStart(2, '0')}`,
    label,
    gross: payslip.gross,
    totalEmployee: payslip.totalEmployee,
    netBeforeTax: payslip.netBeforeTax,
    tax: payslip.tax?.amount ?? 0,
    netPaid: payslip.netPaid,
    employerCost: payslip.employerCost,
    savedAt: now.toISOString(),
  };
}

/** La fiche la plus récente strictement antérieure à `key`. */
export function previousEntry(history: History, key: string): HistoryEntry | undefined {
  const earlier = Object.keys(history)
    .filter((candidate) => candidate < key)
    .sort();
  const last = earlier.at(-1);
  return last ? history[last] : undefined;
}

/** Enregistre la fiche et renvoie celle du mois précédent connu, s'il y en a une. */
export async function remember(
  store: HistoryStore,
  payslip: Payslip,
): Promise<HistoryEntry | undefined> {
  const entry = toEntry(payslip);
  if (!entry) return undefined;
  const history = await store.read();
  history[entry.key] = entry;
  await store.write(history);
  return previousEntry(history, entry.key);
}

interface StorageArea {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

/** `storage.local` de l'extension ; `localStorage` si la page de dev est ouverte hors extension. */
export function createStore(area: StorageArea | undefined): HistoryStore {
  if (area) {
    return {
      read: async () => ((await area.get(STORAGE_KEY))[STORAGE_KEY] as History | undefined) ?? {},
      write: (history) => area.set({ [STORAGE_KEY]: history }),
    };
  }
  return {
    read: async () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as History,
    write: async (history) => localStorage.setItem(STORAGE_KEY, JSON.stringify(history)),
  };
}
