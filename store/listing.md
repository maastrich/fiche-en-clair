# Fiche store — Fiche en clair

Textes à coller dans le Chrome Web Store et sur addons.mozilla.org. Captures : `store/screenshots/`
(1280×800). Icône de fiche Chrome (128×128, marge transparente) : `store/icon-store-128.png`.

## Nom

Fiche en clair

## Résumé (132 caractères max.)

Une vue claire de votre bulletin de paie : net, calcul du net, congés, cumuls. Analyse 100 % locale, rien n’est envoyé.

## Catégorie

Chrome : Outils (« Tools ») · Firefox : Autres / Productivité · Langue : français

## Description

Fiche en clair transforme le bulletin de paie brut en une vue lisible, directement dans votre navigateur.

Ce que vous voyez :
• votre salaire avant et après impôt, le prélèvement à la source et le montant net social ;
• le calcul du net, ligne par ligne : brut, cotisations, indemnités, retenues, impôt ;
• votre solde de congés et de RTT ;
• vos cumuls depuis janvier ;
• la répartition de votre brut : net, impôt, santé, autres cotisations ;
• le détail des cotisations, regroupées par famille (santé, retraite, chômage, CSG…) avec une explication en clair ;
• l’écart avec le mois précédent.

Comment ça marche :
Ouvrez l’aperçu d’un bulletin sur la plateforme Eurecia. Un bouton « Vue lisible » apparaît : un clic affiche la vue, un autre revient au bulletin original. Si le document n’est pas reconnu, l’extension ne fait rien.

Vie privée :
• tout est calculé dans votre navigateur, aucune donnée n’est envoyée ;
• aucune télémétrie, aucun compte, aucune publicité ;
• seuls quelques montants par mois sont gardés en local pour la comparaison, effaçables à tout moment ;
• code source ouvert.

Format pris en charge : bulletins clarifiés produits par Silae, tels qu’affichés dans Eurecia.

Fiche en clair est une aide à la lecture : le bulletin original fait foi. Projet indépendant, sans lien avec Eurecia ni Silae.

## Chrome Web Store — onglet « Pratiques de confidentialité »

**Objectif unique** : afficher une vue lisible du bulletin de paie ouvert par l’utilisateur.

**Justification de `storage`** : conserver en local, par mois, quelques montants (brut, cotisations, net, impôt) pour afficher l’écart avec le mois précédent. Rien n’est synchronisé ni envoyé.

**Justification de l’accès à l’hôte `https://drive-front.eurecia.com/*`** : c’est la page qui affiche l’aperçu du bulletin. L’extension y lit le PDF déjà chargé par la page pour l’analyser localement, et y affiche la vue lisible. Aucun autre site n’est concerné.

**Code distant** : non, aucun. pdf.js est embarqué dans l’extension.

**Utilisation des données** : aucune case à cocher dans « collecte de données » (rien n’est collecté ni transmis). Cocher les trois attestations (pas de vente, pas d’usage sans rapport, pas d’usage pour la solvabilité).

**URL de la politique de confidentialité** : `https://github.com/maastrich/eurecia-payslip/blob/main/PRIVACY.md`

## Firefox (addons.mozilla.org)

- Fichier : `fiche-en-clair-<version>-firefox.zip`.
- « Avez-vous besoin de soumettre le code source ? » : **oui** (le code est empaqueté et minifié) →
  envoyer `fiche-en-clair-<version>-sources.zip`.
- Instructions de build pour le relecteur :

  ```
  Node 24, pnpm 10.
  pnpm install --frozen-lockfile
  pnpm zip:firefox
  Résultat : .output/fiche-en-clair-<version>-firefox.zip
  ```

- Notes pour le relecteur : l’extension n’agit que sur l’aperçu d’un bulletin de paie, derrière un
  compte client. Pour tester sans compte : cliquer sur l’icône de l’extension, puis déposer
  `tests/fixtures/bulletin-synthetique.pdf` (données fictives, inclus dans l’archive des sources).
- Collecte de données : aucune (déclaré dans le manifeste : `data_collection_permissions: none`).
