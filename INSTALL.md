# Installer Fiche en clair dès maintenant

En attendant la validation par les stores, l'extension s'installe à la main en quelques minutes.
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

Firefox n'accepte durablement que les extensions signées par Mozilla. La version signée arrive ;
d'ici là, l'installation est **temporaire** : elle disparaît à la fermeture de Firefox et se refait
en trente secondes.

1. Télécharger le fichier `fiche-en-clair-<version>-firefox.zip`. Inutile de le dézipper.
2. Ouvrir `about:debugging#/runtime/this-firefox`.
3. Cliquer sur **Charger un module complémentaire temporaire…**
4. Choisir le fichier `.zip` téléchargé.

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

1. Télécharger le zip de la nouvelle version et le dézipper.
2. Remplacer le contenu de l'ancien dossier par celui du nouveau.
3. Sur la page des extensions, cliquer sur la flèche ↻ de « Fiche en clair ».
4. Recharger l'onglet Eurecia.

Une fois l'extension disponible sur le store de votre navigateur, mieux vaut supprimer cette
installation et passer par le store : les mises à jour deviennent automatiques.

## Désinstaller

Page des extensions → « Fiche en clair » → **Supprimer**. Le dossier dézippé peut ensuite être mis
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
