import { defineConfig } from 'wxt';

// L'aperçu Eurecia vit dans une iframe servie par drive-front.eurecia.com :
// c'est le seul hôte sur lequel l'extension s'exécute.
export default defineConfig({
  manifestVersion: 3,
  // Archive des sources (demandée par Mozilla) : sans les fichiers d'agent locaux.
  zip: { excludeSources: ['CLAUDE.md', 'AGENTS.md', 'store/screenshots/**'] },
  manifest: ({ browser }) => ({
    name: 'Fiche en clair',
    description:
      'Une vue claire de votre bulletin de paie : net, calcul du net, congés, cumuls. Analyse 100 % locale, rien n’est envoyé.',
    permissions: ['storage'],
    action: { default_title: 'Tester avec un PDF (page de dev)' },
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'fiche-en-clair@maastrich.dev',
          // Les content scripts en monde MAIN demandent Firefox 128+.
          strict_min_version: '128.0',
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
