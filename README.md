# Fiche en clair

Extension navigateur (Chrome / Edge / Brave / Firefox) qui affiche une vue lisible du bulletin de
paie ouvert dans Eurecia : salaire avant et après impôt, calcul du net ligne par ligne, congés /
RTT, cumuls, répartition du brut, cotisations regroupées par famille avec une explication, coût
employeur, et écart avec le mois précédent.

Tout est calculé dans le navigateur. Rien n'est envoyé nulle part
([politique de confidentialité](PRIVACY.md)).

Projet indépendant, sans lien avec Eurecia ni Silae.

## Installer

- **Dès maintenant, à la main** : suivre le [guide d'installation](INSTALL.md) (Chrome, Edge, Brave,
  Firefox). Quelques minutes, sans connaissance technique.
- **Depuis le store du navigateur** : en cours de validation. Les liens seront ajoutés ici.

## Installer depuis les sources

```bash
pnpm install
pnpm build            # → .output/chrome-mv3
pnpm build:firefox    # → .output/firefox-mv3
```

**Chrome / Edge / Brave**

1. Ouvrir `chrome://extensions` et activer le « Mode développeur ».
2. « Charger l'extension non empaquetée » → choisir le dossier `.output/chrome-mv3`.
3. Recharger l'onglet Eurecia, puis ouvrir un bulletin
   (`…/index.html#/drive/payslips-documents/preview/<id>`).

**Firefox** (128 ou plus récent)

1. Ouvrir `about:debugging#/runtime/this-firefox`.
2. « Charger un module complémentaire temporaire… » → choisir `.output/firefox-mv3/manifest.json`.
3. Recharger l'onglet Eurecia, puis ouvrir un bulletin.

**Safari** (non testé) : `pnpm build:safari`, puis
`xcrun safari-web-extension-converter .output/safari-mv3`.

Après une modification du code : relancer le build, cliquer sur « Recharger » dans la page des
extensions, puis recharger l'onglet Eurecia.

## Utiliser

- Sur l'aperçu d'un bulletin, rien ne change à l'arrivée : une pastille « Vue lisible » apparaît.
  Un clic affiche la vue lisible par-dessus l'aperçu ; « Voir le bulletin original » la referme.
- Si le document n'est pas reconnu, l'extension ne fait rien : la page reste telle quelle.
- **Page de test** : cliquer sur l'icône de l'extension ouvre une page où déposer un ou plusieurs
  PDF. Pratique pour vérifier l'analyse sur sa vraie fiche, ou pour charger d'anciens bulletins et
  alimenter la comparaison avec le mois précédent.

## Ce que l'extension lit, et ce qu'elle ne fait pas

- Elle ne s'exécute que sur `https://drive-front.eurecia.com/*`, l'iframe dans laquelle Eurecia
  affiche les documents. Aucune autre permission d'hôte ; seule permission : `storage`.
- Elle observe les réponses reçues par cette iframe et ne retient que celles qui sont un PDF, sur la
  route d'aperçu d'un bulletin de salaire. Elle ne lit ni cookies, ni identifiants, et n'émet
  aucune requête.
- Le PDF est analysé en mémoire avec pdf.js (embarqué dans l'extension, pas de CDN) puis oublié.
- `storage.local` ne contient que, par mois : brut, cotisations salariales, net avant impôt, impôt,
  net payé, coût employeur. Pas de nom, pas de PDF. Effaçable depuis la page de test.
- Pas de télémétrie, pas de réseau tiers, pas de code distant.
- La vue est une aide à la lecture : le bulletin original fait foi.

## Format pris en charge

Bulletin clarifié tel que produit par Silae (colonnes « Base / Taux / A déduire / A payer / Charges
patronales », pied de page cumuls et congés). Le parseur se repère sur les en-têtes de colonnes et
les libellés, pas sur des positions fixes.

## Publier une version

1. Monter `version` dans `package.json`, fusionner sur `main`.
2. `git tag v<version> && git push origin v<version>` : le workflow `Release` vérifie, construit et
   attache à une release GitHub les archives `-chrome.zip`, `-firefox.zip` et `-sources.zip`.
3. Chrome Web Store : envoyer `-chrome.zip` dans la
   [console développeur](https://chrome.google.com/webstore/devconsole).
4. Firefox : envoyer `-firefox.zip` puis `-sources.zip` sur
   [addons.mozilla.org](https://addons.mozilla.org/developers/) (canal « On your own »), télécharger
   le `.xpi` signé et l'attacher à la release :
   `gh release upload v<version> fiche-en-clair-<version>-firefox.xpi`.

Textes de la fiche, justifications de permissions et notes pour les relecteurs :
[`store/listing.md`](store/listing.md). Captures : `store/screenshots/`, régénérées par
`pnpm build && scripts/screenshots.sh`. Icône : `store/icon.svg` → `public/icon/`.

## Développement

| Commande                                                  | Rôle                                  |
| --------------------------------------------------------- | ------------------------------------- |
| `pnpm dev` / `pnpm dev:firefox`                           | build en continu avec rechargement    |
| `pnpm build` / `pnpm build:firefox` / `pnpm build:safari` | build de production par navigateur    |
| `pnpm zip` / `pnpm zip:firefox`                           | archive prête à distribuer            |
| `pnpm lint` · `pnpm typecheck`                            | Biome · TypeScript                    |
| `pnpm exec vitest run <fichier>`                          | un fichier de tests                   |
| `pnpm fixture`                                            | régénère le PDF synthétique des tests |

- `entrypoints/hook.content.ts` : script en monde MAIN, repère les PDF reçus et les changements de route.
- `entrypoints/content.ts` : analyse, historique, injection de la vue (shadow DOM).
- `entrypoints/dev/` : page de test.
- `lib/parser/` : texte positionné → fiche structurée. `lib/view/` : rendu.

Les tests s'appuient sur `tests/fixtures/bulletin-synthetique.pdf`, généré par
`scripts/make-fixture.ts` avec des données fictives. **Ne jamais ajouter de vraie fiche de paie au
dépôt** : `.gitignore` exclut tous les `*.pdf` hors `tests/fixtures/`.
