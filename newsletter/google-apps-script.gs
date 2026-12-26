/*
 * Newsletter : enregistre les inscriptions du site dans ce fichier Google Sheets.
 * Installation : voir le fichier README.md du site.
 *
 * - Une inscription compte seulement après confirmation par e-mail (statut « Confirmé »).
 * - Une désinscription supprime la ligne.
 * - Chaque nuit, les demandes non confirmées depuis 30 jours et les inscriptions
 *   de plus de 3 ans sont supprimées.
 */

const SITE = 'https://francoisejoudrier-peintures.fr';
const NOM = 'Françoise Joudrier';
const FEUILLE = 'Inscriptions';
const COLONNES = ['Date', 'Prénom', 'Nom', 'E-mail', 'Accord', 'Statut', 'Confirmé le', 'Code'];
const MAIL = 3, STATUT = 5, CONFIRME_LE = 6, CODE = 7; // positions dans une ligne, à partir de 0
const JOUR = 24 * 60 * 60 * 1000;

/* À lancer une seule fois, à la main : prépare la feuille et le nettoyage de chaque nuit. */
function installer() {
  feuille_();
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('nettoyer').timeBased().everyDays(1).atHour(3).create();
}

/* Reçoit les formulaires du site. */
function doPost(e) {
  const p = (e && e.parameter) || {};
  const actions = {inscrire: inscrire_, confirmer: confirmer_, desinscrire: desinscrire_};
  let ok = false;
  if (Object.keys(actions).includes(p.action) && !p.site) { // « site » : champ piège, rempli par les robots
    const verrou = LockService.getScriptLock();
    try {
      verrou.waitLock(10000);
      ok = actions[p.action](p);
    } catch (erreur) {
      console.error(erreur);
    } finally {
      verrou.releaseLock();
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ok: ok})).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('Le service d’inscription fonctionne.');
}

function inscrire_(p) {
  const mail = mail_(p.email);
  if (!/^[^@\s=+\-][^@\s,;<>"]*@[^@\s,;<>"]+\.[^@\s,;<>"]+$/.test(mail) || mail.length > 200 || p.accord !== 'oui') return false;
  const f = feuille_();
  const n = lignes_(f).findIndex((l) => mail_(l[MAIL]) === mail);
  if (n >= 0) {
    const ligne = lignes_(f)[n];
    // Même réponse dans tous les cas, pour ne pas révéler qui est inscrit.
    if (ligne[STATUT] === 'Confirmé') return true;
    if (Date.now() - new Date(ligne[0]).getTime() < JOUR) return true; // un seul e-mail par jour et par adresse
    f.deleteRow(n + 2);
  }
  const code = Utilities.getUuid();
  MailApp.sendEmail({
    to: mail,
    name: NOM,
    subject: 'Confirmez votre inscription à la newsletter de ' + NOM,
    body: 'Bonjour,\n\n' +
      'Vous avez demandé à recevoir la newsletter de ' + NOM + '.\n' +
      'Pour confirmer votre inscription, ouvrez ce lien puis cliquez sur le bouton :\n\n' +
      SITE + '/newsletter.html?code=' + code + '\n\n' +
      'Si vous n’êtes pas à l’origine de cette demande, ignorez ce message : ' +
      'vous ne recevrez rien et votre adresse sera supprimée après 30 jours.\n\n' +
      NOM + '\n' + SITE
  });
  f.appendRow([new Date(), texte_(p.prenom), texte_(p.nom), mail, 'oui', 'En attente', '', code]);
  return true;
}

function confirmer_(p) {
  const f = feuille_();
  const n = p.code ? lignes_(f).findIndex((l) => l[CODE] === p.code) : -1;
  if (n < 0) return false;
  if (lignes_(f)[n][STATUT] !== 'Confirmé') {
    f.getRange(n + 2, STATUT + 1, 1, 2).setValues([['Confirmé', new Date()]]);
  }
  return true;
}

function desinscrire_(p) {
  const mail = mail_(p.email);
  if (!mail) return false;
  supprimer_((l) => mail_(l[MAIL]) === mail);
  return true;
}

/* Lancé chaque nuit : supprime les données qui ne doivent plus être conservées. */
function nettoyer() {
  const age = (date) => Date.now() - new Date(date).getTime();
  supprimer_((l) => (l[STATUT] === 'Confirmé' ? age(l[CONFIRME_LE]) > 3 * 365 * JOUR : age(l[0]) > 30 * JOUR));
}

/* Menu « Newsletter » dans Google Sheets : les adresses confirmées, prêtes à coller en « Cci ». */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Newsletter').addItem('Adresses pour l’envoi', 'adresses').addToUi();
}

function adresses() {
  const mails = lignes_(feuille_()).filter((l) => l[STATUT] === 'Confirmé').map((l) => l[MAIL]);
  const page = '<p>' + mails.length + ' personne(s). Copiez ces adresses dans le champ « Cci » de votre e-mail.</p>' +
    '<textarea readonly onfocus="this.select()" style="width:100%;height:220px">' +
    mails.join(', ').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</textarea>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(page).setHeight(320), 'Adresses pour l’envoi');
}

/* ----- Outils ----- */

function feuille_() {
  const classeur = SpreadsheetApp.getActive();
  const f = classeur.getSheetByName(FEUILLE) || classeur.insertSheet(FEUILLE);
  if (f.getLastRow() === 0) f.appendRow(COLONNES);
  return f;
}

function lignes_(f) {
  const n = f.getLastRow() - 1;
  return n > 0 ? f.getRange(2, 1, n, COLONNES.length).getValues() : [];
}

function supprimer_(condition) {
  const f = feuille_();
  const lignes = lignes_(f);
  for (let i = lignes.length - 1; i >= 0; i--) if (condition(lignes[i])) f.deleteRow(i + 2);
}

const mail_ = (s) => String(s || '').trim().toLowerCase();

/* Texte limité à 100 caractères ; l'apostrophe empêche Google Sheets d'y voir une formule. */
function texte_(s) {
  const t = String(s || '').trim().slice(0, 100);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}
