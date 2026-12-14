# Installer Fiche en clair dès maintenant

En attendant la validation par le Chrome Web Store, l'extension s'installe à la main en quelques
minutes.
Aucune connaissance technique nécessaire.

Tout se télécharge depuis la page de la
[dernière version](https://github.com/maastrich/fiche-en-clair/releases/latest), section « Assets ».

## Chrome, Edge, Brave

1. Télécharger le fichier `fiche-en-clair-<version>-chrome.zip`.
2. Le dézipper (double-clic). Ranger le dossier obtenu à un endroit où il restera, par exemple
   `Documents` : le navigateur charge l'extension depuis ce dossier, il ne faut ni le supprimer ni
   le déplacer ensuite.
3. Ouvrir la page des extensions en collant l'adresse dans la barre d'adresse :
   - Chrome : `chrome://extensions`
   - Edge : `edge://extensions`
   - Brave : `brave://extensions`
4. Activer le **Mode développeur** (interrupteur en haut à droite ; à gauche dans Edge).
5. Cliquer sur **Charger l'extension non empaquetée** (Edge : « Charger l'élément décompressé »).
6. Choisir le dossier dézippé, celui qui contient le fichier `manifest.json`.
7. « Fiche en clair » apparaît dans la liste. C'est installé.

Au redémarrage, Chrome peut afficher un avertissement sur les extensions en mode développeur :
c'est normal pour une extension installée à la main, il suffit de le fermer.

## Firefox

L'extension est signée par Mozilla : l'installation est définitive.

1. Dans Firefox, cliquer sur le fichier `fiche-en-clair-<version>-firefox.xpi` de la
   [dernière version](https://github.com/maastrich/fiche-en-clair/releases/latest).
2. Firefox demande confirmation : **Continuer l'installation**, puis **Ajouter**.

Si Firefox télécharge le fichier au lieu de proposer l'installation : ouvrir `about:addons`, cliquer
sur la roue dentée, puis **Installer un module depuis un fichier…** et choisir le `.xpi`.

Firefox 128 ou plus récent est nécessaire.

## Utiliser

1. Recharger l'onglet Eurecia s'il était déjà ouvert.
2. Ouvrir un bulletin de salaire.
3. Cliquer sur le bouton **Vue lisible**, en bas à gauche de l'aperçu.
4. « Voir le bulletin original » referme la vue.

Pour essayer sans passer par Eurecia : cliquer sur l'icône de l'extension dans la barre du
navigateur, puis déposer un bulletin PDF dans la page qui s'ouvre. Rien n'est envoyé : tout est
analysé dans le navigateur ([politique de confidentialité](PRIVACY.md)).

## Mettre à jour

L'installation à la main ne se met pas à jour toute seule.

**Chrome, Edge, Brave**

1. Télécharger le zip de la nouvelle version et le dézipper.
2. Remplacer le contenu de l'ancien dossier par celui du nouveau.
3. Sur la page des extensions, cliquer sur la flèche ↻ de « Fiche en clair ».
4. Recharger l'onglet Eurecia.

Une fois l'extension disponible sur le Chrome Web Store, mieux vaut supprimer cette installation et
passer par le store : les mises à jour deviennent automatiques.

**Firefox** : installer le `.xpi` de la nouvelle version, il remplace l'ancien.

## Désinstaller

Page des extensions (`about:addons` dans Firefox) → « Fiche en clair » → **Supprimer**. Le dossier dézippé peut ensuite être mis
à la corbeille. L'historique local (quelques montants par mois) est effacé avec l'extension.

## Ça ne marche pas

- **Le bouton « Vue lisible » n'apparaît pas** : recharger l'onglet Eurecia après l'installation,
  puis rouvrir le bulletin. Le bouton n'apparaît que sur l'aperçu d'un bulletin de salaire.
- **« Fichier manifeste manquant »** au chargement : le mauvais dossier a été choisi. Prendre celui
  qui contient directement `manifest.json` (parfois un niveau plus bas après le dézippage).
- **« Analyse impossible »** dans la page de test : le format du bulletin n'est pas reconnu.
  L'extension lit les bulletins produits par Silae, tels qu'affichés dans Eurecia.
- **Un montant semble faux** : le bulletin original fait foi. Le signaler via un
  [ticket](https://github.com/maastrich/fiche-en-clair/issues), sans joindre votre bulletin.
