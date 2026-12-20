/* =====================================================================
   J.A.R.V.I.S. per The Pulse (marvelprovacciagdr.forumfree.it)
   Un assistente nella barra in alto: legge il forum come lo legge chi
   è collegato, prepara i tiri di Doppia Vita nel formato che la skin
   già capisce ([tira 3d Colpire rischiosa standard]) e non scrive mai
   nulla nel forum da solo.
   ===================================================================== */
(function () {
  "use strict";
  if (window.JARVIS) return;
  var D = document;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim(); };
  var P = function () { return window.PLS || {}; };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var cap = function (s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); };
  var plural = function (n, one, many) { return n + " " + (n === 1 ? one : many); };
  var NY = "America/New_York";

  /* ---------- chi sono io ---------- */
  function me() {
    var a = $('.menuwrap a[class*="user"]');
    var mid = a ? (a.className.match(/user(\d+)/) || [])[1] : null;
    var nick = a ? a.textContent.replace(/Il mio account/i, "").trim() : "";
    return { mid: mid || null, nick: nick || "", admin: D.body.classList.contains("admin"), logged: !!mid };
  }

  /* ---------- date di ForumFree ---------- */
  function parseFF(s) {
    s = String(s || "").trim();
    var t = s.match(/(\d{1,2}):(\d{2})/), now = new Date(), d;
    if (/^oggi/i.test(s)) d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    else if (/^ieri/i.test(s)) d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    else { var m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return null; d = new Date(+m[3], +m[2] - 1, +m[1]); }
    if (t) d.setHours(+t[1], +t[2]);
    return d;
  }
  function ago(d) {
    if (!d) return "";
    var m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return "adesso";
    if (m < 60) return m + " min fa";
    var h = Math.round(m / 60);
    if (h < 24) return plural(h, "ora", "ore") + " fa";
    var g = Math.round(h / 24);
    return g === 1 ? "ieri" : g + " giorni fa";
  }
  var fmt = function (o) { return new Intl.DateTimeFormat("it-IT", Object.assign({ timeZone: NY }, o)).format(new Date()); };
  function nyTime() { return fmt({ hour: "2-digit", minute: "2-digit", hour12: false }); }
  function ordinanza() {
    var ms = Date.parse("2027-01-01T00:00:00-05:00") - Date.now();
    if (ms <= 0) return null;
    return { g: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24 };
  }

  /* ---------- lettura del forum, con una piccola memoria ---------- */
  var CACHE = {};
  function getDoc(url, ttl) {
    var c = CACHE[url];
    if (c && Date.now() - c.t < (ttl || 60e3)) return c.p;
    var p = fetch(url, { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        /* ForumFree non risponde sempre in UTF-8: si decodifica con il set di caratteri giusto */
        var cs = ((r.headers.get("content-type") || "").match(/charset=([^;]+)/i) || [])[1] || D.characterSet || "utf-8";
        return r.arrayBuffer().then(function (b) { try { return new TextDecoder(cs.trim()).decode(b); } catch (e) { return new TextDecoder("utf-8").decode(b); } });
      })
      .then(function (h) { return new DOMParser().parseFromString(h, "text/html"); });
    CACHE[url] = { t: Date.now(), p: p };
    p.catch(function () { delete CACHE[url]; });
    return p;
  }
  function pool(list, n, fn) {
    var out = new Array(list.length), i = 0;
    function next() { if (i >= list.length) return Promise.resolve(); var k = i++; return Promise.resolve(fn(list[k], k)).then(function (v) { out[k] = v; }, function () { out[k] = null; }).then(next); }
    var w = []; for (var j = 0; j < Math.min(n, list.length); j++) w.push(next());
    return Promise.all(w).then(function () { return out; });
  }
  var midOf = function (el) { var m = el && (el.className || "").match(/user(\d+)/); return m ? m[1] : (el && (el.getAttribute("href") || "").match(/MID=(\d+)/i) || [])[1] || null; };

  /* le sezioni di gioco: quelle del menu Sezioni della skin */
  function gameFids() {
    var s = {};
    $$('.pls-nav a[href*="f="]').forEach(function (a) { var m = a.getAttribute("href").match(/f=(\d+)/); if (m) s[m[1]] = 1; });
    var off = offSet();
    if (!Object.keys(s).length) Object.keys(P().NAMES || {}).forEach(function (k) { s[k] = 1; });
    Object.keys(off).forEach(function (k) { delete s[k]; });
    return s;
  }
  function offSet() {
    var s = {}, p = P();
    Object.keys(p.OFF || {}).forEach(function (k) { s[k] = 1; });
    Object.keys(p.S || {}).forEach(function (k) { if (p.S[k]) s[String(p.S[k])] = 1; });
    return s;
  }
  function names() { return P().NAMES || {}; }

  function index() {
    var useHere = location.pathname === "/" && !location.search && $("ol.users");
    return (useHere ? Promise.resolve(D) : getDoc("/", 60e3)).then(function (d) {
      var online = $$("ol.users li a", d).map(function (a) { return { nick: a.textContent.trim(), mid: midOf(a), title: a.title || "", href: a.getAttribute("href") }; });
      var leg = $("#online_legends", d);
      var sections = $$('li[id^="f"]', d).map(function (li) {
        var a = $(".bb h3 a", li), w = $(".zz .where a", li), who = $(".zz .who a", li);
        return {
          id: li.id.slice(1), name: a ? a.textContent.trim() : "", topics: +(($(".yy .topics em", li) || {}).textContent || 0), replies: +(($(".yy .replies em", li) || {}).textContent || 0),
          last: w ? { title: w.textContent.trim(), href: w.getAttribute("href"), when: parseFF(($(".zz .when", li) || {}).textContent), who: who ? who.textContent.trim() : "" } : null
        };
      }).filter(function (s) { return s.id && s.name; });
      return { online: online, legend: leg ? leg.textContent.replace(/\s+/g, " ").trim() : "", sections: sections };
    });
  }
  function active() {
    return getDoc("/?act=Search&CODE=getactive", 90e3).then(function (d) {
      return $$("ol.big_list > li", d).map(function (li) {
        var a = $(".bb h3 a", li), w = $(".bb .where a", li), who = $(".zz .who a", li), st = $(".xx a", li);
        var tid = (li.className.match(/\bt(\d+)/) || [])[1];
        return tid && a ? {
          tid: tid, title: a.textContent.trim(), desc: (($(".desc", li) || {}).textContent || "").trim(),
          fid: w ? ((w.getAttribute("href") || "").match(/f=(\d+)/) || [])[1] : null, where: w ? w.textContent.trim() : "",
          starter: st ? st.textContent.trim() : "", replies: +(($(".replies em", li) || {}).textContent || 0),
          when: parseFF(($(".zz .when", li) || {}).textContent), who: who ? who.textContent.trim() : "", whoMid: midOf(who)
        } : null;
      }).filter(Boolean);
    });
  }
  function sectionTopics(fid) {
    return getDoc("/?f=" + fid, 120e3).then(function (d) {
      return $$('li[id^="t"]', d).map(function (li) {
        var a = $(".bb h3 a", li), who = $(".zz .who a", li), st = $(".xx a", li);
        var tid = (li.className.match(/\bt(\d+)/) || [])[1];
        return tid && a ? { tid: tid, fid: fid, title: a.textContent.trim(), desc: (($(".desc", li) || {}).textContent || "").trim(), starter: st ? st.textContent.trim() : "", starterMid: midOf(st), replies: +(($(".replies em", li) || {}).textContent || 0), when: parseFF(($(".zz .when", li) || {}).textContent), who: who ? who.textContent.trim() : "" } : null;
      }).filter(Boolean);
    });
  }
  /* le mie giocate: le discussioni attive nelle sezioni di gioco dove compaio nell'ultima pagina */
  function myScenes(force, lim) {
    var M = me(); if (!M.mid) return Promise.resolve(null);
    var key = "jv-scenes-" + M.mid;
    try { var c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && !force && (c.lim || 30) >= (lim || 30) - 18 && Date.now() - c.t < 10 * 60e3) return Promise.resolve(c.v.map(function (x) { x.when = x.when ? new Date(x.when) : null; return x; })); } catch (e) {}
    var G = gameFids();
    return active().then(function (list) {
      list = list.filter(function (t) { return G[t.fid] && !/archivio|chius/i.test(t.where); }).slice(0, lim || 30);
      return pool(list, 4, function (t) {
        return getDoc("/?t=" + t.tid + "&view=getlastpost", 10 * 60e3).then(function (d) {
          var who = $$('li[id^="ee"].post', d).map(function (p) { return (p.className.match(/box_m(\d+)/) || [])[1]; }).filter(Boolean);
          if (who.indexOf(M.mid) < 0 && t.whoMid !== M.mid) return null;
          var last = who[who.length - 1] || t.whoMid;
          return Object.assign({}, t, { waiting: last !== M.mid, posters: who.length });
        });
      });
    }).then(function (r) {
      r = r.filter(Boolean);
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: r, lim: lim || 30 })); } catch (e) {}
      return r;
    });
  }
  /* il manuale: i capitoli sono discussioni della sezione Il Manuale */
  var MANUAL = null;
  function manual() {
    if (MANUAL) return MANUAL;
    var fid = (P().S || {}).manuale || "65110565";
    MANUAL = sectionTopics(fid).then(function (ts) {
      return pool(ts.slice(0, 20), 3, function (t) {
        return getDoc("/?t=" + t.tid, 30 * 60e3).then(function (d) {
          var txt = $$('li[id^="ee"].post .color', d).map(function (c) { return c.innerText || c.textContent; }).join("\n");
          return { tid: t.tid, title: t.title, text: txt.replace(/\[[^\]]{0,80}\]/g, " ").replace(/#[\w\u00c0-\u017f-]+/g, " ").replace(/[ \t]+/g, " ") };
        });
      });
    }).then(function (r) { return r.filter(Boolean); });
    MANUAL.catch(function () { MANUAL = null; });
    return MANUAL;
  }
  function searchManual(q) {
    var words = fold(q).split(/[^a-z0-9']+/).filter(function (w) { return w.length > 3 && STOP.indexOf(w) < 0; });
    if (!words.length) return Promise.resolve([]);
    return manual().then(function (chs) {
      var hits = [];
      chs.forEach(function (c) {
        var paras = c.text.split(/\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 30; });
        paras.forEach(function (p) {
          var f = fold(p), sc = 0;
          words.forEach(function (w) { if (f.indexOf(w) >= 0) sc += w.length > 5 ? 2 : 1; });
          if (fold(c.title).indexOf(words[0]) >= 0) sc += 1;
          if (sc) hits.push({ sc: sc, tid: c.tid, title: c.title, p: p });
        });
      });
      return hits.sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);
    });
  }
  var STOP = ["come", "funziona", "cosa", "sono", "della", "delle", "degli", "nella", "nelle", "quando", "quanto", "quanti", "posso", "fare", "spiega", "spiegami", "regola", "regole", "significa", "jarvis", "dimmi", "questo", "quella", "quello", "anche", "sulla", "sulle", "ogni"];

  window.JARVIS = { me: me, index: index, active: active, sectionTopics: sectionTopics, myScenes: myScenes, manual: manual, searchManual: searchManual, parseFF: parseFF, ago: ago };
    /* =================== le regole di Doppia Vita, in breve =================== */
  var ATTR = [["corpo", "Corpo", ["Colpire", "Muoversi", "Celarsi", "Distruggere"]], ["ingegno", "Ingegno", ["Indagare", "Studiare", "Inventare", "Hackerare"]], ["cuore", "Cuore", ["Ispirare", "Convincere", "Contatti", "Intimidire"]]];
  var ACTS = [].concat.apply([], ATTR.map(function (a) { return a[2]; }));
  var attrOf = function (act) { var a = ATTR.filter(function (x) { return x[2].indexOf(act) >= 0; })[0]; return a ? a[1] : ""; };
  var POS = ["controllata", "rischiosa", "disperata"], EFF = ["limitato", "standard", "grande", "eccezionale"];
  var SEG = { limitato: 1, standard: 2, grande: 3, eccezionale: 5 };
  var HINT = { controllata: { mid: "ci riesci, con un piccolo prezzo", ko: "non ci riesci: puoi riprovare in un altro modo" }, rischiosa: { mid: "ci riesci, ma arriva una conseguenza", ko: "le cose vanno storte" }, disperata: { mid: "ci riesci, a caro prezzo", ko: "le cose vanno molto male" } };
  var LVC = { crit: "#ffd23f", ok: "#3ddc84", mid: "#ffb02e", ko: "#ff2b2b" };
  var GLOSS = [
    [/\b(tir[oi]|dad[oi]|d6|critico)\b/, "Il tiro", "Tiri tanti d6 quanti punti hai nell'azione e tieni il più alto: <b>6</b> successo pieno, <b>4–5</b> successo con un prezzo, <b>1–3</b> le cose vanno storte. Due o più 6 sono un <b>critico</b>. Con 0 punti tiri 2d6 e tieni il più basso, senza critico.<br>Nel post scrivi il codice, per esempio <code>[tira 2d Colpire rischiosa standard]</code>: il risultato dipende dal numero del messaggio, è uguale per tutti e non cambia se modifichi il testo."],
    [/\bposizion|controllata|rischiosa|disperata/, "La posizione", "Dice quanto è pericoloso. <b>Controllata</b>: con 1–3 puoi ritirarti o accettare una conseguenza lieve. <b>Rischiosa</b>, il default: con 1–3 arriva un danno, una complicazione o un orologio che avanza. <b>Disperata</b>: conseguenze gravi, ma segni sempre esperienza nell'attributo."],
    [/\beffett|limitato|eccezionale|segment/, "L'effetto", "Dice quanto ottieni se va bene. <b>Limitato</b> 1 segmento, <b>standard</b> 2, <b>grande</b> 3, <b>eccezionale</b> 5 (solo con critico o bonus). Contro una minaccia di livello più alto l'effetto scende di un grado per livello di differenza."],
    [/\bstress\b/, "Lo stress", "Nove caselle. Lo spendi per spingerti (2), aiutare un compagno (1), usare un potere al massimo (1) e resistere alle conseguenze. Se supereresti 9 lo azzeri e prendi un trauma."],
    [/\btraum/, "I traumi", "Quando lo stress supererebbe 9 prendi un trauma: Ossessionato, Paranoico, Spezzato, Freddo, Spericolato, Instabile, Solitario o Vendicativo. Al quarto trauma il personaggio appende la maschera."],
    [/\b(spinger|spinta|spingersi)/, "Spingersi", "+1d al tiro oppure +1 effetto. Costa 2 stress."],
    [/\baiut/, "Aiutare", "Un compagno presente ti dà +1d. Costa 1 stress a lui."],
    [/\bpatto|diavolo/, "Patto col diavolo", "+1d in cambio di una complicazione proposta dal narratore o dagli altri giocatori, che accetti prima di tirare."],
    [/\bpotere al massimo|al massimo|contraccolp/, "Poteri al massimo", "+1 effetto su un'azione in cui il potere conta, per 1 stress. Se con un potere al massimo tiri 1–3, il narratore può scegliere un contraccolpo: danni collaterali, il potere sfugge, ferisci chi non volevi."],
    [/\blimite\b|debolezz/, "Il Limite", "La debolezza di ogni potere. Quando entra in gioco e ti mette davvero in difficoltà segni 1 esperienza di archetipo."],
    [/\bresist/, "Resistere", "Quando una conseguenza non ti piace tiri l'attributo più adatto (Corpo per i danni, Ingegno per inganni e confusione, Cuore per paura e pressioni). Prendi stress pari a 6 meno il dado più alto; con un critico ne recuperi 1. Codice: <code>[resisti 2d Corpo]</code>."],
    [/\bdann|feri|armatur/, "Danni e armatura", "Lieve (meno efficace), moderato (−1d alle azioni colpite), grave (non agisci senza aiuto), fatale. Due caselle per i primi due livelli, una per il terzo. Il costume vale 1 armatura per scena, 2 se rinforzato."],
    [/\besposizion|identita|pressione/, "Esposizione e identità", "Ogni caso lascia tracce: +1 testimoni o telecamere, +2 danni seri o video virale, +3 diretta nazionale o prima pagina del Bugle, −1 se sei registrato. A 9 avanza di un segmento l'orologio Identità (8): quando si riempie, qualcuno sa."],
    [/\bfama\b/, "La Fama", "Da −3 (minaccia pubblica) a +3 (eroe di New York). A +2 o +3 hai +1d a Ispirare e Convincere con i civili; a −2 o −3 −1d, e a −3 l'Unità 77 ti dà la caccia."],
    [/\bordinanza|registra|sorveglianz|unita 77/, "L'Ordinanza 77", "Dal 1° gennaio ogni potenziato che opera a New York deve registrarsi presso l'Unità 77. Chi si registra prende −1 Esposizione per caso ma apre l'orologio Sorveglianza (6): quando si riempie, l'Unità 77 chiede un favore che non puoi rifiutare. Chi non si registra commette un reato."],
    [/\blivell|power grid|griglia|scala\b/, "Livelli e Power Grid", "Sei voci da 1 a 7. Il totale decide il livello: <b>Strada</b> 6–17, <b>Città</b> 18–23, <b>Nazione</b> 24–29, <b>Mondo</b> 30–35, <b>Cosmo</b> 36+. Puoi entrare in un'allerta di un livello sopra il tuo; più in alto solo in squadra."],
    [/\bazion|attribut|corpo|ingegno|cuore/, "Azioni e attributi", "<b>Corpo</b>: Colpire, Muoversi, Celarsi, Distruggere. <b>Ingegno</b>: Indagare, Studiare, Inventare, Hackerare. <b>Cuore</b>: Ispirare, Convincere, Contatti, Intimidire. Alla creazione 11 punti, massimo 3 per azione. Il valore di un attributo è il numero delle sue azioni con almeno un punto."],
    [/\bsfog|vita privata|attivita|legam|crisi/, "Vita privata", "Tra un caso e l'altro scegli due attività: recuperare, sfogo, coltivare un legame, un progetto, sparire o allenarti. Se trascuri la vita civile per due casi di fila, un orologio di crisi avanza."],
    [/\besperienz|avanzament|crescere/, "L'esperienza", "A fine scena 1 punto (2 se è successo in modo forte) per ogni sfida pericolosa, per il credo messo alla prova e per la doppia vita, un trauma o un Limite. 6 in un attributo: +1 a un'azione. 8 di archetipo: una nuova abilità, +1 stress massimo o +1 nella Power Grid."],
    [/\borolog/, "Gli orologi", "Ogni lunedì lo staff fa il turno di città: ogni orologio attivo avanza di 1. I fallimenti lo fanno avanzare, le vittorie lo fanno arretrare o lo spezzano. Nei post: <code>[orologio 3/6 Le guardie]</code>."],
    [/\bturn[oi]\b|72 ore|rispondere entro/, "I turni", "Hai 72 ore per rispondere; dopo, il narratore può saltare il tuo turno. Chi apre una scena indica zona, livello, posizione di partenza e chi può entrare."]
  ];

  /* =================== il tiro (come lo calcola la skin) =================== */
  function rollLocal(kind, n, label, pos, eff) {
    var zero = n === 0, k = zero ? 2 : n, faces = [], buf = new Uint32Array(k);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < k; i++) faces.push(1 + Math.floor(buf[i] / 4294967296 * 6));
    var top = zero ? Math.min.apply(null, faces) : Math.max.apply(null, faces), keep = faces.indexOf(top);
    var crit = !zero && faces.filter(function (f) { return f === 6; }).length >= 2;
    var lv = crit ? "crit" : top === 6 ? "ok" : top >= 4 ? "mid" : "ko", out = "", hint = "";
    if (kind === "resisti") { var st = crit ? -1 : 6 - top; out = crit ? "Critico: recuperi 1 stress" : st === 0 ? "Resisti senza fatica" : "Resisti: " + st + " stress"; lv = crit ? "crit" : st <= 1 ? "ok" : st <= 3 ? "mid" : "ko"; }
    else if (kind === "ingaggio") out = crit ? "Critico: si parte in vantaggio" : top === 6 ? "Si parte da posizione controllata" : top >= 4 ? "Si parte da posizione rischiosa" : "Si parte da posizione disperata";
    else if (kind === "fortuna") out = crit ? "Critico: effetto eccezionale" : top === 6 ? "Buono: effetto pieno" : top >= 4 ? "Così così: effetto limitato" : "Male: effetto scarso o nullo";
    else {
      out = crit ? "Critico" : top === 6 ? "Successo pieno" : top >= 4 ? "Successo con un prezzo" : "Fallimento";
      if (lv === "mid" || lv === "ko") hint = HINT[pos || "rischiosa"][lv];
      if (crit) hint = "ci riesci, e meglio del previsto";
    }
    return { kind: kind, n: n, zero: zero, faces: faces, keep: keep, top: top, lv: lv, out: out, hint: hint, pos: pos || "", eff: eff || "", label: label || "" };
  }
  function rollCode(o) {
    var parts = [o.kind, o.n + "d"];
    if (o.kind === "tira") parts.push(o.label, o.pos, o.eff);
    else if (o.kind === "resisti") parts.push(o.label);
    return "[" + parts.filter(Boolean).join(" ") + "]";
  }
  var KIND = { tira: "Tiro d'azione", resisti: "Resistenza", fortuna: "Tiro di fortuna", ingaggio: "Tiro d'ingaggio" };
  function rollCard(r, extra) {
    extra = extra || {};
    var eff = r.eff, segs = "";
    if (r.kind === "tira" && eff && r.lv !== "ko") { var e = r.lv === "crit" ? EFF[Math.min(EFF.length - 1, EFF.indexOf(eff) + 1)] : eff; segs = "Effetto " + e + ": " + plural(SEG[e] || 0, "segmento", "segmenti") + " su un orologio"; }
    var xp = r.kind === "tira" && r.pos === "disperata" ? "Segna 1 esperienza in " + attrOf(r.label) : "";
    return '<div class="jv-card roll" style="--jc:' + LVC[r.lv] + '">' +
      '<div class="c-h"><b>J.A.R.V.I.S.</b><span>' + esc(KIND[r.kind]) + " · prova</span></div>" +
      '<div class="c-a">' + esc(r.label || KIND[r.kind]) + "<small>" + esc([r.zero ? "0d (2d, il più basso)" : r.n + "d", r.pos, r.eff].filter(Boolean).join(" · ")) + "</small></div>" +
      '<div class="c-d">' + r.faces.map(function (f, i) { return '<span class="jv-die' + (i === r.keep ? " top" : "") + '">' + f + "</span>"; }).join("") + "</div>" +
      '<div class="c-r">' + esc(r.out) + "</div>" + (r.hint ? '<div class="c-t">' + esc(cap(r.hint)) + ".</div>" : "") +
      (extra.note ? '<div class="c-n">«' + esc(extra.note) + "»</div>" : "") +
      '<div class="c-m">' + [segs, xp, extra.cost].filter(Boolean).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") +
      '<span class="ko">Prova: nel post vale il codice ' + esc(rollCode(r)) + "</span></div></div>";
  }

  /* =================== generatori =================== */
  var GEN = {
    first: ["Tony", "Maria", "Luis", "Keisha", "Dmitri", "Aisha", "Frankie", "Rosa", "Jamal", "Mei", "Sal", "Brenda", "Dev", "Olga", "Marcus", "Nadia", "Eddie", "Lucia", "Hector", "Priya", "Walt", "Inez", "Bobby", "Yusuf"],
    last: ["Russo", "Delgado", "Okafor", "Kowalski", "Chen", "Morales", "Brennan", "Abernathy", "Goldberg", "Nakamura", "Petrov", "Santos", "Washington", "O'Malley", "Haddad", "Lindqvist", "Esposito", "Rahman", "Vasquez", "Kim"],
    role: ["tassista del turno di notte", "barista a Hell's Kitchen", "agente dell'Unità 77", "fotografo freelance del Bugle", "infermiera al Metro-General", "ricettatore a Chinatown", "studentessa della ESU", "portiere a Park Avenue", "meccanico a Red Hook", "volontario della mensa di Harlem", "guardia giurata all'Oscorp", "pescatore del Bronx", "avvocata d'ufficio", "tecnico della Con Ed", "proprietario di una bodega nel Queens", "autista della MTA"],
    quirk: ["parla troppo quando è nervoso", "ha visto qualcosa la notte del Blackout", "deve soldi alla Maggia", "ha un figlio che adora l'Uomo Ragno", "registra tutto con The Pulse", "non si fida dei potenziati", "ha un fratello nell'Unità 77", "nasconde un mutante in cantina", "lavora per Fisk senza saperlo", "colleziona figurine degli Avengers", "giura di aver visto un dio nordico al supermercato", "ha paura del buio da ottobre"],
    subj: ["Vigilante mascherato", "Mutante non registrato", "L'Uomo Ragno", "Un'ombra sui tetti", "Il Comune", "Fisk Renewal", "L'Unità 77", "Una donna in costume", "Un uomo in armatura", "Un ragazzo del Queens"],
    verb: ["semina il panico a", "salva un autobus a", "filmato mentre fugge da", "sfida l'Ordinanza a", "distrugge una vetrina a", "sparisce nel nulla a", "ferma un blindato a", "litiga con la polizia a", "solleva un'auto a"],
    place: ["Hell's Kitchen", "Harlem", "Times Square", "Chinatown", "Red Hook", "Astoria", "Hunts Point", "Greenwich Village", "Forest Hills", "Staten Island"],
    sub: ["Jameson: «Ve l'avevo detto»", "Il Comune non commenta", "Dieci testimoni, dieci versioni", "Le foto a pagina tre", "The Pulse: quattromila segnalazioni in un'ora", "L'Unità 77 apre un fascicolo", "Il sindaco chiede calma"],
    comp: ["Un passante filma tutto e lo carica su The Pulse.", "Arriva l'Unità 77 prima del previsto.", "Salta la corrente in tutto l'isolato.", "Un civile riconosce la tua voce.", "Il bersaglio ha un ostaggio che non avevi visto.", "Ti squilla il telefono: è qualcuno della tua vita privata.", "Il pavimento cede: il palazzo è più vecchio di quanto sembri.", "Un drone del Bugle ti segue dall'alto.", "Il tuo potere fa più danni del previsto.", "Qualcuno della Maggia prende nota della tua faccia.", "Una pattuglia chiude la strada.", "Il nemico dice di sapere il tuo nome vero.", "Comincia a piovere forte: non si vede più niente.", "Un ragazzino ti segue: vuole un autografo.", "La prova che cercavi brucia davanti a te.", "Un alleato chiede aiuto altrove, adesso.", "Il costume si strappa nel punto sbagliato.", "Fisk Renewal ha già comprato il palazzo.", "Ti accorgi che è una trappola, ma sei già dentro."],
    seen: ["una figura in rosso sui tetti", "un lampo blu sopra il fiume", "un'auto sollevata a mani nude", "una ragazza che attraversa un muro", "un uomo in armatura in volo radente", "un'ombra che si muove contro il vento", "una nebbia che non si sposta col vento", "una vetrina che riflette un'altra strada", "un furgone nero senza targa davanti a una scuola", "un cane enorme con gli occhi verdi"]
  };
  var gen = {
    png: function () { return "<b>" + esc(pick(GEN.first) + " " + pick(GEN.last)) + "</b>, " + esc(pick(GEN.role)) + ". " + esc(cap(pick(GEN.quirk))) + "."; },
    bugle: function () { return "<b>" + esc((pick(GEN.subj) + " " + pick(GEN.verb) + " " + pick(GEN.place)).toUpperCase()) + "</b><br>" + esc(pick(GEN.sub)) + "."; },
    comp: function () { return esc(pick(GEN.comp)); },
    seen: function () { var h = Math.floor(Math.random() * 6), m = Math.floor(Math.random() * 60); return "<b>" + String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + " · " + esc(pick(GEN.place)) + "</b><br>Segnalato " + esc(pick(GEN.seen)) + "."; }
  };

  /* =================== i dati che la skin ha già =================== */
  function houses() { var h = P().HOUSES || {}; return Object.keys(h).map(function (k) { return Object.assign({ k: k }, h[k]); }); }
  function clocks() { return (P().CLOCK0 || []).slice(); }
  function raft() { return (P().RAFT0 || []).slice(); }
  function clockSvg(n, f) {
    n = Math.max(2, Math.min(12, n || 4)); f = Math.max(0, Math.min(n, f || 0));
    var s = '<svg viewBox="-40 -40 80 80" aria-hidden="true">';
    for (var i = 0; i < n; i++) { var a0 = i / n * 2 * Math.PI - Math.PI / 2 + .05, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2 - .05; s += '<path class="' + (i < f ? "f" : "") + '" d="M0 0L' + (37 * Math.cos(a0)).toFixed(2) + " " + (37 * Math.sin(a0)).toFixed(2) + "A37 37 0 0 1 " + (37 * Math.cos(a1)).toFixed(2) + " " + (37 * Math.sin(a1)).toFixed(2) + 'z"/>'; }
    return s + '<circle r="15"/><text y="4.5">' + f + "/" + n + "</text></svg>";
  }
  var link = function (href, txt) { return '<a href="' + esc(href) + '" data-jv-go>' + esc(txt) + "</a>"; };
  var tlink = function (t) { return link("/?t=" + t.tid + (t.last ? "&view=getlastpost" : ""), t.title); };

  /* =================== le risposte =================== */
  function greet() {
    var h = new Date().getHours(), M = me(), n = M.nick || "";
    var g = h < 5 ? "Notte fonda" : h < 12 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera";
    return g + (n ? ", " + n : "") + ".";
  }
  function status() {
    var o = ordinanza();
    return Promise.all([index().catch(function () { return null; }), myScenes(false, 12).catch(function () { return null; })]).then(function (r) {
      var ix = r[0], sc = r[1], bits = [];
      if (ix) bits.push(ix.online.length ? (ix.online.length === 1 ? "Sei l'unica persona online, almeno tra quelle visibili." : "Online ci sono " + ix.online.length + " persone.") : "");
      if (sc) { var w = sc.filter(function (x) { return x.waiting; }).length; bits.push(w ? "Tocca a te in <b>" + plural(w, "giocata", "giocate") + "</b>." : sc.length ? "Nessuna delle tue giocate ti sta aspettando." : ""); }
      if (o) bits.push("All'Ordinanza 77 mancano " + plural(o.g, "giorno", "giorni") + ".");
      return bits.filter(Boolean).join(" ");
    });
  }
  var HELP = '<p>Posso aiutarti con queste cose. Scrivi come ti viene, oppure tocca un suggerimento qui sotto.</p><ul class="jv-ls">' +
    [["Tocca a me?", "le tue giocate e chi aspetta te"], ["Chi è online?", "chi c'è adesso"], ["Ultime giocate", "anche per zona: «ultime a Hell's Kitchen»"], ["Tira Colpire 2 rischiosa", "una prova, e il codice da mettere nel post"], ["Come funziona lo stress?", "regole e manuale"], ["Wolverine è libero?", "personaggi e schede"], ["Dov'è il Queens?", "zone e sezioni"], ["Minacce", "gli orologi della città"], ["Chi è Elettro?", "gli evasi del Raft"], ["Genera un PNG", "anche titoli del Bugle, complicazioni, avvistamenti"], ["Che ore sono a New York?", "ora, meteo e Ordinanza 77"]]
      .map(function (x) { return "<li><span><b>" + esc(x[0]) + "</b><small>" + esc(x[1]) + "</small></span></li>"; }).join("") + "</ul>";

  function answer(q) {
    var f = fold(q), M = me();
    if (!f || /^(aiuto|help|\?|comandi)\b|cosa (sai|puoi) fare|che (cosa )?fai/.test(f)) return Promise.resolve({ html: HELP, say: "Ecco cosa posso fare." });
    if (/^(grazie|ottimo|perfetto|bravo|brava)\b/.test(f)) return Promise.resolve({ html: "<p>" + pick(["Sempre a disposizione.", "È un piacere.", "Dovere. Torno a sorvegliare la città.", "Prego. Cerchi di non farsi riconoscere."]) + "</p>" });
    if (/^(ciao|ehi|hey|salve|buongiorno|buonasera|buonanotte|jarvis|sei li|ci sei)\b/.test(f) && f.length < 26) return status().then(function (s) { var t = greet() + " " + s; return { html: "<p>" + t + "</p>", say: t }; });
    if (/\b(tir[ao]|lancia|resist[io]|fortuna|ingaggio)\b/.test(f) && !/come funziona|cos'e|cosa e |spiega|cosa significa/.test(f)) return rollIntent(f);
    if (/tocca a me|mie giocate|miei turni|devo rispondere|il mio turno|le mie scene|chi aspetta/.test(f)) return scenesAns();
    if (/\b(online|connessi|collegati|chi c'e|chi ce)\b/.test(f)) return onlineAns();
    if (/\b(orologi|minacc|trama|pericol)/.test(f)) return Promise.resolve(clocksAns());
    if (/\b(raft|evas|taglia|taglie|ricercat)/.test(f)) return Promise.resolve(raftAns(f));
    if (/\b(che or[ae]|che ora|ora a new york|meteo|che tempo|tempo fa)\b/.test(f)) return Promise.resolve(timeAns());
    if (/\b(statistich|quanti utenti|quante schede|numeri del forum)/.test(f)) return statsAns();
    if (/\b(gener|inventa|dammi un|dammi una|crea un)/.test(f)) return Promise.resolve(genAns(f));
    if (/\b(revision|presentazion|ferm[ei]|staff)\b/.test(f) && M.admin) return staffAns().then(function (h) { return { html: h }; });
    if (/\b(ultim[ei]|novita|cosa succede|attivita|giocate recenti|recenti)\b/.test(f)) return recentAns(f);
    if (/\b(dov'e|dove si trova|dove sta|zona|mappa|portami)\b/.test(f)) return Promise.resolve(placeAns(f) || { html: "<p>Non trovo quella zona. Prova con il nome di un quartiere o di una sezione, per esempio Hell's Kitchen, Queens o Fuori dal pianeta.</p>" });
    if (/\b(liber[oa]|pres[oa]|disponibile|chi gioca|chi interpreta|scheda di|e occupat)/.test(f)) return charAns(q);
    if (/\b(archetip|vigilante|genio|colosso|mutante|mistico|agente|ombra|cosmico)\b/.test(f)) return Promise.resolve(houseAns(f));
    if (/\bmanuale|regolamento|compendio\b/.test(f)) return Promise.resolve({ html: "<p>Il " + link("/?pag=manuale", "Manuale") + " ha tutte le regole, il " + link("/?pag=compendio#archetipi", "Compendio") + " archetipi, poteri, fazioni, il Raft e le risorse. Se mi chiedi una regola precisa la cerco io, per esempio «come funziona la Fama?».</p>" });
    var rule = GLOSS.filter(function (g) { return g[0].test(f); })[0];
    if (rule || /come funziona|cos'e|cosa sono|cosa significa|spiega|regola/.test(f)) return ruleAns(q, rule);
    /* ultimo tentativo: un nome di zona, un evaso, un archetipo, un personaggio */
    var pl = placeAns(f); if (pl) return Promise.resolve(pl);
    var rf = raft().filter(function (r) { return f.indexOf(fold(r.n)) >= 0 || f.indexOf(fold(r.real)) >= 0; })[0]; if (rf) return Promise.resolve(raftAns(f));
    if (q.trim().split(/\s+/).length <= 3) return charAns(q, true);
    return Promise.resolve({ html: "<p>" + pick(["Temo di non aver capito.", "Questa mi sfugge.", "Non ho un protocollo per questa richiesta."]) + " Prova con «aiuto» per vedere cosa so fare.</p>" });
  }

  function rollIntent(f) {
    var kind = /resist/.test(f) ? "resisti" : /fortuna/.test(f) ? "fortuna" : /ingaggio/.test(f) ? "ingaggio" : "tira";
    var nm = f.match(/(\d)\s*d\b/) || f.match(/\b(\d)\b/), n = nm ? Math.min(6, +nm[1]) : null;
    var act = ACTS.filter(function (a) { return f.indexOf(fold(a)) >= 0; })[0];
    var at = ATTR.filter(function (a) { return f.indexOf(a[0]) >= 0; })[0];
    var pos = POS.filter(function (p) { return f.indexOf(p) >= 0; })[0], eff = EFF.filter(function (e) { return f.indexOf(e) >= 0; })[0];
    if (kind === "tira" && (!act || n == null)) { UI.openRoll({ kind: "tira", act: act, n: n, pos: pos, eff: eff }); return Promise.resolve({ html: "<p>Ti ho aperto il pannello dei tiri" + (act ? " su <b>" + esc(act) + "</b>" : "") + ". Mancano " + [!act && "l'azione", n == null && "il numero di dadi"].filter(Boolean).join(" e ") + ".</p>" }); }
    if (kind === "resisti" && n == null) { UI.openRoll({ kind: "resisti", attr: at && at[1] }); return Promise.resolve({ html: "<p>Ti ho aperto il pannello dei tiri: scegli l'attributo e quanti dadi hai.</p>" }); }
    var label = kind === "tira" ? act : kind === "resisti" ? (at ? at[1] : "") : "";
    var r = rollLocal(kind, n == null ? 2 : n, label, kind === "tira" ? (pos || "rischiosa") : "", kind === "tira" ? (eff || "standard") : "");
    return Promise.resolve({ html: rollCard(r) + '<div class="jv-row"><button type="button" data-jv-code="' + esc(rollCode(r)) + '">' + (postBox() ? "Inserisci nel post" : "Copia il codice") + "</button></div>", say: r.out + (r.hint ? ": " + r.hint : "") });
  }
  function scenesAns() {
    if (!me().mid) return Promise.resolve({ html: "<p>Per sapere dove tocca a te devi essere collegato.</p>" });
    return myScenes(true).then(function (sc) {
      if (!sc || !sc.length) return { html: "<p>Non ti trovo in nessuna giocata attiva. Le " + link("/?act=Search&CODE=getactive", "discussioni attive") + " sono qui, se vuoi entrare in una scena.</p>", say: "Non ti trovo in nessuna giocata attiva." };
      var w = sc.filter(function (x) { return x.waiting; }), d = sc.filter(function (x) { return !x.waiting; });
      var li = function (t, hot) { var days = t.when ? Math.floor((Date.now() - t.when) / 864e5) : 0; return "<li><span>" + link("/?t=" + t.tid + "&view=getlastpost", t.title) + "<small>" + esc(t.where) + " · ultimo: " + esc(t.who) + ", " + esc(ago(t.when)) + "</small></span>" + (hot ? '<span class="n' + (days >= 3 ? " hot" : "") + '">' + (days >= 3 ? "oltre 72 h" : "tocca a te") + "</span>" : '<span class="n">aspetti</span>') + "</li>"; };
      var h = "<p>" + (w.length ? "Tocca a te in <b>" + plural(w.length, "giocata", "giocate") + "</b>." : "Nessuna giocata ti sta aspettando.") + (d.length ? " In " + plural(d.length, "altra", "altre") + " hai scritto per ultimo." : "") + '</p><ul class="jv-ls">' + w.map(function (t) { return li(t, 1); }).join("") + d.map(function (t) { return li(t, 0); }).join("") + "</ul>";
      UI.badge(w.length);
      return { html: h, say: w.length ? "Tocca a te in " + plural(w.length, "giocata", "giocate") + "." : "Nessuna giocata ti sta aspettando." };
    });
  }
  function onlineAns() {
    return index().then(function (ix) {
      if (!ix.online.length) return { html: "<p>Non vedo nessuno online. " + esc(ix.legend) + "</p>" };
      return { html: "<p>Online adesso: <b>" + ix.online.length + "</b>. " + esc(ix.legend) + '</p><ul class="jv-ls">' + ix.online.map(function (u) { return "<li><span>" + link(u.href || "#", u.nick) + "<small>" + esc(u.title) + "</small></span></li>"; }).join("") + "</ul>", say: "Online ci sono " + ix.online.map(function (u) { return u.nick; }).join(", ") + "." };
    });
  }
  function zoneMatch(f) {
    var N = names(), best = null;
    Object.keys(N).forEach(function (id) {
      var n = fold(N[id]); if (!n) return;
      var parts = n.split(/ e | · |, /).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 3; });
      parts.concat([n]).forEach(function (p) { if (f.indexOf(p) >= 0 && (!best || p.length > best.len)) best = { id: id, name: N[id], len: p.length }; });
    });
    return best;
  }
  function placeAns(f) {
    var z = zoneMatch(f); if (!z) return null;
    var pl = (P().PLACES || {})[z.id], desc = pl && pl[2];
    return { html: "<p><b>" + esc(z.name) + "</b>" + (desc ? ": " + esc(desc) : ".") + " " + link("/?f=" + z.id, "Apri la sezione") + "</p>", say: z.name };
  }
  function recentAns(f) {
    var z = zoneMatch(f), G = gameFids();
    return active().then(function (list) {
      var l = list.filter(function (t) { return z ? t.fid === z.id || fold(t.where).indexOf(fold(z.name)) >= 0 : G[t.fid]; }).slice(0, 7);
      if (!l.length) return { html: "<p>" + (z ? "A " + esc(z.name) + " non si muove niente, per ora. " + link("/?f=" + z.id, "Apri una giocata") + "." : "Nessuna giocata recente.") + "</p>" };
      return { html: "<p>" + (z ? "Le ultime a <b>" + esc(z.name) + "</b>:" : "Le ultime giocate:") + '</p><ul class="jv-ls">' + l.map(function (t) { return "<li><span>" + link("/?t=" + t.tid + "&view=getlastpost", t.title) + "<small>" + esc(t.where) + " · " + esc(t.who) + ", " + esc(ago(t.when)) + "</small></span></li>"; }).join("") + "</ul>" };
    });
  }
  function clocksAns() {
    var c = clocks();
    if (!c.length) return { html: "<p>Nessun orologio aperto, per ora. La città dorme. Più o meno.</p>" };
    return { html: "<p>Gli orologi della città. Avanzano ogni lunedì se nessuno li ferma.</p>" + c.map(function (k) { return '<div class="jv-clk">' + clockSvg(k.n, k.f) + "<div><b>" + esc(k.title) + "</b><small>" + esc(k.fac || "") + "</small></div></div>"; }).join("") + "<p>" + link("/?f=65123651", "Bacheca delle Allerte") + "</p>", say: "Ci sono " + c.length + " minacce aperte. La più vicina è " + c.slice().sort(function (a, b) { return b.f / b.n - a.f / a.n; })[0].title + "." };
  }
  function raftAns(f) {
    var R = raft(), one = R.filter(function (r) { return f.indexOf(fold(r.n)) >= 0 || (r.real && f.indexOf(fold(r.real)) >= 0); })[0];
    if (one) return { html: "<p><b>" + esc(one.n) + "</b>" + (one.real ? " (" + esc(one.real) + ")" : "") + ": " + (one.run ? "ancora libero" : "ripreso") + ", livello " + esc(one.lv) + ", taglia " + esc(one.bounty || "—") + ".</p>" + (one.note ? "<p>" + esc(one.note) + "</p>" : ""), say: one.n + ": " + (one.run ? "ancora libero" : "ripreso") + "." };
    var run = R.filter(function (r) { return r.run; });
    return { html: "<p>Dal Raft sono evasi in " + R.length + ", <b>" + run.length + " ancora liberi</b>.</p><ul class=\"jv-ls\">" + R.map(function (r) { return "<li><span>" + esc(r.n) + "<small>" + esc(r.real || "") + "</small></span><span class=\"n" + (r.run ? " hot" : "") + "\">" + (r.run ? esc(r.bounty || "libero") : "ripreso") + "</span></li>"; }).join("") + "</ul><p>" + link("/?pag=compendio#ricercati", "I Dodici del Raft nel Compendio") + "</p>", say: run.length + " evasi sono ancora liberi." };
  }
  function timeAns() {
    var w = P().WX, o = ordinanza(), d = fmt({ weekday: "long", day: "numeric", month: "long" });
    var t = "A New York sono le <b>" + nyTime() + "</b> di " + esc(d) + (w ? ", " + esc(w.t) + "° e " + esc(w.w) : "") + ".";
    return { html: "<p>" + t + "</p>" + (o ? "<p>All'Ordinanza 77 mancano " + plural(o.g, "giorno", "giorni") + " e " + plural(o.h, "ora", "ore") + ".</p>" : "<p>L'Ordinanza 77 è in vigore.</p>"), say: t.replace(/<[^>]+>/g, "") };
  }
  function statsAns() {
    return index().then(function (ix) {
      var t = 0, r = 0, ap = (P().S || {}).approvate; ix.sections.forEach(function (s) { t += s.topics; r += s.replies; });
      var sh = ix.sections.filter(function (s) { return s.id === String(ap); })[0];
      return { html: "<ul class=\"jv-ls\"><li><span>Discussioni</span><span class=\"n\">" + t + "</span></li><li><span>Risposte</span><span class=\"n\">" + r + "</span></li>" + (sh ? "<li><span>Schede approvate</span><span class=\"n\">" + sh.topics + "</span></li>" : "") + "<li><span>Online adesso</span><span class=\"n\">" + ix.online.length + "</span></li></ul>" };
    });
  }
  function genAns(f) {
    var k = /titol|bugle|giornal/.test(f) ? "bugle" : /complicaz|imprevist/.test(f) ? "comp" : /avvistament|segnalaz/.test(f) ? "seen" : "png";
    var h = gen[k](); return { html: "<p>" + h + "</p>", say: h.replace(/<[^>]+>/g, " ") };
  }
  function houseAns(f) {
    var H = houses(), one = H.filter(function (h) { return f.indexOf(fold(h.n)) >= 0 || f.indexOf(h.k) >= 0; })[0];
    if (one) return { html: "<p><b>" + esc(one.n) + "</b>: " + esc(one.v) + "</p>" + (one.az ? "<p><small>Punti iniziali: " + esc(one.az.replace(/●/g, "").replace(/\s+,/g, ",")) + "</small></p>" : "") + "<p>" + link("/?pag=compendio#archetipi", "Tutti gli archetipi") + "</p>", say: one.n + ". " + one.v };
    return { html: "<p>Gli archetipi sono otto: non classi, ma il modo in cui il personaggio risolve i problemi.</p><ul class=\"jv-ls\">" + H.map(function (h) { return "<li><span><b>" + esc(h.n) + "</b><small>" + esc(h.m || "") + "</small></span></li>"; }).join("") + "</ul>" };
  }
  function ruleAns(q, rule) {
    var head = rule ? "<p><b>" + rule[1] + "</b>. " + rule[2] + "</p>" : "";
    return searchManual(q).then(function (hits) {
      var more = hits.length ? "<p>Nel " + link("/?pag=manuale", "Manuale") + ":</p><ul class=\"jv-ls\">" + hits.map(function (h) { var p = h.p.length > 220 ? h.p.slice(0, 220).replace(/\s\S*$/, "") + "…" : h.p; return "<li><span>" + link("/?t=" + h.tid, h.title) + "<small>" + esc(p) + "</small></span></li>"; }).join("") + "</ul>" : "";
      if (!head && !more) return { html: "<p>Non trovo niente su questo nel Manuale. Prova con una parola chiave, per esempio stress, posizione, Fama o Ordinanza.</p>" };
      return { html: head + more, say: rule ? rule[1] + ". " + rule[2].replace(/<[^>]+>/g, "") : "Ecco cosa dice il manuale." };
    }, function () { return { html: head || "<p>Il Manuale non risponde. Riprova tra poco.</p>" }; });
  }
  function charAns(q, soft) {
    var S = P().S || {}, ids = [S.approvate, S.revisione, S.prestavolti].filter(Boolean);
    var f = fold(q).replace(/\b(e|è|libero|libera|preso|presa|disponibile|chi gioca|chi interpreta|scheda di|occupato|occupata|il|la|lo|jarvis)\b/g, " ").replace(/[?!.]/g, " ").replace(/\s+/g, " ").trim();
    if (f.length < 3) return Promise.resolve({ html: "<p>Di quale personaggio parli?</p>" });
    return Promise.all(ids.map(function (id) { return sectionTopics(id).then(function (l) { return l.map(function (t) { t.sec = id; return t; }); }, function () { return []; }); })).then(function (all) {
      var hit = [].concat.apply([], all).filter(function (t) { return fold(t.title + " " + t.desc).indexOf(f) >= 0; });
      if (!hit.length) return soft ? { html: "<p>Non ho capito, e non trovo neppure un personaggio con quel nome. Prova con «aiuto».</p>" } : { html: "<p><b>" + esc(cap(f)) + "</b> non ha una scheda: per quanto ne so è <b>libero</b>. Puoi prenotare il volto e scrivere la scheda nel " + link("/?f=" + (S.schedario || "65112874"), "Registro") + ".</p>", say: cap(f) + " è libero." };
      var lab = function (t) { return String(t.sec) === String(S.approvate) ? "scheda approvata" : String(t.sec) === String(S.revisione) ? "scheda in revisione" : "prenotato"; };
      return { html: "<ul class=\"jv-ls\">" + hit.slice(0, 5).map(function (t) { return "<li><span>" + link("/?t=" + t.tid, t.title) + "<small>" + esc(lab(t)) + " · " + esc(t.starter) + "</small></span></li>"; }).join("") + "</ul>", say: hit[0].title + ": " + lab(hit[0]) + "." };
    });
  }
  function staffAns() {
    var S = P().S || {}, G = gameFids();
    return Promise.all([
      S.revisione ? sectionTopics(S.revisione).catch(function () { return []; }) : [],
      S.presentazioni ? sectionTopics(S.presentazioni).catch(function () { return []; }) : [],
      active().catch(function () { return []; })
    ]).then(function (r) {
      var rev = r[0], pres = r[1].filter(function (t) { return t.replies === 0; }), stale = r[2].filter(function (t) { return G[t.fid] && t.when && Date.now() - t.when > 72 * 36e5 && !/archivio|chius/i.test(t.where); });
      var blk = function (title, list, empty, fn) { return '<p class="jv-k">' + title + " · " + list.length + "</p>" + (list.length ? '<ul class="jv-ls">' + list.slice(0, 8).map(fn).join("") + "</ul>" : '<p class="jv-empty">' + empty + "</p>"); };
      return blk("Schede in revisione", rev, "Nessuna scheda da controllare.", function (t) { return "<li><span>" + link("/?t=" + t.tid, t.title) + "<small>" + esc(t.starter) + ", " + esc(ago(t.when)) + "</small></span></li>"; }) +
        blk("Presentazioni senza risposta", pres, "Tutti hanno ricevuto un benvenuto.", function (t) { return "<li><span>" + link("/?t=" + t.tid, t.title) + "<small>" + esc(t.starter) + "</small></span></li>"; }) +
        blk("Giocate ferme da oltre 72 ore", stale, "Nessuna giocata ferma.", function (t) { return "<li><span>" + link("/?t=" + t.tid + "&view=getlastpost", t.title) + "<small>" + esc(t.where) + " · ultimo " + esc(t.who) + "</small></span><span class=\"n hot\">" + esc(ago(t.when)) + "</span></li>"; });
    });
  }
  function postBox() { return $('textarea[name="Post"]') || $("textarea#Post") || $("form[name=REPLIER] textarea"); }
  function putCode(code) {
    var t = postBox();
    if (t) {
      var s = t.selectionStart != null ? t.selectionStart : t.value.length, e = t.selectionEnd != null ? t.selectionEnd : s;
      if (D.activeElement !== t && !t._jvTouched) { s = e = t.value.length; }
      var pre = t.value.slice(0, s), ins = (pre && !/\n$/.test(pre) ? "\n" : "") + code + "\n";
      t.value = pre + ins + t.value.slice(e); t.focus(); t.selectionStart = t.selectionEnd = s + ins.length;
      t.dispatchEvent(new Event("input", { bubbles: true }));
      toast("Codice inserito nel post"); return;
    }
    (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { toast("Codice copiato: incollalo nel post"); }, function () { toast(code); });
  }
  function toast(t) {
    var el = $(".jv-toast") || D.body.appendChild(Object.assign(D.createElement("div"), { className: "jv-toast", role: "status" }));
    el.textContent = t; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove("on"); }, 2400);
  }

    /* =================== l'interfaccia =================== */
  var ICO = {
    glyph: '<svg class="jv-glyph pls-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
  };
  var CHIPS = ["Tocca a me?", "Chi è online?", "Ultime giocate", "Minacce", "Evasi del Raft", "Tira Colpire 2 rischiosa", "Come funziona lo stress?", "Wolverine è libero?", "Che ore sono a New York?", "Genera un PNG", "Aiuto"];
  var UI = {};
  (function () {
    var el, log, inp, tab = "chat", open = false, voice = false, R = { kind: "tira", act: "Colpire", attr: "Corpo", n: 2, pos: "rischiosa", eff: "standard", x: {} };
    try { voice = localStorage.getItem("jv-voice") === "1"; } catch (e) {}
    var LOGK = function () { return "jv-log-" + (me().mid || "ospite"); };

    function build() {
      var M = me();
      el = D.createElement("aside");
      el.className = "jv"; el.id = "jv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "J.A.R.V.I.S., l'assistente di The Pulse");
      el.innerHTML =
        '<header class="jv-h"><svg class="jv-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="rgba(255,43,43,.2)" stroke-width="1"/><circle class="r1" cx="24" cy="24" r="17" stroke="#ff2b2b" stroke-width="2.2" stroke-dasharray="72 35"/><circle class="r2" cx="24" cy="24" r="11.5" stroke="rgba(255,255,255,.55)" stroke-width="1.4" stroke-dasharray="9 5"/><circle cx="24" cy="24" r="4.5" fill="#ff2b2b"/></svg>' +
        '<div class="jv-id"><b>J.A.R.V.I.S.</b><small><i></i><span data-jv-st>In linea</span></small></div>' +
        '<button type="button" class="jv-ic" data-jv-voice aria-pressed="' + voice + '" aria-label="Risposte a voce" title="Risposte a voce">' + ICO.vol + "</button>" +
        '<button type="button" class="jv-ic" data-jv-close aria-label="Chiudi Jarvis" title="Chiudi (Esc)">' + ICO.x + "</button></header>" +
        '<nav class="jv-tabs" role="tablist" aria-label="Sezioni di Jarvis">' +
        [["chat", "Chiedi"], ["roll", "Tiri"], ["radar", "Radar"], ["tools", "Strumenti"]].concat(M.admin ? [["staff", "Staff"]] : []).map(function (t, i) { return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + !i + '">' + t[1] + (t[0] === "staff" ? "<em data-jv-sn></em>" : "") + "</button>"; }).join("") + "</nav>" +
        '<section class="jv-pn jv-chat" data-p="chat" role="tabpanel"><div class="jv-log" aria-live="polite"></div></section>' +
        '<div class="jv-chips" data-pf="chat">' + CHIPS.map(function (c) { return '<button type="button">' + esc(c) + "</button>"; }).join("") + "</div>" +
        '<form class="jv-in" data-pf="chat"><input type="text" aria-label="Scrivi a Jarvis" placeholder="Chiedi a Jarvis…" autocomplete="off" maxlength="200">' +
        ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="jv-ic mic" aria-label="Parla con Jarvis" title="Parla">' + ICO.mic + "</button>" : "") +
        '<button type="submit" class="jv-ic send" aria-label="Invia">' + ICO.send + "</button></form>" +
        '<section class="jv-pn" data-p="roll" role="tabpanel" hidden><div class="jv-pad">' + rollForm() + "</div></section>" +
        '<section class="jv-pn" data-p="radar" role="tabpanel" hidden><div class="jv-pad" data-jv-radar></div></section>' +
        '<section class="jv-pn" data-p="tools" role="tabpanel" hidden><div class="jv-pad" data-jv-tools></div></section>' +
        (M.admin ? '<section class="jv-pn" data-p="staff" role="tabpanel" hidden><div class="jv-pad" data-jv-staff></div></section>' : "");
      D.body.appendChild(el);
      log = $(".jv-log", el); inp = $(".jv-in input", el);
      /* eventi */
      $("[data-jv-close]", el).addEventListener("click", function () { UI.close(); });
      $("[data-jv-voice]", el).addEventListener("click", function () { voice = !voice; this.setAttribute("aria-pressed", voice); try { localStorage.setItem("jv-voice", voice ? "1" : "0"); } catch (e) {} if (voice) speak("Voce attivata."); else if (window.speechSynthesis) speechSynthesis.cancel(); });
      $$(".jv-tabs button", el).forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.t); }); });
      $(".jv-in", el).addEventListener("submit", function (e) { e.preventDefault(); ask(inp.value); });
      $$(".jv-chips button", el).forEach(function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });
      var mic = $(".jv-in .mic", el); if (mic) mic.addEventListener("click", listen);
      el.addEventListener("click", function (e) {
        var c = e.target.closest("[data-jv-code]"); if (c) { putCode(c.getAttribute("data-jv-code")); return; }
        var a = e.target.closest("a[data-jv-go]"); if (a) { try { sessionStorage.setItem("jv-reopen", tab); } catch (x) {} }
      });
      bindRoll(); restore();
    }

    /* ---------- conversazione ---------- */
    function add(who, html, keep) {
      var m = D.createElement("div"); m.className = "jv-m " + who; m.innerHTML = html;
      log.appendChild(m); scrollEnd();
      if (keep !== false) save();
      return m;
    }
    function scrollEnd() { var p = log.parentNode; requestAnimationFrame(function () { p.scrollTop = p.scrollHeight; }); }
    function save() { try { var h = $$(".jv-m", log).slice(-30).map(function (m) { return [m.classList.contains("u") ? "u" : "j", m.innerHTML.replace(/ roll"/g, '"')]; }); sessionStorage.setItem(LOGK(), JSON.stringify(h)); } catch (e) {} }
    function restore() { try { (JSON.parse(sessionStorage.getItem(LOGK()) || "[]") || []).forEach(function (x) { add(x[0], x[1], false); }); } catch (e) {} }
    function ask(q) {
      q = String(q || "").trim(); if (!q) return;
      inp.value = ""; if (tab !== "chat") show("chat");
      add("u", esc(q));
      var w = add("j", '<span class="jv-typing" aria-label="Jarvis sta pensando"><i></i><i></i><i></i></span>', false);
      el.classList.add("busy");
      var t0 = Date.now();
      answer(q).then(function (r) { return r; }, function () { return { html: "<p>Il forum non risponde. Riprova tra un momento.</p>" }; }).then(function (r) {
        setTimeout(function () { w.innerHTML = r.html; el.classList.remove("busy"); save(); scrollEnd(); if (r.say) speak(r.say); }, Math.max(0, 450 - (Date.now() - t0)));
      });
    }
    function hello() {
      if ($(".jv-m", log)) return;
      var w = add("j", '<span class="jv-typing"><i></i><i></i><i></i></span>', false);
      el.classList.add("busy");
      status().then(function (s) {
        var t = greet() + " " + s;
        w.innerHTML = "<p>" + t + "</p><p>Chiedimi quello che ti serve, oppure scrivi «aiuto».</p><small class=\"t\">J.A.R.V.I.S. · " + esc(nyTime()) + " a New York</small>";
        el.classList.remove("busy"); save(); speak(t.replace(/<[^>]+>/g, ""));
      }, function () { w.innerHTML = "<p>" + greet() + " Sono in linea.</p>"; el.classList.remove("busy"); });
    }

    /* ---------- voce ---------- */
    function speak(t) {
      if (!voice || !t || !window.speechSynthesis) return;
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400)); u.lang = "it-IT"; u.rate = 1.04; u.pitch = .92;
        var vs = speechSynthesis.getVoices().filter(function (v) { return /^it/i.test(v.lang); });
        u.voice = vs.filter(function (v) { return /luca|cosimo|diego|giorgio|male|uomo/i.test(v.name); })[0] || vs[0] || null;
        speechSynthesis.speak(u);
      } catch (e) {}
    }
    UI.speak = speak;
    function listen() {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, b = this; if (!SR) return;
      var r = new SR(); r.lang = "it-IT"; r.interimResults = false; r.maxAlternatives = 1;
      b.classList.add("rec"); inp.placeholder = "Ti ascolto…";
      r.onresult = function (e) { var t = e.results[0][0].transcript; ask(t.replace(/^jarvis[, ]*/i, "")); };
      r.onend = r.onerror = function () { b.classList.remove("rec"); inp.placeholder = "Chiedi a Jarvis…"; };
      try { r.start(); } catch (e) { b.classList.remove("rec"); }
    }

    /* ---------- tiri ---------- */
    function rollForm() {
      var seg = function (k, vals, labs) { return '<div class="jv-seg" data-r="' + k + '">' + vals.map(function (v, i) { return '<button type="button" data-v="' + v + '">' + (labs ? labs[i] : cap(v)) + "</button>"; }).join("") + "</div>"; };
      return '<p class="jv-k">Tipo di tiro</p>' + seg("kind", ["tira", "resisti", "fortuna", "ingaggio"], ["Azione", "Resistenza", "Fortuna", "Ingaggio"]) +
        '<div data-show="tira"><p class="jv-k">Azione</p><div class="jv-acts">' + ATTR.map(function (a) { return "<div><p>" + a[1] + "</p>" + a[2].map(function (x) { return '<button type="button" data-act="' + x + '">' + x + "</button>"; }).join("") + "</div>"; }).join("") + "</div></div>" +
        '<div data-show="resisti"><p class="jv-k">Attributo</p>' + seg("attr", ["Corpo", "Ingegno", "Cuore"]) + "</div>" +
        '<p class="jv-k" data-jv-nk>Punti nell\'azione</p><div class="jv-step"><button type="button" data-n="-1" aria-label="Un dado in meno">−</button><b data-jv-n aria-live="polite">2</b><button type="button" data-n="1" aria-label="Un dado in più">+</button></div>' +
        '<div data-show="tira"><p class="jv-k">Posizione</p>' + seg("pos", POS) + '<p class="jv-k">Effetto</p>' + seg("eff", ["limitato", "standard", "grande"]) +
        '<p class="jv-k">Extra</p><div class="jv-xs">' + [["spinta", "Spingersi", "+1d · 2 stress"], ["aiuto", "Aiuto di un compagno", "+1d · 1 stress a lui"], ["patto", "Patto col diavolo", "+1d · una complicazione"], ["potere", "Potere al massimo", "+1 effetto · 1 stress"]].map(function (x) { return '<label class="jv-x"><input type="checkbox" data-x="' + x[0] + '"><span>' + x[1] + "</span><small>" + x[2] + "</small></label>"; }).join("") + "</div></div>" +
        '<p class="jv-k">Nota</p><input class="jv-note" type="text" maxlength="90" placeholder="Cosa provi a fare (facoltativo)">' +
        '<button type="button" class="jv-go">Tira</button><p class="jv-sum" data-jv-sum></p><div data-jv-out aria-live="polite"></div>';
    }
    function spec() {
      var x = R.x, n = R.n, eff = R.eff, cost = 0, notes = [];
      if (R.kind === "tira") {
        if (x.spinta) { n++; cost += 2; } if (x.aiuto) { n++; notes.push("1 stress al compagno"); } if (x.patto) { n++; notes.push("una complicazione accettata"); }
        if (x.potere) { cost += 1; eff = EFF[Math.min(EFF.length - 1, EFF.indexOf(eff) + 1)]; }
      }
      n = Math.min(6, n);
      var o = { kind: R.kind, n: n, label: R.kind === "tira" ? R.act : R.kind === "resisti" ? R.attr : "", pos: R.kind === "tira" ? R.pos : "", eff: R.kind === "tira" ? eff : "" };
      o.code = rollCode(o); o.cost = (cost ? "Costo: " + cost + " stress" : "") + (notes.length ? (cost ? ", " : "") + notes.join(", ") : "");
      return o;
    }
    function syncRoll() {
      var f = $('[data-p="roll"]', el);
      $$("[data-r]", f).forEach(function (g) { var k = g.dataset.r; $$("button", g).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === R[k]); }); });
      $$("[data-act]", f).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.act === R.act); });
      $$("[data-show]", f).forEach(function (s) { s.hidden = s.dataset.show !== R.kind; });
      $$("[data-x]", f).forEach(function (c) { c.checked = !!R.x[c.dataset.x]; });
      $("[data-jv-n]", f).textContent = R.n;
      $("[data-jv-nk]", f).textContent = R.kind === "tira" ? "Punti nell'azione" : R.kind === "resisti" ? "Valore dell'attributo" : "Dadi";
      var s = spec(); $("[data-jv-sum]", f).textContent = s.code + (s.cost ? " · " + s.cost : "");
    }
    function bindRoll() {
      var f = $('[data-p="roll"]', el);
      f.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.parentNode.dataset && b.parentNode.dataset.r) { R[b.parentNode.dataset.r] = b.dataset.v; syncRoll(); }
        else if (b.dataset.act) { R.act = b.dataset.act; syncRoll(); }
        else if (b.dataset.n) { R.n = Math.max(0, Math.min(5, R.n + +b.dataset.n)); syncRoll(); }
        else if (b.classList.contains("jv-go") || b.hasAttribute("data-jv-again")) doRoll();
      });
      f.addEventListener("change", function (e) { if (e.target.dataset.x) { R.x[e.target.dataset.x] = e.target.checked; syncRoll(); } });
      syncRoll();
    }
    function doRoll() {
      var f = $('[data-p="roll"]', el), s = spec(), note = $(".jv-note", f).value.trim();
      var r = rollLocal(s.kind, s.n, s.label, s.pos, s.eff);
      var out = $("[data-jv-out]", f);
      out.innerHTML = rollCard(r, { note: note, cost: s.cost }) + '<div class="jv-row"><button type="button" data-jv-code="' + esc(s.code) + '">' + (postBox() ? "Inserisci nel post" : "Copia il codice") + '</button><button type="button" data-jv-again>Ritira la prova</button></div>';
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
      speak(r.out + (r.hint ? ": " + r.hint : ""));
    }
    UI.ask = function (q) { if (!open) UI.open("chat"); ask(q); };
    UI.openRoll = function (o) {
      if (o.kind) R.kind = o.kind; if (o.act) R.act = o.act; if (o.attr) R.attr = o.attr; if (o.n != null) R.n = Math.min(5, o.n); if (o.pos) R.pos = o.pos; if (o.eff) R.eff = o.eff;
      syncRoll(); setTimeout(function () { show("roll"); }, 700);
    };

    /* ---------- radar ---------- */
    function radar() {
      var box = $("[data-jv-radar]", el), o = ordinanza(), w = P().WX;
      box.innerHTML = '<div class="jv-big"><div><small>Ordinanza 77</small><b>' + (o ? o.g + " giorni" : "In vigore") + "</b>" + (o ? "<small>e " + plural(o.h, "ora", "ore") + "</small>" : "") + '</div><div class="r"><small>New York</small><b>' + nyTime() + "</b><small>" + (w ? esc(w.t) + "° · " + esc(w.w) : "") + "</small></div></div>" +
        '<p class="jv-k">Minacce</p>' + (clocks().length ? clocks().map(function (k) { return '<div class="jv-clk">' + clockSvg(k.n, k.f) + "<div><b>" + esc(k.title) + "</b><small>" + esc(k.fac || "") + "</small></div></div>"; }).join("") : '<p class="jv-empty">Nessun orologio aperto.</p>') +
        '<p class="jv-k">Evasi del Raft</p><div class="jv-raft">' + raft().map(function (r) { return '<div class="' + (r.run ? "" : "no") + '"><b>' + esc(r.n) + "</b><small>" + (r.run ? "<em>" + esc(r.bounty || "libero") + "</em> · liv. " + esc(r.lv) : "ripreso") + "</small></div>"; }).join("") + "</div>" +
        '<p class="jv-k">Online adesso</p><div class="jv-on" data-jv-on><span class="jv-typing"><i></i><i></i><i></i></span></div>' +
        '<p class="jv-k">Ultimi avvistamenti</p><div data-jv-seen><span class="jv-typing"><i></i><i></i><i></i></span></div>';
      index().then(function (ix) { $("[data-jv-on]", box).innerHTML = ix.online.length ? ix.online.map(function (u) { return link(u.href || "#", u.nick); }).join("") : '<span class="jv-empty">Nessuno visibile.</span>'; }, function () { $("[data-jv-on]", box).textContent = "Non disponibile."; });
      var G = gameFids();
      active().then(function (l) { l = l.filter(function (t) { return G[t.fid] && !/archivio|chius/i.test(t.where); }).slice(0, 5); $("[data-jv-seen]", box).innerHTML = l.length ? '<ul class="jv-ls">' + l.map(function (t) { return "<li><span>" + link("/?t=" + t.tid + "&view=getlastpost", t.title) + "<small>" + esc(t.where) + " · " + esc(ago(t.when)) + "</small></span></li>"; }).join("") + "</ul>" : '<p class="jv-empty">La città è tranquilla. Troppo.</p>'; }, function () { $("[data-jv-seen]", box).textContent = "Non disponibile."; });
    }

    /* ---------- strumenti ---------- */
    function tools() {
      var box = $("[data-jv-tools]", el);
      if (!box.firstChild) {
        box.innerHTML = '<p class="jv-k">Spunti per giocare</p>' + [["png", "Un PNG"], ["bugle", "Un titolo del Bugle"], ["comp", "Una complicazione"], ["seen", "Un avvistamento"]].map(function (g) { return '<div class="jv-gen" data-g="' + g[0] + '"><header><b>' + g[1] + '</b><button type="button">Genera</button></header><p></p></div>'; }).join("") +
          '<p class="jv-k">Orologio per il post</p><div class="jv-gen"><input class="jv-note" data-jv-cl type="text" maxlength="40" placeholder="Nome, per esempio Le guardie"><div class="jv-row" style="align-items:center"><div class="jv-seg" data-jv-cs>' + [4, 6, 8].map(function (n, i) { return '<button type="button" data-v="' + n + '" aria-pressed="' + (i === 1) + '">' + n + " spicchi</button>"; }).join("") + '</div></div><div class="jv-row" style="align-items:center"><div class="jv-step"><button type="button" data-cf="-1" aria-label="Uno spicchio in meno">−</button><b data-jv-cf>0</b><button type="button" data-cf="1" aria-label="Uno spicchio in più">+</button></div><button type="button" data-jv-clk>Inserisci l\'orologio</button></div></div>' +
          '<p class="jv-k">Il tuo post</p><div data-jv-post></div>';
        box.addEventListener("click", function (e) {
          var g = e.target.closest(".jv-gen[data-g] header button"); if (g) { var c = g.closest(".jv-gen"); $("p", c).innerHTML = gen[c.dataset.g](); return; }
          var s = e.target.closest("[data-jv-cs] button"); if (s) { $$("[data-jv-cs] button", box).forEach(function (b) { b.setAttribute("aria-pressed", b === s); }); clampClock(); return; }
          var cf = e.target.closest("[data-cf]"); if (cf) { var b = $("[data-jv-cf]", box); b.textContent = Math.max(0, +b.textContent + +cf.dataset.cf); clampClock(); return; }
          if (e.target.closest("[data-jv-clk]")) { var n = +$("[data-jv-cs] [aria-pressed=true]", box).dataset.v, fl = +$("[data-jv-cf]", box).textContent, l = $("[data-jv-cl]", box).value.trim().replace(/[\[\]]/g, ""); putCode("[orologio " + fl + "/" + n + (l ? " " + l : "") + "]"); }
        });
      }
      postCheck();
    }
    function clampClock() { var box = $("[data-jv-tools]", el), n = +$("[data-jv-cs] [aria-pressed=true]", box).dataset.v, b = $("[data-jv-cf]", box); b.textContent = Math.min(n, +b.textContent); }
    var pcBound = false;
    function postCheck() {
      var box = $("[data-jv-post]", el), t = postBox();
      if (!t) { box.innerHTML = '<p class="jv-empty">Quando scrivi una risposta, qui vedi caratteri, parole e i codici dei tiri che hai inserito.</p>'; return; }
      var draw = function () {
        var v = t.value, chars = v.length, words = (v.trim().match(/\S+/g) || []).length, rolls = (v.match(/\[\s*(tira|resisti|fortuna|ingaggio)\s+\d\s*d/gi) || []).length, cl = (v.match(/\[\s*orologio\s+\d/gi) || []).length;
        box.innerHTML = '<div class="jv-meter"><div><b>' + chars + "</b><small>caratteri</small></div><div><b>" + words + "</b><small>parole</small></div><div><b>" + Math.max(1, Math.round(words / 200)) + "′</b><small>lettura</small></div></div>" +
          '<p class="jv-sum">' + (rolls ? plural(rolls, "tiro", "tiri") : "Nessun tiro") + " · " + (cl ? plural(cl, "orologio", "orologi") : "nessun orologio") + (words && words < 80 ? " · un po' corto per un turno di gioco" : "") + "</p>";
      };
      draw(); if (!pcBound) { ["keyup", "click", "focus"].forEach(function (ev) { t.addEventListener(ev, function () { t._jvTouched = true; }); }); t.addEventListener("input", function () { if (open && tab === "tools") draw(); }); pcBound = true; }
    }

    /* ---------- staff ---------- */
    function staff() {
      var box = $("[data-jv-staff]", el); if (!box) return;
      box.innerHTML = '<span class="jv-typing"><i></i><i></i><i></i></span>';
      staffAns().then(function (h) { box.innerHTML = h + '<p class="jv-k">Turno di città</p><p class="jv-empty">Ogni lunedì gli orologi attivi avanzano di 1. Sono ' + clocks().length + " quelli aperti.</p>"; var n = $$(".jv-k", box).reduce(function (a, k) { var m = k.textContent.match(/·\s*(\d+)/); return a + (m ? +m[1] : 0); }, 0); var em = $("[data-jv-sn]", el); if (em) em.textContent = n || ""; }, function () { box.innerHTML = '<p class="jv-empty">Non riesco a leggere le sezioni dello staff.</p>'; });
    }

    /* ---------- apri, chiudi, schede ---------- */
    function show(t) {
      tab = t;
      $$(".jv-tabs button", el).forEach(function (b) { b.setAttribute("aria-selected", b.dataset.t === t); });
      $$(".jv-pn", el).forEach(function (p) { p.hidden = p.dataset.p !== t; });
      $$("[data-pf]", el).forEach(function (p) { p.hidden = p.dataset.pf !== t; });
      if (t === "radar") radar(); else if (t === "tools") tools(); else if (t === "staff") staff(); else if (t === "chat") { scrollEnd(); setTimeout(function () { if (innerWidth > 620) inp.focus(); }, 60); }
    }
    function topPx() {
      /* sotto la barra fissa che contiene il pulsante di Jarvis */
      var n = $(".pls-mb-jv"), best = 0;
      while (n && n !== D.body) { var cs = getComputedStyle(n); if (cs.position === "fixed" || cs.position === "sticky") { var r = n.getBoundingClientRect(); if (r.bottom > 0 && r.bottom < 160) best = Math.max(best, Math.round(r.bottom)); } n = n.parentElement; }
      return best;
    }
    var stT;
    UI.open = function (t) {
      if (!el) build();
      el.style.setProperty("--jtop", topPx() + "px");
      el.classList.add("on"); open = true;
      var bt = $(".pls-mb-jv"); if (bt) { bt.classList.add("on"); $("a", bt).setAttribute("aria-expanded", "true"); }
      show(t || tab);
      var st = $("[data-jv-st]", el), tick = function () { st.textContent = "In linea · New York " + nyTime(); }; tick(); clearInterval(stT); stT = setInterval(tick, 30000);
      if ((t || tab) === "chat") hello();
    };
    UI.close = function () {
      if (!el) return; el.classList.remove("on"); open = false; clearInterval(stT);
      if (window.speechSynthesis) speechSynthesis.cancel();
      var bt = $(".pls-mb-jv"); if (bt) { bt.classList.remove("on"); var a = $("a", bt); a.setAttribute("aria-expanded", "false"); a.focus(); }
    };
    UI.toggle = function () { open ? UI.close() : UI.open(); };
    UI.badge = function (n) { var b = $(".pls-mb-jv .jv-badge") || $(".jv-fab .jv-badge"); if (b) b.textContent = n ? String(n) : ""; };
    UI.isOpen = function () { return open; };
    addEventListener("resize", function () { if (open) el.style.setProperty("--jtop", topPx() + "px"); });
  })();

  /* =================== il pulsante nella barra =================== */
  function mount() {
    if (!$("#jv-css")) { var st = D.createElement("style"); st.id = "jv-css"; st.textContent = CSS; D.head.appendChild(st); }
    if ($(".pls-mb-jv")) return true;
    var s = $(".menuwrap li.pls-mb-search") || $(".menuwrap ul.left > li");
    if (!s) return false;
    var li = D.createElement("li");
    li.className = "menu pls-mb-i pls-mb-jv";
    li.innerHTML = '<a href="#" title="J.A.R.V.I.S. (Alt+J)" aria-label="Apri Jarvis, l\'assistente" aria-expanded="false" aria-controls="jv"><span class="pls-mb-ico">' + ICO.glyph + '<em class="jv-badge"></em></span><span class="pls-mb-lab">Jarvis</span></a>';
    s.parentNode.insertBefore(li, s);
    li.firstChild.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); UI.toggle(); });
    /* se la barra è nascosta (telefoni), un pulsante tondo in basso */
    setTimeout(function () {
      if (li.offsetParent || $(".jv-fab")) return;
      var f = D.createElement("button"); f.type = "button"; f.className = "jv-fab"; f.setAttribute("aria-label", "Apri Jarvis"); f.innerHTML = ICO.glyph + '<em class="jv-badge" style="position:absolute;top:-2px;right:-2px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#ff2b2b;font:600 9px/16px monospace;font-style:normal;color:#fff"></em>';
      f.addEventListener("click", UI.toggle); D.body.appendChild(f);
    }, 400);
    return true;
  }
  function boot() {
    var tries = 0;
    (function wait() {
      if ((D.body.classList.contains("pls-ready") || tries > 40) && mount()) return start();
      if (tries++ < 60) setTimeout(wait, 150);
    })();
  }
  function start() {
    /* se la skin ricostruisce la barra, il pulsante torna al suo posto */
    var mw = $(".menuwrap");
    if (mw && window.MutationObserver) { var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { if (!$(".pls-mb-jv")) mount(); }, 120); }).observe(mw, { childList: true, subtree: true }); }
    D.addEventListener("keydown", function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "j" || e.key === "J" || e.code === "KeyJ")) { e.preventDefault(); UI.toggle(); }
      else if (e.key === "Escape" && UI.isOpen()) UI.close();
    });
    var pb = postBox(); if (pb) ["keyup", "click"].forEach(function (ev) { pb.addEventListener(ev, function () { pb._jvTouched = true; }); });
    var re = null; try { re = sessionStorage.getItem("jv-reopen"); sessionStorage.removeItem("jv-reopen"); } catch (e) {}
    if (re) setTimeout(function () { UI.open(re); }, 250);
    /* il numero sul pulsante: le giocate in cui tocca a te (controllo leggero, ogni 10 minuti al massimo) */
    if (me().mid) setTimeout(function () { myScenes(false, 12).then(function (sc) { if (sc) UI.badge(sc.filter(function (x) { return x.waiting; }).length); }, function () {}); }, 3500);
  }
  window.JARVIS.open = function (t) { UI.open(t); };
  window.JARVIS.ask = function (q) { UI.ask(q); };
  var CSS = ".jv,.jv *{box-sizing:border-box}.jv{--jr:#ff2b2b;--jr2:#ff5a4f;--jbg:#08080a;--jp:#0e0e11;--jp2:#141418;--jl:rgba(255,255,255,.08);--jl2:rgba(255,255,255,.14);--jt:#eeece6;--jm:#9a978f;--jd:#6c6a65;--jok:#3ddc84;--jw:#ffb02e;--jui:\"Inter Tight\",Inter,\"Segoe UI\",system-ui,sans-serif;--jmo:\"JetBrains Mono\",ui-monospace,Menlo,monospace;--jdi:Anton,Impact,\"Arial Narrow\",sans-serif;--jse:Newsreader,Georgia,serif;position:fixed;z-index:9000;top:var(--jtop,56px);text-align:left;letter-spacing:normal;text-transform:none;right:0;bottom:0;width:min(460px,100vw);display:flex;flex-direction:column;background:var(--jbg);color:var(--jt);font:400 14px/1.5 var(--jui);border-left:1px solid rgba(255,43,43,.32);box-shadow:-30px 0 60px -20px rgba(0,0,0,.85);transform:translateX(104%);visibility:hidden;transition:transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s .45s}.jv.on{transform:none;visibility:visible;transition:transform .45s cubic-bezier(.2,.8,.2,1)}.jv::before{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(255,43,43,.035) 1px,transparent 1px) 0 0/100% 28px,linear-gradient(90deg,rgba(255,43,43,.035) 1px,transparent 1px) 0 0/28px 100%;mask:linear-gradient(180deg,#000,transparent 55%)}.jv a{color:var(--jt);text-decoration:none;border-bottom:1px solid rgba(255,43,43,.55)}.jv a:hover{color:#fff;border-color:var(--jr)}.jv button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}.jv :focus-visible{outline:2px solid var(--jr);outline-offset:2px}.jv-h{position:relative;display:flex;align-items:center;gap:14px;padding:16px 18px 14px;border-bottom:1px solid var(--jl)}.jv-ring{flex:none;width:46px;height:46px}.jv-ring circle{fill:none;stroke-linecap:round}.jv.on .jv-ring .r1{animation:jvspin 9s linear infinite;transform-origin:50% 50%}.jv.on .jv-ring .r2{animation:jvspin 14s linear infinite reverse;transform-origin:50% 50%}.jv.busy .jv-ring .r1{animation-duration:1.4s}@keyframes jvspin{to{transform:rotate(360deg)}}.jv-id{flex:1;min-width:0}.jv-id b{display:block;font:400 22px/1 var(--jdi);letter-spacing:.14em}.jv-id small{display:flex;align-items:center;gap:7px;margin-top:5px;font:500 10.5px/1 var(--jmo);letter-spacing:.08em;text-transform:uppercase;color:var(--jm)}.jv-id small i{width:6px;height:6px;border-radius:50%;background:var(--jok);box-shadow:0 0 8px var(--jok)}.jv.busy .jv-id small i{background:var(--jw);box-shadow:0 0 8px var(--jw)}.jv-ic{display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--jl2);border-radius:50%;color:var(--jm);transition:color .2s,border-color .2s,background .2s}.jv-ic:hover{color:#fff;border-color:#fff}.jv-ic[aria-pressed=\"true\"]{color:#0a0a0b;background:var(--jr);border-color:var(--jr)}.jv-ic svg{width:15px;height:15px}.jv .jv-tabs{display:flex;gap:2px;padding:0 12px;border-bottom:1px solid var(--jl);overflow-x:auto;scrollbar-width:none!important}.jv-tabs::-webkit-scrollbar{display:none}.jv-tabs button{position:relative;flex:none;padding:11px 10px 10px;font:500 11px/1 var(--jmo);letter-spacing:.1em;text-transform:uppercase;color:var(--jm)}.jv-tabs button:hover{color:var(--jt)}.jv-tabs button[aria-selected=\"true\"]{color:#fff}.jv-tabs button[aria-selected=\"true\"]::after{content:\"\";position:absolute;left:8px;right:8px;bottom:-1px;height:2px;background:var(--jr)}.jv-tabs em{margin-left:6px;padding:1px 5px;border-radius:9px;background:var(--jr);font:600 9px/1.3 var(--jmo);font-style:normal;color:#fff}.jv-tabs em:empty{display:none}.jv-pn{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#2a2a30 transparent}.jv-pn[hidden],.jv [hidden]{display:none!important}.jv-pad{padding:16px 18px 22px}.jv-chat{display:flex;flex-direction:column}.jv-log{flex:1;padding:16px 18px 10px;display:flex;flex-direction:column;gap:12px}.jv-m{max-width:92%;animation:jvin .35s cubic-bezier(.2,.8,.2,1)}@keyframes jvin{from{opacity:0;transform:translateY(6px)}}.jv-m.j{align-self:flex-start;padding:12px 14px;background:var(--jp);border:1px solid var(--jl);border-left:2px solid var(--jr)}.jv-m.u{align-self:flex-end;padding:9px 13px;background:#1b1b21;border-radius:14px 14px 3px 14px;color:#fff}.jv-m.j p+p,.jv-m.j p+ul,.jv-m.j ul+p,.jv-m.j p+.jv-card,.jv-m.j .jv-card+p{margin-top:8px}.jv-m.j b{color:#fff;font-weight:600}.jv-m small.t{display:block;margin-top:8px;font:500 9.5px var(--jmo);letter-spacing:.08em;color:var(--jd);text-transform:uppercase}.jv-ls{list-style:none;margin:8px 0 0;padding:0}.jv-ls li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-top:1px solid var(--jl)}.jv-ls li:first-child{border-top:0}.jv-ls li>span:first-child{flex:1;min-width:0}.jv-ls small{display:block;color:var(--jm);font-size:12px}.jv-ls .n{flex:none;font:500 11px var(--jmo);color:var(--jm)}.jv-ls .hot{color:var(--jr)}.jv-typing{display:inline-flex;gap:4px}.jv-typing i{width:6px;height:6px;border-radius:50%;background:var(--jm);animation:jvdot 1s infinite}.jv-typing i:nth-child(2){animation-delay:.15s}.jv-typing i:nth-child(3){animation-delay:.3s}@keyframes jvdot{50%{opacity:.25;transform:translateY(-3px)}}.jv .jv-chips{display:flex;gap:6px;padding:8px 18px 10px;overflow-x:auto;scrollbar-width:none!important;border-top:1px solid var(--jl)}.jv-chips::-webkit-scrollbar{display:none}.jv-chips button{flex:none;height:30px;padding:0 12px;border:1px solid var(--jl2);border-radius:99px;font:500 12px var(--jui);color:var(--jm);transition:color .2s,border-color .2s}.jv-chips button:hover{color:#fff;border-color:var(--jr)}.jv-in{display:flex;align-items:center;gap:8px;padding:10px 14px 14px}.jv .jv-in input{flex:1;min-width:0;width:auto;height:42px;margin:0;padding:0 14px;border:1px solid var(--jl2);border-radius:21px;background:#111114;color:#fff;font:400 14px var(--jui);font-style:normal;box-shadow:none;outline:0;-webkit-appearance:none;appearance:none}.jv .jv-in input:focus{border-color:var(--jr)}.jv-in input:focus-visible,.jv-note:focus-visible{outline:0}.jv .jv-in input::placeholder,.jv .jv-note::placeholder{color:var(--jd);font-style:normal;opacity:1}.jv-in .jv-ic{width:42px;height:42px}.jv-in .send{background:var(--jr);border-color:var(--jr);color:#fff}.jv-in .mic.rec{color:#fff;background:var(--jr);border-color:var(--jr);animation:jvrec 1.2s infinite}@keyframes jvrec{50%{box-shadow:0 0 0 6px rgba(255,43,43,.2)}}.jv-k{margin:18px 0 8px;font:500 10.5px var(--jmo);letter-spacing:.12em;text-transform:uppercase;color:var(--jm)}.jv-k:first-child{margin-top:0}.jv-seg{display:flex;flex-wrap:wrap;gap:6px}.jv-seg button{height:32px;padding:0 12px;white-space:nowrap;border:1px solid var(--jl2);font:500 12.5px var(--jui);color:var(--jm);transition:all .15s}.jv-seg button:hover{color:#fff;border-color:#fff}.jv-seg button[aria-pressed=\"true\"]{color:#fff;border-color:var(--jr);background:rgba(255,43,43,.16)}.jv-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 10px}.jv-acts p{margin:0 0 4px;font:500 10px var(--jmo);letter-spacing:.12em;text-transform:uppercase;color:var(--jd)}.jv-acts button{display:block;width:100%;height:30px;padding:0 10px;text-align:left;border:1px solid transparent;font:500 13px var(--jui);color:var(--jm)}.jv-acts button:hover{color:#fff;border-color:var(--jl2)}.jv-acts button[aria-pressed=\"true\"]{color:#fff;border-color:var(--jr);background:rgba(255,43,43,.12)}.jv-step{display:inline-flex;align-items:center;border:1px solid var(--jl2)}.jv-step button{width:38px;height:38px;font-size:18px;color:var(--jm)}.jv-step button:hover{color:#fff}.jv-step b{min-width:46px;text-align:center;font:400 24px/1 var(--jdi);letter-spacing:.04em}.jv-xs{display:grid;gap:6px}.jv-x{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--jl);cursor:pointer;transition:border-color .15s}.jv-x:hover{border-color:var(--jl2)}.jv-x input{accent-color:var(--jr);width:16px;height:16px}.jv-x span{flex:1;font-size:13px}.jv-x small{font:500 10.5px var(--jmo);color:var(--jm)}.jv .jv-note{width:100%;height:40px;margin:0;padding:0 12px;border:1px solid var(--jl2);border-radius:0;background:#111114;color:#fff;font:400 13.5px var(--jui);font-style:normal;box-shadow:none;outline:0;-webkit-appearance:none;appearance:none}.jv .jv-note:focus{border-color:var(--jr)}.jv .jv-go{width:100%;height:48px;margin-top:18px;background:var(--jr);color:#fff;font:400 20px/1 var(--jdi);letter-spacing:.14em;transition:filter .2s}.jv .jv-go:hover{filter:brightness(1.12)}.jv-sum{margin-top:10px;font:500 11px var(--jmo);letter-spacing:.06em;color:var(--jm);text-align:center}.jv-card{position:relative;margin:10px 0;padding:14px 16px 12px;background:#0b0b0d;border:1px solid rgba(255,43,43,.35);color:#eeece6;font:400 14px/1.45 var(--jui,\"Inter Tight\",sans-serif);overflow:hidden}.jv-card::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--jc,#ff2b2b)}.jv-card .c-h{display:flex;justify-content:space-between;gap:10px;font:500 10px \"JetBrains Mono\",monospace;letter-spacing:.1em;text-transform:uppercase;color:#8d8a84}.jv-card .c-h b{color:#ff2b2b;font-weight:500}.jv-card .c-a{margin-top:8px;font:400 21px/1.05 Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff}.jv-card .c-a small{margin-left:8px;font:500 11px \"JetBrains Mono\",monospace;letter-spacing:.06em;color:#8d8a84;text-transform:none}.jv-card .c-d{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.jv-die{display:grid;place-items:center;width:34px;height:34px;border:1px solid rgba(255,255,255,.22);font:400 19px/1 Anton,Impact,sans-serif;color:#8d8a84;background:#141418}.jv-die.top{color:#fff;border-color:var(--jc,#ff2b2b);background:color-mix(in srgb,var(--jc,#ff2b2b) 22%,#141418)}.jv-card.roll .jv-die{animation:jvdie .6s cubic-bezier(.2,.8,.2,1) both}.jv-card.roll .jv-die:nth-child(2){animation-delay:.06s}.jv-card.roll .jv-die:nth-child(3){animation-delay:.12s}.jv-card.roll .jv-die:nth-child(4){animation-delay:.18s}.jv-card.roll .jv-die:nth-child(5){animation-delay:.24s}.jv-card.roll .jv-die:nth-child(6){animation-delay:.3s}@keyframes jvdie{0%{transform:rotate(-90deg) scale(.4);opacity:0}70%{transform:rotate(8deg) scale(1.08)}}.jv-card .c-r{margin-top:10px;font:400 17px/1.1 Anton,Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--jc,#ff2b2b)}.jv-card .c-t{margin-top:4px;font:400 14.5px/1.45 Newsreader,Georgia,serif;color:#d9d6cf}.jv-card .c-m{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08);font:500 10.5px \"JetBrains Mono\",monospace;letter-spacing:.04em;color:#8d8a84}.jv-card .c-m .ok{color:#3ddc84}.jv-card .c-m .ko{color:#ffb02e}.jv-card .c-n{margin-top:6px;font:italic 400 13.5px/1.4 Newsreader,Georgia,serif;color:#b9b6ae}.jv-row{display:flex;gap:8px;margin-top:10px}.jv-row button{flex:1;height:38px;border:1px solid var(--jl2);font:500 12px var(--jui);color:var(--jt);transition:border-color .2s,background .2s}.jv-row button:hover{border-color:var(--jr);background:rgba(255,43,43,.1)}.jv-big{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;padding:16px;border:1px solid var(--jl);background:var(--jp)}.jv-big b{display:block;font:400 46px/.9 var(--jdi);letter-spacing:.02em;color:#fff}.jv-big small{font:500 10.5px var(--jmo);letter-spacing:.1em;text-transform:uppercase;color:var(--jm)}.jv-big .r{text-align:right}.jv-big .r b{font-size:30px}.jv-clk{display:grid;grid-template-columns:54px 1fr;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--jl)}.jv-clk:first-of-type{border-top:0}.jv-clk svg{width:54px;height:54px}.jv-clk svg path{fill:#222228;stroke:var(--jbg);stroke-width:1.5}.jv-clk svg path.f{fill:var(--jr)}.jv-clk svg text{font:500 12px var(--jmo);fill:#fff;text-anchor:middle}.jv-clk svg circle{fill:var(--jbg)}.jv-clk b{display:block;font:600 14px/1.25 var(--jui);color:#fff}.jv-clk small{display:block;font-size:12px;color:var(--jm)}.jv-raft{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.jv .jv-raft>div{display:block;width:100%;margin:0;padding:8px 10px;border:1px solid var(--jl);background:var(--jp)}.jv .jv-raft>div.no{opacity:.4}.jv-raft b{display:block;font:600 13px var(--jui);color:#fff}.jv-raft small{display:block;font:500 10.5px var(--jmo);color:var(--jm)}.jv-raft em{font-style:normal;color:var(--jr)}.jv-on{display:flex;flex-wrap:wrap;gap:6px}.jv-on a{padding:4px 10px;border:1px solid var(--jl2)!important;border-radius:99px;font-size:12.5px}.jv-gen{padding:12px 14px;border:1px solid var(--jl);background:var(--jp)}.jv-gen+.jv-gen{margin-top:8px}.jv-gen header{display:flex;align-items:center;justify-content:space-between;gap:10px}.jv-gen header b{font:600 13.5px var(--jui);color:#fff}.jv-gen header button{height:28px;padding:0 10px;border:1px solid var(--jl2);font:500 11.5px var(--jui);color:var(--jm)}.jv-gen header button:hover{color:#fff;border-color:var(--jr)}.jv-gen p{margin-top:8px;font:400 15px/1.45 var(--jse);color:#e2dfd8}.jv-gen p:empty{display:none}.jv-meter{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.jv-meter div{padding:8px;border:1px solid var(--jl);text-align:center}.jv-meter b{display:block;font:400 24px/1 var(--jdi);color:#fff}.jv-meter small{font:500 9.5px var(--jmo);letter-spacing:.08em;text-transform:uppercase;color:var(--jm)}.jv-empty{padding:14px;border:1px dashed var(--jl2);font-size:13px;color:var(--jm)}.pls-mb-jv .pls-mb-ico{position:relative}.pls-mb-jv svg.jv-glyph{width:18px;height:18px}.pls-mb-jv em.jv-badge{position:absolute;top:-6px;right:-8px;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:#ff2b2b;font:600 9px/15px \"JetBrains Mono\",monospace;font-style:normal;color:#fff;text-align:center;box-shadow:0 0 0 2px #060607}.pls-mb-jv em.jv-badge:empty{display:none}.pls-mb-jv.on .pls-mb-ico{color:#ff2b2b}.jv-fab{position:fixed;right:18px;bottom:18px;z-index:8999;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#0b0b0d;border:1px solid rgba(255,43,43,.5);color:#ff2b2b;box-shadow:0 12px 30px -10px rgba(0,0,0,.8);cursor:pointer}.jv-fab svg{width:24px;height:24px}.jv-toast{position:fixed;left:50%;bottom:24px;z-index:9100;transform:translate(-50%,20px);padding:10px 16px;background:#0b0b0d;border:1px solid rgba(255,43,43,.5);color:#eeece6;font:500 13px \"Inter Tight\",sans-serif;opacity:0;pointer-events:none;transition:all .3s}.jv-toast.on{opacity:1;transform:translate(-50%,0)}@media (max-width:620px){.jv{width:100vw;border-left:0}.jv-acts{grid-template-columns:repeat(2,1fr)}.jv-raft{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.jv,.jv *{animation:none!important;transition:none!important}}";
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();


})();
