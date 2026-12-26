/*
 * Remplit la page avec les fichiers du dossier "contenu" (un fichier XML par section).
 * Pour changer les textes ou les images du site, modifiez ces fichiers, pas celui-ci.
 */
(function () {
  "use strict";

  // ---------- Outils ----------

  // Crée un élément HTML. Les enfants sont des éléments ou du texte simple.
  function creer(balise, classe, ...enfants) {
    const element = document.createElement(balise);
    if (classe) element.className = classe;
    element.append(...enfants);
    return element;
  }

  const nomBalise = (noeud) => noeud.localName.toLowerCase();

  // Éléments enfants, éventuellement limités à certaines balises.
  function enfants(noeud, ...noms) {
    return [...noeud.children].filter((e) => !noms.length || noms.includes(nomBalise(e)));
  }

  // Texte d'une balise enfant, ou "" si elle est absente ou vide.
  function champ(noeud, nom) {
    const [element] = enfants(noeud, nom);
    return element ? element.textContent.trim() : "";
  }

  const MISE_EN_FORME = {gras: "b", b: "b", italique: "i", i: "i"};

  // Texte dans lequel les adresses https://... deviennent des liens.
  function avecLiens(texte) {
    return texte.split(/(https:\/\/[^\s<>"]*[^\s<>".,;:!?)])/).map((morceau, i) => {
      if (i % 2 === 0) return morceau;
      const lien = creer("a", "", morceau);
      lien.href = morceau;
      lien.rel = "noopener";
      return lien;
    });
  }

  // La balise <mail> est remplacée par l'adresse de contact.xml (voir afficherContact).
  function lienMail() {
    const lien = creer("a");
    lien.dataset.mail = "";
    lien.dataset.lien = "mail";
    return lien;
  }

  // Copie le texte d'une balise XML en gardant le gras, l'italique et les retours à la ligne.
  // Dans le fichier, les balises <gras> et <italique> sont seules sur leur ligne : les retours
  // à la ligne qui les entourent deviennent une espace, ou rien devant une ponctuation basse.
  function copierTexte(source, cible) {
    for (const noeud of source.childNodes) {
      if (noeud.nodeType === Node.TEXT_NODE || noeud.nodeType === Node.CDATA_SECTION_NODE) {
        let texte = noeud.data;
        if (noeud.previousSibling) texte = texte.replace(/^[ \t]*\n[ \t]*(?=([.,)\]…])?)/, (_, signe) => (signe ? "" : " "));
        if (noeud.nextSibling) texte = texte.replace(/([(\[])?[ \t]*\n[ \t]*$/, (_, signe) => signe || " ");
        cible.append(...avecLiens(texte));
      } else if (noeud.nodeType === Node.ELEMENT_NODE && nomBalise(noeud) === "mail") {
        cible.append(lienMail());
      } else if (noeud.nodeType === Node.ELEMENT_NODE) {
        const format = document.createElement(MISE_EN_FORME[nomBalise(noeud)] || "span");
        cible.append(sansBlancs(copierTexte(noeud, format)));
      }
    }
    return cible;
  }

  // Enlève les blancs au début et à la fin d'un élément.
  function sansBlancs(element) {
    const {firstChild: debut, lastChild: fin} = element;
    if (debut && debut.nodeType === Node.TEXT_NODE) debut.data = debut.data.trimStart();
    if (fin && fin.nodeType === Node.TEXT_NODE) fin.data = fin.data.trimEnd();
    return element;
  }

  // Paragraphe rempli avec le texte d'une balise XML, sans les blancs du début et de la fin.
  function paragraphe(source, classe = "", italique = false) {
    const p = creer("p", ("texte-libre " + classe).trim());
    const cible = italique ? p.appendChild(creer("i")) : p;
    sansBlancs(copierTexte(source, cible));
    return p;
  }

  // Met un trait horizontal entre chaque groupe d'éléments.
  const separer = (groupes) => groupes.flatMap((groupe, i) => (i ? [creer("hr"), ...groupe] : groupe));

  // Adresse d'une image à partir du nom de fichier écrit dans le XML.
  const adresseImage = (dossier, fichier) => `images/${dossier}/${encodeURIComponent(fichier)}`;

  // Donne une adresse à une image et attend qu'elle soit chargée (ou introuvable).
  const chargerImage = (image, adresse) => new Promise((fini) => {
    image.addEventListener("load", () => fini(true), {once: true});
    image.addEventListener("error", () => fini(false), {once: true});
    image.src = adresse;
  });

  // ---------- Sections : chaque fonction reçoit la racine du fichier XML et la zone à remplir ----------

  function afficherAccueil(xml) {
    const image = document.getElementById("accueil-image");
    const nom = champ(xml, "nom");
    document.getElementById("accueil-nom").textContent = nom;
    document.querySelector(".nom").textContent = nom;
    document.getElementById("accueil-activite").textContent = champ(xml, "activite");
    image.alt = champ(xml, "description") || nom;
    return chargerImage(image, adresseImage("accueil", champ(xml, "image")));
  }

  function afficherActualites(xml, zone) {
    const presentation = enfants(xml, "accroche", "citation", "auteur").map((e) =>
      nomBalise(e) === "auteur" ? paragraphe(e, "sig") : paragraphe(e, "ctr soft", nomBalise(e) === "citation"));
    const themes = enfants(xml, "themes").flatMap((t) => enfants(t, "theme")).map((e) => paragraphe(e, "soft"));
    const nouvelles = enfants(xml, "nouvelle").map((e) => [paragraphe(e)]);
    zone.append(...separer([presentation, themes, ...nouvelles].filter((g) => g.length)));
  }

  // Paragraphes de la démarche et des articles.
  const passage = (e) => paragraphe(e, nomBalise(e) === "auteur" ? "sig" : "", nomBalise(e) === "citation");

  function afficherDemarche(xml, zone) {
    zone.append(...separer(enfants(xml, "partie").map((partie) =>
      enfants(partie, "texte", "citation", "auteur").map(passage))));
  }

  function afficherEvenements(xml, zone) {
    for (const rubrique of enfants(xml, "rubrique")) {
      const lignes = enfants(rubrique, "ligne");
      for (const e of enfants(rubrique)) {
        const nom = nomBalise(e);
        if (nom === "titre") zone.append(creer("h3", "gp", e.textContent.trim()));
        if (nom === "annee") zone.append(annee(e));
        if (nom === "texte") zone.append(paragraphe(e));
        if (e === lignes[0]) {
          zone.append(creer("details", "",
            creer("summary", "", `Afficher la liste (${lignes.length} lieux)`),
            creer("ul", "", ...lignes.map((l) => sansBlancs(copierTexte(l, creer("li")))))));
        }
      }
    }
  }

  function annee(xml) {
    const expositions = enfants(xml, "exposition").map((e) =>
      creer("p", "", creer("b", "", champ(e, "lieu")), " " + champ(e, "details")));
    return creer("div", "an", creer("h3", "", champ(xml, "date")), creer("div", "", ...expositions));
  }

  function afficherArticles(xml, zone) {
    zone.append(...separer(enfants(xml, "video", "article").map((e) =>
      nomBalise(e) === "video" ? video(e) : enfants(e, "source", "texte", "citation", "auteur").map(passage))));
  }

  // La vidéo n'est demandée à YouTube qu'après un clic : avant, aucune donnée ne lui est transmise.
  function video(xml) {
    // Accepte l'adresse complète de la page YouTube ou seulement l'identifiant de la vidéo.
    const adresse = champ(xml, "youtube");
    const trouve = adresse.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|^)([\w-]{11})(?![\w-])/);
    if (!trouve) return [creer("p", "", `Vidéo introuvable : ${adresse}`)];
    const legende = champ(xml, "legende");
    const image = champ(xml, "image");
    const bouton = creer("button", "video", creer("span", "", "Lancer la vidéo"));
    bouton.type = "button";
    bouton.setAttribute("aria-label", `Lancer la vidéo : ${legende}`);
    if (image) bouton.style.backgroundImage = `url("${adresseImage("video", image)}")`;
    bouton.addEventListener("click", () => {
      const cadre = creer("iframe");
      cadre.src = `https://www.youtube-nocookie.com/embed/${trouve[1]}?autoplay=1`;
      cadre.title = legende || "Vidéo";
      cadre.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      cadre.allowFullscreen = true;
      cadre.referrerPolicy = "strict-origin-when-cross-origin";
      bouton.replaceWith(cadre);
    });
    const politique = creer("a", "", "En savoir plus");
    politique.href = "confidentialite.html";
    return [bouton, creer("p", "soft", legende), creer("p", "soft petit",
      "En lançant la vidéo, vous acceptez que YouTube (Google) reçoive votre adresse IP et dépose des cookies. ", politique)];
  }

  // Pages légales : rubriques avec paragraphes, listes à puces et informations "intitulé : valeur".
  function afficherPageLegale(xml, zone) {
    for (const rubrique of enfants(xml, "rubrique")) {
      let groupe = null; // les lignes, ou les informations, qui se suivent forment un même bloc
      for (const e of enfants(rubrique)) {
        const nom = nomBalise(e);
        if (nom === "ligne" || nom === "information") {
          const balise = nom === "ligne" ? "ul" : "dl";
          if (!groupe || groupe.localName !== balise) {
            groupe = creer(balise, nom === "ligne" ? "" : "infos");
            zone.append(groupe);
          }
          if (nom === "ligne") groupe.append(sansBlancs(copierTexte(e, creer("li"))));
          else groupe.append(...information(e));
        } else {
          groupe = null;
          if (nom === "titre") zone.append(creer("h3", "gp", e.textContent.trim()));
          if (nom === "texte") zone.append(paragraphe(e));
        }
      }
    }
  }

  function information(xml) {
    const [valeur] = enfants(xml, "valeur");
    const vide = !valeur || (!valeur.textContent.trim() && !valeur.children.length);
    return [creer("dt", "", champ(xml, "intitule")),
      vide ? creer("dd", "a-completer", "À compléter") : sansBlancs(copierTexte(valeur, creer("dd", "texte-libre")))];
  }

  function afficherContact(xml) {
    const mail = champ(xml, "mail");
    document.querySelectorAll("[data-mail]").forEach((e) => { e.textContent = mail; });
    const liens = {mail: mail && "mailto:" + mail, facebook: champ(xml, "facebook"), instagram: champ(xml, "instagram")};
    document.querySelectorAll("[data-lien]").forEach((a) => {
      const adresse = liens[a.dataset.lien];
      a.hidden = !adresse;
      if (adresse) a.href = adresse;
    });
  }

  // ---------- Newsletter ----------

  // Adresse du script Google (voir newsletter/google-apps-script.gs), ou "" si elle n'est pas renseignée.
  function adresseNewsletter(xml) {
    const adresse = champ(xml, "formulaire");
    return /^https:\/\/script\.google\.com\/(a\/)?macros\/[\w./-]+\/exec$/.test(adresse) ? adresse : "";
  }

  // Affiche un formulaire et l'envoie au script Google. "messages" : textes affichés selon la réponse.
  function activerFormulaire(id, adresse, action, messages) {
    const formulaire = document.getElementById(id);
    const message = formulaire.querySelector(".nl-message");
    const bouton = formulaire.querySelector("button");
    formulaire.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!adresse) {
        message.textContent = "La newsletter n'est pas encore activée sur ce site. Vous pouvez écrire à l'adresse indiquée dans Contact.";
        return;
      }
      const donnees = new URLSearchParams(new FormData(formulaire));
      donnees.set("action", action);
      bouton.disabled = true;
      message.textContent = "Envoi en cours…";
      try {
        const reponse = await fetch(adresse, {method: "POST", body: donnees});
        const {ok} = await reponse.json();
        message.textContent = ok ? messages.ok : messages.refus;
        if (ok) formulaire.reset();
      } catch (erreur) {
        console.error(erreur);
        message.textContent = "Nous n'avons pas pu vérifier l'envoi. Réessayez dans quelques minutes ou écrivez à l'adresse indiquée dans Contact.";
      }
      bouton.disabled = false;
    });
    formulaire.hidden = false;
  }

  function afficherNewsletter(xml, zone) {
    zone.append(...enfants(xml, "texte").map((e) => paragraphe(e)));
    enfants(xml, "accord").forEach((e) => sansBlancs(copierTexte(e, document.getElementById("nl-accord"))));
    enfants(xml, "information").forEach((e) => document.getElementById("nl-information").append(paragraphe(e)));
    activerFormulaire("nl", adresseNewsletter(xml), "inscrire", {
      ok: "Merci ! Ouvrez l'e-mail que vous allez recevoir et cliquez sur le lien pour confirmer votre inscription.",
      refus: "L'inscription n'a pas été acceptée. Vérifiez votre adresse e-mail et réessayez."
    });
  }

  // Page newsletter.html : confirmation (avec le code reçu par e-mail) et désinscription.
  function afficherGestionNewsletter(xml) {
    const adresse = adresseNewsletter(xml);
    const code = new URLSearchParams(location.search).get("code");
    if (code) {
      document.querySelector("#nl-confirmation [name=code]").value = code;
      activerFormulaire("nl-confirmation", adresse, "confirmer", {
        ok: "Merci ! Votre inscription est confirmée.",
        refus: "Ce lien n'est plus valable. Vous pouvez vous inscrire à nouveau sur le site."
      });
    }
    activerFormulaire("nl-desinscription", adresse, "desinscrire", {
      ok: "C'est fait. Si cette adresse était inscrite, elle a été supprimée.",
      refus: "La désinscription n'a pas fonctionné. Vérifiez votre adresse e-mail et réessayez."
    });
  }

  // ---------- Peintures ----------

  function afficherGalerie(xml, zone) {
    const tableaux = enfants(xml, "tableau").map((t, i) => {
      const titre = champ(t, "titre");
      const grande = champ(t, "grande");
      const miniature = champ(t, "miniature");
      return {
        titre,
        description: titre || `Peinture ${i + 1}`,
        grande: grande ? adresseImage("grandes", grande) : adresseImage("miniatures", miniature),
        miniature: miniature ? adresseImage("miniatures", miniature) : adresseImage("grandes", grande),
        fichier: grande || miniature || `aucune image indiquée pour le tableau ${i + 1}`
      };
    });
    const ouvrir = creerVue(tableaux);
    const mur = creer("div", "mur");
    zone.append(mur);
    return Promise.all(tableaux.map(async (tableau, i) => {
      const image = creer("img");
      image.alt = tableau.description;
      const bouton = creer("button", "", image);
      bouton.type = "button";
      bouton.setAttribute("aria-label", `Voir en grand : ${tableau.description}`);
      bouton.addEventListener("click", () => ouvrir(i));
      mur.append(bouton);
      // Miniature introuvable : on essaie la grande image, puis on signale le problème.
      if (await chargerImage(image, tableau.miniature) || await chargerImage(image, tableau.grande)) {
        bouton.style.setProperty("--r", image.naturalWidth / image.naturalHeight);
      } else {
        bouton.disabled = true;
        bouton.replaceChildren(creer("span", "", `Image introuvable : ${tableau.fichier}`));
      }
    }));
  }

  // Fenêtre qui montre une peinture en grand. Renvoie la fonction qui l'ouvre sur un tableau donné.
  function creerVue(tableaux) {
    let actuel = 0;
    let depart = 0;
    const image = creer("img");
    const legende = creer("p");
    const compteur = creer("output");
    const barre = creer("div", "bar");
    const fenetre = creer("dialog", "", image, legende, barre);
    fenetre.setAttribute("aria-label", "Peinture en grand");
    compteur.setAttribute("aria-live", "polite");

    function montrer(i) {
      actuel = (i + tableaux.length) % tableaux.length;
      const tableau = tableaux[actuel];
      image.hidden = false;
      image.src = tableau.grande;
      image.alt = tableau.description;
      legende.textContent = tableau.titre;
      legende.hidden = !tableau.titre;
      compteur.textContent = `${actuel + 1} / ${tableaux.length}`;
    }
    image.addEventListener("error", () => {
      image.hidden = true;
      legende.hidden = false;
      legende.textContent = `Image introuvable : ${tableaux[actuel].fichier}`;
    });

    function bouton(classe, nom, action) {
      const b = creer("button", "btn " + classe, nom);
      b.type = "button";
      b.addEventListener("click", action);
      return b;
    }
    if (tableaux.length > 1) {
      barre.append(bouton("", "Précédente", () => montrer(actuel - 1)), compteur,
        bouton("", "Suivante", () => montrer(actuel + 1)));
    }
    fenetre.append(bouton("fm", "Fermer", () => fenetre.close()));

    fenetre.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") montrer(actuel - 1);
      if (e.key === "ArrowRight") montrer(actuel + 1);
    });
    // Glisser le doigt change de peinture.
    fenetre.addEventListener("touchstart", (e) => { depart = e.touches[0].clientX; }, {passive: true});
    fenetre.addEventListener("touchend", (e) => {
      const distance = e.changedTouches[0].clientX - depart;
      if (Math.abs(distance) > 60) montrer(actuel + (distance < 0 ? 1 : -1));
    });

    document.body.append(fenetre);
    return (i) => { montrer(i); fenetre.showModal(); };
  }

  // ---------- Chargement ----------

  // Chaque page ne charge que les sections qu'elle contient.
  const SECTIONS = [
    {fichier: "accueil", id: "accueil", afficher: afficherAccueil},
    {fichier: "actualites", id: "actualites", afficher: afficherActualites},
    {fichier: "gallerie", id: "peintures", afficher: afficherGalerie},
    {fichier: "demarche", id: "demarche", afficher: afficherDemarche},
    {fichier: "evenements", id: "evenements", afficher: afficherEvenements},
    {fichier: "articles", id: "articles", afficher: afficherArticles},
    {fichier: "newsletter", id: "newsletter", afficher: afficherNewsletter},
    {fichier: "newsletter", id: "gestion-newsletter", afficher: afficherGestionNewsletter},
    {fichier: "mentions-legales", id: "mentions-legales", afficher: afficherPageLegale},
    {fichier: "confidentialite", id: "confidentialite", afficher: afficherPageLegale}
  ];
  const CONTACT = {fichier: "contact", id: "contact", afficher: afficherContact};

  async function lireXml(chemin) {
    // "no-cache" : le navigateur vérifie toujours s'il existe une version plus récente.
    const reponse = await fetch(chemin, {cache: "no-cache"});
    if (!reponse.ok) throw new Error(`fichier ${chemin} introuvable`);
    // Un "&" écrit tel quel est interdit en XML : on le tolère, l'erreur est fréquente.
    const texte = (await reponse.text()).replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, "&amp;");
    const xml = new DOMParser().parseFromString(texte, "application/xml");
    const erreur = xml.querySelector("parsererror");
    if (erreur) {
      const ligne = erreur.textContent.match(/(?:line|ligne)\D*(\d+)/i);
      throw new Error(`erreur dans le fichier ${chemin}` + (ligne ? `, vers la ligne ${ligne[1]}` : ""));
    }
    return xml.documentElement;
  }

  async function chargerSection({fichier, id, afficher}) {
    const section = document.getElementById(id);
    const zone = section.querySelector(".contenu");
    try {
      const xml = await lireXml(`contenu/${fichier}.xml`);
      const titre = champ(xml, "titre");
      const intitule = section.querySelector("h2");
      const menu = document.querySelector(`nav a[href="#${id}"]`);
      if (titre && intitule) intitule.textContent = titre;
      if (titre && menu) menu.textContent = champ(xml, "menu") || titre;
      await afficher(xml, zone);
    } catch (erreur) {
      console.error(erreur);
      zone.replaceChildren(creer("p", "ctr",
        "Cette section est momentanément indisponible.", creer("br"), creer("small", "", `(${erreur.message})`)));
    }
  }

  async function demarrer() {
    if (location.protocol === "file:") {
      const message = document.getElementById("message");
      message.textContent = "Le contenu ne peut pas s'afficher quand la page est ouverte par double-clic. " +
        "Consultez le site en ligne, ou suivez le fichier README.md pour le voir sur cet ordinateur.";
      message.hidden = false;
      return;
    }
    await Promise.all(SECTIONS.filter(({id}) => document.getElementById(id)).map(chargerSection));
    await chargerSection(CONTACT); // en dernier : l'adresse mail est reprise dans les autres sections
    // Le contenu arrive après la page : on se replace sur la section demandée (ex. ...fr/#contact).
    const cible = location.hash && document.getElementById(location.hash.slice(1));
    if (cible) cible.scrollIntoView({behavior: "instant"});
  }

  // Souligne dans le menu la section affichée à l'écran.
  const observateur = new IntersectionObserver((entrees) => {
    for (const {isIntersecting, target} of entrees) {
      if (isIntersecting) {
        document.querySelectorAll("nav a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + target.id));
      }
    }
  }, {rootMargin: "-40% 0px -55% 0px"});
  document.querySelectorAll("section, footer, .tete").forEach((e) => observateur.observe(e));

  demarrer();
})();
