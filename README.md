# FrancoiseJoudrier-Peintures
Site internet de l'artiste Francoise Joudrier : https://francoisejoudrier-peintures.fr

## Modifier le contenu du site

Les textes et la liste des images sont dans le dossier `contenu`, avec un fichier par section :

| Fichier | Section du site |
|---|---|
| `accueil.xml` | Grande image et nom en haut de page |
| `actualites.xml` | Actualités |
| `gallerie.xml` | Peintures (galerie d'images) |
| `demarche.xml` | Démarche |
| `evenements.xml` | Évènements et expositions |
| `articles.xml` | Vidéo et articles de presse |
| `contact.xml` | Adresse mail, Facebook, Instagram |

Chaque fichier commence par un mode d'emploi.

### Changer un texte
1. Sur GitHub, ouvrez le dossier `contenu`, puis le fichier à modifier.
2. Cliquez sur le crayon (« Edit this file »).
3. Changez le texte sans toucher aux balises. Une balise est toujours seule sur sa ligne,
   le texte s'écrit en dessous, décalé de deux espaces :

   ```xml
   <titre>
     Mon texte
   </titre>
   ```
4. Cliquez sur « Commit changes ». Le site est à jour après une ou deux minutes.

### Ajouter un tableau
1. Déposez la grande image dans `images/grandes` (« Add file », puis « Upload files »).
2. Facultatif : déposez une petite image dans `images/miniatures` (environ 480 pixels de large).
3. Dans `contenu/gallerie.xml`, copiez un bloc et changez les noms :

```xml
<tableau>
  <titre>
    Fauteuil rouge
  </titre>
  <miniature>
    fauteuil-petit.jpg
  </miniature>
  <grande>
    fauteuil.jpg
  </grande>
</tableau>
```

### En cas de problème
- **« Cette section est momentanément indisponible »** : il y a une erreur dans le fichier indiqué,
  souvent une balise effacée ou mal fermée près de la ligne indiquée.
- **« Image introuvable »** : le nom écrit dans le fichier XML n'est pas exactement celui de l'image.
  Attention aux majuscules : `photo.JPG` et `photo.jpg` sont deux noms différents.
- N'utilisez pas le signe `<` dans vos textes.
- Pour revenir en arrière, ouvrez le fichier sur GitHub et cliquez sur « History » : les anciennes versions y sont.

## Voir le site sur son ordinateur

Ouvrir `index.html` par double-clic ne suffit pas : les navigateurs interdisent alors la lecture des fichiers XML.
Avec Python installé, lancez cette commande dans le dossier du site, puis ouvrez http://localhost:8000 :

```bash
python3 -m http.server
```

## Organisation

- `contenu/` : les textes et la liste des images
- `images/accueil`, `images/grandes`, `images/miniatures` : les images
- `index.html`, `css/style.css` : la mise en page
- `js/site.js` : lit les fichiers XML et remplit la page
