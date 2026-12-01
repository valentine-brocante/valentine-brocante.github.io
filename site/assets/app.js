(function () {
"use strict";
var C = window.CONFIG, root = document.body.dataset.root, page = document.body.dataset.page;
var T = {
  fr: {
    accroche: "Dans cette maison, chaque objet chiné a une histoire. Et chacun peut repartir avec vous.",
    veux: "Je le veux !", liberer: "Me prévenir s'il se libère", email: "Ou écrire un e-mail",
    vendu: "Vendu", reserve: "Réservé", histoire: "Son histoire", dim: "Dimensions",
    num: "Objet n°", infos: "Paiement en espèces ou par virement. L'objet repart avec vous.",
    catalogue: "Voir tous les trésors", autres: "Voir les trésors disponibles",
    bientot: "Bientôt un nouveau trésor ici", bientotTxt: "Cette place attend sa prochaine trouvaille. En attendant, d'autres objets cherchent une maison.",
    venduTxt: "Cet objet a trouvé sa nouvelle maison.", reserveTxt: "Quelqu'un l'a réservé. Vous pouvez demander à être prévenu(e) s'il se libère.",
    vide: "De nouveaux trésors arrivent bientôt.", chargement: "Un instant…",
    erreur: "La fiche ne s'est pas chargée. Vérifiez votre connexion puis réessayez.", reessayer: "Réessayer",
    photo: "Photo", contact: "Une question ?", prixDemande: "Prix sur demande",
    msg: function (n, nom) { return "Bonjour, je suis intéressé(e) par l'objet n°" + n + " – " + nom; },
    msgRes: function (n, nom) { return "Bonjour, pouvez-vous me prévenir si l'objet n°" + n + " – " + nom + " se libère ?"; },
    sujet: "Objet n°"
  },
  en: {
    accroche: "In this house, every vintage find has a story. And each one can go home with you.",
    veux: "I want it!", liberer: "Tell me if it becomes available", email: "Or send an email",
    vendu: "Sold", reserve: "Reserved", histoire: "Its story", dim: "Dimensions",
    num: "Item no. ", infos: "Pay by cash or bank transfer. Take it home with you.",
    catalogue: "See all the treasures", autres: "See available treasures",
    bientot: "A new treasure is coming soon", bientotTxt: "This spot is waiting for its next find. Meanwhile, other pieces are looking for a home.",
    venduTxt: "This piece has found its new home.", reserveTxt: "Someone has reserved it. You can ask to be told if it becomes available.",
    vide: "New treasures are coming soon.", chargement: "One moment…",
    erreur: "This page did not load. Check your connection and try again.", reessayer: "Try again",
    photo: "Photo", contact: "Any questions?", prixDemande: "Price on request",
    msg: function (n, nom) { return "Hello, I am interested in item no. " + n + " – " + nom; },
    msgRes: function (n, nom) { return "Hello, could you let me know if item no. " + n + " – " + nom + " becomes available?"; },
    sujet: "Item no. "
  }
};
function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function garder(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
var lang = lire("langue") || (/^fr/i.test(navigator.language || "fr") ? "fr" : "en");
if (!T[lang]) lang = "fr";
var objets = null, photos = {}, erreur = false;

function el(tag, attrs, enfants) {
  var n = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === "text") n.textContent = attrs[k]; else if (k === "onclick") n.onclick = attrs[k]; else n.setAttribute(k, attrs[k]);
  });
  (enfants || []).forEach(function (e) { if (e) n.appendChild(e); });
  return n;
}
function deux(n) { return ("0" + n).slice(-2); }
function plat(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }

function parseCSV(t) {
  var rows = [], row = [], v = "", q = false;
  t = t.replace(/^﻿/, "");
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(v); v = ""; }
    else if (c === "\n") { row.push(v); rows.push(row); row = []; v = ""; }
    else if (c !== "\r") v += c;
  }
  if (v || row.length) { row.push(v); rows.push(row); }
  return rows;
}
// Ignore les cellules en erreur ou en cours de traduction dans Google Sheets
function propre(v) { v = (v || "").trim(); return /^(#|loading|chargement)/i.test(v) ? "" : v; }
function versObjets(txt) {
  var rows = parseCSV(txt), h = (rows.shift() || []).map(plat);
  if (h.indexOf("numero") < 0) throw new Error("colonnes");
  var map = {};
  rows.forEach(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = propre(r[i]); });
    var m = (o.numero || "").match(/\d+/); if (!m || !o.nom) return;
    o.n = deux(parseInt(m[0], 10));
    var s = plat(o.statut || "");
    o.etat = /^(vend|sold)/.test(s) ? "vendu" : /^reserv/.test(s) ? "reserve" : "disponible";
    map[o.n] = o; // si un numéro apparaît deux fois, la dernière ligne gagne
  });
  return map;
}
function champ(o, k) { return (lang === "en" && o[k + "_en"]) || o[k] || ""; }
function prix(o) {
  var p = (o.prix || "").replace(/\s*(€|eur|euros?)\s*$/i, "").trim();
  if (!p) return T[lang].prixDemande;
  var brut = p.replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(brut)) return o.prix;
  var n = parseFloat(brut);
  return n.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}
