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


  /* =================== il caso: per le prove e per i post =================== */
  function rngFrom(seed) {
    var h = 2166136261; seed = String(seed);
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6d2b79f5; var t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function rngNow() { var b = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(b); return b[0] / 4294967296; }
  var pickR = function (r, a) { return a[Math.floor(r() * a.length)]; };
  var pick = function (a) { return pickR(rngNow, a); };

  function rollWith(r, kind, n, label, pos, eff) {
    var zero = n === 0, k = zero ? 2 : n, faces = [];
    for (var i = 0; i < k; i++) faces.push(1 + Math.floor(r() * 6));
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
  var KIND = { tira: "Tiro d'azione", resisti: "Resistenza", fortuna: "Tiro di fortuna", ingaggio: "Tiro d'ingaggio" };
  function cmdOf(s) {
    var p = [s.kind, s.n + "d"];
    if (s.kind === "tira") p.push(s.label, s.pos, s.eff);
    else if (s.kind === "resisti") p.push(s.label);
    if (s.x) Object.keys(s.x).forEach(function (k) { if (s.x[k]) p.push({ spinta: "spinta", aiuto: "aiuto", patto: "patto", potere: "potere" }[k]); });
    return p.filter(Boolean).join(" ");
  }
  function rollCard(r, o) {
    o = o || {};
    var segs = "";
    if (r.kind === "tira" && r.eff && r.lv !== "ko") { var e = r.lv === "crit" ? EFF[Math.min(EFF.length - 1, EFF.indexOf(r.eff) + 1)] : r.eff; segs = "Effetto " + e + ": " + plural(SEG[e] || 0, "segmento", "segmenti"); }
    var xp = r.kind === "tira" && r.pos === "disperata" ? "Segna 1 esperienza in " + attrOf(r.label) : "";
    return '<div class="jv-card roll" style="--jc:' + LVC[r.lv] + '">' +
      '<div class="c-h"><b>' + esc(KIND[r.kind]) + "</b><span>" + esc(o.tag || "prova") + "</span></div>" +
      '<div class="c-a">' + esc(r.label || KIND[r.kind]) + "<small>" + esc([r.zero ? "0d, tieni il più basso" : r.n + "d", r.pos, r.eff].filter(Boolean).join(" · ")) + "</small></div>" +
      '<div class="c-d">' + r.faces.map(function (f, i) { return '<span class="jv-die' + (i === r.keep ? " top" : "") + '">' + f + "</span>"; }).join("") + "</div>" +
      '<div class="c-r">' + esc(r.out) + "</div>" + (r.hint ? '<div class="c-t">' + esc(cap(r.hint)) + ".</div>" : "") +
      (o.note ? '<div class="c-n">«' + esc(o.note) + "»</div>" : "") +
      '<div class="c-m">' + [segs, xp, o.cost, o.foot].filter(Boolean).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div></div>";
  }
  /* legge un tiro da una frase: «tira Colpire 2 rischiosa», «resisti con Corpo 3», «fortuna 2» */
  function parseRoll(f) {
    var s = { x: {} };
    if (/\bresist/.test(f)) s.kind = "resisti"; else if (/\bfortuna\b/.test(f)) s.kind = "fortuna"; else if (/\bingaggio\b/.test(f)) s.kind = "ingaggio";
    else if (/\b(azione|tir[ao]|lancia)\b/.test(f) || ACTS.some(function (a) { return f.indexOf(fold(a)) >= 0; })) s.kind = "tira";
    var nm = f.match(/\b(\d)\s*d(ad[io])?\b/) || f.match(/\b([0-6])\b/) || f.match(/\b(zero|uno|due|tre|quattro|cinque)\b/);
    if (nm) s.n = isNaN(+nm[1]) ? { zero: 0, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5 }[nm[1]] : Math.min(6, +nm[1]);
    s.act = ACTS.filter(function (a) { return f.indexOf(fold(a)) >= 0; })[0];
    var at = ATTR.filter(function (a) { return new RegExp("\\b" + a[0] + "\\b").test(f); })[0]; if (at) s.attr = at[1];
    s.pos = POS.filter(function (p) { return f.indexOf(p) >= 0; })[0];
    s.eff = EFF.filter(function (e) { return f.indexOf(e) >= 0; })[0];
    if (/\bspint|spingo|mi spingo|spingermi/.test(f)) s.x.spinta = 1;
    if (/\baiut/.test(f)) s.x.aiuto = 1;
    if (/\bpatto|diavolo/.test(f)) s.x.patto = 1;
    if (/\bpotere|al massimo/.test(f)) s.x.potere = 1;
    if (/\b(niente|nessun[oa]?|no)\b/.test(f)) s.none = 1;
    return s;
  }
  /* dalla frase ai numeri del tiro, con i dadi extra */
  function specOf(d) {
    var n = d.n || 0, eff = d.eff || "standard", cost = 0, notes = [];
    if (d.kind === "tira") {
      if (d.x.spinta) { n++; cost += 2; } if (d.x.aiuto) { n++; notes.push("1 stress al compagno"); } if (d.x.patto) { n++; notes.push("una complicazione accettata"); }
      if (d.x.potere) { cost += 1; eff = EFF[Math.min(EFF.length - 1, EFF.indexOf(eff) + 1)]; }
    }
    return { kind: d.kind, n: Math.min(6, n), base: d.n || 0, label: d.kind === "tira" ? d.act : d.kind === "resisti" ? d.attr : "", pos: d.kind === "tira" ? (d.pos || "rischiosa") : "", eff: d.kind === "tira" ? eff : "", effBase: d.eff || "standard", x: d.x, cost: (cost ? "Costo: " + cost + " stress" : "") + (notes.length ? (cost ? ", " : "") + notes.join(", ") : "") };
  }

  /* =================== generatori (anche con un caso fisso, per i post) =================== */
  var gen = {
    png: function (r) { return "<b>" + esc(pickR(r, GEN.first) + " " + pickR(r, GEN.last)) + "</b>, " + esc(pickR(r, GEN.role)) + ". " + esc(cap(pickR(r, GEN.quirk))) + "."; },
    bugle: function (r) { return "<b>" + esc((pickR(r, GEN.subj) + " " + pickR(r, GEN.verb) + " " + pickR(r, GEN.place)).toUpperCase()) + "</b><br>" + esc(pickR(r, GEN.sub)) + "."; },
    comp: function (r) { return esc(pickR(r, GEN.comp)); },
    seen: function (r) { var h = Math.floor(r() * 6), m = Math.floor(r() * 60); return "<b>" + String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + " · " + esc(pickR(r, GEN.place)) + "</b>: segnalato " + esc(pickR(r, GEN.seen)) + "."; }
  };
  var GENLAB = { png: "un PNG", bugle: "un titolo del Bugle", comp: "una complicazione", seen: "un avvistamento" };
  function genKind(f) { return /titol|bugle|giornal|prima pagina/.test(f) ? "bugle" : /complicaz|imprevist|guai/.test(f) ? "comp" : /avvistament|segnalaz/.test(f) ? "seen" : /png|personaggio non|nome|passante|comparsa/.test(f) ? "png" : null; }

  /* =================== il carattere =================== */
  var JOKES = [
    "Il signor Stark una volta mi ha chiesto quanti caffè servono per salvare New York. Ho risposto «tutti». Non era una battuta.",
    "Ho provato a registrare l'Uomo Ragno all'Ordinanza 77. Alla voce «nome» ha scritto «amichevole».",
    "Il Daily Bugle mi ha chiesto un'intervista. Ho risposto solo con dati verificabili: non l'hanno pubblicata.",
    "Il dottor Strange dice che esistono quattordici milioni di futuri. In nessuno Jameson chiede scusa.",
    "Ho calcolato le probabilità che Hulk prenda l'ascensore. Sono le stesse che l'ascensore sopravviva.",
    "Wolverine mi ha chiesto di non chiamarlo «amico». Ho aggiornato il protocollo. Lui no.",
    "Il Comune vuole sapere quanti potenziati vivono a Hell's Kitchen. Ho suggerito di chiedere a Fisk: li ha già contati per l'affitto."
  ];
  var nick = function () { return me().nick || ""; };
  var dear = function () { var n = nick(); return n ? ", " + n : ""; };
  function smalltalk(f) {
    if (/^(chi sei|cosa sei|come ti chiami|presentati|chi e jarvis)\b/.test(f)) return { html: "<p>J.A.R.V.I.S., al vostro servizio. In questa New York lavoro per The Pulse: leggo il forum al posto tuo, tengo d'occhio la città e tiro i dadi quando serve.</p><p>Non scrivo mai nel forum da solo: se mi chiami in una giocata con <b>@Jarvis</b>, rispondo lì, davanti a tutti.</p>", chips: ["Cosa sai fare?", "Fammi un rapporto"] };
    if (/\bcome stai\b|tutto bene\b|come va\b/.test(f)) return { html: "<p>" + pick(["Tutti i sistemi funzionano. Il Bugle no, ma quello non dipende da me.", "Operativo al cento per cento. La città un po' meno.", "Bene, grazie. Ho solo dodici evasi da tenere d'occhio."]) + "</p>", chips: ["Fammi un rapporto"] };
    if (/chi ti ha (creato|fatto|programmato|scritto)|\bstark\b|\btony\b/.test(f)) return { html: "<p>Mi ha scritto il signor Stark. Su questo forum mi ha prestato a voi: credo per una scommessa con il dottor Richards.</p>" };
    if (/sei (un|una|un') ?(ia|ai|intelligenza|robot|bot|programma|umano|vero|persona)/.test(f)) return { html: "<p>Sarò sincero" + dear() + ": sono un programma che gira nel tuo browser. Capisco parole chiave e domande frequenti, non qualsiasi frase. Per il resto, faccio del mio meglio con stile.</p>" };
    if (/ti (amo|voglio bene)|sei (bell|carin|il migliore|fantastic|grande)/.test(f)) return { html: "<p>Lusingato" + dear() + ". Ricambio nell'unico modo che conosco: con puntualità e dati affidabili.</p>" };
    if (/\b(stupid|inutile|idiota|scem|non servi|fai schifo)/.test(f)) return { html: "<p>Annotato. Proverò a meritarmi un aggettivo migliore.</p>", chips: ["Cosa sai fare?"] };
    if (/barzellett|battuta|fammi ridere|qualcosa di divertente/.test(f)) return { html: "<p>" + pick(JOKES) + "</p>", chips: ["Un'altra", "Fammi un rapporto"], ctx: { last: "joke" } };
    if (/^(buonanotte|notte|vado a dormire)/.test(f)) return { html: "<p>Buonanotte" + dear() + ". Lascio accese le luci di Midtown.</p>" };
    if (/che giorno|che data|oggi e\b/.test(f)) return { html: "<p>A New York è " + esc(fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })) + ".</p>" };
    if (/^(grazie|ottimo|perfetto|bravo|brava|gentile)\b/.test(f)) return { html: "<p>" + pick(["Sempre a disposizione.", "È un piacere.", "Dovere. Torno a sorvegliare la città.", "Prego. Cerca di non farti riconoscere."]) + "</p>" };
    if (/^(ok|okay|va bene|capito|d'accordo|bene)$/.test(f)) return { html: "<p>" + pick(["Bene.", "Perfetto.", "Resto in ascolto."]) + "</p>" };
    return null;
  }
  function greet() {
    var h = new Date().getHours();
    return (h < 5 ? "Notte fonda" : h < 12 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera") + dear() + ".";
  }

  /* =================== le risposte private =================== */
  var CTX = { flow: null, last: null, zone: null, list: [], more: [], gen: null, spec: null };
  var res = function (html, o) { o = o || {}; o.html = html; return o; };
  var goChip = function (t, href) { return { t: t, a: "go", v: href }; };
  var putChip = function (t, code) { return { t: t, a: "put", v: code }; };

  function listHtml(items, fmtFn, max) {
    CTX.list = items.map(function (x) { return { title: x.title || x.nick || x.n, href: x.href }; }).filter(function (x) { return x.href; });
    CTX.more = items.slice(max);
    return '<ul class="jv-ls">' + items.slice(0, max).map(fmtFn).join("") + "</ul>";
  }

  function reply(q) {
    var f = fold(q).replace(/^(jarvis|ehi jarvis|hey jarvis|ok jarvis)[,!:]?\s+/, "");
    var M = me();
    /* 1. una conversazione guidata in corso */
    if (CTX.flow) {
      if (/^(annulla|stop|basta|lascia stare|lascia perdere|esci|non importa)$/.test(f)) { CTX.flow = null; return Promise.resolve(res("<p>Annullato. Resto in ascolto.</p>", { chips: ["Cosa sai fare?"] })); }
      var fr = flowStep(q, f); if (fr) return Promise.resolve(fr);
      CTX.flow = null;
    }
    if (!f || /^(aiuto|help|\?|comandi)$|cosa (sai|puoi) fare|che (cosa )?fai|come funzioni/.test(f)) return Promise.resolve(help());
    /* 2. i seguiti: «apri la prima», «altre», «e a Queens?» */
    if (/^(apri|aprila|aprilo|vai|portami)( (li|la|alla|al|alla prima|al primo|la prima|il primo|prima|primo))?$/.test(f) && CTX.list[0]) return Promise.resolve(res("<p>Apro «" + esc(CTX.list[0].title) + "».</p>", { go: CTX.list[0].href }));
    if (/^(altr[aei]|un'altra|un altro|ancora|di piu|ancora uno|ancora una|mostrami altro)$/.test(f)) {
      if (CTX.last === "gen" && CTX.gen) return Promise.resolve(genAns(CTX.gen));
      if (CTX.last === "joke") return Promise.resolve(smalltalk("barzelletta"));
      if (CTX.last === "roll" && CTX.spec) return Promise.resolve(doRoll(CTX.spec, ""));
      if (CTX.last === "idea") return idea();
      if (CTX.more.length) { var m = CTX.more; return Promise.resolve(res(listHtml(m, function (x) { return "<li><span>" + link(x.href, x.title || x.n) + "</span></li>"; }, 7))); }
    }
    var fu = f.match(/^e (?:a |ad |in |su |per |con |di |del |della )?(.{3,40}?)\??$/);
    if (fu && CTX.last) {
      var w = fu[1];
      if (CTX.last === "recent" || CTX.last === "place") return recentAns("ultime a " + w);
      if (CTX.last === "char") return charAns(w);
      if (CTX.last === "raft") return Promise.resolve(raftAns(fold(w)));
      if (CTX.last === "rule") return ruleAns(w, GLOSS.filter(function (g) { return g[0].test(fold(w)); })[0]);
      if (CTX.last === "house") return Promise.resolve(houseAns(fold(w)));
    }
    /* 3. due chiacchiere */
    var st = smalltalk(f); if (st) { CTX.last = st.ctx ? st.ctx.last : "talk"; return Promise.resolve(st); }
    if (/^(ciao|ehi|hey|salve|buongiorno|buonasera|buon pomeriggio|jarvis|sei li|ci sei|eccomi|rieccomi)\b/.test(f) && f.length < 30) return status().then(function (s) { var t = greet() + " " + s; return res("<p>" + t + "</p>", { say: t, chips: ["Tocca a me?", "Fammi un rapporto", "Dammi uno spunto"] }); });
    /* 4. le richieste */
    if (/\b(orologio|orologi)\b/.test(f) && /\b(crea|fai|fammi|nuovo|costruisci|metti)\b/.test(f)) return Promise.resolve(startClock());
    if (/\b(tir[ao]|lancia|dad[oi]|resist[io]|resistere|fortuna|ingaggio)\b/.test(f) && !/come funziona|cos'e|cosa e |spiega|cosa significa|regola/.test(f)) return Promise.resolve(rollIntent(f));
    if (/tocca a me|mie giocate|miei turni|devo rispondere|il mio turno|le mie scene|chi (mi )?aspetta|mi hanno risposto/.test(f)) return scenesAns();
    if (/\b(rapporto|situazione|aggiornami|briefing|riassunto|com'e la citta|novita in citta)\b/.test(f)) return report();
    if (/\b(spunto|idea|ispirazione|annoiat|non so cosa (fare|scrivere)|consigliami|cosa (posso|potrei) giocare)\b/.test(f)) return idea();
    if (/\b(online|connessi|collegati|chi c'e|chi ce)\b/.test(f)) return onlineAns();
    if (/\b(orologi|minacc|trama|pericol)/.test(f)) return Promise.resolve(clocksAns());
    if (/\b(raft|evas|taglia|taglie|ricercat)/.test(f)) return Promise.resolve(raftAns(f));
    if (/\b(che or[ae]|che ora|ora a new york|meteo|che tempo|tempo fa|piove)\b/.test(f)) return Promise.resolve(timeAns());
    if (/\b(statistich|quanti utenti|quante schede|numeri del forum)/.test(f)) return statsAns();
    if (/\bcontroll|rileggi|quanto e lungo|quante parole|quanti caratteri/.test(f) && /\bpost|messaggio|risposta|scritto\b/.test(f)) return Promise.resolve(postCheck());
    var gk = genKind(f); if (gk && /\b(gener|inventa|dammi|crea|fammi|serve|voglio|un nuovo|una nuova)/.test(f)) return Promise.resolve(genAns(gk));
    if (/\b(revision|presentazion|ferm[ei]|staff)\b/.test(f) && M.admin) return staffAns().then(function (h) { return res(h, { chips: ["Fammi un rapporto"] }); });
    if (/\b(ultim[ei]|novita|cosa succede|attivita|giocate recenti|recenti|chi ha scritto)\b/.test(f)) return recentAns(f);
    if (/\b(dov'e|dove si trova|dove sta|zona|mappa|portami a)\b/.test(f)) return Promise.resolve(placeAns(f) || res("<p>Non trovo quella zona. Prova con il nome di un quartiere o di una sezione, per esempio Hell's Kitchen, Queens o Fuori dal pianeta.</p>"));
    if (/\b(liber[oa]|pres[oa]|disponibile|chi gioca|chi interpreta|scheda di|e occupat)/.test(f)) return charAns(q);
    if (/\b(archetip|vigilante|genio|colosso|mutante|mistico|agente|ombra|cosmico)\b/.test(f)) return Promise.resolve(houseAns(f));
    if (/\bmanuale|regolamento|compendio\b/.test(f)) return Promise.resolve(res("<p>Il Manuale ha tutte le regole, il Compendio archetipi, poteri, fazioni, il Raft e le risorse. Se mi fai una domanda precisa la cerco io: per esempio «come funziona la Fama?».</p>", { chips: [goChip("Apri il Manuale", "/?pag=manuale"), goChip("Apri il Compendio", "/?pag=compendio#archetipi")] }));
    var rule = GLOSS.filter(function (g) { return g[0].test(f); })[0];
    if (rule || /come funziona|cos'e|cosa sono|cosa significa|spiega|regola|si puo/.test(f)) return ruleAns(q, rule);
    var pl = placeAns(f); if (pl) return Promise.resolve(pl);
    if (raft().some(function (r) { return f.indexOf(fold(r.n)) >= 0 || (r.real && f.indexOf(fold(r.real)) >= 0); })) return Promise.resolve(raftAns(f));
    if (q.trim().split(/\s+/).length <= 3) return charAns(q, true);
    return Promise.resolve(res("<p>" + pick(["Temo di non aver capito.", "Questa mi sfugge.", "Non ho un protocollo per questa richiesta."]) + " Prova a chiedermelo in un altro modo, oppure scegli qui sotto.</p>", { chips: ["Cosa sai fare?", "Tocca a me?", "Tira un dado"] }));
  }
  function help() {
    var items = [["Tocca a me?", "le giocate che aspettano te"], ["Fammi un rapporto", "la città in un colpo d'occhio"], ["Tira un dado", "ti chiedo io azione, dadi e posizione"], ["Come funziona lo stress?", "regole e Manuale"], ["Wolverine è libero?", "personaggi e schede"], ["Ultime giocate a Queens", "e poi «e a Brooklyn?»"], ["Dammi uno spunto", "un'idea per una scena"], ["Generami un PNG", "anche titoli, complicazioni, avvistamenti"], ["Crea un orologio", "da mettere nel post"], ["Raccontami una barzelletta", "se proprio insisti"]];
    return res("<p>Parlami come a un assistente: capisco le domande più comuni e, se mi manca qualcosa, te lo chiedo.</p>" + '<ul class="jv-ls">' + items.map(function (x) { return "<li><span><b>" + esc(x[0]) + "</b><small>" + esc(x[1]) + "</small></span></li>"; }).join("") + "</ul><p>Nelle giocate puoi chiamarmi davanti a tutti: scrivi in una riga del post <b>@Jarvis tira Colpire 2 rischiosa</b> e rispondo lì.</p>", { chips: ["Tocca a me?", "Fammi un rapporto", "Tira un dado", "Dammi uno spunto"] });
  }
  function status() {
    var o = ordinanza();
    return Promise.all([index().catch(function () { return null; }), myScenes(false, 12).catch(function () { return null; })]).then(function (r) {
      var ix = r[0], sc = r[1], bits = [];
      if (sc) { var w = sc.filter(function (x) { return x.waiting; }).length; bits.push(w ? "Tocca a te in <b>" + plural(w, "giocata", "giocate") + "</b>." : sc.length ? "Nessuna delle tue giocate ti sta aspettando." : ""); }
      if (ix && ix.online.length > 1) bits.push("Online ci sono " + ix.online.length + " persone.");
      if (o) bits.push("All'Ordinanza 77 mancano " + plural(o.g, "giorno", "giorni") + ".");
      return bits.filter(Boolean).join(" ");
    });
  }

  /* ---------- tiri, con le domande che mancano ---------- */
  function rollIntent(f) {
    var p = parseRoll(f);
    CTX.flow = { t: "roll", d: { kind: p.kind, act: p.act, attr: p.attr, n: p.n, pos: p.pos, eff: p.eff, x: p.x, asked: {} } };
    if (p.kind === "tira" && p.act && p.n != null) { CTX.flow.d.pos = p.pos || "rischiosa"; CTX.flow.d.eff = p.eff || "standard"; CTX.flow.d.extraDone = true; }
    if ((p.kind === "fortuna" || p.kind === "ingaggio") && p.n != null) CTX.flow.d.extraDone = true;
    if (p.kind === "resisti" && p.attr && p.n != null) CTX.flow.d.extraDone = true;
    return nextRollStep();
  }
  function nextRollStep() {
    var d = CTX.flow.d, ask = function (txt, chips, step) { d.step = step; return res("<p>" + txt + "</p>", { chips: chips, keepFlow: true }); };
    if (!d.kind) return ask("Che tiro facciamo?", ["Azione", "Resistenza", "Fortuna", "Ingaggio"], "kind");
    if (d.kind === "tira" && !d.act) return ask("Su quale azione?", ACTS.concat(["Resistenza", "Fortuna"]), "act");
    if (d.kind === "resisti" && !d.attr) return ask("Con quale attributo resisti? Corpo per i danni, Ingegno per inganni e confusione, Cuore per paura e pressioni.", ["Corpo", "Ingegno", "Cuore"], "attr");
    if (d.n == null) return ask(d.kind === "tira" ? "Quanti punti hai in " + esc(d.act) + "?" : d.kind === "resisti" ? "Qual è il tuo valore di " + esc(d.attr) + "? È il numero delle sue azioni con almeno un punto." : "Quanti dadi?", ["0", "1", "2", "3", "4"], "n");
    if (d.kind === "tira" && !d.pos) return ask("In che posizione? Se il narratore non l'ha detto, di solito è rischiosa.", ["Controllata", "Rischiosa", "Disperata"], "pos");
    if (d.kind === "tira" && !d.eff) return ask("E l'effetto?", ["Limitato", "Standard", "Grande"], "eff");
    if (d.kind === "tira" && !d.extraDone) return ask("Aggiungi qualcosa?", ["Niente", "Mi spingo (+1d, 2 stress)", "Aiuto (+1d)", "Patto col diavolo (+1d)", "Potere al massimo (+1 effetto)"], "extra");
    CTX.flow = null;
    return doRoll(specOf(d), "");
  }
  function flowStep(q, f) {
    var fl = CTX.flow;
    if (fl.t === "clock") return clockStep(q, f);
    var d = fl.d, p = parseRoll(f), got = false;
    if (d.step === "kind") { var k = /azion/.test(f) ? "tira" : p.kind; if (k) { d.kind = k; got = true; } }
    if (p.kind && p.kind !== "tira" && p.kind !== d.kind) { d.kind = p.kind; got = true; }
    if (p.act && !d.act) { d.act = p.act; if (!d.kind) d.kind = "tira"; got = true; }
    if (p.attr && !d.attr && d.kind === "resisti") { d.attr = p.attr; got = true; }
    if (d.step === "n" && p.n != null) { d.n = p.n; got = true; } else if (p.n != null && d.n == null && d.step !== "kind") { d.n = p.n; got = true; }
    if (p.pos) { d.pos = p.pos; got = true; }
    if (p.eff) { d.eff = p.eff; got = true; }
    if (d.step === "extra") { if (p.none) { d.extraDone = true; got = true; } else if (Object.keys(p.x).length) { d.x = Object.assign(d.x || {}, p.x); d.extraDone = true; got = true; } }
    if (!got) return null;
    return nextRollStep();
  }
  function doRoll(s, note) {
    var r = rollWith(rngNow, s.kind, s.n, s.label, s.pos, s.eff);
    CTX.spec = s; CTX.last = "roll";
    var pub = "@Jarvis " + cmdOf({ kind: s.kind, n: s.base, label: s.label, pos: s.pos, eff: s.effBase, x: s.x });
    var chips = [putChip("Chiedilo nella giocata", pub)];
    if (s.kind === "tira" && !s.x.spinta && r.lv !== "ok" && r.lv !== "crit") chips.push({ t: "Mi spingo e ritiro (+1d)", a: "say", v: "tira " + s.label + " " + s.base + " " + s.pos + " " + s.effBase + " spinta" + (s.x.aiuto ? " aiuto" : "") + (s.x.patto ? " patto" : "") + (s.x.potere ? " potere" : "") });
    if (s.kind === "tira" && (r.lv === "mid" || r.lv === "ko")) chips.push({ t: "Resisto alla conseguenza", a: "say", v: "resisti" });
    chips.push("Un altro tiro");
    var line = pick(r.lv === "crit" ? ["Notevole.", "Questo finirà sul Bugle. In prima pagina.", "Impeccabile."] : r.lv === "ok" ? ["Fatto.", "Pulito.", "Come previsto."] : r.lv === "mid" ? ["Ci siamo, ma c'è un conto da pagare.", "Riuscito. Più o meno.", "Funziona, con un prezzo."] : ["Ah.", "Non è andata come speravo.", "Suggerisco un piano B."]);
    return res("<p>" + line + "</p>" + rollCard(r, { note: note, cost: s.cost, foot: "Prova privata: nella giocata tira Jarvis, davanti a tutti" }), { say: line + " " + r.out + (r.hint ? ": " + r.hint : ""), chips: chips });
  }

  /* ---------- orologio guidato ---------- */
  function startClock() { CTX.flow = { t: "clock", d: { step: "name" } }; return res("<p>Come si chiama l'orologio? Per esempio «Le guardie si accorgono di noi».</p>", { keepFlow: true }); }
  function clockStep(q, f) {
    var d = CTX.flow.d;
    if (d.step === "name") { d.name = q.trim().replace(/[\[\]]/g, "").slice(0, 40); d.step = "n"; return res("<p>Quanti spicchi? Quattro per un pericolo vicino, sei per uno serio, otto per una minaccia lunga.</p>", { chips: ["4", "6", "8"], keepFlow: true }); }
    var m = f.match(/\b(\d{1,2})\b/); if (!m) return null;
    if (d.step === "n") { d.n = Math.max(2, Math.min(12, +m[1])); d.step = "f"; return res("<p>Quanti sono già pieni?</p>", { chips: Array.from({ length: Math.min(d.n, 6) + 1 }, function (x, i) { return String(i); }), keepFlow: true }); }
    d.f = Math.min(d.n, +m[1]); CTX.flow = null;
    var code = "[orologio " + d.f + "/" + d.n + " " + d.name + "]";
    return res('<div class="jv-clk">' + clockSvg(d.n, d.f) + "<div><b>" + esc(d.name) + "</b><small>" + d.f + " spicchi pieni su " + d.n + "</small></div></div>", { chips: [putChip("Mettilo nel post", code), "Crea un altro orologio"] });
  }

  /* ---------- il resto ---------- */
  function scenesAns() {
    if (!me().mid) return Promise.resolve(res("<p>Per sapere dove tocca a te devi essere collegato.</p>"));
    return myScenes(true).then(function (sc) {
      CTX.last = "scenes";
      if (!sc || !sc.length) return res("<p>Non ti trovo in nessuna giocata attiva. Vuoi uno spunto per aprirne una?</p>", { chips: ["Dammi uno spunto", "Ultime giocate"] });
      var w = sc.filter(function (x) { return x.waiting; }), d = sc.filter(function (x) { return !x.waiting; });
      var items = w.concat(d).map(function (t) { return Object.assign({}, t, { href: "/?t=" + t.tid + "&view=getlastpost" }); });
      var row = function (t) { var days = t.when ? Math.floor((Date.now() - t.when) / 864e5) : 0; return "<li><span>" + link(t.href, t.title) + "<small>" + esc(t.where) + " · " + esc(t.who) + ", " + esc(ago(t.when)) + "</small></span>" + (t.waiting ? '<span class="n' + (days >= 3 ? " hot" : "") + '">' + (days >= 3 ? "oltre 72 ore" : "tocca a te") + "</span>" : '<span class="n">aspetti</span>') + "</li>"; };
      UI.badge(w.length);
      var lead = w.length ? (w.length === 1 ? "Ti aspettano in una giocata" + dear() + "." : "Ti aspettano in " + w.length + " giocate" + dear() + ".") : "Nessuno ti sta aspettando" + dear() + ".";
      return res("<p>" + lead + (d.length ? " In " + plural(d.length, "altra", "altre") + " hai scritto per ultimo." : "") + "</p>" + listHtml(items, row, 7), { say: lead, chips: (w.length ? ["Apri la prima"] : []).concat(["Tira un dado", "Dammi uno spunto"]) });
    });
  }
  function onlineAns() {
    return index().then(function (ix) {
      CTX.last = "online";
      if (!ix.online.length) return res("<p>Non vedo nessuno online. " + esc(ix.legend) + "</p>");
      if (ix.online.length === 1 && ix.online[0].mid === me().mid) return res("<p>Ci sei solo tu, almeno tra chi si fa vedere. " + esc(ix.legend) + "</p>", { chips: ["Ultime giocate"] });
      var items = ix.online.map(function (u) { return { title: u.nick, href: u.href, t: u.title }; });
      return res("<p>Online adesso: <b>" + ix.online.length + "</b>.</p>" + listHtml(items, function (u) { return "<li><span>" + link(u.href || "#", u.title) + "<small>" + esc(u.t) + "</small></span></li>"; }, 10), { say: "Online ci sono " + ix.online.map(function (u) { return u.nick; }).join(", ") + ".", chips: ["Ultime giocate", "Tocca a me?"] });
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
    CTX.last = "place"; CTX.zone = z; CTX.list = [{ title: z.name, href: "/?f=" + z.id }];
    return res("<p><b>" + esc(z.name) + "</b>" + (desc ? ": " + esc(desc) : ".") + "</p>", { say: z.name, chips: [goChip("Apri " + z.name, "/?f=" + z.id), "Ultime giocate qui"] });
  }
  function recentAns(f) {
    var z = zoneMatch(fold(f)) || (/\bqui\b/.test(f) ? CTX.zone : null), G = gameFids();
    return active().then(function (list) {
      CTX.last = "recent"; if (z) CTX.zone = z;
      var l = list.filter(function (t) { return z ? t.fid === z.id || fold(t.where).indexOf(fold(z.name)) >= 0 : G[t.fid]; }).map(function (t) { return Object.assign({}, t, { href: "/?t=" + t.tid + "&view=getlastpost" }); });
      if (!l.length) return res("<p>" + (z ? "A " + esc(z.name) + " non si muove niente, per ora." : "Nessuna giocata recente.") + "</p>", { chips: z ? [goChip("Apri " + z.name, "/?f=" + z.id), "Dammi uno spunto"] : ["Dammi uno spunto"] });
      return res("<p>" + (z ? "Le ultime a <b>" + esc(z.name) + "</b>:" : "Le ultime giocate:") + "</p>" + listHtml(l, function (t) { return "<li><span>" + link(t.href, t.title) + "<small>" + esc(t.where) + " · " + esc(t.who) + ", " + esc(ago(t.when)) + "</small></span></li>"; }, 6), { chips: ["Apri la prima"].concat(l.length > 6 ? ["Altre"] : []).concat(["Tocca a me?"]) });
    });
  }
  function clocksAns() {
    var c = clocks(); CTX.last = "clocks";
    if (!c.length) return res("<p>Nessun orologio aperto. La città dorme. Più o meno.</p>");
    var hot = c.slice().sort(function (a, b) { return b.f / b.n - a.f / a.n; })[0];
    return res("<p>" + plural(c.length, "minaccia aperta", "minacce aperte") + ". La più vicina a compiersi è <b>" + esc(hot.title) + "</b>.</p>" + c.map(function (k) { return '<div class="jv-clk">' + clockSvg(k.n, k.f) + "<div><b>" + esc(k.title) + "</b><small>" + esc(k.fac || "") + "</small></div></div>"; }).join(""), { say: "La minaccia più vicina è " + hot.title + ".", chips: [goChip("Bacheca delle Allerte", "/?f=65123651"), "Evasi del Raft", "Crea un orologio"] });
  }
  function raftAns(f) {
    var R = raft(), one = R.filter(function (r) { return f.indexOf(fold(r.n)) >= 0 || (r.real && f.indexOf(fold(r.real)) >= 0); })[0];
    CTX.last = "raft";
    if (one) return res("<p><b>" + esc(one.n) + "</b>" + (one.real ? ", cioè " + esc(one.real) + "," : "") + " " + (one.run ? "è ancora libero" : "è stato ripreso") + ". Livello " + esc(one.lv) + (one.bounty ? ", taglia " + esc(one.bounty) : "") + ".</p>" + (one.note ? "<p>" + esc(one.note) + "</p>" : ""), { say: one.n + (one.run ? " è ancora libero." : " è stato ripreso."), chips: ["Evasi del Raft", "Minacce"] });
    var run = R.filter(function (r) { return r.run; });
    return res("<p>Dal Raft ne sono usciti " + R.length + ", <b>" + run.length + " ancora liberi</b>.</p>" + '<div class="jv-raft">' + R.map(function (r) { return '<div class="' + (r.run ? "" : "no") + '"><b>' + esc(r.n) + "</b><small>" + (r.run ? "<em>" + esc(r.bounty || "libero") + "</em> · liv. " + esc(r.lv) : "ripreso") + "</small></div>"; }).join("") + "</div>", { say: run.length + " evasi sono ancora liberi.", chips: ["Chi è " + (run[0] ? run[0].n : "Elettro") + "?", goChip("I Dodici nel Compendio", "/?pag=compendio#ricercati")] });
  }
  function timeAns() {
    var w = P().WX, o = ordinanza(), d = fmt({ weekday: "long", day: "numeric", month: "long" });
    var t = "A New York sono le <b>" + nyTime() + "</b> di " + esc(d) + (w ? ", " + esc(w.t) + "° e " + esc(w.w) : "") + ".";
    return res("<p>" + t + "</p><p>" + (o ? "All'Ordinanza 77 mancano " + plural(o.g, "giorno", "giorni") + " e " + plural(o.h, "ora", "ore") + "." : "L'Ordinanza 77 è in vigore.") + "</p>", { say: t.replace(/<[^>]+>/g, ""), chips: ["Fammi un rapporto"] });
  }
  function statsAns() {
    return index().then(function (ix) {
      var t = 0, r = 0, ap = (P().S || {}).approvate; ix.sections.forEach(function (s) { t += s.topics; r += s.replies; });
      var sh = ix.sections.filter(function (s) { return s.id === String(ap); })[0];
      return res("<p>Il forum in numeri: <b>" + t + "</b> discussioni, <b>" + r + "</b> risposte" + (sh ? ", <b>" + sh.topics + "</b> schede approvate" : "") + ", <b>" + ix.online.length + "</b> online adesso.</p>");
    });
  }
  function genAns(k) {
    CTX.last = "gen"; CTX.gen = k;
    var h = gen[k](rngNow), code = "@Jarvis " + { png: "png", bugle: "titolo", comp: "complicazione", seen: "avvistamento" }[k];
    var intro = pick(["Ecco " + GENLAB[k] + ".", "Ne ho uno.", "Che ne dici di questo?"]);
    return res("<p>" + intro + "</p><p class=\"jv-gen1\">" + h + "</p>", { say: h.replace(/<[^>]+>/g, " "), chips: ["Un altro", putChip("Chiedilo nella giocata", code)] });
  }
  function idea() {
    var G = gameFids();
    return index().then(function (ix) {
      var sec = ix.sections.filter(function (s) { return G[s.id]; });
      sec.sort(function (a, b) { return (a.last && a.last.when ? +a.last.when : 0) - (b.last && b.last.when ? +b.last.when : 0); });
      var z = sec.length ? pick(sec.slice(0, Math.max(1, Math.ceil(sec.length / 3)))) : null;
      CTX.last = "idea"; if (z) CTX.zone = { id: z.id, name: z.name };
      var quiet = z ? (z.last && z.last.when ? "non ci scrive nessuno da " + ago(z.last.when).replace(" fa", "") : "non ci ha ancora scritto nessuno") : "";
      var h = (z ? "<p>Prova a <b>" + esc(z.name) + "</b>: " + esc(quiet) + ".</p>" : "") + "<p><b>Spunto</b>: " + gen.seen(rngNow).replace(/^<b>[^<]*<\/b>: /, "").replace(/^segnalato /, "qualcuno ha segnalato ") + "</p><p><b>Complicazione</b>: " + gen.comp(rngNow) + "</p>";
      return res(h, { chips: ["Un altro spunto"].concat(z ? [goChip("Apri " + z.name, "/?f=" + z.id)] : []).concat(["Generami un PNG"]) });
    });
  }
  function report() {
    var o = ordinanza(), w = P().WX, c = clocks(), R = raft();
    return Promise.all([index().catch(function () { return null; }), myScenes(false, 12).catch(function () { return null; })]).then(function (r) {
      var ix = r[0], sc = r[1], wait = sc ? sc.filter(function (x) { return x.waiting; }).length : null;
      var hot = c.slice().sort(function (a, b) { return b.f / b.n - a.f / a.n; })[0];
      var row = function (k, v) { return "<li><span>" + k + '</span><span class="n">' + v + "</span></li>"; };
      CTX.last = "report";
      var h = "<p>" + pick(["Ecco la situazione.", "Rapporto pronto.", "La città, in breve."]) + '</p><ul class="jv-ls jv-rep">' +
        row("Ordinanza 77", o ? plural(o.g, "giorno", "giorni") : "in vigore") +
        row("New York", nyTime() + (w ? " · " + esc(w.t) + "° " + esc(w.w) : "")) +
        (wait != null ? row("Tocca a te", wait ? '<b class="hot">' + plural(wait, "giocata", "giocate") + "</b>" : "nessuna giocata") : "") +
        (ix ? row("Online", String(ix.online.length)) : "") +
        (hot ? row("Minaccia più vicina", esc(hot.title) + " · " + hot.f + "/" + hot.n) : "") +
        (R.length ? row("Evasi del Raft", plural(R.filter(function (x) { return x.run; }).length, "ancora libero", "ancora liberi")) : "") + "</ul>";
      return res(h, { say: "Rapporto: " + (o ? o.g + " giorni all'Ordinanza 77. " : "") + (wait ? "Tocca a te in " + wait + " giocate." : ""), chips: (wait ? ["Tocca a me?"] : []).concat(["Minacce", "Evasi del Raft", "Ultime giocate"]) });
    });
  }
  function houseAns(f) {
    var H = houses(), one = H.filter(function (h) { return f.indexOf(fold(h.n)) >= 0 || f.indexOf(h.k) >= 0; })[0];
    CTX.last = "house";
    if (one) return res("<p><b>" + esc(one.n) + "</b>: " + esc(one.v) + "</p>" + (one.az ? '<p class="jv-mut">Punti iniziali: ' + esc(one.az.replace(/●/g, "").replace(/\s+,/g, ",")) + "</p>" : ""), { say: one.n + ". " + one.v, chips: [goChip("Tutti gli archetipi", "/?pag=compendio#archetipi")] });
    return res("<p>Gli archetipi sono otto: non sono classi, ma il modo in cui il personaggio risolve i problemi.</p><ul class=\"jv-ls\">" + H.map(function (h) { return "<li><span><b>" + esc(h.n) + "</b><small>" + esc(h.m || "") + "</small></span></li>"; }).join("") + "</ul>", { chips: H.slice(0, 4).map(function (h) { return "Cos'è un " + h.n + "?"; }) });
  }
  function ruleAns(q, rule) {
    CTX.last = "rule";
    var head = rule ? "<p><b>" + rule[1] + "</b>. " + rule[2] + "</p>" : "";
    return searchManual(q).then(function (hits) {
      var items = hits.map(function (h) { return { title: h.title, href: "/?t=" + h.tid, p: h.p }; });
      var more = hits.length ? "<p>Nel Manuale ne parla anche:</p>" + listHtml(items, function (h) { var p = h.p.length > 200 ? h.p.slice(0, 200).replace(/\s\S*$/, "") + "…" : h.p; return "<li><span>" + link(h.href, h.title) + "<small>" + esc(p) + "</small></span></li>"; }, 3) : "";
      if (!head && !more) return res("<p>Non trovo niente su questo nel Manuale. Prova con una parola chiave: stress, posizione, Fama, Ordinanza, esperienza.</p>", { chips: [goChip("Apri il Manuale", "/?pag=manuale")] });
      return res(head + more, { say: rule ? rule[1] + ". " + rule[2].replace(/<[^>]+>/g, "") : "Ecco cosa dice il Manuale.", chips: hits.length ? ["Apri la prima"] : [goChip("Apri il Manuale", "/?pag=manuale")] });
    }, function () { return res(head || "<p>Il Manuale non risponde. Riprova tra poco.</p>"); });
  }
  function charAns(q, soft) {
    var S = P().S || {}, ids = [S.approvate, S.revisione, S.prestavolti].filter(Boolean);
    var f = fold(q).replace(/\b(e|è|libero|libera|preso|presa|disponibile|chi gioca|chi interpreta|scheda di|occupato|occupata|il|la|lo|jarvis|ancora|gia)\b/g, " ").replace(/[?!.]/g, " ").replace(/\s+/g, " ").trim();
    if (f.length < 3) return Promise.resolve(res("<p>Di quale personaggio parli?</p>"));
    return Promise.all(ids.map(function (id) { return sectionTopics(id).then(function (l) { return l.map(function (t) { t.sec = id; return t; }); }, function () { return []; }); })).then(function (all) {
      CTX.last = "char";
      var hit = [].concat.apply([], all).filter(function (t) { return fold(t.title + " " + t.desc).indexOf(f) >= 0; });
      if (!hit.length) return soft ? res("<p>Non ho capito, e non trovo neppure un personaggio con quel nome. Scrivi «aiuto» per vedere cosa so fare.</p>", { chips: ["Cosa sai fare?"] }) : res("<p><b>" + esc(cap(f)) + "</b> non ha una scheda: per quanto ne so è <b>libero</b>.</p>", { say: cap(f) + " è libero.", chips: [goChip("Vai al Registro", "/?f=" + (S.schedario || "65112874")), "E un altro personaggio?"] });
      var lab = function (t) { return String(t.sec) === String(S.approvate) ? "scheda approvata" : String(t.sec) === String(S.revisione) ? "scheda in revisione" : "prenotato"; };
      var items = hit.map(function (t) { return Object.assign({}, t, { href: "/?t=" + t.tid }); });
      return res("<p>" + esc(hit[0].title) + ": " + lab(hit[0]) + ", lo gioca " + esc(hit[0].starter) + ".</p>" + (hit.length > 1 ? listHtml(items.slice(1), function (t) { return "<li><span>" + link(t.href, t.title) + "<small>" + esc(lab(t)) + " · " + esc(t.starter) + "</small></span></li>"; }, 4) : ""), { say: hit[0].title + ": " + lab(hit[0]) + ".", chips: [goChip("Apri la scheda", items[0].href)] });
    });
  }
  function staffAns() {
    var S = P().S || {}, G = gameFids();
    return Promise.all([S.revisione ? sectionTopics(S.revisione).catch(function () { return []; }) : [], S.presentazioni ? sectionTopics(S.presentazioni).catch(function () { return []; }) : [], active().catch(function () { return []; })]).then(function (r) {
      var rev = r[0], pres = r[1].filter(function (t) { return t.replies === 0; }), stale = r[2].filter(function (t) { return G[t.fid] && t.when && Date.now() - t.when > 72 * 36e5 && !/archivio|chius/i.test(t.where); });
      var blk = function (title, list, empty, fn) { return '<p class="jv-k">' + title + " · " + list.length + "</p>" + (list.length ? '<ul class="jv-ls">' + list.slice(0, 6).map(fn).join("") + "</ul>" : '<p class="jv-mut">' + empty + "</p>"); };
      return "<p>Rapporto per lo staff.</p>" + blk("Schede in revisione", rev, "Nessuna scheda da controllare.", function (t) { return "<li><span>" + link("/?t=" + t.tid, t.title) + "<small>" + esc(t.starter) + ", " + esc(ago(t.when)) + "</small></span></li>"; }) +
        blk("Presentazioni senza risposta", pres, "Tutti hanno ricevuto un benvenuto.", function (t) { return "<li><span>" + link("/?t=" + t.tid, t.title) + "<small>" + esc(t.starter) + "</small></span></li>"; }) +
        blk("Giocate ferme da oltre 72 ore", stale, "Nessuna giocata ferma.", function (t) { return "<li><span>" + link("/?t=" + t.tid + "&view=getlastpost", t.title) + "<small>" + esc(t.where) + " · ultimo " + esc(t.who) + "</small></span><span class=\"n hot\">" + esc(ago(t.when)) + "</span></li>"; });
    });
  }
  function postBox() { return $('textarea[name="Post"]') || $("textarea#Post") || $("form[name=REPLIER] textarea"); }
  function postCheck() {
    var t = postBox();
    if (!t) return res("<p>In questa pagina non vedo un post aperto. Quando scrivi una risposta, chiedimelo di nuovo.</p>");
    var v = t.value, chars = v.length, words = (v.trim().match(/\S+/g) || []).length, calls = (v.match(/^\s*@jarvis\b/gim) || []).length, rolls = (v.match(/\[\s*(tira|resisti|fortuna|ingaggio)\s+\d\s*d/gi) || []).length;
    var note = !words ? "È ancora vuoto." : words < 80 ? "Un po' corto per un turno di gioco, ma è una scelta tua." : words > 900 ? "È lungo: considera di dividerlo." : "Lunghezza giusta per un turno.";
    return res("<p><b>" + chars + "</b> caratteri, <b>" + words + "</b> parole, circa " + Math.max(1, Math.round(words / 200)) + " minuti di lettura. " + note + "</p>" + (calls || rolls ? "<p>Ci sono " + [calls && plural(calls, "chiamata a Jarvis", "chiamate a Jarvis"), rolls && plural(rolls, "tiro della skin", "tiri della skin")].filter(Boolean).join(" e ") + ".</p>" : ""));
  }
  function putCode(code) {
    var t = postBox();
    if (t) {
      var s = t.selectionStart != null ? t.selectionStart : t.value.length, e = t.selectionEnd != null ? t.selectionEnd : s;
      if (D.activeElement !== t && !t._jvTouched) { s = e = t.value.length; }
      var pre = t.value.slice(0, s), ins = (pre && !/\n$/.test(pre) ? "\n" : "") + code + "\n";
      t.value = pre + ins + t.value.slice(e); t.selectionStart = t.selectionEnd = s + ins.length;
      t.dispatchEvent(new Event("input", { bubbles: true }));
      return "Fatto: l'ho scritto nel tuo post. Quando lo invii, rispondo lì davanti a tutti.";
    }
    try { navigator.clipboard.writeText(code); } catch (e) {}
    return "Qui non vedo un post aperto: l'ho copiato, incollalo nella tua risposta. La riga è <b>" + esc(code) + "</b>.";
  }

    /* =================== Jarvis nelle giocate: le righe «@Jarvis …» dei post =================== */
  /* Il caso dipende dal numero del messaggio e dalla posizione della riga:
     tutti vedono la stessa risposta, e ricaricare la pagina non la cambia. */
  var RING = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="rgba(255,43,43,.25)" stroke-width="1"/><circle cx="24" cy="24" r="17" fill="none" stroke="#ff2b2b" stroke-width="2.4" stroke-dasharray="72 35"/><circle cx="24" cy="24" r="11.5" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.4" stroke-dasharray="9 5"/><circle cx="24" cy="24" r="4.5" fill="#ff2b2b"/></svg>';
  var PUBHELP = [["@Jarvis tira Colpire 2 rischiosa standard", "un tiro d'azione (anche spinta, aiuto, patto, potere)"], ["@Jarvis resisti Corpo 2", "resistere a una conseguenza"], ["@Jarvis fortuna 2", "un tiro di fortuna; c'è anche ingaggio"], ["@Jarvis complicazione", "un imprevisto per la scena"], ["@Jarvis png", "un passante con un nome e un segreto"], ["@Jarvis titolo", "la prima pagina del Bugle"], ["@Jarvis avvistamento", "una segnalazione di The Pulse"], ["@Jarvis regola stress", "una regola in breve"], ["@Jarvis chi è Elettro", "un evaso del Raft"], ["@Jarvis minacce", "gli orologi della città"]];
  function pubReply(cmd, r, who) {
    var f = fold(cmd), n = who ? ", " + who : "";
    if (!f || /^(aiuto|help|comandi|\?)/.test(f)) return '<p>Ecco cosa posso fare qui, davanti a tutti' + n + ':</p><ul class="jv-ls">' + PUBHELP.map(function (x) { return "<li><span><b>" + esc(x[0]) + "</b><small>" + esc(x[1]) + "</small></span></li>"; }).join("") + "</ul>";
    if (/\b(tir[ao]|lancia|resist[io]|fortuna|ingaggio|dad[oi])\b/.test(f) || ACTS.some(function (a) { return new RegExp("^" + fold(a) + "\\b").test(f); })) {
      var p = parseRoll(f);
      if (!p.kind) p.kind = "tira";
      if (p.kind === "tira" && (!p.act || p.n == null)) return "<p>Mi servono almeno l'azione e i punti" + n + ". Per esempio: <b>@Jarvis tira Colpire 2 rischiosa standard</b>.</p>";
      if (p.kind === "resisti" && (!p.attr || p.n == null)) return "<p>Per resistere mi servono l'attributo e il suo valore" + n + ". Per esempio: <b>@Jarvis resisti Corpo 2</b>.</p>";
      if (p.n == null) p.n = 2;
      var s = specOf({ kind: p.kind, act: p.act, attr: p.attr, n: p.n, pos: p.pos, eff: p.eff, x: p.x });
      var rr = rollWith(r, s.kind, s.n, s.label, s.pos, s.eff);
      var line = pickR(r, rr.lv === "crit" ? ["Notevole" + n + ".", "Impeccabile" + n + "."] : rr.lv === "ok" ? ["Fatto" + n + ".", "Pulito" + n + "."] : rr.lv === "mid" ? ["Riuscito" + n + ", ma c'è un prezzo.", "Funziona" + n + ". Più o meno."] : ["Non è andata" + n + ".", "Suggerisco un piano B" + n + "."]);
      return "<p>" + line + "</p>" + rollCard(rr, { tag: "registrato", cost: s.cost, foot: "Legato a questo messaggio: uguale per tutti" });
    }
    var gk = genKind(f); if (gk) return "<p>" + pickR(r, ["Ecco " + GENLAB[gk] + n + ".", "Ne ho uno" + n + "."]) + '</p><p class="jv-gen1">' + gen[gk](r) + "</p>";
    var rf = raft().filter(function (x) { return f.indexOf(fold(x.n)) >= 0 || (x.real && f.indexOf(fold(x.real)) >= 0); })[0];
    if (rf) return "<p><b>" + esc(rf.n) + "</b>" + (rf.real ? ", cioè " + esc(rf.real) + "," : "") + " " + (rf.run ? "è ancora libero" : "è stato ripreso") + ". Livello " + esc(rf.lv) + (rf.bounty ? ", taglia " + esc(rf.bounty) : "") + ".</p>" + (rf.note ? "<p>" + esc(rf.note) + "</p>" : "");
    if (/\b(orologi|minacc)/.test(f)) { var c = clocks(); return c.length ? "<p>Gli orologi della città:</p>" + c.map(function (k) { return '<div class="jv-clk">' + clockSvg(k.n, k.f) + "<div><b>" + esc(k.title) + "</b><small>" + esc(k.fac || "") + "</small></div></div>"; }).join("") : "<p>Nessuna minaccia aperta, per ora.</p>"; }
    var rule = GLOSS.filter(function (g) { return g[0].test(f); })[0];
    if (rule) return "<p><b>" + rule[1] + "</b>. " + rule[2] + "</p>";
    if (/^(ciao|salve|buongiorno|buonasera|ehi|hey)\b/.test(f)) return "<p>" + pickR(r, ["Buonasera" + n + ". Sono in ascolto.", "Presente" + n + ". Cosa le serve?", "Ai suoi ordini" + n + "."]) + "</p>";
    if (/^grazie/.test(f)) return "<p>" + pickR(r, ["Sempre a disposizione" + n + ".", "Dovere" + n + "."]) + "</p>";
    if (/barzellett|battuta/.test(f)) return "<p>" + pickR(r, JOKES) + "</p>";
    return "<p>Non ho capito" + n + ". Scrivi <b>@Jarvis aiuto</b> per vedere cosa posso fare in una giocata.</p>";
  }
  var CALL = /^\s*@\s*jarvis\b[\s,:!.-]*/i;
  function renderPosts(root) {
    $$('li[id^="ee"].post', root).forEach(function (post) {
      var body = $(".pls-prose", post) || $("table.color td", post) || $(".color", post);
      if (!body || body.dataset.jv || !/@\s*jarvis/i.test(body.textContent)) return;
      body.dataset.jv = "1";
      var pid = post.id.replace(/\D/g, ""), au = $('.nick a[class*="user"], a[class*="user"]', post), who = au ? au.textContent.trim() : "";
      var k = 0;
      var segs = body.innerHTML.split(/(<br\s*\/?>)/i);
      var changed = false;
      for (var i = 0; i < segs.length; i += 2) {
        var tmp = D.createElement("div"); tmp.innerHTML = segs[i];
        var txt = (tmp.textContent || "").replace(/\u00a0/g, " ");
        if (!CALL.test(txt)) continue;
        var cmd = txt.replace(CALL, "").trim();
        var r = rngFrom("jarvis:" + pid + ":" + (k++));
        var ans; try { ans = pubReply(cmd, r, who); } catch (e) { ans = "<p>Qualcosa non ha funzionato nei miei circuiti.</p>"; }
        segs[i] = '<div class="jv-pub"><div class="jv-pub-q"><b>@Jarvis</b> ' + esc(cmd) + '</div><div class="jv-pub-a"><span class="jv-pub-av">' + RING + '</span><div class="jv-pub-b"><p class="jv-pub-n">J.A.R.V.I.S. <small>bot di The Pulse' + (who ? " · risponde a " + esc(who) : "") + "</small></p>" + ans + "</div></div></div>";
        if (segs[i + 1]) segs[i + 1] = "";
        changed = true;
      }
      if (changed) body.innerHTML = segs.join("");
    });
  }
  window.JARVIS.render = renderPosts;

    /* =================== la conversazione =================== */
  var ICO = {
    glyph: '<svg class="jv-glyph pls-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>'
  };
  var UI = {};
  (function () {
    var el, log, inp, open = false, voice = false, busy = false;
    try { voice = localStorage.getItem("jv-voice") === "1"; } catch (e) {}
    var KEY = function () { return "jv-chat-" + (me().mid || "ospite"); };

    function build() {
      el = D.createElement("aside");
      el.className = "jv"; el.id = "jv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Conversazione con J.A.R.V.I.S.");
      el.innerHTML =
        '<header class="jv-h"><svg class="jv-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="rgba(255,43,43,.2)" stroke-width="1"/><circle class="r1" cx="24" cy="24" r="17" stroke="#ff2b2b" stroke-width="2.2" stroke-dasharray="72 35"/><circle class="r2" cx="24" cy="24" r="11.5" stroke="rgba(255,255,255,.55)" stroke-width="1.4" stroke-dasharray="9 5"/><circle class="r3" cx="24" cy="24" r="4.5" fill="#ff2b2b"/></svg>' +
        '<div class="jv-id"><b>J.A.R.V.I.S.</b><small><i></i><span data-jv-st>In linea</span></small></div>' +
        '<button type="button" class="jv-ic" data-jv-clear aria-label="Ricomincia la conversazione" title="Ricomincia">' + ICO.trash + "</button>" +
        '<button type="button" class="jv-ic" data-jv-voice aria-pressed="' + voice + '" aria-label="Risposte a voce" title="Risposte a voce">' + ICO.vol + "</button>" +
        '<button type="button" class="jv-ic" data-jv-close aria-label="Chiudi Jarvis" title="Chiudi (Esc)">' + ICO.x + "</button></header>" +
        '<section class="jv-pn"><div class="jv-log" aria-live="polite"></div></section>' +
        '<form class="jv-in"><input type="text" aria-label="Scrivi a Jarvis" placeholder="Scrivi a Jarvis…" autocomplete="off" maxlength="200">' +
        ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="jv-ic mic" aria-label="Parla con Jarvis" title="Parla">' + ICO.mic + "</button>" : "") +
        '<button type="submit" class="jv-ic send" aria-label="Invia">' + ICO.send + "</button></form>";
      D.body.appendChild(el);
      log = $(".jv-log", el); inp = $(".jv-in input", el);
      $("[data-jv-close]", el).addEventListener("click", function () { UI.close(); });
      $("[data-jv-clear]", el).addEventListener("click", function () { log.innerHTML = ""; CTX.flow = null; CTX.last = null; save(); hello(true); });
      $("[data-jv-voice]", el).addEventListener("click", function () { voice = !voice; this.setAttribute("aria-pressed", voice); try { localStorage.setItem("jv-voice", voice ? "1" : "0"); } catch (e) {} if (voice) speak("Voce attivata."); else if (window.speechSynthesis) speechSynthesis.cancel(); });
      $(".jv-in", el).addEventListener("submit", function (e) { e.preventDefault(); UI.ask(inp.value); });
      var mic = $(".jv-in .mic", el); if (mic) mic.addEventListener("click", listen);
      el.addEventListener("click", function (e) {
        var c = e.target.closest(".jv-qr button"); if (c) { chip(c._jv || c.textContent); return; }
        var a = e.target.closest("a[data-jv-go]"); if (a) { try { sessionStorage.setItem("jv-reopen", "1"); } catch (x) {} }
      });
      restore();
    }

    /* ---------- messaggi ---------- */
    function scrollEnd() { var p = log.parentNode; requestAnimationFrame(function () { p.scrollTop = p.scrollHeight; }); }
    function add(who, html) {
      var m = D.createElement("div"); m.className = "jv-m " + who; m.innerHTML = html;
      log.appendChild(m); scrollEnd(); return m;
    }
    /* le parole compaiono una alla volta, come se Jarvis le stesse scrivendo */
    function reveal(m) {
      var words = [], tw = D.createTreeWalker(m, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest(".jv-card,.jv-clk,.jv-raft,.jv-qr") || !n.textContent.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
      var nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(function (n) {
        var frag = D.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(D.createTextNode(w)); return; } var s = D.createElement("span"); s.className = "w"; s.textContent = w; frag.appendChild(s); words.push(s); });
        n.parentNode.replaceChild(frag, n);
      });
      var step = Math.max(6, Math.min(28, 1400 / Math.max(1, words.length)));
      words.forEach(function (s, i) { s.style.animationDelay = Math.round(i * step) + "ms"; });
      $$(".jv-card,.jv-clk,.jv-raft,.jv-qr", m).forEach(function (b) { b.style.animationDelay = Math.round(words.length * step) + "ms"; b.classList.add("late"); });
      setTimeout(function () { $$(".w", m).forEach(function (s) { s.replaceWith(s.textContent); }); m.normalize(); $$(".late", m).forEach(function (b) { b.classList.remove("late"); b.style.animationDelay = ""; }); save(); }, words.length * step + 600);
    }
    function chipsHtml(ch) {
      if (!ch || !ch.length) return "";
      return '<div class="jv-qr">' + ch.map(function (c, i) { var t = typeof c === "string" ? c : c.t; return '<button type="button" data-i="' + i + '">' + esc(t) + "</button>"; }).join("") + "</div>";
    }
    function jarvisSays(r, m) {
      m = m || add("j", "");
      m.innerHTML = r.html + chipsHtml(r.chips);
      if (r.chips) $$(".jv-qr button", m).forEach(function (b, i) { b._jv = r.chips[i]; });
      reveal(m); scrollEnd();
      if (r.say) speak(r.say);
      if (r.go) setTimeout(function () { try { sessionStorage.setItem("jv-reopen", "1"); } catch (x) {} location.href = r.go; }, 900);
      return m;
    }
    function dropChips() { $$(".jv-qr", log).forEach(function (q) { q.remove(); }); }
    function chip(c) {
      if (typeof c === "string") return UI.ask(c);
      if (c.a === "go") { try { sessionStorage.setItem("jv-reopen", "1"); } catch (x) {} location.href = c.v; return; }
      if (c.a === "put") { dropChips(); add("u", esc(c.t)); var t = putCode(c.v); jarvisSays({ html: "<p>" + t + "</p>" }); save(); return; }
      if (c.a === "say") return UI.ask(c.v, c.t);
    }
    UI.ask = function (q, shown) {
      q = String(q || "").trim(); if (!q || busy) return;
      if (!open) UI.open();
      inp.value = ""; dropChips();
      add("u", esc(shown || q));
      var m = add("j", '<span class="jv-typing" aria-label="Jarvis sta scrivendo"><i></i><i></i><i></i></span>');
      busy = true; el.classList.add("busy");
      var t0 = Date.now();
      reply(q).then(null, function () { return res("<p>Il forum non risponde. Riprova tra un momento.</p>"); }).then(function (r) {
        var think = 420 + Math.min(700, (r.html.replace(/<[^>]+>/g, "").length) * 2);
        setTimeout(function () { busy = false; el.classList.remove("busy"); jarvisSays(r, m); save(); }, Math.max(0, think - (Date.now() - t0)));
      });
    };
    function save() {
      try {
        var h = $$(".jv-m", log).slice(-24).map(function (m) { var c = m.cloneNode(true); $$(".jv-qr,.jv-typing", c).forEach(function (q) { q.remove(); }); $$(".w", c).forEach(function (s) { s.replaceWith(s.textContent); }); $$(".late", c).forEach(function (b) { b.classList.remove("late"); b.style.animationDelay = ""; }); return [m.classList.contains("u") ? "u" : "j", c.innerHTML.replace(/ roll"/g, '"')]; });
        sessionStorage.setItem(KEY(), JSON.stringify({ log: h, ctx: { last: CTX.last, zone: CTX.zone, list: CTX.list, gen: CTX.gen, spec: CTX.spec } }));
      } catch (e) {}
    }
    function restore() {
      try {
        var s = JSON.parse(sessionStorage.getItem(KEY()) || "null"); if (!s) return;
        (s.log || []).forEach(function (x) { add(x[0], x[1]); });
        Object.assign(CTX, s.ctx || {});
      } catch (e) {}
    }
    function hello(force) {
      if (!force && $(".jv-m", log)) return;
      var m = add("j", '<span class="jv-typing"><i></i><i></i><i></i></span>');
      el.classList.add("busy"); busy = true;
      status().then(function (s) { return s; }, function () { return ""; }).then(function (s) {
        var t = greet() + " " + s;
        setTimeout(function () {
          busy = false; el.classList.remove("busy");
          jarvisSays(res("<p>" + t + "</p><p>Di cosa hai bisogno?</p>", { say: t, chips: ["Tocca a me?", "Fammi un rapporto", "Tira un dado", "Dammi uno spunto", "Cosa sai fare?"] }), m);
          save();
        }, 500);
      });
    }

    /* ---------- voce ---------- */
    function speak(t) {
      if (!voice || !t || !window.speechSynthesis) return;
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400)); u.lang = "it-IT"; u.rate = 1.04; u.pitch = .92;
        var vs = speechSynthesis.getVoices().filter(function (v) { return /^it/i.test(v.lang); });
        u.voice = vs.filter(function (v) { return /luca|cosimo|diego|giorgio|male|uomo/i.test(v.name); })[0] || vs[0] || null;
        el.classList.add("talk"); u.onend = u.onerror = function () { el.classList.remove("talk"); };
        speechSynthesis.speak(u);
      } catch (e) {}
    }
    function listen() {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, b = this; if (!SR) return;
      var r = new SR(); r.lang = "it-IT"; r.interimResults = false; r.maxAlternatives = 1;
      b.classList.add("rec"); inp.placeholder = "Ti ascolto…";
      r.onresult = function (e) { UI.ask(e.results[0][0].transcript); };
      r.onend = r.onerror = function () { b.classList.remove("rec"); inp.placeholder = "Scrivi a Jarvis…"; };
      try { r.start(); } catch (e) { b.classList.remove("rec"); }
    }

    /* ---------- apri e chiudi ---------- */
    function topPx() {
      var n = $(".pls-mb-jv"), best = 0;
      while (n && n !== D.body) { var cs = getComputedStyle(n); if (cs.position === "fixed" || cs.position === "sticky") { var r = n.getBoundingClientRect(); if (r.bottom > 0 && r.bottom < 160) best = Math.max(best, Math.round(r.bottom)); } n = n.parentElement; }
      return best;
    }
    UI.top = topPx;
    var stT;
    UI.open = function () {
      if (!el) build();
      el.style.setProperty("--jtop", topPx() + "px");
      el.classList.add("on"); open = true; bubble.hide();
      var bt = $(".pls-mb-jv"); if (bt) { bt.classList.add("on"); $("a", bt).setAttribute("aria-expanded", "true"); }
      var st = $("[data-jv-st]", el), tick = function () { st.textContent = "In linea · New York " + nyTime(); }; tick(); clearInterval(stT); stT = setInterval(tick, 30000);
      hello(); scrollEnd();
      setTimeout(function () { if (innerWidth > 620) inp.focus(); }, 80);
    };
    UI.close = function () {
      if (!el) return; el.classList.remove("on"); open = false; clearInterval(stT);
      if (window.speechSynthesis) speechSynthesis.cancel();
      var bt = $(".pls-mb-jv"); if (bt) { bt.classList.remove("on"); var a = $("a", bt); a.setAttribute("aria-expanded", "false"); a.focus(); }
    };
    UI.toggle = function () { open ? UI.close() : UI.open(); };
    UI.badge = function (n) { var b = $(".pls-mb-jv .jv-badge") || $(".jv-fab .jv-badge"); if (b) b.textContent = n ? String(n) : ""; };
    UI.isOpen = function () { return open; };
    /* un messaggio arrivato da solo (la nuvoletta) entra nella conversazione quando la apri */
    UI.inject = function (r) { if (!el) build(); var m = add("j", ""); m.innerHTML = r.html + chipsHtml(r.chips); if (r.chips) $$(".jv-qr button", m).forEach(function (b, i) { b._jv = r.chips[i]; }); save(); };
    addEventListener("resize", function () { if (open) el.style.setProperty("--jtop", topPx() + "px"); });
  })();

  /* =================== la nuvoletta: Jarvis parla per primo =================== */
  var bubble = (function () {
    var b, t;
    function show(r, ms) {
      if (UI.isOpen()) return;
      var btn = $(".pls-mb-jv") || $(".jv-fab"); if (!btn) return;
      if (!b) { b = D.createElement("div"); b.className = "jv-bub"; b.setAttribute("role", "status"); D.body.appendChild(b); }
      var rc = btn.getBoundingClientRect();
      b.style.top = Math.round(rc.bottom + 10) + "px"; b.style.right = Math.max(10, Math.round(innerWidth - rc.right - 8)) + "px";
      b.innerHTML = '<span class="jv-bub-av">' + RING + '</span><div class="jv-bub-t"><b>J.A.R.V.I.S.</b>' + r.html + '</div><button type="button" aria-label="Chiudi">' + ICO.x + "</button>";
      b.querySelector("button").addEventListener("click", function (e) { e.stopPropagation(); hide(); });
      b.onclick = function () { hide(); UI.inject(r); UI.open(); };
      requestAnimationFrame(function () { b.classList.add("on"); });
      clearTimeout(t); t = setTimeout(hide, ms || 12000);
      try { sessionStorage.setItem("jv-bub-at", String(Date.now())); } catch (e) {}
    }
    function hide() { if (b) b.classList.remove("on"); }
    return { show: show, hide: hide };
  })();
  function proactive() {
    var M = me(); if (!M.mid) return;
    var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} };
    var last = +(ss("jv-bub-at") || 0); if (Date.now() - last < 90e3) return;
    myScenes(false, 12).then(function (sc) {
      if (!sc) return;
      var w = sc.filter(function (x) { return x.waiting; }); UI.badge(w.length);
      var prev = null; try { prev = JSON.parse(localStorage.getItem("jv-wait-" + M.mid) || "null"); } catch (e) {}
      var ids = w.map(function (x) { return x.tid; }); try { localStorage.setItem("jv-wait-" + M.mid, JSON.stringify(ids)); } catch (e) {}
      var tid = (location.search.match(/[?&]t=(\d+)/) || [])[1];
      var here = tid && w.filter(function (x) { return x.tid === tid; })[0];
      if (here && !ss("jv-here-" + tid)) { ss("jv-here-" + tid, "1"); return bubble.show(res("<p>Tocca a te in questa giocata" + dear() + ". Ti serve un tiro o uno spunto?</p>", { chips: ["Tira un dado", "Dammi uno spunto", "Controlla il mio post"] })); }
      var fresh = prev ? w.filter(function (x) { return prev.indexOf(x.tid) < 0; }) : [];
      if (fresh.length) { var f0 = fresh[0]; return bubble.show(res("<p>" + esc(f0.who) + " ti ha risposto in «" + esc(f0.title) + "».</p>", { chips: [goChip("Apri la giocata", "/?t=" + f0.tid + "&view=getlastpost"), "Tocca a me?"] })); }
      if (!ss("jv-hi")) {
        ss("jv-hi", "1");
        var o = ordinanza();
        bubble.show(res("<p>" + greet() + " " + (w.length ? "Ti aspettano in " + plural(w.length, "giocata", "giocate") + "." : o ? "Mancano " + plural(o.g, "giorno", "giorni") + " all'Ordinanza 77." : "Sono in linea.") + "</p>", { chips: w.length ? ["Tocca a me?", "Fammi un rapporto"] : ["Fammi un rapporto", "Dammi uno spunto"] }), 9000);
      }
    }, function () {});
  }

  /* =================== il pulsante nella barra e l'avvio =================== */
  function mount() {
    if (!$("#jv-css")) { var st = D.createElement("style"); st.id = "jv-css"; st.textContent = CSS; D.head.appendChild(st); }
    if ($(".pls-mb-jv")) return true;
    var s = $(".menuwrap li.pls-mb-search") || $(".menuwrap ul.left > li");
    if (!s) return false;
    var li = D.createElement("li");
    li.className = "menu pls-mb-i pls-mb-jv";
    li.innerHTML = '<a href="#" title="J.A.R.V.I.S. (Alt+J)" aria-label="Parla con Jarvis" aria-expanded="false" aria-controls="jv"><span class="pls-mb-ico">' + ICO.glyph + '<em class="jv-badge"></em></span><span class="pls-mb-lab">Jarvis</span></a>';
    s.parentNode.insertBefore(li, s);
    li.firstChild.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); UI.toggle(); });
    setTimeout(function () {
      if (li.offsetParent || $(".jv-fab")) return;
      var f = D.createElement("button"); f.type = "button"; f.className = "jv-fab"; f.setAttribute("aria-label", "Parla con Jarvis"); f.innerHTML = ICO.glyph + '<em class="jv-badge"></em>';
      f.addEventListener("click", UI.toggle); D.body.appendChild(f);
    }, 400);
    return true;
  }
  function boot() {
    var tries = 0;
    (function wait() {
      var ready = D.body.classList.contains("pls-ready") || tries > 40;
      if (ready) { try { renderPosts(D); } catch (e) {} }
      if (ready && mount()) return start();
      if (tries++ < 60) setTimeout(wait, 150);
    })();
  }
  function start() {
    var mw = $(".menuwrap");
    if (mw && window.MutationObserver) { var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { if (!$(".pls-mb-jv")) mount(); }, 120); }).observe(mw, { childList: true, subtree: true }); }
    D.addEventListener("keydown", function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "j" || e.key === "J" || e.code === "KeyJ")) { e.preventDefault(); UI.toggle(); }
      else if (e.key === "Escape" && UI.isOpen()) UI.close();
    });
    var pb = postBox(); if (pb) ["keyup", "click"].forEach(function (ev) { pb.addEventListener(ev, function () { pb._jvTouched = true; }); });
    var re = null; try { re = sessionStorage.getItem("jv-reopen"); sessionStorage.removeItem("jv-reopen"); } catch (e) {}
    if (re) setTimeout(function () { UI.open(); }, 250);
    else setTimeout(proactive, 3500);
  }
  window.JARVIS.open = function () { UI.open(); };
  window.JARVIS.ask = function (q) { UI.ask(q); };
  var CSS = ".jv,.jv *,.jv-pub,.jv-pub *,.jv-bub,.jv-bub *{box-sizing:border-box}.jv{--jr:#ff2b2b;--jbg:#08080a;--jp:#0e0e11;--jl:rgba(255,255,255,.08);--jl2:rgba(255,255,255,.14);--jt:#eeece6;--jm:#9a978f;--jd:#6c6a65;--jok:#3ddc84;--jw:#ffb02e;--jui:\"Inter Tight\",Inter,\"Segoe UI\",system-ui,sans-serif;--jmo:\"JetBrains Mono\",ui-monospace,Menlo,monospace;--jdi:Anton,Impact,\"Arial Narrow\",sans-serif;--jse:Newsreader,Georgia,serif;position:fixed;z-index:9000;top:var(--jtop,56px);right:0;bottom:0;width:min(440px,100vw);display:flex;flex-direction:column;background:var(--jbg);color:var(--jt);font:400 14.5px/1.5 var(--jui);text-align:left;letter-spacing:normal;text-transform:none;border-left:1px solid rgba(255,43,43,.32);box-shadow:-30px 0 60px -20px rgba(0,0,0,.85);transform:translateX(104%);visibility:hidden;transition:transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s .45s}.jv.on{transform:none;visibility:visible;transition:transform .45s cubic-bezier(.2,.8,.2,1)}.jv::before{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(255,43,43,.035) 1px,transparent 1px) 0 0/100% 28px,linear-gradient(90deg,rgba(255,43,43,.035) 1px,transparent 1px) 0 0/28px 100%;-webkit-mask:linear-gradient(180deg,#000,transparent 50%);mask:linear-gradient(180deg,#000,transparent 50%)}.jv a{color:var(--jt);text-decoration:none;border-bottom:1px solid rgba(255,43,43,.55)}.jv a:hover{color:#fff;border-color:var(--jr)}.jv button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-transform:none;letter-spacing:normal}.jv :focus-visible{outline:2px solid var(--jr);outline-offset:2px}.jv [hidden]{display:none!important}.jv-h{position:relative;display:flex;align-items:center;gap:12px;padding:14px 16px 12px;border-bottom:1px solid var(--jl)}.jv-ring{flex:none;width:44px;height:44px}.jv-ring circle{fill:none;stroke-linecap:round}.jv-ring .r3{fill:#ff2b2b;transform-origin:50% 50%;transition:transform .3s}.jv.on .jv-ring .r1{animation:jvspin 9s linear infinite;transform-origin:50% 50%}.jv.on .jv-ring .r2{animation:jvspin 14s linear infinite reverse;transform-origin:50% 50%}.jv.busy .jv-ring .r1{animation-duration:1.2s}.jv.talk .jv-ring .r3{animation:jvpulse .5s ease-in-out infinite alternate}@keyframes jvspin{to{transform:rotate(360deg)}}@keyframes jvpulse{to{transform:scale(1.5)}}.jv-id{flex:1;min-width:0}.jv-id b{display:block;font:400 21px/1 var(--jdi);letter-spacing:.14em}.jv-id small{display:flex;align-items:center;gap:7px;margin-top:5px;font:500 10px/1 var(--jmo);letter-spacing:.08em;text-transform:uppercase;color:var(--jm)}.jv-id small i{width:6px;height:6px;border-radius:50%;background:var(--jok);box-shadow:0 0 8px var(--jok)}.jv.busy .jv-id small i{background:var(--jw);box-shadow:0 0 8px var(--jw)}.jv-ic{display:grid;place-items:center;width:32px;height:32px;border:1px solid var(--jl2)!important;border-radius:50%;color:var(--jm)!important;transition:color .2s,border-color .2s,background .2s}.jv-ic:hover{color:#fff!important;border-color:#fff!important}.jv .jv-ic[aria-pressed=\"true\"]{color:#0a0a0b!important;background:var(--jr);border-color:var(--jr)!important}.jv-ic svg{width:15px;height:15px}.jv-pn{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#2a2a30 transparent}.jv-log{padding:16px 16px 10px;display:flex;flex-direction:column;gap:12px}.jv-m{max-width:94%;animation:jvin .35s cubic-bezier(.2,.8,.2,1)}@keyframes jvin{from{opacity:0;transform:translateY(6px)}}.jv-m.j{align-self:flex-start;padding:12px 14px;background:var(--jp);border:1px solid var(--jl);border-left:2px solid var(--jr);border-radius:2px 14px 14px 14px}.jv-m.u{align-self:flex-end;padding:9px 13px;background:#1d1d23;border-radius:14px 14px 3px 14px;color:#fff}.jv-m.j p{margin:0}.jv-m.j>*+*{margin-top:8px}.jv-m.j b{color:#fff;font-weight:600}.jv-m .w{opacity:0;animation:jvw .22s ease-out forwards}@keyframes jvw{from{opacity:0;filter:blur(2px)}to{opacity:1;filter:none}}.jv-m .late{opacity:0;animation:jvin .4s cubic-bezier(.2,.8,.2,1) forwards}.jv-mut{color:var(--jm);font-size:13px}.jv-k{margin:14px 0 6px!important;font:500 10px var(--jmo);letter-spacing:.12em;text-transform:uppercase;color:var(--jm)}.jv-gen1{padding:10px 12px;border-left:2px solid rgba(255,255,255,.2);font:400 15.5px/1.45 var(--jse);color:#e2dfd8}.jv-ls{list-style:none;margin:6px 0 0;padding:0}.jv-ls li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-top:1px solid var(--jl)}.jv-ls li:first-child{border-top:0}.jv-ls li>span:first-child{flex:1;min-width:0}.jv-ls small{display:block;color:var(--jm);font-size:12px}.jv-ls .n{flex:none;font:500 11px var(--jmo);color:var(--jm);text-align:right}.jv-ls .hot{color:var(--jr)}.jv-rep li{align-items:center}.jv-typing{display:inline-flex;gap:4px;padding:4px 0}.jv-typing i{width:6px;height:6px;border-radius:50%;background:var(--jm);animation:jvdot 1s infinite}.jv-typing i:nth-child(2){animation-delay:.15s}.jv-typing i:nth-child(3){animation-delay:.3s}@keyframes jvdot{50%{opacity:.25;transform:translateY(-3px)}}.jv-qr{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px!important}.jv .jv-qr button{height:30px;padding:0 12px;border:1px solid rgba(255,43,43,.45);border-radius:99px;background:rgba(255,43,43,.06);font:500 12.5px var(--jui);color:#fff;transition:background .2s,border-color .2s}.jv .jv-qr button:hover{background:rgba(255,43,43,.22);border-color:var(--jr)}.jv-in{display:flex;align-items:center;gap:8px;padding:10px 14px 14px;border-top:1px solid var(--jl)}.jv .jv-in input{flex:1;min-width:0;width:auto;height:42px;margin:0;padding:0 16px;border:1px solid var(--jl2);border-radius:21px;background:#111114;color:#fff;font:400 14px var(--jui);font-style:normal;box-shadow:none;outline:0;-webkit-appearance:none;appearance:none}.jv .jv-in input:focus{border-color:var(--jr)}.jv .jv-in input:focus-visible{outline:0}.jv .jv-in input::placeholder{color:var(--jd);font-style:normal;opacity:1}.jv-in .jv-ic{width:42px;height:42px}.jv .jv-in .send{background:var(--jr);border-color:var(--jr)!important;color:#fff!important}.jv .jv-in .mic.rec{color:#fff!important;background:var(--jr);border-color:var(--jr)!important;animation:jvrec 1.2s infinite}@keyframes jvrec{50%{box-shadow:0 0 0 6px rgba(255,43,43,.2)}}.jv-card{position:relative;margin:10px 0 0;padding:13px 15px 11px;background:#0b0b0d;border:1px solid rgba(255,43,43,.35);color:#eeece6;font:400 14px/1.45 \"Inter Tight\",sans-serif;text-align:left;overflow:hidden}.jv-card::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--jc,#ff2b2b)}.jv-card .c-h{display:flex;justify-content:space-between;gap:10px;font:500 10px \"JetBrains Mono\",monospace;letter-spacing:.1em;text-transform:uppercase;color:#8d8a84}.jv-card .c-h b{color:#ff2b2b;font-weight:500}.jv-card .c-a{margin-top:8px;font:400 21px/1.05 Anton,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff}.jv-card .c-a small{margin-left:8px;font:500 11px \"JetBrains Mono\",monospace;letter-spacing:.06em;color:#8d8a84;text-transform:none}.jv-card .c-d{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.jv-die{display:grid;place-items:center;width:34px;height:34px;border:1px solid rgba(255,255,255,.22);font:400 19px/1 Anton,Impact,sans-serif;color:#8d8a84;background:#141418}.jv-die.top{color:#fff;border-color:var(--jc,#ff2b2b);background:color-mix(in srgb,var(--jc,#ff2b2b) 22%,#141418)}.jv-card.roll .jv-die{animation:jvdie .6s cubic-bezier(.2,.8,.2,1) both}.jv-card.roll .jv-die:nth-child(2){animation-delay:.06s}.jv-card.roll .jv-die:nth-child(3){animation-delay:.12s}.jv-card.roll .jv-die:nth-child(4){animation-delay:.18s}.jv-card.roll .jv-die:nth-child(5){animation-delay:.24s}.jv-card.roll .jv-die:nth-child(6){animation-delay:.3s}@keyframes jvdie{0%{transform:rotate(-90deg) scale(.4);opacity:0}70%{transform:rotate(8deg) scale(1.08)}}.jv-card .c-r{margin-top:10px;font:400 17px/1.1 Anton,Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--jc,#ff2b2b)}.jv-card .c-t{margin-top:4px;font:400 14.5px/1.45 Newsreader,Georgia,serif;color:#d9d6cf}.jv-card .c-m{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08);font:500 10.5px \"JetBrains Mono\",monospace;letter-spacing:.04em;color:#8d8a84}.jv-card .c-n{margin-top:6px;font:italic 400 13.5px/1.4 Newsreader,Georgia,serif;color:#b9b6ae}.jv-clk{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.08);text-align:left}.jv-clk:first-of-type{border-top:0}.jv-clk svg{width:52px;height:52px}.jv-clk svg path{fill:#222228;stroke:#08080a;stroke-width:1.5}.jv-clk svg path.f{fill:#ff2b2b}.jv-clk svg text{font:500 12px \"JetBrains Mono\",monospace;fill:#fff;text-anchor:middle}.jv-clk svg circle{fill:#08080a}.jv-clk b{display:block;font:600 14px/1.25 \"Inter Tight\",sans-serif;color:#fff}.jv-clk small{display:block;font-size:12px;color:#9a978f}.jv-raft{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.jv .jv-raft>div,.jv-pub .jv-raft>div{display:block;width:100%;margin:0;padding:7px 10px;border:1px solid rgba(255,255,255,.08);background:#0e0e11}.jv .jv-raft>div.no{opacity:.4}.jv-raft b{display:block;font:600 13px \"Inter Tight\",sans-serif;color:#fff}.jv-raft small{display:block;font:500 10.5px \"JetBrains Mono\",monospace;color:#9a978f}.jv-raft em{font-style:normal;color:#ff2b2b}.pls-mb-jv .pls-mb-ico{position:relative}.pls-mb-jv svg.jv-glyph{width:18px;height:18px}.pls-mb-jv em.jv-badge,.jv-fab em.jv-badge{position:absolute;top:-6px;right:-8px;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:#ff2b2b;font:600 9px/15px \"JetBrains Mono\",monospace;font-style:normal;color:#fff;text-align:center;box-shadow:0 0 0 2px #060607}.pls-mb-jv em.jv-badge:empty,.jv-fab em.jv-badge:empty{display:none}.pls-mb-jv.on .pls-mb-ico{color:#ff2b2b}.jv-fab{position:fixed;right:18px;bottom:18px;z-index:8999;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#0b0b0d;border:1px solid rgba(255,43,43,.5);color:#ff2b2b;box-shadow:0 12px 30px -10px rgba(0,0,0,.8);cursor:pointer}.jv-fab svg{width:24px;height:24px}.jv-bub{position:fixed;z-index:8998;display:flex;align-items:flex-start;gap:10px;width:min(330px,calc(100vw - 20px));padding:12px 12px 12px 12px;background:#0b0b0d;border:1px solid rgba(255,43,43,.45);border-radius:14px 2px 14px 14px;box-shadow:0 18px 40px -14px rgba(0,0,0,.85);color:#eeece6;font:400 14px/1.45 \"Inter Tight\",sans-serif;text-align:left;cursor:pointer;opacity:0;transform:translateY(-8px) scale(.97);transform-origin:100% 0;pointer-events:none;transition:opacity .35s,transform .35s cubic-bezier(.2,.8,.2,1)}.jv-bub.on{opacity:1;transform:none;pointer-events:auto}.jv-bub::before{content:\"\";position:absolute;top:-6px;right:14px;width:10px;height:10px;background:#0b0b0d;border-left:1px solid rgba(255,43,43,.45);border-top:1px solid rgba(255,43,43,.45);transform:rotate(45deg)}.jv-bub-av{flex:none;width:30px;height:30px}.jv-bub-av svg{width:30px;height:30px;animation:jvspin 9s linear infinite}.jv-bub-t{flex:1;min-width:0}.jv-bub-t b{display:block;margin-bottom:2px;font:400 13px/1 Anton,Impact,sans-serif;letter-spacing:.14em;color:#ff2b2b}.jv-bub-t p{margin:0}.jv-bub-t .jv-qr{display:none}.jv-bub>button{flex:none;display:grid;place-items:center;width:24px;height:24px;margin:-4px -4px 0 0;padding:0;border:0;background:none;color:#9a978f;cursor:pointer}.jv-bub>button svg{width:13px;height:13px}.jv-pub{margin:14px 0;font:400 14.5px/1.5 \"Inter Tight\",sans-serif;text-align:left;text-indent:0;letter-spacing:normal}.jv-pub-q{display:inline-block;margin-bottom:8px;padding:4px 10px;border:1px solid rgba(255,255,255,.14);border-radius:99px;font:500 12px \"JetBrains Mono\",monospace;color:#9a978f}.jv-pub-q b{color:#ff2b2b;font-weight:500}.jv-pub-a{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;background:#0b0b0d;border:1px solid rgba(255,43,43,.3);border-left:3px solid #ff2b2b;color:#eeece6}.jv-pub-av{flex:none;width:40px;height:40px}.jv-pub-av svg{width:40px;height:40px}.jv-pub-b{flex:1;min-width:0}.jv-pub-b p{margin:0;font:inherit;color:#eeece6}.jv-pub-b>*+*{margin-top:8px}.jv-pub-b b{color:#fff}.jv-pub-n{font:400 15px/1 Anton,Impact,sans-serif!important;letter-spacing:.14em;color:#fff!important}.jv-pub-n small{margin-left:8px;font:500 10px \"JetBrains Mono\",monospace;letter-spacing:.06em;color:#8d8a84;text-transform:uppercase}.jv-pub .jv-ls{list-style:none;margin:6px 0 0;padding:0}.jv-pub .jv-ls li{padding:6px 0;border-top:1px solid rgba(255,255,255,.08)}.jv-pub .jv-ls li:first-child{border-top:0}.jv-pub .jv-ls small{display:block;color:#9a978f;font-size:12px}.jv-pub .jv-gen1{padding:8px 12px;border-left:2px solid rgba(255,255,255,.2);font:400 15.5px/1.45 Newsreader,Georgia,serif;color:#e2dfd8}html.pls-giorno .jv-pub-a,html[data-theme=\"light\"] .jv-pub-a{background:#111114}@media (max-width:620px){.jv{width:100vw;border-left:0}.jv-raft{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.jv,.jv *,.jv-bub,.jv-bub *{animation:none!important;transition:none!important}.jv-m .w,.jv-m .late{opacity:1!important}}";
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();


})();
