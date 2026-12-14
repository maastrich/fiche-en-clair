import { browser } from 'wxt/browser';
import { createStore, type HistoryEntry, remember } from '../../lib/history.ts';
import { parsePayslip } from '../../lib/parser/parse.ts';
import type { Payslip } from '../../lib/parser/types.ts';
import { extractPages } from '../../lib/pdf/extract.ts';
import { renderPayslip } from '../../lib/view/render.ts';
import { STYLES } from '../../lib/view/styles.ts';

const store = createStore(browser?.storage?.local);
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const drop = byId('drop');
const input = byId<HTMLInputElement>('file');
const error = byId('error');
const view = byId('view');
const historyLabel = byId('history');
const clear = byId('clear');

const style = document.createElement('style');
style.textContent = STYLES;
document.head.append(style);

async function refreshHistory() {
  const months = Object.values(await store.read())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((entry) => entry.label);
  historyLabel.textContent = months.length
    ? `Mois en mémoire : ${months.join(', ')}`
    : 'Aucun mois en mémoire.';
  clear.hidden = months.length === 0;
}

async function handle(files: File[]) {
  error.hidden = true;
  let last: { payslip: Payslip; previous?: HistoryEntry } | undefined;
  const failures: string[] = [];
  for (const file of files) {
    try {
      const payslip = parsePayslip(await extractPages(new Uint8Array(await file.arrayBuffer())));
      last = { payslip, previous: await remember(store, payslip) };
    } catch (cause) {
      console.error(cause);
      failures.push(`${file.name} : ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  }
  if (failures.length) {
    error.textContent = `Analyse impossible — ${failures.join(' · ')}`;
    error.hidden = false;
  }
  if (last) view.replaceChildren(renderPayslip(last.payslip, last.previous));
  await refreshHistory();
}

input.addEventListener('change', () => {
  void handle([...(input.files ?? [])]);
  input.value = '';
});
for (const type of ['dragenter', 'dragover'] as const) {
  drop.addEventListener(type, (event) => {
    event.preventDefault();
    drop.classList.add('over');
  });
}
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (event) => {
  event.preventDefault();
  drop.classList.remove('over');
  void handle([...(event.dataTransfer?.files ?? [])]);
});
clear.addEventListener('click', async () => {
  await store.write({});
  await refreshHistory();
});

void refreshHistory();
