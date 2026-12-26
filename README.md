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

## Activer la newsletter (une seule fois, environ 15 minutes)

Les inscriptions arrivent dans un fichier Google Sheets de votre Google Drive. C'est gratuit.

1. Sur [drive.google.com](https://drive.google.com), créez un fichier Google Sheets nommé « Inscriptions newsletter ».
   Ne le partagez avec personne d'autre que vous : il contient des données personnelles.
2. Dans ce fichier : **Extensions > Apps Script**. Effacez le code présent et collez tout le contenu
   du fichier `newsletter/google-apps-script.gs`. Enregistrez.
3. En haut de l'écran, choisissez la fonction **installer** et cliquez sur **Exécuter**. Autorisez l'accès
   (si Google affiche « application non validée » : Paramètres avancés, puis Accéder au projet).
4. **Déployer > Nouveau déploiement**, roue dentée > **Application Web**.
   « Exécuter en tant que » : **Moi**. « Qui a accès » : **Tout le monde**. Cliquez sur Déployer.
5. Copiez l'**URL de l'application Web** (elle finit par `/exec`) et collez-la dans
   `contenu/newsletter.xml`, sous la balise `<formulaire>`.
6. Testez avec votre propre adresse : inscription, e-mail de confirmation, bouton « Confirmer »,
   puis désinscription. Vérifiez à chaque étape la feuille « Inscriptions ».

Si vous modifiez le script : **Déployer > Gérer les déploiements > crayon > Nouvelle version**.

### Envoyer une newsletter
1. Dans le fichier Google Sheets : menu **Newsletter > Adresses pour l'envoi**. Copiez les adresses
   (seules les personnes ayant confirmé y figurent).
2. Dans Gmail, collez-les dans le champ **« Cci »**, jamais dans « À » ou « Cc » :
   sinon chaque inscrit verrait l'adresse des autres.
3. Terminez **toujours** le message par ces lignes, exigées par la loi :

   ```
   Françoise Joudrier - https://francoisejoudrier-peintures.fr
   Vous recevez ce message car vous êtes inscrit(e) à ma newsletter.
   Pour vous désinscrire : https://francoisejoudrier-peintures.fr/newsletter.html
   ```

Recopiez les adresses à chaque envoi, pour ne pas écrire à une personne désinscrite.
Un compte Gmail gratuit est limité à environ 500 destinataires par jour, et à 100 e-mails
de confirmation par jour.

### À respecter pour rester en règle (RGPD)
- N'ajoutez jamais une adresse à la feuille sans l'accord de la personne.
- Protégez le compte Google avec la validation en deux étapes.
- Répondez sous un mois à toute demande d'accès ou de suppression. Pour supprimer quelqu'un,
  supprimez sa ligne.
- Le RGPD demande un contrat de sous-traitance avec Google. Il est proposé avec Google Workspace (payant) ;
  avec un compte Gmail gratuit, ce point reste à vérifier.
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
- `index.html`, `newsletter.html`, `mentions-legales.html`, `confidentialite.html`, `css/style.css` : la mise en page
- `newsletter/` : le script à installer dans Google Sheets
- `polices/` : la police Hanken Grotesk (licence libre OFL), hébergée ici pour ne rien envoyer à Google
- `js/site.js` : lit les fichiers XML et remplit la page
