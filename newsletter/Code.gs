/**
 * Newsletter — Françoise Joudrier
 *
 * Ce script reçoit les inscriptions envoyées par le formulaire du site
 * et les écrit dans la feuille Google Sheets à laquelle il est rattaché
 * (le fichier est donc stocké dans votre Google Drive).
 *
 * Installation : voir newsletter/LISEZMOI.md
 */

var NOM_ONGLET = 'Inscrits';
var ENTETES = ['Date', 'E-mail', 'Prénom', 'Consentement', 'Page d’origine'];

/** Reçoit le formulaire (méthode POST). */
function doPost(e) {
  var p = (e && e.parameter) || {};

  // Pot de miel : un humain ne remplit jamais ce champ caché.
  if (p.site_web) return repondre({ ok: true });

  var email = String(p.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return repondre({ ok: false, erreur: 'email' });
  }
  if (p.consent !== 'oui') {
    return repondre({ ok: false, erreur: 'consentement' });
  }

  var verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    var feuille = onglet();
    var derniere = feuille.getLastRow();
    if (derniere > 1) {
      var existants = feuille.getRange(2, 2, derniere - 1, 1).getValues();
      for (var i = 0; i < existants.length; i++) {
        if (String(existants[i][0]).toLowerCase() === email) {
          return repondre({ ok: true, deja: true });
        }
      }
    }
    feuille.appendRow([
      new Date(),
      nettoyer(email),
      nettoyer(p.prenom),
      'oui',
      nettoyer(p.page)
    ]);
    return repondre({ ok: true });
  } finally {
    verrou.releaseLock();
  }
}

/** Permet de vérifier dans un navigateur que le script est bien en ligne. */
function doGet() {
  return repondre({ ok: true, message: 'Script newsletter en ligne.' });
}

/** Renvoie l'onglet des inscrits, en le créant si besoin. */
function onglet() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  var feuille = classeur.getSheetByName(NOM_ONGLET);
  if (!feuille) {
    feuille = classeur.insertSheet(NOM_ONGLET);
    feuille.appendRow(ENTETES);
    feuille.setFrozenRows(1);
    feuille.getRange(1, 1, 1, ENTETES.length).setFontWeight('bold');
  }
  return feuille;
}

/** Limite la longueur et neutralise les formules (=, +, -, @) injectées. */
function nettoyer(valeur) {
  var s = String(valeur || '').trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function repondre(objet) {
  return ContentService
    .createTextOutput(JSON.stringify(objet))
    .setMimeType(ContentService.MimeType.JSON);
}
