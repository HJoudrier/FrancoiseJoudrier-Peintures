# Newsletter : enregistrer les inscriptions dans Google Drive

Le formulaire « Newsletter » du site envoie chaque inscription à un petit script
Google (Apps Script). Ce script ajoute une ligne dans une **feuille Google Sheets**
rangée dans votre Google Drive. Aucun serveur, aucun abonnement payant.

Colonnes enregistrées : `Date`, `E-mail`, `Prénom`, `Consentement`, `Page d’origine`.
Les doublons (même adresse) ne sont pas réenregistrés.

## Installation (10 minutes, une seule fois)

1. **Créer la feuille**
   Dans Google Drive : *Nouveau → Google Sheets*. Nommez-la par exemple
   `Newsletter – Françoise Joudrier`.

2. **Ajouter le script**
   Dans la feuille : menu *Extensions → Apps Script*.
   Effacez le contenu du fichier `Code.gs`, collez à la place tout le contenu de
   [`newsletter/Code.gs`](Code.gs), puis cliquez sur l’icône *Enregistrer*.

3. **Déployer le script comme application web**
   - Bouton bleu *Déployer → Nouveau déploiement*.
   - Roue dentée à côté de « Sélectionner le type » → *Application Web*.
   - *Exécuter en tant que* : **Moi** (votre compte).
   - *Qui a accès* : **Tout le monde**. Cela permet aux visiteurs du site d’envoyer le formulaire ; ils ne voient pas la feuille.
   - *Déployer*, puis *Autoriser l’accès* et choisir votre compte Google.
     Google affiche « Google n’a pas validé cette application » : cliquez sur
     *Paramètres avancés → Accéder à … (non sécurisé)*. C’est normal pour un
     script personnel.
   - Copiez l’**URL de l’application Web** (elle se termine par `/exec`).

4. **Brancher le site**
   Ouvrez `propositions/commun/newsletter.js` (ou `newsletter.js` une fois le
   site choisi mis en ligne) et remplacez :

   ```js
   var NEWSLETTER_URL = 'COLLER_ICI_URL_DU_SCRIPT_GOOGLE';
   ```

   par l’URL copiée, entre apostrophes.

5. **Tester**
   Ouvrez l’URL `/exec` dans un navigateur : vous devez voir
   `{"ok":true,"message":"Script newsletter en ligne."}`.
   Inscrivez-vous ensuite depuis le site : un onglet **Inscrits** apparaît dans
   la feuille avec votre ligne.

## Bon à savoir

- **Modifier le script plus tard** : après une modification de `Code.gs`, faites
  *Déployer → Gérer les déploiements → crayon → Version : Nouvelle version*.
  L’URL reste la même.
- **Envoyer la newsletter** : exportez la colonne E-mail (ou utilisez un outil
  comme Brevo ou Mailchimp en important la feuille), ou écrivez depuis Gmail en
  mettant les adresses en **Cci** pour ne pas les divulguer.
- **RGPD** : le formulaire demande un consentement explicite et indique comment
  se désinscrire (par e-mail à l’artiste). Supprimez simplement la ligne de la
  personne dans la feuille si elle le demande.
- **Anti-robots** : un champ invisible piège les robots ; les envois qui le
  remplissent sont ignorés.
