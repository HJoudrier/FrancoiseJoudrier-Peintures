/* Inscription à la newsletter.
   Le formulaire envoie les données à un script Google Apps Script
   qui les écrit dans une feuille Google Sheets stockée sur Google Drive.
   Mode d'emploi complet : /newsletter/LISEZMOI.md

   >>> Collez ici l'URL du script déployé (se termine par /exec) <<< */
var NEWSLETTER_URL = 'COLLER_ICI_URL_DU_SCRIPT_GOOGLE';

(function () {
  'use strict';

  var forms = document.querySelectorAll('[data-newsletter]');
  var configured = /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(NEWSLETTER_URL);

  forms.forEach(function (form) {
    var status = form.querySelector('[data-status]');
    var button = form.querySelector('button[type="submit"]');
    var email = form.querySelector('input[name="email"]');

    function say(msg, kind) {
      status.textContent = msg;
      status.dataset.kind = kind || '';
    }

    email.addEventListener('input', function () {
      email.removeAttribute('aria-invalid');
      if (status.dataset.kind === 'error') say('');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!email.value.trim() || !email.checkValidity()) {
        email.setAttribute('aria-invalid', 'true');
        say('Merci d’indiquer une adresse e-mail valide.', 'error');
        email.focus();
        return;
      }
      var consent = form.querySelector('input[name="consent"]');
      if (consent && !consent.checked) {
        say('Merci de cocher la case pour accepter de recevoir la newsletter.', 'error');
        consent.focus();
        return;
      }

      var data = new URLSearchParams(new FormData(form));
      data.set('page', location.pathname);

      if (!configured) {
        say('Aperçu : le formulaire fonctionne, mais l’adresse du script Google n’est pas encore configurée.', 'info');
        return;
      }

      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      say('Envoi en cours…', 'info');

      fetch(NEWSLETTER_URL, { method: 'POST', body: data })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) {
            form.reset();
            say(res.deja
              ? 'Vous étiez déjà inscrit·e. À bientôt !'
              : 'Merci ! Votre inscription est bien enregistrée.', 'success');
          } else {
            say('Cette adresse n’a pas pu être enregistrée. Vérifiez-la et réessayez.', 'error');
          }
        })
        .catch(function () {
          say('Un problème de connexion est survenu. Réessayez dans un instant, ou écrivez à francoise.joudrierverdet@gmail.com.', 'error');
        })
        .then(function () {
          button.disabled = false;
          form.removeAttribute('aria-busy');
        });
    });
  });
})();
