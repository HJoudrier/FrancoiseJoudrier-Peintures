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
| `newsletter.xml` | Formulaire d'inscription à la newsletter |
| `contact.xml` | Adresse mail, Facebook, Instagram |
| `mentions-legales.xml` | Page « Mentions légales » |
| `confidentialite.xml` | Page « Politique de confidentialité » (RGPD) |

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
2. Facultatif : déposez une petite image dans `images/miniatures` (environ 400 pixels de haut).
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

## Avant la mise en ligne : compléter les mentions légales

Dans `contenu/mentions-legales.xml`, remplissez les valeurs vides : adresse, téléphone, numéro SIRET
et crédits photographiques. Tant qu'elles sont vides, le site affiche « À compléter ».

## Activer la newsletter (une seule fois)

Les inscriptions sont gérées par [Brevo](https://www.brevo.com/fr/), un service français.

1. Créez un compte gratuit sur Brevo et validez votre adresse d'expéditeur.
2. Créez une liste de contacts nommée « Newsletter ».
3. Créez un **formulaire d'inscription** relié à cette liste :
   - champs : e-mail, `PRENOM` et `NOM`, ces deux derniers **non obligatoires** ;
   - **sans** captcha et **sans** case à cocher (elle est déjà sur le site) ;
   - confirmation : choisissez l'**e-mail de double confirmation** (« double opt-in »).
4. À l'étape de partage, copiez l'adresse du formulaire : `https://xxxx.sibforms.com/serve/...`
   (dans le code HTML proposé, c'est le texte entre guillemets après `action=`).
5. Collez-la dans `contenu/newsletter.xml`, sous la balise `<formulaire>`.
6. Testez avec votre propre adresse : vous devez recevoir un e-mail de confirmation, puis apparaître
   dans la liste Brevo avec votre prénom et votre nom.

### À respecter pour rester en règle (RGPD)
- N'ajoutez jamais une adresse à la liste sans l'accord de la personne.
- Envoyez toujours la newsletter **depuis Brevo** : le lien de désinscription y est ajouté.
  N'utilisez pas Gmail avec toutes les adresses en « À » ou « Cc ».
- Une fois par an, supprimez les contacts sans activité depuis trois ans.
- Répondez sous un mois à toute demande d'accès ou de suppression.
- Si vous ajoutez un outil au site (statistiques, boutique, autre vidéo...), mettez à jour
  `contenu/confidentialite.xml`. Certains outils imposent un bandeau de consentement.

## Voir le site sur son ordinateur

Ouvrir `index.html` par double-clic ne suffit pas : les navigateurs interdisent alors la lecture des fichiers XML.
Avec Python installé, lancez cette commande dans le dossier du site, puis ouvrez http://localhost:8000 :

```bash
python3 -m http.server
```

## Organisation

- `contenu/` : les textes et la liste des images
- `images/accueil`, `images/grandes`, `images/miniatures`, `images/video` : les images
- `index.html`, `mentions-legales.html`, `confidentialite.html`, `css/style.css` : la mise en page
- `polices/` : la police Hanken Grotesk (licence libre OFL), hébergée ici pour ne rien envoyer à Google
- `js/site.js` : lit les fichiers XML et remplit la page
