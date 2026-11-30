# Mode d'emploi – Valentine Brocante

Tout se fait depuis l'iPhone, sans toucher au code :

- les **textes, prix et statuts** : dans l'application **Google Sheets** (gratuite) ;
- les **photos** : sur GitHub, dans Safari.

Un changement dans le Sheet apparaît sur le site après **5 minutes environ**. Une photo apparaît après **2 ou 3 minutes**.

## Les adresses utiles

- Le site : https://valentine-brocante.github.io/
- Ajouter des photos : https://github.com/valentine-brocante/valentine-brocante.github.io/upload/main/photos
- Voir les photos déjà envoyées : https://github.com/valentine-brocante/valentine-brocante.github.io/tree/main/photos

Dans Safari : bouton Partager, puis « Sur l'écran d'accueil », pour les garder sous la main.

## Ajouter un objet

1. Ouvrez le Sheet et trouvez la ligne du numéro collé sur l'objet (7 = étiquette n° 07).
2. Remplissez `nom`, `description`, `histoire` (facultatif), `dimensions`, `prix` et `statut`.
3. Le prix s'écrit simplement `45` ou `45,50`.
4. Ajoutez ses photos (voir plus bas).

Tant que `nom` est vide, l'étiquette affiche « Bientôt un nouveau trésor ici ».

**L'anglais se remplit tout seul** (colonnes `nom_en`, `description_en`, `histoire_en`). Ne les effacez pas. Pour corriger une traduction, écrivez par-dessus ; pensez alors à la changer aussi quand l'objet change.

## Changer un prix

Dans le Sheet, changez la case `prix`. C'est tout.

## Marquer un objet réservé ou vendu

Dans la case `statut`, mettez `disponible`, `réservé` ou `vendu`.

- **réservé** : l'objet reste au catalogue avec un badge.
- **vendu** : il quitte le catalogue ; son étiquette affiche « Vendu ».

## Remplacer un objet vendu, sur le même numéro

1. Sur la même ligne, remplacez le nom, la description, l'histoire, les dimensions et le prix.
2. Remettez `statut` sur `disponible`.
3. Envoyez les nouvelles photos et mettez leurs noms dans `photo1`, `photo2`, `photo3`. Videz les cases en trop.
4. Accrochez l'étiquette au nouvel objet. **Rien à réimprimer.**

## Ajouter des photos

1. Prenez la photo normalement, avec l'appareil photo de l'iPhone.
2. Ouvrez dans Safari le lien « Ajouter des photos » et connectez-vous à GitHub.
3. Touchez **choose your files**, puis **Photothèque**.
4. Touchez **Options** et **désactivez Position** : sinon l'adresse de la maison peut rester dans le fichier. Choisissez la photo.
5. Attendez que le nom s'affiche (par exemple `IMG_1234.jpeg`), puis touchez **Commit changes** en bas.
6. Dans le Sheet, écrivez ce nom dans `photo1` (puis `photo2`, `photo3`). Majuscules et `.jpeg` n'ont pas d'importance.

**Variante sans rien écrire dans le Sheet** : renommez la photo `objet-07-1.jpg`, `objet-07-2.jpg`… avant l'envoi. Le site la trouve seul si `photo1`, `photo2` et `photo3` sont vides. Quand l'objet change, supprimez les anciennes ou envoyez les nouvelles sous les mêmes noms.

Le site redresse et allège les photos tout seul. Les formats iPhone (HEIC) sont acceptés.

## À ne jamais faire

- Renommer l'organisation ou le dépôt GitHub, ou les rendre privés : **toutes les étiquettes cesseraient de marcher**.
- Renommer les colonnes du Sheet, ou cesser sa publication.
- Mettre dans le Sheet un prix d'achat ou une note personnelle : il est public.

## Plus d'étiquettes

Les pages existent déjà jusqu'au n° 99. Pour aller au-delà de 24, il suffit d'imprimer d'autres étiquettes. Demandez à Claude : « génère les étiquettes 25 à 48 ». Au-delà de la ligne 48 du Sheet, ajoutez une ligne avec le numéro.

## Si quelque chose ne va pas

- **Le changement n'apparaît pas** : attendez 5 minutes puis rechargez la page.
- **La photo n'apparaît pas** : comparez le nom dans le Sheet avec celui de la liste des photos.
