import { browser } from 'wxt/browser';
import { createStore, type HistoryEntry, remember } from '../lib/history.ts';
import { parsePayslip } from '../lib/parser/parse.ts';
import type { Payslip } from '../lib/parser/types.ts';
import { extractPages } from '../lib/pdf/extract.ts';
import { HOOK_SOURCE, type HookMessage, payslipIdFromHash } from '../lib/route.ts';
import { renderPayslip } from '../lib/view/render.ts';
import { STYLES } from '../lib/view/styles.ts';

const PREF_KEY = 'showReadable';
const PREVIEW_SELECTOR =
  '.vue-pdf-embed, canvas, embed[type="application/pdf"], object[type="application/pdf"], iframe[src^="blob:"]';

const OVERLAY_STYLES = /* css */ `
.overlay { position: fixed; z-index: 2147483000; overflow: auto; background: var(--bg); }
.toolbar { position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 16px; background: var(--bg); border-bottom: 1px solid var(--line); }
.toolbar span { font-weight: 600; }
button { font: inherit; cursor: pointer; border-radius: 999px; border: 1px solid var(--accent); padding: 6px 14px; background: var(--card); color: var(--accent); }
button:hover { background: var(--accent-soft); }
.pill { position: fixed; z-index: 2147483000; background: var(--accent); color: #fff; border: 0; padding: 10px 18px; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
.pill:hover { background: var(--accent); filter: brightness(1.1); }
[hidden] { display: none !important; }
`;

interface Parsed {
  payslip: Payslip;
  previous?: HistoryEntry;
}

export default defineContentScript({
  matches: ['https://drive-front.eurecia.com/*'],
  allFrames: true,
  runAt: 'document_start',
  main() {
    const store = createStore(browser.storage.local);
    const parsed = new Map<string, Parsed>();
    let host: HTMLElement | undefined;
    let overlay: HTMLElement | undefined;
    let pill: HTMLElement | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    let showReadable = true;
    let mountedId: string | undefined;

    void browser.storage.local.get(PREF_KEY).then((items) => {
      if (items[PREF_KEY] === false) showReadable = false;
    });

    /** Zone occupée par l'aperçu d'origine, pour poser la vue lisible exactement dessus. */
    function previewRect() {
      const full = { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      const anchor = document.querySelector(PREVIEW_SELECTOR);
      if (!anchor) return full;
      for (
        let node = anchor.parentElement;
        node && node !== document.body;
        node = node.parentElement
      ) {
        const overflow = getComputedStyle(node).overflowY;
        if ((overflow === 'auto' || overflow === 'scroll') && node.clientHeight > 200) {
          const rect = node.getBoundingClientRect();
          return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
        }
      }
      // Pas de conteneur défilant : on laisse visible l'en-tête de la page (Retour, Télécharger).
      const headerHeight = Math.min(
        Math.max(anchor.getBoundingClientRect().top + window.scrollY, 0),
        240,
      );
      return { ...full, top: headerHeight, height: window.innerHeight - headerHeight };
    }

    function layout() {
      if (!overlay || !pill) return;
      const rect = previewRect();
      Object.assign(overlay.style, {
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      });
      Object.assign(pill.style, {
        top: `${rect.top + rect.height - 60}px`,
        left: `${rect.left + 20}px`,
      });
      overlay.hidden = !showReadable;
      pill.hidden = showReadable;
    }

    function toggle(next: boolean) {
      showReadable = next;
      void browser.storage.local.set({ [PREF_KEY]: next });
      layout();
    }

    function unmount() {
      clearInterval(timer);
      host?.remove();
      host = overlay = pill = undefined;
      mountedId = undefined;
    }

    function mount(id: string, { payslip, previous }: Parsed) {
      unmount();
      host = document.createElement('div');
      host.style.all = 'initial';
      const root = host.attachShadow({ mode: 'closed' });
      const style = document.createElement('style');
      style.textContent = STYLES + OVERLAY_STYLES;

      const back = document.createElement('button');
      back.textContent = 'Voir le bulletin original';
      back.addEventListener('click', () => toggle(false));
      const title = document.createElement('span');
      title.textContent = 'Vue lisible';
      const toolbar = document.createElement('div');
      toolbar.className = 'toolbar';
      toolbar.append(title, back);

      overlay = document.createElement('div');
      overlay.className = 'overlay root';
      overlay.append(toolbar, renderPayslip(payslip, previous));

      pill = document.createElement('button');
      pill.className = 'pill root';
      pill.textContent = 'Vue lisible';
      pill.addEventListener('click', () => toggle(true));

      root.append(style, overlay, pill);
      document.documentElement.append(host);
      mountedId = id;
      layout();
      window.addEventListener('resize', layout);
      // L'aperçu d'origine se construit après coup : on se recale dessus.
      timer = setInterval(layout, 1000);
    }

    function syncRoute() {
      const id = payslipIdFromHash(window.location.hash);
      if (id === mountedId) return;
      const known = id ? parsed.get(id) : undefined;
      if (id && known) mount(id, known);
      else unmount();
    }

    async function onPdf(buffer: ArrayBuffer) {
      const id = payslipIdFromHash(window.location.hash);
      if (!id) return;
      const payslip = parsePayslip(await extractPages(new Uint8Array(buffer)));
      const previous = await remember(store, payslip).catch(() => undefined);
      parsed.set(id, { payslip, previous });
      if (payslipIdFromHash(window.location.hash) === id) mount(id, { payslip, previous });
    }

    window.addEventListener('message', (event: MessageEvent<HookMessage>) => {
      if (event.source !== window || event.data?.source !== HOOK_SOURCE) return;
      if (event.data.type === 'route') syncRoute();
      else if (event.data.type === 'pdf' && event.data.buffer instanceof ArrayBuffer) {
        // Document non reconnu ou erreur d'analyse : on laisse la page d'origine intacte.
        onPdf(event.data.buffer).catch((error) => {
          console.debug('[eurecia-payslip] analyse impossible, page laissée telle quelle', error);
        });
      }
    });
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
  },
});