function uneImage(v) {
  if (/^https:\/\//i.test(v)) {
    var d = v.match(/drive\.google\.com\/(?:file\/d\/|.*[?&]id=)([\w-]+)/);
    var u = d ? "https://drive.google.com/thumbnail?id=" + d[1] + "&sz=w1400" : v;
    return { grande: u, petite: u };
  }
  var k = plat(v.replace(/^.*\//, "").replace(/\.[a-z0-9]+$/i, ""));
  var m = k.match(/^objet[-_ ]*0*(\d+)[-_ (]+0*(\d+)\)?$/);
  if (m) k = "objet-" + deux(m[1]) + "-" + m[2];
  var p = photos[k];
  return p ? { grande: root + "photos/" + p.grande, petite: root + "photos/" + p.petite } : null;
}
function images(o) {
  var l = [o.photo1, o.photo2, o.photo3].filter(Boolean).map(uneImage).filter(Boolean);
  if (l.length) return l;
  return Object.keys(photos).filter(function (k) { return k.indexOf("objet-" + o.n + "-") === 0; })
    .sort(function (a, b) { return a.split("-")[2] - b.split("-")[2]; }).map(uneImage);
}
function badge(o) { return o.etat === "disponible" ? null : el("span", { "class": "badge " + o.etat, text: T[lang][o.etat] }); }
function remplacement(img) { img.onerror = function () { img.onerror = null; img.src = root + "assets/ange.png"; img.classList.add("ange"); }; return img; }
function vignette(o, im, cls, grande) {
  var nom = champ(o, "nom");
  return im ? remplacement(el("img", { "class": cls, src: grande ? im.grande : im.petite, alt: nom, loading: grande ? "eager" : "lazy" }))
            : el("img", { "class": cls + " ange", src: root + "assets/ange.png", alt: "" });
}
function texte(v) { return el("div", { "class": "texte" }, v.split(/\n+/).map(function (p) { return el("p", { text: p }); })); }

function rendreCatalogue(zone, t) {
  var l = Object.keys(objets).sort().map(function (k) { return objets[k]; }).filter(function (o) { return o.etat !== "vendu"; });
  if (!l.length) { zone.appendChild(el("p", { "class": "note", text: t.vide })); return; }
  l.forEach(function (o) {
    zone.appendChild(el("a", { "class": "carte", href: "objet-" + o.n + "/" }, [
      el("div", { "class": "cadre" }, [vignette(o, images(o)[0], "photo"), badge(o)]),
      el("h2", { text: champ(o, "nom") }), el("p", { "class": "carte-prix", text: prix(o) })
    ]));
  });
}
function rendreVide(zone, t, n) {
  document.title = t.num + n + " – Valentine Brocante";
  zone.className = "vide";
  [el("img", { src: root + "assets/ange.png", alt: "", width: "230" }), el("h1", { text: t.bientot }),
   el("p", { text: t.bientotTxt }), el("a", { "class": "bouton", href: root || "./", text: t.autres })].forEach(function (e) { zone.appendChild(e); });
}
function rendreFiche(zone, t) {
  var n = document.body.dataset.num, o = objets[n];
  if (!o) return rendreVide(zone, t, n);
  zone.className = "fiche";
  var nom = champ(o, "nom"), ims = images(o);
  document.title = nom + " – Valentine Brocante";
  var piste = el("div", { "class": "piste", tabindex: ims.length > 1 ? "0" : "-1" }, ims.length
    ? ims.map(function (im, i) { var v = vignette(o, im, "photo", true); v.alt = nom + (ims.length > 1 ? " – " + t.photo + " " + (i + 1) : ""); return v; })
    : [vignette(o, null, "photo")]);
  var points = ims.length > 1 ? el("div", { "class": "points" }, ims.map(function (_, i) {
    return el("button", { type: "button", "aria-label": t.photo + " " + (i + 1), "aria-current": i ? "false" : "true",
      onclick: function () { piste.scrollTo({ left: i * piste.clientWidth, behavior: "smooth" }); } });
  })) : null;
  if (points) piste.addEventListener("scroll", function () {
    var i = Math.round(piste.scrollLeft / piste.clientWidth);
    [].forEach.call(points.children, function (b, j) { b.setAttribute("aria-current", i === j ? "true" : "false"); });
  }, { passive: true });
  zone.appendChild(el("div", { "class": "galerie" }, [piste, badge(o), points]));

  var d = [el("p", { "class": "numero", text: t.num + o.n }), el("h1", { text: nom })];
  d.push(el("p", { "class": "etiquette" + (o.etat === "vendu" ? " barre" : "") }, [el("span", { text: prix(o) })]));
  if (o.etat === "vendu") d.push(el("p", { "class": "avis", text: t.venduTxt }));
  if (o.etat === "reserve") d.push(el("p", { "class": "avis", text: t.reserveTxt }));
  if (champ(o, "description")) d.push(texte(champ(o, "description")));
  if (champ(o, "dimensions")) d.push(el("p", { "class": "dim" }, [el("strong", { text: t.dim + (lang === "fr" ? " : " : ": ") }), document.createTextNode(champ(o, "dimensions"))]));
  if (champ(o, "histoire")) d.push(el("section", { "class": "histoire" }, [el("h2", { text: t.histoire }), texte(champ(o, "histoire"))]));
  if (o.etat === "vendu") d.push(el("a", { "class": "bouton", href: root, text: t.autres }));
  else {
    var res = o.etat === "reserve", msg = res ? t.msgRes(o.n, nom) : t.msg(o.n, nom);
    d.push(el("div", { "class": "agir" }, [
      el("a", { "class": "bouton", target: "_blank", rel: "noopener", href: "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg), text: res ? t.liberer : t.veux }),
      el("a", { "class": "lien", href: "mailto:" + C.email + "?subject=" + encodeURIComponent(t.sujet + o.n + " – " + nom) + "&body=" + encodeURIComponent(msg), text: t.email })]));
    d.push(el("p", { "class": "infos", text: t.infos }));
    d.push(el("a", { "class": "lien", href: root, text: t.catalogue }));
  }
  zone.appendChild(el("div", { "class": "details" }, d));
}
function rendre() {
  var t = T[lang], zone = document.getElementById("contenu");
  document.documentElement.lang = lang;
  [].forEach.call(document.querySelectorAll("[data-t]"), function (e) { e.textContent = t[e.dataset.t]; });
  [].forEach.call(document.querySelectorAll(".langues"), function (g) {
    g.textContent = "";
    [["fr", "FR", "Français"], ["en", "EN", "English"]].forEach(function (x) {
      g.appendChild(el("button", { type: "button", "aria-pressed": String(lang === x[0]), "aria-label": x[2], lang: x[0], text: x[1],
        onclick: function () { lang = x[0]; garder("langue", lang); rendre(); } }));
    });
  });
  zone.textContent = "";
  if (erreur) { zone.className = "vide"; zone.appendChild(el("p", { text: t.erreur })); zone.appendChild(el("button", { "class": "bouton", type: "button", text: t.reessayer, onclick: function () { location.reload(); } })); }
  else if (!objets) zone.appendChild(el("p", { "class": "note", text: t.chargement }));
  else if (page === "catalogue") rendreCatalogue(zone, t); else rendreFiche(zone, t);
  var pied = document.getElementById("pied"); pied.textContent = "";
  pied.appendChild(el("p", {}, [document.createTextNode(t.contact + " "), el("a", { href: "https://wa.me/" + C.whatsapp, target: "_blank", rel: "noopener", text: "WhatsApp" }),
    document.createTextNode(lang === "fr" ? " ou " : " or "), el("a", { href: "mailto:" + C.email, text: C.email })]));
}
function charger(url) {
  return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r; });
}
// Après une modification, certains serveurs de Google donnent encore l'ancienne version
// pendant quelques minutes : on lit trois copies, on garde la plus fréquente, et on
// réessaie si l'objet scanné manque.
var courant = null;
function lireSheet() {
  var u = C.csvUrl + (C.csvUrl.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now() + Math.random().toString(36).slice(2);
  return charger(u).then(function (r) { return r.text(); }).then(function (t) { versObjets(t); return t; });
}
function afficher(t) {
  if (t === courant) return;
  courant = t; objets = versObjets(t); erreur = false; garder("objets", t); rendre();
}
function laPlusFrequente(copies) {
  var n = {}, mieux = copies[0];
  copies.forEach(function (t) { n[t] = (n[t] || 0) + 1; });
  function taille(t) { return Object.keys(versObjets(t)).length; }
  copies.forEach(function (t) { if (n[t] > n[mieux] || (n[t] === n[mieux] && taille(t) > taille(mieux))) mieux = t; });
  return mieux;
}
function reessayer(reste) {
  var num = document.body.dataset.num;
  if (page !== "objet" || !reste || (objets && objets[num])) return;
  setTimeout(function () {
    lireSheet().then(function (t) { if (versObjets(t)[num]) afficher(t); }).catch(function () {}).then(function () { reessayer(reste - 1); });
  }, 2500);
}
rendre();
charger(root + "photos/index.json").then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (ph) {
  photos = ph;
  if (!C.csvUrl) { objets = {}; return rendre(); }
  var copies = [], lectures = [1, 2, 3].map(function () {
    return lireSheet().then(function (t) { copies.push(t); if (copies.length === 1) afficher(t); }).catch(function () {});
  });
  return Promise.all(lectures).then(function () {
    if (copies.length) afficher(laPlusFrequente(copies));
    else {
      var t = lire("objets");
      if (t) afficher(t); else { erreur = true; rendre(); }
    }
    reessayer(4);
  });
});
})();
