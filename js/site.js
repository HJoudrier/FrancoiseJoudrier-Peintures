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

  // Copie le texte d'une balise XML en gardant le gras, l'italique et les retours à la ligne.
  // Dans le fichier, les balises <gras> et <italique> sont seules sur leur ligne : les retours
  // à la ligne qui les entourent deviennent une espace, ou rien devant une ponctuation basse.
  function copierTexte(source, cible) {
    for (const noeud of source.childNodes) {
      if (noeud.nodeType === Node.TEXT_NODE || noeud.nodeType === Node.CDATA_SECTION_NODE) {
        let texte = noeud.data;
        if (noeud.previousSibling) texte = texte.replace(/^[ \t]*\n[ \t]*(?=([.,)\]…])?)/, (_, signe) => (signe ? "" : " "));
        if (noeud.nextSibling) texte = texte.replace(/([(\[])?[ \t]*\n[ \t]*$/, (_, signe) => signe || " ");
        cible.append(texte);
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
  function paragraphe(source, classe, italique) {
    const p = creer("p", "texte-libre " + classe);
    const cible = italique ? p.appendChild(creer("i")) : p;
    sansBlancs(copierTexte(source, cible));
    return p;
  }

  const trait = () => creer("hr", "w3-text-grey w3-opacity");

  // Met un trait horizontal entre chaque groupe d'éléments.
  const separer = (groupes) => groupes.flatMap((groupe, i) => (i ? [trait(), ...groupe] : groupe));

  // Adresse d'une image à partir du nom de fichier écrit dans le XML.
  const adresseImage = (dossier, fichier) => `images/${dossier}/${encodeURIComponent(fichier)}`;

  // ---------- Sections : chaque fonction reçoit la racine du fichier XML et la zone à remplir ----------

  function afficherAccueil(xml) {
    const image = document.getElementById("accueil-image");
    document.getElementById("accueil-nom").textContent = champ(xml, "nom");
    document.getElementById("accueil-activite").textContent = champ(xml, "activite");
    image.alt = champ(xml, "nom");
    // On attend l'image : elle décale toute la page quand elle apparaît.
    return new Promise((fini) => {
      image.onload = image.onerror = fini;
      image.src = adresseImage("accueil", champ(xml, "image"));
    });
  }

  function afficherActualites(xml, zone) {
    const presentation = enfants(xml, "accroche", "citation", "auteur").map((e) =>
      nomBalise(e) === "auteur"
        ? paragraphe(e, "w3-right-align w3-opacity")
        : paragraphe(e, "w3-center w3-opacity", nomBalise(e) === "citation"));
    const themes = enfants(xml, "themes").flatMap((t) => enfants(t, "theme"))
      .map((e) => paragraphe(e, "w3-left-align w3-opacity"));
    const nouvelles = enfants(xml, "nouvelle").map((e) => [paragraphe(e, "w3-left-align")]);
    zone.append(...separer([presentation, themes, ...nouvelles].filter((g) => g.length)));
  }

  function afficherDemarche(xml, zone) {
    zone.append(...separer(enfants(xml, "partie").map((partie) =>
      enfants(partie, "texte", "citation", "auteur").map((e) =>
        nomBalise(e) === "auteur"
          ? paragraphe(e, "w3-right-align")
          : paragraphe(e, "w3-justify", nomBalise(e) === "citation")))));
  }

  function afficherEvenements(xml, zone) {
    for (const rubrique of enfants(xml, "rubrique")) {
      const bloc = creer("div", "rubrique w3-text-grey");
      let liste = null; // les années et les lignes qui se suivent forment une même liste
      for (const e of enfants(rubrique)) {
        const nom = nomBalise(e);
        if (nom === "annee" || nom === "ligne") {
          if (!liste) liste = bloc.appendChild(creer("ul", "w3-ul w3-white w3-text-grey w3-hoverable"));
          liste.append(nom === "annee" ? annee(e) : copierTexte(e, creer("li")));
        } else {
          liste = null;
          if (nom === "titre") bloc.append(paragraphe(e, "w3-center", true));
          if (nom === "texte") bloc.append(paragraphe(e, "w3-text-grey"));
        }
      }
      zone.append(bloc);
    }
  }

  function annee(xml) {
    const expositions = creer("p");
    enfants(xml, "exposition").forEach((e, i) => {
      if (i) expositions.append(creer("br"));
      expositions.append(creer("b", "", champ(e, "lieu")), " " + champ(e, "details"));
    });
    return creer("li", "", champ(xml, "date"), expositions);
  }

  function afficherArticles(xml, zone) {
    zone.append(...separer(enfants(xml, "video", "article").map((e) =>
      nomBalise(e) === "video" ? [video(e)] : enfants(e, "source", "texte", "citation", "auteur").map((t) =>
        paragraphe(t, nomBalise(t) === "auteur" ? "w3-right-align" : "w3-left-align", nomBalise(t) === "citation")))));
  }

  function video(xml) {
    // Accepte l'adresse complète de la page YouTube ou seulement l'identifiant de la vidéo.
    const adresse = champ(xml, "youtube");
    const trouve = adresse.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|^)([\w-]{11})(?![\w-])/);
    const legende = champ(xml, "legende");
    if (!trouve) return creer("p", "w3-center", `Vidéo introuvable : ${adresse}`);
    const cadre = creer("iframe", "video");
    cadre.src = "https://www.youtube.com/embed/" + trouve[1];
    cadre.title = legende || "Vidéo";
    cadre.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    cadre.allowFullscreen = true;
    return creer("div", "w3-center", cadre, legende);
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

  // ---------- Galerie ----------

  function afficherGalerie(xml, zone) {
    const tableaux = enfants(xml, "tableau").map((t, i) => {
      const titre = champ(t, "titre");
      const grande = champ(t, "grande");
      const miniature = champ(t, "miniature");
      return {
        titre,
        description: titre || `Tableau ${i + 1}`,
        grande: grande ? adresseImage("grandes", grande) : adresseImage("miniatures", miniature),
        miniature: miniature ? adresseImage("miniatures", miniature) : adresseImage("grandes", grande),
        fichier: grande || miniature || `aucune image indiquée pour le tableau ${i + 1}`
      };
    });
    const ouvrir = creerVisionneuse(tableaux);
    const grille = creer("div", "galerie");
    tableaux.forEach((tableau, i) => {
      const image = creer("img");
      image.alt = tableau.description;
      image.loading = "lazy";
      const bouton = creer("button", "", image);
      bouton.type = "button";
      if (tableau.titre) bouton.append(creer("span", "legende", tableau.titre));
      bouton.addEventListener("click", () => ouvrir(i));
      // Miniature introuvable : on essaie la grande image, puis on signale le problème.
      let secours = tableau.miniature !== tableau.grande;
      image.addEventListener("error", () => {
        if (secours) {
          secours = false;
          image.src = tableau.grande;
        } else {
          bouton.disabled = true;
          image.replaceWith(creer("span", "manquante", `Image introuvable : ${tableau.fichier}`));
        }
      });
      image.src = tableau.miniature;
      grille.append(bouton);
    });
    zone.append(grille);
  }

  // Fenêtre qui montre la grande image. Renvoie la fonction qui l'ouvre sur un tableau donné.
  function creerVisionneuse(tableaux) {
    let actuel = 0;
    const image = creer("img");
    const legende = creer("p");
    const fenetre = creer("dialog", "visionneuse", image, legende);
    fenetre.setAttribute("aria-label", "Tableau en grand");

    image.addEventListener("error", () => {
      image.hidden = true;
      legende.hidden = false;
      legende.textContent = `Image introuvable : ${tableaux[actuel].fichier}`;
    });

    function montrer(i) {
      actuel = (i + tableaux.length) % tableaux.length;
      image.hidden = false;
      image.src = tableaux[actuel].grande;
      image.alt = tableaux[actuel].description;
      legende.textContent = tableaux[actuel].titre;
      legende.hidden = !tableaux[actuel].titre;
    }
    function bouton(classe, nom, signe, action) {
      const b = creer("button", classe, signe);
      b.type = "button";
      b.setAttribute("aria-label", nom);
      b.addEventListener("click", action);
      fenetre.append(b);
    }
    if (tableaux.length > 1) {
      bouton("precedent", "Précédent", "‹", () => montrer(actuel - 1));
      bouton("suivant", "Suivant", "›", () => montrer(actuel + 1));
    }
    bouton("fermer", "Fermer", "×", () => fenetre.close());

    fenetre.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") montrer(actuel - 1);
      if (e.key === "ArrowRight") montrer(actuel + 1);
    });
    // Un clic à côté de l'image ferme la fenêtre (la touche Échap aussi, d'origine).
    fenetre.addEventListener("click", (e) => { if (e.target === fenetre) fenetre.close(); });

    document.body.append(fenetre);
    return (i) => { montrer(i); fenetre.showModal(); };
  }

  // ---------- Chargement ----------

  const SECTIONS = [
    {fichier: "accueil", id: "accueil", afficher: afficherAccueil},
    {fichier: "actualites", id: "actualites", afficher: afficherActualites},
    {fichier: "gallerie", id: "peintures", afficher: afficherGalerie},
    {fichier: "demarche", id: "demarche", afficher: afficherDemarche},
    {fichier: "evenements", id: "evenements", afficher: afficherEvenements},
    {fichier: "articles", id: "articles", afficher: afficherArticles},
    {fichier: "contact", id: "contact", afficher: afficherContact}
  ];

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
      if (titre) {
        section.querySelector("h2").textContent = titre;
        document.querySelectorAll(`.w3-bar-item[href="#${id}"]`).forEach((a) => { a.textContent = titre; });
      }
      await afficher(xml, zone);
    } catch (erreur) {
      console.error(erreur);
      zone.replaceChildren(creer("p", "w3-center",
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
    await Promise.all(SECTIONS.map(chargerSection));
    // Le contenu arrive après la page : on se replace sur la section demandée (ex. ...fr/#contact).
    const cible = location.hash && document.getElementById(location.hash.slice(1));
    if (cible) cible.scrollIntoView({behavior: "instant"});
  }

  // Menu des petits écrans
  const menu = document.getElementById("menu-mobile");
  const basculerMenu = () => menu.classList.toggle("w3-show");
  document.getElementById("bouton-menu").addEventListener("click", basculerMenu);
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) basculerMenu(); });

  demarrer();
})();
