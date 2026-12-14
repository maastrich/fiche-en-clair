import { HOOK_SOURCE, type HookMessage, isPdf } from '../lib/route.ts';

// S'exécute dans le contexte de la page (monde MAIN) de l'iframe « drive » d'Eurecia.
// Il ne fait qu'observer : quand l'application reçoit un PDF, une copie des octets est
// transmise au content script isolé de l'extension. Rien n'est modifié ni envoyé ailleurs.
export default defineContentScript({
  matches: ['https://drive-front.eurecia.com/*'],
  allFrames: true,
  runAt: 'document_start',
  world: 'MAIN',
  main() {
    const post = (message: HookMessage, transfer: Transferable[] = []) => {
      try {
        window.postMessage(message, window.location.origin, transfer);
      } catch {
        // Ne jamais gêner la page.
      }
    };

    const offer = (buffer: ArrayBuffer) => {
      if (!isPdf(new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 5)))) return;
      const copy = buffer.slice(0);
      post({ source: HOOK_SOURCE, type: 'pdf', buffer: copy }, [copy]);
    };

    const inspect = (body: unknown) => {
      try {
        if (body instanceof ArrayBuffer) offer(body);
        else if (body instanceof Blob) void body.arrayBuffer().then(offer, () => {});
      } catch {
        // Ne jamais gêner la page.
      }
    };

    const send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function (...args) {
      this.addEventListener('load', () => {
        if (this.responseType === 'arraybuffer' || this.responseType === 'blob')
          inspect(this.response);
      });
      return send.apply(this, args);
    };

    const nativeFetch = window.fetch;
    window.fetch = async function (...args) {
      const response = await nativeFetch.apply(this, args);
      try {
        const type = response.headers.get('content-type') ?? '';
        if (/pdf|octet-stream/i.test(type))
          void response
            .clone()
            .arrayBuffer()
            .then(offer, () => {});
      } catch {
        // Ne jamais gêner la page.
      }
      return response;
    };

    // Le routeur de la SPA navigue par pushState : pas d'événement natif à écouter.
    for (const method of ['pushState', 'replaceState'] as const) {
      const native = history[method];
      history[method] = function (...args) {
        const result = native.apply(this, args);
        post({ source: HOOK_SOURCE, type: 'route' });
        return result;
      };
    }
  },
});
