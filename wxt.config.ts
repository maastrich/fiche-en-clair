import { defineConfig } from 'wxt';

// L'aperçu Eurecia vit dans une iframe servie par drive-front.eurecia.com :
// c'est le seul hôte sur lequel l'extension s'exécute.
export default defineConfig({
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'Fiche de paie lisible pour Eurecia',
    description:
      'Affiche une vue claire de la fiche de paie Eurecia (net, cascade brut → net, cotisations). Analyse 100 % locale.',
    permissions: ['storage'],
    action: { default_title: 'Tester avec un PDF (page de dev)' },
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'eurecia-payslip@maastrich.dev',
          // Les content scripts en monde MAIN demandent Firefox 128+.
          strict_min_version: '128.0',
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
