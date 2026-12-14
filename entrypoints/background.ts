import { browser } from 'wxt/browser';

// Clic sur l'icône de l'extension : ouvre la page de dev (dépôt d'un PDF, analyse locale).
export default defineBackground(() => {
  browser.action.onClicked.addListener(() => {
    void browser.tabs.create({ url: browser.runtime.getURL('/dev.html') });
  });
});
