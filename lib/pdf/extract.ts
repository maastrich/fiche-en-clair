import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
// @ts-expect-error -- le module worker n'expose pas de types
import * as pdfjsWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import type { PageText, TextItem } from '../parser/types.ts';

// pdf.js tourne ici sur le thread principal : pas de Worker à charger, donc aucune
// ressource distante ni fichier « web accessible » exposé au site.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = pdfjsWorker;

/** Extrait le texte positionné de chaque page d'un PDF, entièrement en local. */
export async function extractPages(data: Uint8Array): Promise<PageText[]> {
  const task = pdfjs.getDocument({
    data,
    disableFontFace: true,
    useWorkerFetch: false,
    useSystemFonts: false,
    verbosity: 0,
  });
  try {
    const pdf = await task.promise;
    const pages: PageText[] = [];
    for (let index = 1; index <= pdf.numPages; index++) {
      const page = await pdf.getPage(index);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const items: TextItem[] = [];
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const [x, y] = viewport.convertToViewportPoint(
          item.transform[4] as number,
          item.transform[5] as number,
        ) as [number, number];
        items.push({ str: item.str, x, y, width: item.width, height: item.height });
      }
      pages.push({ width: viewport.width, height: viewport.height, items });
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
