/* =====================================================================
   THE PULSE · Marvel GDR · motore della skin
   marvelprovacciagdr.forumfree.it · New York, oggi, dopo il Blackout e l'Ordinanza 77.
   Il forum e' l'app The Pulse del Daily Bugle: mappa in diretta, segnalazioni, orologi di citta',
   avvistati, Bugle, i Dodici del Raft, scanner, fascicoli e tiri di Doppia Vita (Forged in the Dark).
   Il motore (registro dei personaggi, "Con chi entri?", turni, taccuino, archivio, bollettino)
   deriva dai forum precedenti di Skylark. Codice di Skylark, tutti i diritti riservati.
   ===================================================================== */
(function () {
  "use strict";
  var d = document, H = d.documentElement;
  if (window.PLS && window.PLS.ready) return;
  var I = (window.PLS = window.PLS || {});
  /* il compendio (pls-data.js) arriva solo quando serve */
  var DATA_SRC = (function () { var s = d.currentScript && d.currentScript.src; return s ? s.replace(/pls(\.min)?\.js(\?.*)?$/, "pls-data$1.js") : ""; })();
  var DATA_P = null;
  function needData() {
    if (window.PLS_DATA && window.PLS_DATA.poteri) return Promise.resolve(window.PLS_DATA);
    if (DATA_P) return DATA_P;
    DATA_P = new Promise(function (res) {
      if (!DATA_SRC) return res(window.PLS_DATA || {});
      var s = d.createElement("script");
      s.src = DATA_SRC;
      s.onload = function () { res(window.PLS_DATA || {}); };
      s.onerror = function () { DATA_P = null; res(window.PLS_DATA || {}); };
      d.head.appendChild(s);
    });
    return DATA_P;
  }
  function idle(fn, wait) {
    setTimeout(function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(fn, { timeout: 4000 }); }, wait || 0);
  }

  /* ---------- configurazione ---------- */
  var S = {
    bacheca: "65110563", presentazioni: "65110564", alleanze: "65112873", manuale: "65110565",
    schedario: "65112874", approvate: "65112875", revisione: "65112876", prestavolti: "65112877",
    cercasi: "65112878", emporio: "65112879", png: "", cimitero: "", platonici: "", romantici: "", famiglia: "", nemici: "",
    chiacchiere: "65123672", giochi: "65123673", concluse: "65123674", bachecaMissioni: "65123651",
    trama: "81317410"
  };
  /* le immagini del forum stanno accanto a questo file, su GitHub */
  var IMGB = (function () { var sc = d.currentScript && d.currentScript.src; return sc ? sc.replace(/[^\/]*$/, "") + "img/" : "img/"; })();
  I.IMGB = IMGB;
  var PH = function (id, w) {
    return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 1400) + "&q=66&auto=format&fit=crop";
  };
  /* luoghi di gioco: id -> [area, foto, riga, x, y, nome sulla mappa di New York] */
  var PLACES = {
    "65123648": ["basi", "1788820194578-6391ad798609", "Le basi delle squadre: torri, rifugi, retrobotteghe.", null, null, ""],
    "65123649": ["basi", "1739382120673-54ec4d63dc62", "Lavoro, famiglia, affetti: quello che succede tra un caso e l'altro.", null, null, ""],
    "65123650": ["basi", "1761095596584-34731de3e568", "Ricerca, progetti a lungo termine, guarigione.", null, null, ""],
    "65123651": ["basi", "1606022831434-91293aebf25a", "Gli orologi di città: le minacce che avanzano ogni lunedì.", null, null, ""],
    "65123652": ["allerte", "1571366657764-16ca342d3284", "Un isolato, un quartiere, una notte. Pistole, coltelli, pugni.", null, null, "Strada"],
    "65123653": ["allerte", "1692037352618-91fff0515a7e", "Un distretto intero, un'organizzazione, la prima pagina.", null, null, "Città"],
    "65123654": ["allerte", "1740872233154-b88852f89eda", "Governi, eserciti, minacce che i telegiornali chiamano emergenza.", null, null, "Nazione"],
    "65123655": ["allerte", "1786323476332-a3794e79e099", "Il pianeta in bilico, gli Avengers chiamati in blocco.", null, null, "Mondo"],
    "65123656": ["allerte", "1534996858221-380b92700493", "Divinità, stelle, l'esistenza stessa come posta in gioco.", null, null, "Cosmo"],
    "65123657": ["manhattan", "1508849789987-4e5333c12b78", "Avengers Tower, Baxter Building, la redazione del Daily Bugle, Grand Central.", 594, 528, "Midtown"],
    "65123658": ["manhattan", "1571366657764-16ca342d3284", "Nelson & Murdock, Josie's, i cantieri della Fisk Renewal, il Molo 50.", 564, 519, "Hell's Kitchen"],
    "65123659": ["manhattan", "1542389134-ee23a1aa8e71", "Harlem's Paradise, il barbiere di Pop, Sugar Hill, Washington Heights.", 673, 361, "Harlem"],
    "65123660": ["manhattan", "1547602044-adc6f6fa3c25", "Il Sanctum Sanctorum, Chinatown, l'Empire State University, il Financial District.", 518, 659, "Village e Downtown"],
    "65123661": ["distretti", "1780587449746-57b764be6b37", "I moli di Red Hook, il Navy Yard, Bed-Stuy, Coney Island.", 650, 830, "Brooklyn"],
    "65123662": ["distretti", "1636417372074-1cb593fb9c38", "Forest Hills, Flushing Meadows, Astoria e la linea 7.", 820, 520, "Queens"],
    "65123663": ["distretti", "1673349591415-867e93f1df50", "Hunts Point, lo Yankee Stadium, il traghetto, Fresh Kills.", 790, 150, "Bronx e Staten Island"],
    "65123664": ["distretti", "1565475513174-ee28acb883ef", "Il Raft, Governors Island, Roosevelt Island, Liberty Island, la baia.", 486, 800, "Isole e acque"],
    "65123665": ["oltre", "1786323476291-719128712ace", "Da Westchester alla California: tutto oltre i cinque distretti.", null, null, ""],
    "65123666": ["oltre", "1451187580459-43490279c0fa", "Wakanda, Madripoor, Latveria, Sokovia e ogni altra frontiera.", null, null, ""],
    "65123667": ["oltre", "1446776811953-b23d57bd21aa", "Orbita, Luna, impero Kree, Skrull e lo spazio profondo.", null, null, ""],
    "65123668": ["multiverso", "1614730321146-b6fa6a46bcb4", "Altre Terre, altre versioni, altre regole.", null, null, ""],
    "65123669": ["multiverso", "1770723965117-cffbc9e307a2", "E se fosse andata diversamente? Storie che non contano, ma si giocano.", null, null, ""],
    "65123670": ["multiverso", "1777047023436-35b85bc0412f", "Il passato dei personaggi e i futuri possibili.", null, null, ""],
    "65123671": ["multiverso", "1534996858221-380b92700493", "Incontri con altri mondi e altri forum.", null, null, ""]
  };
  /* la mappa di New York (vettoriale) misura 1000 x 1000 */
  I.MAPW = 1000; I.MAPH = 1000;
  var AREAS = {
    manhattan: { n: "Manhattan", s: "Quattro zone, un'isola sola, nessuno che dorme", cat: "c65123657", img: "1786323476291-719128712ace", num: "01", c: "#ff2b2b" },
    distretti: { n: "Gli altri distretti", s: "Brooklyn, Queens, il Bronx, le isole", cat: "c65123661", img: "1780587449746-57b764be6b37", num: "02", c: "#ffd21f" },
    allerte: { n: "Allerte", s: "Casi ufficiali con narratore, per livello di minaccia", cat: "c65123652", img: "1606022831434-91293aebf25a", num: "03", c: "#ff8a1f" },
    basi: { n: "Basi", s: "Torri, covi, vita privata e la bacheca delle allerte", cat: "c65123648", img: "1788820194578-6391ad798609", num: "04", c: "#eeece6" },
    oltre: { n: "Oltre New York", s: "Stati Uniti, resto del mondo, fuori dal pianeta", cat: "c65123665", img: "1451187580459-43490279c0fa", num: "05", c: "#4fd1ff" },
    multiverso: { n: "Multiverso", s: "Universi alternativi, What If, flashback, crossover", cat: "c65123668", img: "1614730321146-b6fa6a46bcb4", num: "06", c: "#b07cff" }
  };
  /* sezioni fuori dal gioco: foto e riga */
  var OFF = {
    "65110563": ["1503694978374-8a2fa686963a", "Comunicazioni dello staff e turni di città del lunedì."],
    "65110564": ["1542389134-ee23a1aa8e71", "Appena arrivati a New York? Presentatevi."],
    "65112873": ["1505811210036-052144988918", "Partnership, affiliazioni, scambi di banner."],
    "65110565": ["1508619209906-bfca41e2286e", "Ambientazione, regolamento, sistema Doppia Vita."],
    "65112874": ["1631816285219-c6af3851e360", "Ogni personaggio ha un fascicolo."],
    "65112875": ["1706091673677-00874d643d6e", "Fascicoli approvati dallo staff."],
    "65112876": ["1781366481538-c32aa9f3ee7a", "Fascicoli in attesa di approvazione."],
    "65112877": ["1570216601541-fa11cfaf03e5", "I canon già presi e i prestavolto in uso."],
    "65112878": ["1710161975417-ca90369729a0", "Alleati, nemici, amori, vecchi debiti."],
    "65112879": ["1761095596584-34731de3e568", "Equipaggiamento, armature, gadget, progetti."],
    "65123672": ["1654789612440-2116d2c72951", "Fuori dal personaggio, davanti a un caffè."],
    "65123673": ["1601751664209-be452817a8ce", "Concorsi, giochi, eventi della community."],
    "65123674": ["1634571768025-2494f42f5dfa", "Scene e casi conclusi, in ordine di data."]
  };
  var SHEETS = {}; SHEETS[S.approvate] = "approvata"; SHEETS[S.revisione] = "revisione"; SHEETS[S.schedario] = "revisione";
  var CERCASI = [S.cercasi];
  /* gli otto archetipi di Doppia Vita */
  var HOUSES = {
    vigilante: { n: "Vigilante", m: "Strada, notte, quello che ha", v: "Combatte per strada, di notte, con quello che ha. Daredevil, Il Punitore, Moon Knight.", c: "#ff2b2b", az: "Colpire ●, Muoversi ●, Intimidire ●", ic: "mask" },
    genio: { n: "Genio", m: "Costruisce la soluzione", v: "Risolve i problemi costruendo la soluzione, spesso alle tre di notte. Iron Man, L'Uomo Ragno, Ironheart.", c: "#4fd1ff", az: "Inventare ●●, Studiare ●", ic: "gear" },
    colosso: { n: "Colosso", m: "Il corpo è il potere", v: "Forza, resistenza, pelle che non si buca. Luke Cage, Jessica Jones, She-Hulk.", c: "#ff8a1f", az: "Distruggere ●●, Intimidire ●", ic: "shield" },
    mutante: { n: "Mutante", m: "Nato diverso", v: "Nato diverso, in una città che conta i diversi. Wolverine, Tempesta, Jubilee.", c: "#ffd21f", az: "Muoversi ●, Celarsi ●, Contatti ●", ic: "spirit" },
    mistico: { n: "Mistico", m: "Porte dove ci sono muri", v: "Vede porte dove gli altri vedono muri. Doctor Strange, Pugno d'Acciaio, Wong.", c: "#b07cff", az: "Studiare ●●, Ispirare ●", ic: "rune" },
    agente: { n: "Agente", m: "Addestrato, armato", v: "Addestrato, armato, con un'organizzazione alle spalle. O alle calcagna. Vedova Nera, Occhio di Falco, Maria Hill.", c: "#9aa0a6", az: "Colpire ●, Hackerare ●, Convincere ●", ic: "target" },
    ombra: { n: "Ombra", m: "Entra, prende, sparisce", v: "Entra, prende, sparisce. Gli eroi la chiamano complice. Gatta Nera, Elektra, Prowler.", c: "#e84a8a", az: "Celarsi ●●, Convincere ●", ic: "eye" },
    cosmico: { n: "Cosmico", m: "Viene da lontano", v: "Viene da più lontano della mappa. Per ora abita qui. Capitan Marvel, Nova, Quasar.", c: "#7cf0c8", az: "Distruggere ●, Studiare ●, Ispirare ●", ic: "sparkle" }
  };
  /* i cinque livelli di minaccia */
  var LV = ["", "Strada", "Città", "Nazione", "Mondo", "Cosmo"];
  var LVC = ["", "#c9c7c0", "#ffd21f", "#ff8a1f", "#ff2b2b", "#b07cff"];
  I.LV = LV; I.LVC = LVC;
  /* le otto zone di New York: il dettaglio che compare sulla mappa e in testa alla sezione */
  var ZONES = {
    "65123657": { lv: 2, coord: "40.7580° N · 73.9855° W", d: "Insegne accese anche durante il Blackout, grazie ai generatori della Torre. Qui la città si mette in mostra: turisti, telecamere ovunque, la redazione del Daily Bugle e l'ombra lunga della Avengers Tower.",
      ctl: [["Avengers", 34, "#eeece6"], ["Damage Control", 30, "#ffd21f"], ["Daily Bugle", 20, "#ff2b2b"], ["Nessuno", 16, "#3a3a40"]],
      places: [["Avengers Tower", "Le luci dell'ultimo piano non si spengono mai. Nessuno risponde al citofono da settimane."], ["Baxter Building", "I Fantastici Quattro sono ancora in città. Più o meno: dipende da quale dimensione intendete."], ["Redazione del Daily Bugle", "Trentanovesimo piano. Caffè pessimo, scrivanie in fila, una porta di vetro con un nome sopra."], ["Grand Central", "Il ventre della città. Chi vuole sparire passa di qui, e quasi sempre ci riesce."]],
      rumors: [["Qualcuno ha visto un'armatura rossa e oro sopra la 42esima alle quattro del mattino. Gli Avengers non commentano.", 312], ["Damage Control assume. Pagano bene e non fanno domande. O meglio: le fanno a voi, dopo.", 188], ["Al Bugle dicono che Jameson tenga in cassaforte un dossier con trenta nomi veri. Pronto per il 1° gennaio.", 540]],
      npcs: [["J. Jonah Jameson", "Editore, Daily Bugle"], ["Anne-Marie Hoag", "Direttrice, Damage Control"], ["Robbie Robertson", "Caporedattore, Daily Bugle"]] },
    "65123658": { lv: 2, coord: "40.7638° N · 73.9918° W", d: "Il quartiere che ha resistito al buio con le proprie mani. Ora i cantieri della Fisk Renewal sono ovunque, e chi rifiuta di vendere ha smesso di uscire la sera.",
      ctl: [["Fisk Renewal", 46, "#ff2b2b"], ["Vigilanti", 24, "#eeece6"], ["Unità 77", 18, "#ffd21f"], ["Gang locali", 12, "#3a3a40"]],
      places: [["Nelson & Murdock", "Studio legale al terzo piano, senza ascensore. Clienti che pagano in torte, quando pagano."], ["Josie's", "Il bar dove nessuno ricorda niente. Il vetro della finestra è stato sostituito undici volte."], ["Fogwell's Gym", "Palestra di boxe chiusa da anni. Eppure, di notte, la luce del ring è accesa."], ["Molo 50", "Container che arrivano senza bolla di carico. Gru che si muovono a luci spente."]],
      rumors: [["La Fisk Renewal offre il doppio del valore per gli appartamenti sulla 48esima. Chi ha detto no ha avuto un incendio.", 421], ["Il diavolo è tornato sui tetti. Mio cugino giura che non si è nemmeno girato a guardarlo.", 276], ["Turk vende di nuovo armi dal retro della lavanderia. Armi strane, che ronzano quando le tocchi.", 97]],
      npcs: [["Wilson Fisk", "Filantropo, Fisk Renewal"], ["Turk Barrett", "Intermediario, a pagamento"], ["Padre Paul Lantom", "Parroco, Clinton Church"]] },
    "65123659": { lv: 1, coord: "40.8116° N · 73.9465° W", d: "Harlem ha un eroe che non ha mai chiesto di esserlo e una consigliera comunale che vorrebbe registrarlo. A Sugar Hill si parla di lui come di un vicino di casa: con rispetto, e con un po' di paura.",
      ctl: [["Luke Cage e amici", 40, "#eeece6"], ["Mariah Dillard", 32, "#ff2b2b"], ["NYPD", 16, "#ffd21f"], ["Nessuno", 12, "#3a3a40"]],
      places: [["Harlem's Paradise", "Il locale dove si decidono le elezioni, tra un set di jazz e l'altro."], ["Il barbiere di Pop", "Zona neutrale per tradizione. Chi tira fuori una pistola qui dentro non trova più un barbiere in tutta la città."], ["Sugar Hill", "Brownstone, scale di pietra, segreti di famiglia che valgono più delle case."], ["Washington Heights", "Dove finisce la mappa della polizia e comincia quella dei vicini."]],
      rumors: [["Mariah Dillard ha votato sì all'Ordinanza 77. Dicono per proteggere il quartiere. Dicono.", 388], ["Proiettili che non lo scalfiscono. Ma qualcuno, in un capannone a nord, ne sta producendo di nuovi.", 241], ["Misty Knight ha chiesto il trasferimento all'Unità 77. Nessuno capisce da che parte stia.", 156]],
      npcs: [["Mariah Dillard", "Consigliera comunale"], ["Misty Knight", "Detective, NYPD"], ["Claire Temple", "Infermiera, Metro-General"]] },
    "65123660": { lv: 3, coord: "40.7336° N · 74.0027° W", d: "Le strade storte del Village nascondono un portone al 177A di Bleecker Street che non tutti riescono a vedere. Più a sud, a Chinatown, le campane di un tempio suonano a ore sbagliate.",
      ctl: [["Arti mistiche", 30, "#b07cff"], ["La Mano", 30, "#ff2b2b"], ["Rand Enterprises", 22, "#ffd21f"], ["Nessuno", 18, "#3a3a40"]],
      places: [["Sanctum Sanctorum", "177A Bleecker Street. Le finestre cambiano forma quando non le guardi."], ["Mott Street", "Ristoranti che chiudono e riaprono con lo stesso nome e proprietari diversi."], ["Empire State University", "Laboratori aperti tutta la notte, borse di studio pagate da sponsor senza nome."], ["Financial District", "La torre della Rand Enterprises, dove un consiglio d'amministrazione decide il destino di un monastero sulle montagne."]],
      rumors: [["Durante il Blackout il Sanctum era l'unico edificio con le finestre accese. E non era luce elettrica.", 602], ["La Mano compra ristoranti a Chinatown. Paga in contanti e in oro che nessuno sa datare.", 344], ["All'Empire State University un professore di genetica è sparito con i suoi tre studenti migliori.", 129]],
      npcs: [["Wong", "Bibliotecario, Sanctum Sanctorum"], ["Madame Gao", "La Mano"], ["Colleen Wing", "Insegnante di arti marziali"]] },
    "65123661": { lv: 1, coord: "40.6782° N · 73.9442° W", d: "Da Red Hook a Bed-Stuy, Brooklyn ha attraversato il Blackout con i generatori dei vicini e le grigliate in strada. Ma ai moli di Red Hook le gru si sono mosse per tre notti di fila, a luci spente.",
      ctl: [["Maggia", 34, "#ff2b2b"], ["Comunità di quartiere", 30, "#eeece6"], ["NYPD", 20, "#ffd21f"], ["Nessuno", 16, "#3a3a40"]],
      places: [["Moli di Red Hook", "Gru, magazzini, un bar di pescatori dove si parla solo italiano e russo."], ["Brooklyn Navy Yard", "Un hangar che risulta vuoto da quarant'anni consuma più corrente di un ospedale."], ["Bed-Stuy", "Palazzine in mattoni, tetti piatti, perfetti per correre e per guardare."], ["Coney Island", "Il luna park d'inverno: giostre ferme, insegne spente, porte sul retro aperte."]],
      rumors: [["Al Navy Yard c'è un hangar vuoto da quarant'anni. Consuma più elettricità del Brooklyn Hospital.", 214], ["Un ragazzo con la maschera e una felpa nera salta tra i tetti di Bed-Stuy. Non è quello del Queens.", 467], ["La Maggia ha riaperto le bische sul lungomare di Coney Island.", 88]],
      npcs: [["Hammerhead", "Capo, Maggia"], ["Jefferson Davis", "Agente, NYPD"], ["Silvermane", "La vecchia Maggia"]] },
    "65123662": { lv: 3, coord: "40.7282° N · 73.7949° W", d: "Il distretto più vario della città è anche quello che si lamenta di meno. Forest Hills, Astoria, Flushing: villette, metropolitana sopraelevata e, da ottobre, una sostanza nera che cola dai condotti della linea 7.",
      ctl: [["Sconosciuto", 38, "#b07cff"], ["Oscorp", 24, "#ff2b2b"], ["Comunità di quartiere", 22, "#eeece6"], ["NYPD", 16, "#ffd21f"]],
      places: [["Forest Hills", "Villette con il prato, zie che preparano il plumcake, nipoti che rientrano dalla finestra."], ["Flushing Meadows", "L'Unisphere, i resti di una fiera del futuro e un sottosuolo che nessuno ha mai mappato."], ["Astoria", "Un capannone Oscorp senza insegna. Solo guardie e camion frigorifero."], ["Linea 7 sopraelevata", "Il treno che taglia il distretto. Da ottobre lascia una scia nera sui binari."]],
      rumors: [["Alla fermata di 74th Street un senzatetto giura che l'ombra di un treno gli abbia parlato.", 531], ["L'Uomo Ragno non si vede da quattro giorni. Il Bugle dice che si nasconde. Mia nonna dice che studia.", 702], ["Oscorp ha comprato un capannone ad Astoria. Nessun cartello, solo guardie.", 143]],
      npcs: [["May Parker", "Volontaria, F.E.A.S.T."], ["Ned Leeds", "Reporter, Daily Bugle"], ["Norman Osborn", "Amministratore, Oscorp"]] },
    "65123663": { lv: 1, coord: "40.8448° N · 73.8648° W", d: "Hunts Point si sveglia alle tre del mattino con i camion del mercato. Staten Island guarda tutto dall'altra parte della baia e, dopo il Blackout, ha fermato il traghetto per due giorni.",
      ctl: [["Tombstone", 36, "#ff2b2b"], ["Unità 77", 26, "#ffd21f"], ["Il Punitore", 18, "#eeece6"], ["Nessuno", 20, "#3a3a40"]],
      places: [["Hunts Point", "Il mercato all'ingrosso più grande della città. Si compra di tutto, se sai a chi chiedere."], ["Yankee Stadium", "Il parcheggio est è diventato un deposito di mezzi blindati dell'Unità 77."], ["Traghetto di Staten Island", "Gratuito, sempre in orario, perfetto per sparire in mezzo ai pendolari."], ["Fresh Kills", "La vecchia discarica diventata parco. D'inverno gli alberi non perdono le foglie."]],
      rumors: [["Al mercato di Hunts Point un tizio compra pezzi di armature Stark. Paga molto bene.", 230], ["Un furgone nero con un teschio sul cofano. Tre spacciatori in meno a Mott Haven.", 612], ["A Fresh Kills crescono alberi che d'inverno non perdono le foglie.", 74]],
      npcs: [["Tombstone", "Boss, South Bronx"], ["Yuri Watanabe", "Capitano, Unità 77"], ["Microchip", "Fornitore, senza indirizzo"]] },
    "65123664": { lv: 3, coord: "40.6892° N · 74.0445° W", d: "Liberty, Ellis, Governors, Roosevelt e, dove le mappe turistiche non arrivano, il Raft: il carcere di massima sicurezza per detenuti potenziati. Durante il Blackout le porte si sono aperte da sole. Dodici non sono rientrati.",
      ctl: [["S.H.I.E.L.D.", 34, "#eeece6"], ["Damage Control", 26, "#ffd21f"], ["Evasi del Raft", 24, "#ff2b2b"], ["Ignoto", 16, "#b07cff"]],
      places: [["Il Raft", "Massima sicurezza, minima trasparenza. Tre guardie hanno chiesto il trasferimento dopo il Blackout."], ["Governors Island", "Deposito 9 di Damage Control: i rottami del Blackout. Qualcosa, dentro, si muove ancora."], ["Roosevelt Island", "La funivia, l'ospedale abbandonato, un molo senza luci che si anima ogni giovedì."], ["Liberty Island", "La statua guarda a sud-est. Da ottobre la torcia resta accesa anche quando la spengono."]],
      rumors: [["Il Raft è di nuovo operativo. Ma le guardie del turno di notte dicono che le celle vuote parlano.", 489], ["Governors Island: Damage Control ci porta i rottami del Blackout. E qualcosa che si muove ancora.", 351], ["Sotto la funivia di Roosevelt Island un'imbarcazione senza luci attracca ogni giovedì.", 122]],
      npcs: [["Maria Hill", "Vicedirettrice, S.H.I.E.L.D."], ["Namor", "Avvistato nella baia"], ["Elettro", "Evaso, ricercato"]] }
  };
  /* livello di minaccia delle sezioni Allerte */
  ["65123652", "65123653", "65123654", "65123655", "65123656"].forEach(function (f, i) { ZONES[f] = { lv: i + 1, alert: true }; });
  I.ZONES = ZONES;
  I.S = S; I.PH = PH; I.PLACES = PLACES; I.AREAS = AREAS; I.OFF = OFF; I.SHEETS = SHEETS; I.CERCASI = CERCASI; I.HOUSES = HOUSES;
  I.YEARS = 0;
  I.PGMAX = 8;
  /* ---------- utilita' ---------- */
  function q(s, r) { return (r || d).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function txt(e) { return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  var MARKS = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(MARKS, "").trim(); }
  function slug(s) { return fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function ls(k, v) {
    try {
      if (arguments.length < 2) return JSON.parse(localStorage.getItem("pls:" + k) || "null");
      if (v == null) localStorage.removeItem("pls:" + k);
      else localStorage.setItem("pls:" + k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function ss(k, v) {
    try {
      if (arguments.length < 2) return JSON.parse(sessionStorage.getItem("pls:" + k) || "null");
      if (v == null) sessionStorage.removeItem("pls:" + k);
      else sessionStorage.setItem("pls:" + k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function param(k, url) {
    var m = String(url || location.search).match(new RegExp("[?&]" + k + "=([^&#]*)", "i"));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[The Pulse] " + (name || "") + ":", e); }
  }
  function api(u) {
    return fetch(u + (u.indexOf("?") > -1 ? "&" : "?") + "cookie=1", { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("api " + r.status);
      return r.json();
    });
  }
  function getDoc(u) {
    return fetch(u, { credentials: "same-origin" }).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
      var t = new TextDecoder("windows-1252").decode(b);
      return new DOMParser().parseFromString(t, "text/html");
    });
  }
  function unHtml(h) {
    var s = String(h || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<a [^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/gi, function (m, u) { return u.replace(/&amp;/g, "&"); })
      .replace(/<img [^>]*src="([^"]+)"[^>]*>/gi, " $1 ")
      .replace(/<\/(p|div|li)>/gi, "\n")
      .replace(/<[^>]+>/g, "");
    var t = d.createElement("textarea");
    t.innerHTML = s;
    return t.value;
  }
  function ago(ms) {
    var s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 60) return "adesso";
    if (s < 3600) return Math.floor(s / 60) + " min fa";
    if (s < 86400) return Math.floor(s / 3600) + " h fa";
    var g = Math.floor(s / 86400);
    return g === 1 ? "ieri" : g + " giorni fa";
  }
  function parseWhen(str) {
    var low = String(str || "").toLowerCase(), now = new Date(), day = null;
    var tm = low.match(/(\d{1,2}):(\d{2})/), dm = low.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (/oggi|today/.test(low)) day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    else if (/ieri|yesterday/.test(low)) day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    else if (dm) day = new Date(+dm[3] < 100 ? 2000 + +dm[3] : +dm[3], +dm[2] - 1, +dm[1]);
    if (!day) return 0;
    if (tm) day.setHours(+tm[1], +tm[2]);
    return day.getTime();
  }
  function myId() {
    var a = q(".menuwrap .left > li:first-child > a[class*=user]") || q(".menuwrap a[class^=user]");
    var m = a ? a.className.match(/user(\d+)/) : null;
    return m ? m[1] : "";
  }
  function isStaff() { return /(^|\s)(admin|g1|g2)(\s|$)/.test(d.body.className); }
  function fid() {
    var m = d.body.className.match(/(?:^|\s)f(\d{6,})/);
    return m ? m[1] : param("f");
  }
  function tid() {
    var m = d.body.className.match(/(?:^|\s)t(\d{6,})/);
    return m ? m[1] : param("t");
  }
  function isGame(f) { return !!PLACES[String(f || "")]; }
  function areaOf(f) { var p = PLACES[String(f || "")]; return p ? p[0] : ""; }
  function houseKey(v) {
    var fv = fold(v), k = "";
    Object.keys(HOUSES).some(function (h) { if (fv.indexOf(h) > -1) { k = h; return true; } return false; });
    return k;
  }
  function roman(n) {
    var r = "", v = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
    v.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
    return r;
  }

  /* data di gioco: a New York e' oggi (giorno, mese e anno reali) */
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  function icDate() {
    var n = new Date(), y = n.getFullYear() - I.YEARS;
    if (I.YEAR) y = +String(I.YEAR).replace(/\D/g, "");
    return { d: n, day: GIORNI[n.getDay()], n: n.getDate(), m: MESI[n.getMonth()], y: y, ne: String(y) };
  }
  /* le date della citta' */
  var FEASTS = [[0, 1, "l'entrata in vigore dell'Ordinanza 77", "da oggi chi opera in costume senza registrazione commette un reato"], [2, 17, "la parata di San Patrizio", "la Quinta Avenue si tinge di verde"], [6, 4, "i fuochi del 4 luglio", "l'East River si riempie di barche e di luci"], [9, 17, "l'anniversario del Blackout", "tre notti al buio, che nessuno ha dimenticato"], [9, 31, "la parata di Halloween al Village", "tutta la città in maschera: il giorno perfetto per nascondersi"], [10, 26, "la parata del Ringraziamento", "palloni giganti sopra Central Park West"], [11, 31, "il capodanno a Times Square", "la palla scende, la città trattiene il fiato"]];
  function season(t) {
    var m = t.getMonth();
    return m === 11 || m < 2 ? "Inverno" : m < 5 ? "Primavera" : m < 8 ? "Estate" : "Autunno";
  }
  function nextFeast(t) {
    var day = new Date(t.getFullYear(), t.getMonth(), t.getDate()), best = null;
    FEASTS.forEach(function (f) {
      var dt = new Date(t.getFullYear(), f[0], f[1]);
      if (dt < day) dt = new Date(t.getFullYear() + 1, f[0], f[1]);
      var g = Math.round((dt - day) / 864e5);
      if (!best || g < best.g) best = { g: g, n: f[2], s: f[3] };
    });
    return best;
  }
  function term(t) {
    var f = nextFeast(t);
    if (!f) return season(t);
    return f.g === 0 ? "Oggi: " + f.n : f.g === 1 ? "Domani: " + f.n : season(t) + " · " + f.n + " tra " + f.g + " giorni";
  }
  function schoolYear(t) { return icDate().ne; }
  function moon(t) {
    var ref = Date.UTC(2000, 0, 6, 18, 14), len = 29.530588853;
    var age = (((t.getTime() - ref) / 864e5) % len + len) % len;
    var names = ["Luna nuova", "Luna crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Luna calante"];
    var i = Math.floor((age / len) * 8 + 0.5) % 8;
    var toFull = ((14.765 - age) % len + len) % len;
    return { age: age, frac: age / len, name: names[i], full: Math.round(toFull) };
  }
  function moonSvg(fr, size) {
    var r = 10, s = size || 22, k = Math.cos(fr * 2 * Math.PI), wax = fr < 0.5;
    var rx = Math.abs(k) * r, sweep1 = wax ? 1 : 0, sweep2 = (k > 0) === wax ? 0 : 1;
    if (fr < 0.03 || fr > 0.97) return '<svg class="pls-moon" viewBox="-12 -12 24 24" width="' + s + '" height="' + s + '"><circle r="10" class="mo-dark"/></svg>';
    return '<svg class="pls-moon" viewBox="-12 -12 24 24" width="' + s + '" height="' + s + '"><circle r="10" class="mo-dark"/><path class="mo-lit" d="M0,-10 A10,10 0 0 ' + sweep1 + ' 0,10 A' + rx + ",10 0 0 " + sweep2 + ' 0,-10Z"/></svg>';
  }

  /* icone (tratto sottile, monocromo) */
  var ICO = {
    owl: '<path d="M6 9c0-3 2.5-5 6-5s6 2 6 5v5c0 4-3 6-6 6s-6-2-6-6z"/><circle cx="9.5" cy="10" r="1.6"/><circle cx="14.5" cy="10" r="1.6"/><path d="M11 13l1 1.2 1-1.2M6 6l2 2M18 6l-2 2"/>',
    fire: '<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.5 3-5.5 3.5-9 2 1.5 3 3.5 3 5.5 1-1 1.6-2.4 1.6-3.8 2.6 2 4.4 4.6 4.4 7.3 0 3.4-2.5 6-6 6z"/><path d="M12 21c-1.6 0-2.8-1.2-2.8-2.8 0-1.8 1.6-2.7 2.8-4.4 1.2 1.7 2.8 2.6 2.8 4.4 0 1.6-1.2 2.8-2.8 2.8z"/>',
    quill: '<path d="M20 4C12 5 7 10 5 19"/><path d="M20 4c-1 5-4 9-9 10M8 15l-3-1"/>',
    book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    scroll: '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7"/><path d="M7 4a2 2 0 0 0-2 2v1h2M7 20a2 2 0 0 1-2-2v-1h2M9 9h7M9 12h7M9 15h5"/>',
    seal: '<circle cx="12" cy="10" r="5.5"/><path d="M9 15l-2 6 5-2.5 5 2.5-2-6"/>',
    wand: '<path d="M4 20L16 8"/><path d="M18 3v3M16.5 4.5h3M21 8h-2M15 2l.5 1.5"/>',
    star: '<path d="M12 3l2.2 6.2L20 12l-5.8 2.8L12 21l-2.2-6.2L4 12l5.8-2.8z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
    key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M18 12v3M15 12v2"/>',
    cauldron: '<path d="M5 10h14l-1 6c-.5 2.5-3 4-6 4s-5.5-1.5-6-4z"/><path d="M4 10h16M8 7c0-1.5 1-2 2-2M13 6c0-1.5 1-2 2-2M7 20l-1 1.5M17 20l1 1.5"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
    paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 11c-3 0-5.5 3.5-5.5 6 0 1.5 1.2 2.5 2.6 2.2l2.9-.7 2.9.7c1.4.3 2.6-.7 2.6-2.2 0-2.5-2.5-6-5.5-6z"/>',
    coin: '<ellipse cx="12" cy="12" rx="8" ry="8"/><ellipse cx="12" cy="12" rx="5" ry="5"/><path d="M12 9.5v5"/>',
    mask: '<path d="M4 7c3 0 5-1 8-3 3 2 5 3 8 3 0 7-3 12-8 13C7 19 4 14 4 7z"/><path d="M8.5 11.5h2M13.5 11.5h2M9.5 15.5c1.5 1 3.5 1 5 0"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    tree: '<path d="M12 21v-6M12 15l-4 2M12 13l4 2"/><path d="M12 3c-3 0-5 2.5-5 5.5S9 14 12 14s5-2.5 5-5.5S15 3 12 3z"/>',
    sword: '<path d="M14.5 3.5L20 3l-.5 5.5L9 19l-4-4z"/><path d="M7 13l4 4M5 17l-2 2 2 2 2-2"/>',
    friend: '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 19c.5-3.5 3-5.5 5.5-5.5S13.5 15.5 14 19M13 15c1-1 2-1.5 3-1.5 2.5 0 4.5 2 5 5"/>',
    moon: '<path d="M19 15.5A8 8 0 0 1 8.5 5a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    door: '<path d="M6 21V4h12v17M4 21h16"/><circle cx="14.5" cy="12.5" r=".9"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5c0 3 1.5 4.5 3.5 4.8M16 6h3c0 3-1.5 4.5-3.5 4.8M12 13v4M8.5 20h7M10 17h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-4 3.2-6 6-6s5.4 2 6 6"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.3M18 14.3c1.8.8 3 2.7 3.4 5.7"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    skull: '<path d="M5 11a7 7 0 1 1 14 0c0 2.5-1 4-2.5 5v3h-9v-3C6 15 5 13.5 5 11z"/><circle cx="9.3" cy="11.5" r="1.5"/><circle cx="14.7" cy="11.5" r="1.5"/><path d="M11 19v-2M13 19v-2"/>',
    crown: '<path d="M4 8l4 4 4-7 4 7 4-4-2 11H6z"/>',
    flame: '<path d="M12 2.8c2.6 3.4 5.4 6.6 5.4 10.6a5.4 5.4 0 0 1-10.8 0c0-4 2.8-7.2 5.4-10.6z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/><path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21"/>',
    amulet: '<path d="M7.5 3.5c0 3 2 5 4.5 6.2 2.5-1.2 4.5-3.2 4.5-6.2"/><path d="M12 9.7l4.6 4.6L12 21l-4.6-6.7z"/><circle cx="12" cy="14.6" r="1.6"/>',
    spirit: '<path d="M6.5 20.5c-.8-2.6-1.3-5-1.3-7.6a6.8 6.8 0 0 1 13.6 0c0 2.6-.5 5-1.3 7.6l-2.2-1.6-2.1 1.8-1.2-1.8-1.2 1.8-2.1-1.8z"/><circle cx="9.6" cy="12" r=".9"/><circle cx="14.4" cy="12" r=".9"/>',
    d6: '<rect x="4" y="4" width="16" height="16" rx="3.2"/><circle cx="8.6" cy="8.6" r="1"/><circle cx="15.4" cy="8.6" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8.6" cy="15.4" r="1"/><circle cx="15.4" cy="15.4" r="1"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4V12l6.1 6.1"/><path d="M12 12h8.6" opacity=".45"/>',
    stamp: '<path d="M9.5 3.5h5l-.8 6.2h3.1a2.2 2.2 0 0 1 2.2 2.2v2.6H5v-2.6a2.2 2.2 0 0 1 2.2-2.2h3.1zM5 17.5h14M6.5 20.5h11"/>',
    train: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 11h12M9 16.5l-2.5 4M15 16.5l2.5 4M8 19h8"/><circle cx="9.2" cy="13.8" r=".8"/><circle cx="14.8" cy="13.8" r=".8"/>',
    camera: '<path d="M4 8.5h3.2l1.6-2.5h6.4l1.6 2.5H20V19H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    lantern: '<path d="M9 5.5h6M10 3.5h4M8 5.5l-1 3h10l-1-3M7 8.5h10v9.5H7zM9.5 18v2.5h5V18"/><path d="M12 11.2c1.3 1.5 1.6 2.4 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-.7.3-1.6 1.6-3.1z"/>',
    rune: '<path d="M7 3.5v17M7 8.5l10-5M7 13.5l10 5M17 3.5v6M17 14.5v6"/>',
    sword2: '<path d="M12 2.5v13.5M9 16h6M12 16v4.5M10.5 21h3"/><path d="M10.5 4.5L12 2.5l1.5 2"/>',
    plane: '<path d="M21 12.5l-8.5-2.2L9 3.5H7.3l1.6 7.2-4.3-.8L3 7.5H2l.8 5 .2.5 5.9 1.3-1.6 6.2H9l3.5-5.9 8.5-1.6z"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17c5-1 1-7 5-8.5s3-1.5 3-1.5" stroke-dasharray="2 2"/>',
    gem: '<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16" opacity=".55"/>',
    sparkle: '<path d="M12 2.5c.7 4.8 2.7 6.8 7.5 7.5-4.8.7-6.8 2.7-7.5 7.5-.7-4.8-2.7-6.8-7.5-7.5 4.8-.7 6.8-2.7 7.5-7.5z"/><path d="M19 16.5c.3 1.7 1 2.4 2.5 2.7-1.5.3-2.2 1-2.5 2.7-.3-1.7-1-2.4-2.5-2.7 1.5-.3 2.2-1 2.5-2.7z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.6-3.4 8-8 9-4.6-1-8-4.4-8-9V6z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.6 4M16 6h3.5a3.5 3.5 0 0 1-3.6 4M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
    paw: '<circle cx="7.5" cy="9" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="16.5" cy="9" r="2"/><path d="M12 11.5c-3 0-5.5 3.5-5.5 5.6 0 1.6 1.4 2.4 2.8 2.4 1.2 0 1.8-.6 2.7-.6s1.5.6 2.7.6c1.4 0 2.8-.8 2.8-2.4 0-2.1-2.5-5.6-5.5-5.6z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5zM10 20.5a2 2 0 0 0 4 0"/>',
    ribbon: '<path d="M3 6h18l-3 4.5 3 4.5H3l3-4.5z"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    tower: '<path d="M8 21V7l4-4 4 4v14M6 21h12M10 9h4M10 12.5h4M10 16h4"/>',
    target: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1"/><path d="M12 1.8v3.4M12 18.8v3.4M1.8 12h3.4M18.8 12h3.4"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/><circle cx="12" cy="12" r="6.4"/>',
    pulse: '<path d="M2 13h5l2.4-6 4 12 3-9 1.6 3H22"/>',
    radio: '<rect x="3.5" y="8" width="17" height="12" rx="1.5"/><path d="M7 8l9-4.5"/><circle cx="15.5" cy="14" r="3"/><path d="M6.5 12h4M6.5 15h4M6.5 18h4"/>',
    news: '<path d="M4 5.5h13v13.5a1.5 1.5 0 0 0 3 0V9h-3"/><path d="M4 5.5V19a1.5 1.5 0 0 0 1.5 1.5H18.5M7 9h7M7 12.5h7M7 16h4"/>',
    globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c2.6 2.6 3.6 5.5 3.6 8.8s-1 6.2-3.6 8.8c-2.6-2.6-3.6-5.5-3.6-8.8s1-6.2 3.6-8.8z"/>',
    idcard: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16c.6-1.7 1.6-2.5 3-2.5s2.4.8 3 2.5M14 9.5h4.5M14 12.5h4.5M14 15.5h3"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.5c.8-4.2 3.6-6.6 7.2-6.6s6.4 2.4 7.2 6.6"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13"/><path d="M3.8 6l8.2 7 8.2-7"/>',
    out: '<path d="M14 4.5H5.5v15H14M10 12h10M16.5 8.5L20 12l-3.5 3.5"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 10.5v6M13.5 10.5v6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    folder: '<path d="M3.5 6.5h6l2 2h9v11h-17z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    upl: '<path d="M12 16V4.5M7.5 9L12 4.5 16.5 9M4.5 15v4.5h15V15"/>',
    pen: '<path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="M13 7l4 4"/>',
    img: '<rect x="3.5" y="4.5" width="17" height="15"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5 4 3.5 2.5-2 4 3.5"/>',
    list: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.8" cy="6.5" r=".9"/><circle cx="4.8" cy="12" r=".9"/><circle cx="4.8" cy="17.5" r=".9"/>'
  };
  function ico(n, s, cls) {
    return '<svg class="pls-ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" aria-hidden="true">' + (ICO[n] || ICO.star) + "</svg>";
  }

  /* fotografie magiche: si muovono piano, sempre in bianco e nero */
  function photo(src, cls, alt, extra) {
    if (!src) return "";
    var big = /pls-(sh|th|front)-ph/.test(cls || ""), url = /^img:/.test(src) ? IMGB + src.slice(4) + ".jpg" : /^\d{9,}-/.test(src) ? PH(src, big ? 1600 : /portrait|mood/.test(cls || "") ? 600 : 900) : src;
    return '<figure class="pls-photo' + (cls ? " " + cls : "") + '"' + (extra || "") + '><img src="' + esc(url) + '" alt="' + esc(alt || "") + '" loading="' + (big ? "eager" : "lazy") + '" decoding="async" referrerpolicy="no-referrer"><i class="pls-grain" aria-hidden="true"></i></figure>';
  }

  I.u = { needData: needData, idle: idle, q: q, qa: qa, esc: esc, el: el, txt: txt, fold: fold, slug: slug, ls: ls, ss: ss, param: param, safe: safe, api: api, getDoc: getDoc, unHtml: unHtml, ago: ago, parseWhen: parseWhen, myId: myId, isStaff: isStaff, fid: fid, tid: tid, isGame: isGame, areaOf: areaOf, houseKey: houseKey, roman: roman, icDate: icDate, term: term, schoolYear: schoolYear, moon: moon, moonSvg: moonSvg, ico: ico, photo: photo };

  /* ---------- BBCode sicuro (ForumFree a volte lascia i tag crudi) ---------- */
  function bb(s) {
    var h = esc(s);
    var url = function (u) { return /^https?:\/\//i.test(u) ? u : "#"; };
    for (var i = 0; i < 3; i++) {
      h = h
        .replace(/\[(b|i|u|s)\]([\s\S]*?)\[\/\1\]/gi, function (m, t, x) { return "<" + (t.toLowerCase() === "s" ? "del" : t.toLowerCase()) + ">" + x + "</" + (t.toLowerCase() === "s" ? "del" : t.toLowerCase()) + ">"; })
        .replace(/\[(center|right|justify)\]([\s\S]*?)\[\/\1\]/gi, '<div style="text-align:$1">$2</div>')
        .replace(/\[color=([#a-z0-9]{1,20})\]([\s\S]*?)\[\/color\]/gi, "$2")
        .replace(/\[size=(\d)\]([\s\S]*?)\[\/size\]/gi, '<span class="pls-sz$1">$2</span>')
        .replace(/\[url=([^\]\s]+)\]([\s\S]*?)\[\/url\]/gi, function (m, u, x) { return '<a href="' + url(u) + '" target="_blank" rel="noopener">' + x + "</a>"; })
        .replace(/\[url\]([^\[\s]+)\[\/url\]/gi, function (m, u) { return '<a href="' + url(u) + '" target="_blank" rel="noopener">' + u + "</a>"; })
        .replace(/\[img\]([^\[\s]+)\[\/img\]/gi, function (m, u) { return '<img src="' + url(u) + '" alt="" loading="lazy">'; })
        .replace(/\[quote\]([\s\S]*?)\[\/quote\]/gi, "<blockquote>$1</blockquote>");
    }
    return h.replace(/\n/g, "<br>");
  }
  /* rende i tag BBCode rimasti crudi dentro un nodo gia' in pagina */
  function bbNode(root) {
    if (!root || !/\[(b|i|u|s|center|right|justify|color|size|url|img|quote)[\]=]/i.test(root.textContent || "")) return;
    var walker = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = walker.nextNode())) if (/\[\/?(b|i|u|s|center|right|justify|color|size|url|img|quote)[\]=]/i.test(n.nodeValue)) list.push(n);
    list.forEach(function (t) {
      var span = el("span", "", bb(t.nodeValue).replace(/<br>/g, "\n"));
      t.parentNode.replaceChild(span, t);
    });
    /* tag aperti e chiusi in nodi diversi: ultima passata sull'HTML */
    if (/\[\/?(b|i|u|center)\]/i.test(root.innerHTML)) {
      root.innerHTML = root.innerHTML
        .replace(/\[(b|i|u)\]/gi, "<$1>").replace(/\[\/(b|i|u)\]/gi, "</$1>")
        .replace(/\[center\]/gi, '<div style="text-align:center">').replace(/\[\/center\]/gi, "</div>");
    }
  }

  /* ---------- il fascicolo: "Campo: valore" e [b]Sezione[/b] ---------- */
  var FIELDS = {
    nome: "nome", "nome completo": "nome", "vero nome": "nome", "nome vero": "nome", "nome civile": "nome",
    ritratto: "ritratto", immagine: "ritratto", avatar: "ritratto", foto: "ritratto",
    "nome in codice": "alias", codename: "alias", "nome di battaglia": "alias", alias: "alias", detto: "alias", soprannome: "alias",
    identita: "identita", "identita segreta": "identita", "tipo di identita": "identita",
    archetipo: "vocazione", libretto: "vocazione", classe: "vocazione", ruolo: "vocazione",
    livello: "grado", "livello di minaccia": "grado", scala: "grado",
    zona: "zona", quartiere: "zona", distretto: "zona", base: "base", covo: "base",
    squadra: "squadra", team: "squadra", gruppo: "squadra", affiliazione: "fazione", fazione: "fazione", organizzazione: "fazione",
    eta: "eta", "data di nascita": "nascita", nascita: "nascita", origine: "nazione", nazionalita: "nazione", provenienza: "nazione", "luogo di nascita": "nazione",
    lavoro: "occupazione", occupazione: "occupazione", mestiere: "occupazione", "vita civile": "occupazione",
    ordinanza: "ordinanza", "ordinanza 77": "ordinanza", registrazione: "ordinanza", registrato: "ordinanza",
    fama: "fama", reputazione: "fama", esposizione: "esposizione", "orologio identita": "idclock", segreto: "idclock",
    intelletto: "pg_int", intelligenza: "pg_int", forza: "pg_for", velocita: "pg_vel", resistenza: "pg_res", durabilita: "pg_res",
    "proiezione denergia": "pg_ene", "proiezione di energia": "pg_ene", energia: "pg_ene", combattimento: "pg_com", "abilita di combattimento": "pg_com",
    colpire: "colpire", muoversi: "muoversi", celarsi: "celarsi", distruggere: "distruggere",
    indagare: "indagare", studiare: "studiare", inventare: "inventare", hackerare: "hackerare",
    ispirare: "ispirare", convincere: "convincere", contatti: "contatti", intimidire: "intimidire",
    stress: "stress", traumi: "traumi", trauma: "traumi", danni: "ferite", ferite: "ferite", armatura: "armatura", costume: "armatura",
    sfogo: "sfogo", vizio: "sfogo", credo: "credo", motto: "citazione", citazione: "citazione",
    poteri: "poteri", potere: "poteri", "poteri e abilita": "poteri", limite: "limite", limiti: "limite", debolezza: "limite",
    "abilita speciali": "abilita", abilita: "abilita", legami: "legame",
    equipaggiamento: "inventario", inventario: "inventario", oggetti: "inventario", carico: "carico",
    esperienza: "esperienza", px: "esperienza", volto: "volto", prestavolto: "volto", faceclaim: "volto", "interpretato da": "player", giocatore: "player",
    moodboard: "moodboard", galleria: "moodboard", immagini: "moodboard", stato: "stato", morte: "morte"
  };
  function parseSheet(raw) {
    var lines = String(raw || "").replace(/\r/g, "").split("\n"), c = { secs: {}, order: [] }, cur = null;
    lines.forEach(function (ln) {
      var h = ln.match(/^\s*\[b\]\s*([^\[\]]{2,40}?)\s*\[\/b\]\s*:?\s*$/i) || ln.match(/^\s*<b>\s*([^<>]{2,40}?)\s*<\/b>\s*:?\s*$/i);
      if (h) {
        cur = fold(h[1]);
        c.secs[cur] = [];
        c.order.push([cur, h[1].trim()]);
        return;
      }
      if (cur) { c.secs[cur].push(ln); return; }
      var m = ln.match(/^\s*([^:\n]{2,32}?)\s*:\s*(.*)$/);
      if (m) {
        var k = FIELDS[fold(m[1]).replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim()];
        if (k && !c[k]) c[k] = m[2].trim();
      }
    });
    Object.keys(c.secs).forEach(function (k) { c.secs[k] = c.secs[k].join("\n").replace(/^\s+|\s+$/g, ""); });
    if (c.ritratto) { var rim = c.ritratto.match(/^\s*img:([\w-]+)/), uid = c.ritratto.match(/^\s*(\d{9,}-[\w]+)\s*$/); c.ritratto = rim ? I.IMGB + rim[1] + ".jpg" : uid ? uid[1] : (c.ritratto.match(/https?:\/\/\S+/) || [""])[0]; }
    c.mood = String(c.moodboard || "").match(/https?:\/\/[^\s,]+/g) || [];
    /* in The Pulse il nome che si vede e' quello in codice: il vero nome resta coperto */
    if (c.alias) { if (c.nome && fold(c.nome) !== fold(c.alias)) c.vero = c.nome; c.nome = c.alias; }
    return c;
  }
  /* le dodici azioni, in tre attributi: Corpo, Ingegno, Cuore */
  var AB = [
    ["corpo", "Corpo", [["colpire", "Colpire"], ["muoversi", "Muoversi"], ["celarsi", "Celarsi"], ["distruggere", "Distruggere"]]],
    ["ingegno", "Ingegno", [["indagare", "Indagare"], ["studiare", "Studiare"], ["inventare", "Inventare"], ["hackerare", "Hackerare"]]],
    ["cuore", "Cuore", [["ispirare", "Ispirare"], ["convincere", "Convincere"], ["contatti", "Contatti"], ["intimidire", "Intimidire"]]]
  ];
  /* la Power Grid ufficiale: sei voci da 1 a 7 */
  var GRID = [["pg_int", "Intelletto"], ["pg_for", "Forza"], ["pg_vel", "Velocità"], ["pg_res", "Resistenza"], ["pg_ene", "Proiezione d'energia"], ["pg_com", "Combattimento"]];
  I.GRID = GRID;
  function num(v) { var m = String(v || "").match(/-?\d+/); if (m) return +m[0]; var b = String(v || "").match(/●/g); return b ? b.length : null; }
  function modOf(v) { var n = num(v); return n == null ? null : Math.max(0, Math.min(4, n)); }
  function sgn(n) { return n == null ? "—" : String(n); }
  function profOf(lv) { return null; }
  function corrTier() { return ""; }
  function gridTot(c) { var t = 0, any = false; GRID.forEach(function (g) { var n = num(c[g[0]]); if (n != null) { any = true; t += Math.max(1, Math.min(7, n)); } }); return any ? t : null; }
  /* il livello: scritto nella scheda o ricavato dalla Power Grid */
  function lvOf(c) {
    var g = fold(c.grado || ""), i;
    for (i = 1; i < LV.length; i++) if (g.indexOf(fold(LV[i])) > -1) return i;
    var t = gridTot(c);
    if (t == null) return 0;
    return t <= 17 ? 1 : t <= 23 ? 2 : t <= 29 ? 3 : t <= 35 ? 4 : 5;
  }
  function levelYear(g) { var l = lvOf({ grado: g }); return l ? "Livello " + LV[l] : ""; }
  function rankOf(c) { var l = lvOf(c); return l ? LV[l] : ""; }
  /* chi ha poteri dichiarati */
  function channels(c) { return !!(c.poteri && !/^(nessuno|-|—)$/i.test(c.poteri.trim())); }
  /* le resistenze: quante azioni hanno almeno un punto, per attributo */
  function resist(c, a) {
    var g = AB.filter(function (x) { return x[0] === a; })[0];
    return g ? g[2].filter(function (x) { return (num(c[x[0]]) || 0) > 0; }).length : 0;
  }

  /* ---------- registro dei personaggi (dalle schede) ---------- */
  var VER = "p2", TTL = 20 * 60 * 1000, IX = null;
  function threads(f) {
    return api("/api.php?f=" + f).then(function (j) {
      var list = (j.threads || []).slice(), pages = (j.info && j.info.pages) || 1, more = [];
      for (var p = 2; p <= Math.min(pages, 12); p++) more.push(api("/api.php?f=" + f + "&st=" + (p - 1) * 30).then(function (k) { return k.threads || []; }).catch(function () { return []; }));
      return Promise.all(more).then(function (r) {
        r.forEach(function (x) { list = list.concat(x); });
        return list.map(function (t) {
          return { t: String(t.id), title: unHtml(t.title || ""), desc: unHtml(t.desc || ""), mid: String((t.info && t.info.start && t.info.start.id) || ""), player: (t.info && t.info.start && t.info.start.name) || "", date: (t.info && t.info.start && t.info.start.date) || "", sec: f, status: SHEETS[f], pinned: t.info && t.info.pinned };
        });
      });
    }).catch(function () { return []; });
  }
  function firstPost(t) {
    return api("/api.php?t=" + t).then(function (j) {
      var m = (j.messages || [])[0];
      return m ? parseSheet(unHtml(m.content)) : {};
    });
  }
  function build() {
    var secs = Object.keys(SHEETS);
    return Promise.all(secs.map(threads)).then(function (lists) {
      var all = [];
      lists.forEach(function (l) { all = all.concat(l); });
      var old = (ls("chars") || {}).list || [], oldBy = {};
      old.forEach(function (c) { oldBy[c.t] = c; });
      var jobs = all.filter(function (x) { return !x.pinned || x.status !== "revisione"; }).map(function (x) {
        return firstPost(x.t).then(function (c) {
          if (!c.nome && !c.vocazione && !c.ritratto) return null;
          c.t = x.t; c.mid = x.mid; c.player = c.player || x.player; c.status = x.status; c.sec = x.sec; c.date = x.date;
          c.nome = c.nome || x.title;
          delete c.moodboard;
          return c;
        }).catch(function () { return oldBy[x.t] || null; });
      });
      return Promise.all(jobs).then(function (r) {
        var list = r.filter(Boolean);
        ls("chars", { v: VER, at: Date.now(), list: list });
        return list;
      });
    });
  }
  function index(force) {
    if (IX && !force) return IX;
    var c = ls("chars");
    if (!force && c && c.v === VER && Date.now() - c.at < TTL && c.list) IX = Promise.resolve(c.list);
    else IX = build().catch(function () { return (c && c.list) || []; });
    return IX;
  }
  function chars(filter) {
    return index().then(function (l) { return filter ? l.filter(filter) : l; });
  }
  function mine() {
    var me = myId();
    return chars(function (c) { return me && c.mid === me && (c.status === "approvata" || c.status === "png"); }).then(function (l) { return l.slice(0, isStaff() ? 40 : I.PGMAX); });
  }
  function byT(t) {
    return chars().then(function (l) {
      for (var i = 0; i < l.length; i++) if (l[i].t === String(t)) return l[i];
      return null;
    });
  }
  function byName(n) {
    var k = fold(n);
    return chars().then(function (l) {
      for (var i = 0; i < l.length; i++) if (fold(l[i].nome) === k) return l[i];
      for (i = 0; i < l.length; i++) if (k && fold(l[i].nome).indexOf(k) === 0) return l[i];
      return null;
    });
  }
  /* il personaggio "in gioco" (scelto entrando in una sezione) */
  function current() { return ls("pg") || ""; }
  function setCurrent(t) { ls("pg", t ? String(t) : null); ss("entered", t ? String(t) : null); }

  function subOf(c) {
    var bits = [], V = HOUSES[houseKey(c.vocazione)];
    if (c.alias) bits.push(c.alias);
    if (V) bits.push(V.n);
    var l = lvOf(c);
    if (l) bits.push("Livello " + LV[l]);
    if (c.zona) bits.push(c.zona);
    return bits.join(" · ");
  }
  function statusLabel(s) {
    return { approvata: "Approvato", png: "PNG", cimitero: "Ritirato", revisione: "In revisione" }[s] || "";
  }

  I.d = { channels: channels, resist: resist, bb: bb, bbNode: bbNode, parseSheet: parseSheet, AB: AB, num: num, modOf: modOf, sgn: sgn, profOf: profOf, corrTier: corrTier, levelYear: levelYear, index: index, chars: chars, mine: mine, byT: byT, byName: byName, current: current, setCurrent: setCurrent, subOf: subOf, statusLabel: statusLabel };

  /* ---------- nomi e mappa dei luoghi ---------- */
  var NAMES = {
    "65110563": "Redazione", "65110564": "Ingresso", "65110565": "Il Manuale", "65112873": "Alleanze",
    "65112874": "Registro", "65112875": "Schede approvate", "65112876": "Schede in revisione", "65112877": "Personaggi occupati", "65112878": "Cercasi legami", "65112879": "Risorse e tecnologia",
    "65123648": "Torri e covi", "65123649": "Vita privata", "65123650": "Laboratori e infermerie", "65123651": "Bacheca delle Allerte",
    "65123652": "Livello Strada", "65123653": "Livello Città", "65123654": "Livello Nazione", "65123655": "Livello Mondo", "65123656": "Livello Cosmo",
    "65123657": "Midtown e Times Square", "65123658": "Hell's Kitchen", "65123659": "Harlem e Upper Manhattan", "65123660": "Greenwich Village e Downtown",
    "65123661": "Brooklyn", "65123662": "Queens", "65123663": "Bronx e Staten Island", "65123664": "Isole e acque",
    "65123665": "Stati Uniti", "65123666": "Il resto del mondo", "65123667": "Fuori dal pianeta",
    "65123668": "Universi alternativi", "65123669": "What If…", "65123670": "Flashback e flashforward", "65123671": "Crossover",
    "65123672": "Off Topic", "65123673": "Giochi e contest", "65123674": "Archivio dei casi chiusi"
  };
  var TREE = {
    manhattan: [["65123657", []], ["65123658", []], ["65123659", []], ["65123660", []]],
    distretti: [["65123661", []], ["65123662", []], ["65123663", []], ["65123664", []]],
    allerte: [["65123652", []], ["65123653", []], ["65123654", []], ["65123655", []], ["65123656", []]],
    basi: [["65123648", []], ["65123649", []], ["65123650", []], ["65123651", []]],
    oltre: [["65123665", []], ["65123666", []], ["65123667", []]],
    multiverso: [["65123668", []], ["65123669", []], ["65123670", []], ["65123671", []]]
  };
  var PARENT = {};
  Object.keys(TREE).forEach(function (a) { TREE[a].forEach(function (p) { p[1].forEach(function (s) { PARENT[s] = p[0]; }); }); });
  [S.approvate, S.revisione, S.emporio].forEach(function (s) { PARENT[s] = S.schedario; });
  PARENT[S.alleanze] = S.bacheca; PARENT[S.giochi] = S.chiacchiere;
  I.NAMES = NAMES; I.TREE = TREE; I.PARENT = PARENT;
  /* le pagine del compendio (discussioni nel Manuale) */
  I.COMP = I.COMP || {};
  var COMPS = [["archetipi", "Gli archetipi", "mask"], ["poteri", "Poteri e limiti", "bolt"], ["fazioni", "Fazioni di New York", "tower"], ["ricercati", "I Dodici del Raft", "target"], ["risorse", "Tecnologia e risorse", "gear"]];
  function compHref(k) { return "/?pag=compendio#" + k; }
  I.compHref = compHref;

  /* ---------- tema: Notte (lo schermo dell'app) e Giorno (la carta del Bugle) ---------- */
  function isLumos() { return H.classList.contains("pls-giorno"); }
  function setTheme(lumos, ev) {
    var go = function () {
      H.classList.toggle("pls-giorno", lumos);
      H.classList.toggle("pls-notte", !lumos);
      ls("theme", lumos ? "giorno" : "notte");
      qa(".pls-theme").forEach(function (b) {
        b.setAttribute("aria-pressed", String(lumos));
        var l = q("b", b);
        if (l) l.textContent = lumos ? "Notte" : "Giorno";
        b.title = lumos ? "Notte: lo schermo di The Pulse" : "Giorno: la carta del Daily Bugle";
      });
    };
    if (d.startViewTransition && ev && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      H.style.setProperty("--vx", (ev.clientX || innerWidth - 40) + "px");
      H.style.setProperty("--vy", (ev.clientY || 40) + "px");
      d.startViewTransition(go);
    } else go();
  }
  function themeBtn() {
    var l = isLumos();
    return '<button type="button" class="pls-theme" aria-pressed="' + l + '" title="' + (l ? "Notte: lo schermo di The Pulse" : "Giorno: la carta del Daily Bugle") + '">' + ico("moon", 15, "is-moon") + ico("sun", 15, "is-sun") + "<b>" + (l ? "Notte" : "Giorno") + "</b></button>";
  }
  d.addEventListener("click", function (e) {
    var b = e.target.closest(".pls-theme");
    if (b) setTheme(!isLumos(), e);
  });

  /* ---------- il cielo sopra New York (Open-Meteo, il tempo vero) ---------- */
  var WMO = { 0: "sereno", 1: "quasi sereno", 2: "nuvole sparse", 3: "coperto", 45: "nebbia sull'Hudson", 48: "nebbia gelata", 51: "pioviggine", 53: "pioviggine", 55: "pioviggine fitta", 56: "pioviggine gelata", 57: "pioviggine gelata", 61: "pioggia leggera", 63: "pioggia", 65: "pioggia forte", 66: "pioggia gelata", 67: "pioggia gelata", 71: "neve leggera", 73: "neve", 75: "neve fitta", 77: "nevischio", 80: "rovesci", 81: "rovesci", 82: "nubifragio", 85: "rovesci di neve", 86: "bufera di neve", 95: "temporale", 96: "temporale e grandine", 99: "temporale e grandine" };
  function weather() {
    var c = ss("wx");
    if (c && Date.now() - c.at < 20 * 60 * 1000) return Promise.resolve(c);
    return fetch("https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m,weather_code,wind_speed_10m&timezone=America%2FNew_York")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var o = { at: Date.now(), t: Math.round(j.current.temperature_2m), w: WMO[j.current.weather_code] || "", v: Math.round(j.current.wind_speed_10m) };
        ss("wx", o);
        return o;
      });
  }

  /* ---------- gli ornamenti: cerchi magici, scudi, gradi, sigilli, medaglioni ---------- */
  var TAU = Math.PI * 2;
  var ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  /* il cerchio magico (al posto della Ruota): anelli, rune e una stella a sei punte */
  var RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
  function wheelSvg(cls, n) {
    n = n || 6;
    var ticks = "", runes = "", pts = [], pts2 = [], dots = "";
    for (var k = 0; k < 48; k++) { var b = (k / 48) * TAU; ticks += '<path d="M' + (Math.cos(b) * 86).toFixed(1) + " " + (Math.sin(b) * 86).toFixed(1) + "L" + (Math.cos(b) * (k % 4 ? 89 : 92)).toFixed(1) + " " + (Math.sin(b) * (k % 4 ? 89 : 92)).toFixed(1) + '"/>'; }
    for (var i = 0; i < 18; i++) { var a = (i / 18) * TAU - Math.PI / 2, x = Math.cos(a) * 76, y = Math.sin(a) * 76; runes += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" transform="rotate(' + ((i / 18) * 360).toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')">' + RUNES.charAt((i * 5) % RUNES.length) + "</text>"; }
    for (var p = 0; p < n; p++) { var c = (p / n) * TAU - Math.PI / 2; pts.push([Math.cos(c) * 62, Math.sin(c) * 62]); dots += '<circle cx="' + (Math.cos(c) * 62).toFixed(1) + '" cy="' + (Math.sin(c) * 62).toFixed(1) + '" r="4"/>'; }
    var star = "", st = n === 5 ? 2 : 2;
    for (var q2 = 0; q2 < n; q2++) { var A = pts[q2], B = pts[(q2 + st) % n]; star += "M" + A[0].toFixed(1) + " " + A[1].toFixed(1) + "L" + B[0].toFixed(1) + " " + B[1].toFixed(1); }
    return '<svg class="pls-wheel pls-circle' + (cls ? " " + cls : "") + '" viewBox="-100 -100 200 200" aria-hidden="true">' +
      '<g class="mc-out"><circle r="97"/><circle r="93" class="mc-thin"/><g class="mc-ticks">' + ticks + '</g><circle r="66"/><g class="mc-runes">' + runes + "</g></g>" +
      '<g class="mc-in"><circle r="62" class="mc-thin"/><path class="mc-star" d="' + star + '"/><circle r="31"/><circle r="26" class="mc-thin"/><g class="mc-dots">' + dots + '</g><path class="mc-core" d="M0 -18C2.4 -5 5 -2.4 18 0C5 2.4 2.4 5 0 18C-2.4 5 -5 2.4 -18 0C-5 -2.4 -2.4 -5 0 -18Z"/></g></svg>';
  }
  /* lo scudo con la stella (al posto dello stemma) */
  function shieldSvg(cls, c, t) {
    return '<svg class="pls-shield' + (cls ? " " + cls : "") + '" viewBox="0 0 100 116" aria-hidden="true" style="--c:' + (c || "#c0392b") + '"><path class="sh-b" d="M50 4L92 16V54C92 82 74 102 50 112C26 102 8 82 8 54V16Z"/><path class="sh-i" d="M50 12L84 22V54C84 77 70 94 50 103C30 94 16 77 16 54V22Z"/>' +
      (t ? '<text class="sh-t" x="50" y="70">' + esc(t) + "</text>" : '<path class="sh-s" d="M50 30C52.6 46 56 49.6 72 52C56 54.4 52.6 58 50 74C47.4 58 44 54.4 28 52C44 49.6 47.4 46 50 30Z"/>') + "</svg>";
  }
  /* la corona d'alloro con il rango */
  function rankBadge(r, cls) {
    var leaves = "";
    for (var i = 0; i < 7; i++) {
      var a = 200 - i * 17, rad = a * Math.PI / 180, x = 50 + Math.cos(rad) * 38, y = 52 - Math.sin(rad) * 38;
      leaves += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7" ry="3" transform="rotate(' + (-a + 90 + 35).toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"/>';
      var a2 = -20 + i * 17, rad2 = a2 * Math.PI / 180, x2 = 50 + Math.cos(rad2) * 38, y2 = 52 - Math.sin(rad2) * 38;
      leaves += '<ellipse cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" rx="7" ry="3" transform="rotate(' + (-a2 + 90 - 35).toFixed(0) + " " + x2.toFixed(1) + " " + y2.toFixed(1) + ')"/>';
    }
    return '<span class="pls-rank' + (cls ? " " + cls : "") + '"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="rk-leaf">' + leaves + '</g><path class="rk-ribbon" d="M28 88l22-10 22 10-6-12 6-8-22 6-22-6 6 8z"/></svg><small>Grado</small><b>' + esc(r || "?") + "</b></span>";
  }
  /* il divisore: due svolazzi e una stella */
  function stole(cls) {
    return '<span class="pls-stole pls-flourish' + (cls ? " " + cls : "") + '" aria-hidden="true"><i></i><b>★</b><i></i></span>';
  }
  /* le chiavi: sette impugnature diverse, ottone e una pietra del colore della vocazione */
  var KBOW = [
    '<circle cx="30" cy="30" r="22"/>',
    '<circle cx="30" cy="17" r="12"/><circle cx="16" cy="38" r="12"/><circle cx="44" cy="38" r="12"/><circle cx="30" cy="32" r="12"/>',
    '<circle cx="30" cy="12" r="10"/><circle cx="12" cy="30" r="10"/><circle cx="48" cy="30" r="10"/><circle cx="30" cy="48" r="10"/><circle cx="30" cy="30" r="14"/>',
    '<path d="M30 54C5 37 4 12 18 9c6-1 10 3 12 8 2-5 6-9 12-8 14 3 13 28-12 45z"/>',
    '<path d="M30 4l6 14 15-4-6 14 14 8-15 4 3 15-13-8-4 15-4-15-13 8 3-15-15-4 14-8-6-14 15 4z"/>',
    '<path d="M7 48V14l11 12L30 6l12 20 11-12v34z"/>',
    '<path d="M44 10A24 24 0 1 0 44 50 18 18 0 1 1 44 10z"/>'
  ];
  var KBIT = ["M33 152h15v7h-6v6h6v9H33z", "M33 150h11v6h6v7h-6v4h9v8H33z", "M33 154h17v5h-5v5h5v5h-5v6H33z", "M33 150h8v8h8v6h-8v4h10v7H33z", "M33 152h13v4h4v8h-4v4h6v7H33z", "M33 150h16v5h-8v5h8v5h-8v5h8v5H33z", "M33 151h9v6h7v12h-7v6H33z"];
  var KGEM = [[30, 30], [30, 32], [30, 30], [30, 26], [30, 30], [30, 34], [24, 30]];
  var kid = 0;
  function keySvg(v, c, cls) {
    v = ((v % 7) + 7) % 7;
    var g = "relkg" + (++kid), gm = KGEM[v];
    return '<svg class="pls-key' + (cls ? " " + cls : "") + '" viewBox="0 0 60 186" aria-hidden="true" style="--c:' + (c || "#d4a64a") + '"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a6"/><stop offset=".4" stop-color="#d0a046"/><stop offset=".72" stop-color="#7d5620"/><stop offset="1" stop-color="#e6c171"/></linearGradient></defs>' +
      '<g class="k-body" fill="url(#' + g + ')">' + KBOW[v] + '<rect x="27" y="50" width="6" height="128" rx="2"/><rect x="20" y="56" width="20" height="5" rx="2"/><rect x="22" y="65" width="16" height="4" rx="2"/><rect x="23" y="140" width="14" height="3" rx="1"/><path d="' + KBIT[v] + '"/></g>' +
      '<circle class="k-hole" cx="' + gm[0] + '" cy="' + gm[1] + '" r="8"/><circle class="k-gem" cx="' + gm[0] + '" cy="' + gm[1] + '" r="5.5"/><circle class="k-shine" cx="' + (gm[0] - 2) + '" cy="' + (gm[1] - 2) + '" r="1.6"/></svg>';
  }
  /* un sigillo di ceralacca */
  function seal(t, c, cls) {
    var p = [];
    for (var k = 0; k < 22; k++) { var a = (k / 22) * TAU, r = 27 + ((k * 7) % 5 - 2) * 0.9 + (k % 3 ? 0 : 1.2); p.push((Math.cos(a) * r).toFixed(1) + " " + (Math.sin(a) * r).toFixed(1)); }
    return '<svg class="pls-seal' + (cls ? " " + cls : "") + '" viewBox="-32 -32 64 64" style="--c:' + (c || "#a3352c") + '" aria-hidden="true"><path class="s-blob" d="M' + p.join("L") + 'Z"/><circle r="19.5" class="s-ring"/><circle r="16.5" class="s-ring2"/><text class="s-t" y="' + (String(t).length > 2 ? 4 : 6) + '">' + esc(t) + "</text></svg>";
  }
  /* il sigillo di un nome: un disegno unico ricavato dal nome */
  function sigil(name, cls) {
    var s = fold(name || "").replace(/[^a-z]/g, ""), used = {}, P = [], ticks = "";
    for (var i = 0; i < s.length && P.length < 7; i++) {
      var k = (s.charCodeAt(i) * 7 + i) % 12;
      if (used[k]) continue;
      used[k] = 1;
      var a = (k / 12) * TAU - Math.PI / 2;
      P.push([Math.cos(a) * 28, Math.sin(a) * 28]);
    }
    for (var t2 = 0; t2 < 12; t2++) { var b = (t2 / 12) * TAU; ticks += '<path d="M' + (Math.cos(b) * 33).toFixed(1) + " " + (Math.sin(b) * 33).toFixed(1) + "L" + (Math.cos(b) * 36).toFixed(1) + " " + (Math.sin(b) * 36).toFixed(1) + '"/>'; }
    var d2 = P.length ? "M" + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") : "";
    var st = P[0] || [0, 0], en = P[P.length - 1] || [0, 0];
    return '<svg class="pls-sigil' + (cls ? " " + cls : "") + '" viewBox="-42 -42 84 84" aria-hidden="true"><circle r="39" class="sg-o"/><circle r="31" class="sg-i"/><g class="sg-t">' + ticks + '</g><path class="sg-p" d="' + d2 + '"/><circle class="sg-a" cx="' + st[0].toFixed(1) + '" cy="' + st[1].toFixed(1) + '" r="3.4"/><circle class="sg-z" cx="' + en[0].toFixed(1) + '" cy="' + en[1].toFixed(1) + '" r="2"/></svg>';
  }
  /* un medaglione con la scritta che gira tutto intorno */
  var mid = 0;
  function medal(ring, inner, cls) {
    var id = "relmd" + (++mid), dots = "";
    for (var k = 0; k < 24; k++) { var a = (k / 24) * TAU; dots += '<circle cx="' + (Math.cos(a) * 55.5).toFixed(1) + '" cy="' + (Math.sin(a) * 55.5).toFixed(1) + '" r=".9"/>'; }
    return '<span class="pls-medal' + (cls ? " " + cls : "") + '"><svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><path id="' + id + '" d="M-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0"/></defs><circle r="58" class="rm-o"/><circle r="53" class="rm-i"/><circle r="38" class="rm-c"/><g class="rm-dots">' + dots +
      '</g><text class="rm-t"><textPath href="#' + id + '">' + esc(ring) + '</textPath></text></svg><span class="pls-medal-in">' + inner + "</span></span>";
  }
  /* angoli in filigrana, polvere che brilla */
  var CORNER = '<svg viewBox="0 0 130 130" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M5 128V34Q5 5 34 5H128" stroke-width="1.6"/><path d="M13 128V40Q13 13 40 13H128" stroke-width=".8" opacity=".6"/><path d="M24 66c0-24 18-42 42-42" stroke-width="1.2"/><path d="M33 33c11 0 18 7 18 17s-8 15-15 11-4-13 3-12" stroke-width="1.3"/><path d="M66 24c9-9 22-9 29 0M24 66c-9 9-9 22 0 29" stroke-width="1.1"/><path d="M95 24c6 4 12 4 18 0M24 95c4 6 4 12 0 18" stroke-width=".9" opacity=".7"/></g><g fill="currentColor"><circle cx="33" cy="33" r="3.2"/><path d="M118 13l6-6 6 6-6 6z"/><path d="M13 118l-6 6 6 6 6-6z"/><circle cx="66" cy="24" r="1.8"/><circle cx="24" cy="66" r="1.8"/></g></svg>';
  function ornaments() {
    var c = q(".container");
    if (!c || q(".pls-corner", c)) return;
    ["tl", "tr", "bl", "br"].forEach(function (k) { c.appendChild(el("span", "pls-corner c-" + k, CORNER)); });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var m = el("div", "pls-motes"), h = "";
    for (var i = 0; i < 18; i++) h += '<i style="left:' + ((i * 37) % 100) + "%;top:" + ((i * 61) % 100) + "%;--d:" + (6 + (i % 5) * 2) + "s;--w:" + (i % 3 ? 4 : 1) + "s;--s:" + (0.5 + (i % 4) * 0.25) + '"></i>';
    m.innerHTML = h;
    m.setAttribute("aria-hidden", "true");
    d.body.appendChild(m);
  }
  I.orn = { key: keySvg, seal: seal, sigil: sigil, medal: medal, shield: shieldSvg, rank: rankBadge, circle: wheelSvg };

  /* ---------- la testata: la barra dell'app The Pulse e il nastro dell'ultim'ora ---------- */
  var TICK0 = [
    "Ordinanza 77: dal 1° gennaio registrazione obbligatoria per ogni individuo potenziato che opera nei cinque distretti",
    "Il Raft conferma: nove evasi del Blackout ancora in libertà",
    "Fisk Renewal acquista altri tre isolati a Hell's Kitchen. Il Comune ringrazia",
    "Linea 7 sospesa tra Queensboro Plaza e 74th Street per «perdita di liquido non identificato»",
    "Damage Control: rimosse 41 tonnellate di detriti dal Blackout di ottobre",
    "Jameson: «Trenta nomi, trenta maschere. Il conto alla rovescia è cominciato»"
  ];
  var ECG = '<svg class="pls-ecg" viewBox="0 0 46 24" aria-hidden="true"><path d="M0 13h11l3-8 5 15 5-19 4 12h18"/></svg>';
  I.ECG = ECG;
  function nyTime(sec) {
    try { return new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", second: sec ? "2-digit" : undefined, hour12: false, timeZone: "America/New_York" }); } catch (e) { return ""; }
  }
  I.nyTime = nyTime;
  function tickItems() {
    var c = ls("tick");
    return c && c.length ? c : TICK0;
  }
  function navHtml(mini) {
    var comp = COMPS.map(function (c) { return '<a href="' + compHref(c[0]) + '">' + ico(c[2], 15) + "<span>" + c[1] + "</span></a>"; }).join("");
    var map = Object.keys(TREE).map(function (a) {
      var A = AREAS[a];
      return '<div class="pls-mm-col" style="--ac:' + A.c + '"><a class="pls-mm-area" href="/?f=' + TREE[a][0][0] + '"><small>' + A.num + "</small>" + esc(A.n) + "</a>" +
        TREE[a].map(function (p) {
          var z = ZONES[p[0]], lv = z ? z.lv : 0;
          return '<a class="pls-mm-sec" href="/?f=' + p[0] + '">' + (lv ? '<i style="--lv:' + LVC[lv] + '"></i>' : "") + esc(NAMES[p[0]]) + "</a>";
        }).join("") + "</div>";
    }).join("");
    var L = function (h, t, on) { return '<a href="' + h + '"' + (on ? ' class="on"' : "") + ">" + t + "</a>"; };
    var f = fid(), home = d.body.id === "board";
    return '<nav class="pls-nav' + (mini ? " pls-nav-mini" : "") + '" aria-label="Sezioni">' +
      '<a class="pls-logo" href="/" aria-label="The Pulse, home">' + ECG + "<span><b>The Pulse</b><small>Daily Bugle · NYC</small></span></a>" +
      '<div class="pls-nav-l">' + L("/", "Live", home) +
      '<div class="pls-dd pls-dd-map"><button type="button" aria-expanded="false"><span>Mappa</span>' + ico("chev", 10) + '</button><div class="pls-dd-panel pls-mm">' + map + "</div></div>" +
      L("/?f=" + S.bachecaMissioni, "Minacce", f === S.bachecaMissioni) + L("/?f=" + S.schedario, "Dossier", [S.schedario, S.approvate, S.revisione].indexOf(f) > -1) + L("/?pag=manuale", "Manuale", f === S.manuale || param("pag") === "manuale") +
      '<div class="pls-dd"><button type="button" aria-expanded="false"><span>Compendio</span>' + ico("chev", 10) + '</button><div class="pls-dd-panel pls-comp-menu">' + comp + "</div></div></div>" +
      '<div class="pls-nav-r">' + (mini ? "" : '<div class="pls-fbar" data-pls-fbar></div>') + '<span class="pls-nyc"><span class="pls-wx">NYC <b data-pls-wx0>--</b></span><span class="pls-clk"><b data-pls-clock>--:--</b> EST</span></span><span class="pls-live"><i></i>Live</span>' +
      themeBtn() + "</div></nav>";
  }
  function tickerHtml() {
    var it = tickItems().map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    return '<div class="pls-tick"><b>Ultim’ora</b><div class="pls-tick-w"><div class="pls-tick-in">' + it + it + "</div></div></div>";
  }
  function masthead() {
    if (q("#pls-mast")) return;
    var home = d.body.id === "board";
    var m = el("header", "pls-mast" + (home ? " is-home" : ""));
    m.id = "pls-mast";
    m.innerHTML = navHtml() + tickerHtml();
    var c = q(".container");
    if (!c) return;
    var after = q("#ffHtmlLogoEnd", c);
    if (after) after.parentNode.insertBefore(m, after.nextSibling);
    else c.insertBefore(m, c.firstChild);
    weather().then(function (w) {
      I.WX = w;
      qa("[data-pls-wx0]").forEach(function (x) { x.textContent = w.t + "° · " + w.w; });
      qa("[data-pls-wx]").forEach(function (x) { x.textContent = w.t + "° · " + w.w; });
    }).catch(function () { qa("[data-pls-wx0], [data-pls-wx]").forEach(function (x) { x.textContent = "pioggia"; }); });
    var tk = function () { var h = nyTime(true); qa("[data-pls-clock]").forEach(function (x) { x.textContent = h; }); };
    tk(); setInterval(tk, 1000);
  }
  /* menu a tendina della testata */
  d.addEventListener("click", function (e) {
    var b = e.target.closest(".pls-dd > button");
    qa(".pls-dd.on").forEach(function (x) { if (!b || x !== b.parentNode) { x.classList.remove("on"); q("button", x).setAttribute("aria-expanded", "false"); } });
    if (b) {
      var on = b.parentNode.classList.toggle("on");
      b.setAttribute("aria-expanded", String(on));
    }
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") qa(".pls-dd.on").forEach(function (x) { x.classList.remove("on"); });
  });

  /* ---------- briciole, piede di pagina ---------- */
  var QUOTES = [
    ["A New York nessuno guarda in alto. Per questo funziona.", "detto dei tetti di Hell's Kitchen"],
    ["La maschera non nasconde chi sei. Nasconde chi ami.", "scritto con lo spray, sotto la linea 7"],
    ["Ogni eroe ha un affitto da pagare.", "regola non scritta di Doppia Vita"],
    ["Il Bugle esce alle sei. La città si sveglia alle cinque e cinquantanove.", "redazione del Daily Bugle"],
    ["Firmate o sparite.", "J. Jonah Jameson"],
    ["Tre notti al buio. Nessuno ha dimenticato chi c'era.", "dopo il Blackout"],
    ["Il quartiere ti protegge finché tu proteggi il quartiere.", "il barbiere di Pop"]
  ];
  function statGrab() {
    var bot = q("li.skin_tbl.bottom"), top = q("li.skin_tbl.top"), st = bot ? txt(q(".zz", bot) || bot) : "";
    var g = function (re) { var m = st.match(re); return m ? m[1] : "—"; };
    var last = bot ? q(".lastreg a", bot) : null;
    return { msg: g(/([\d.]+)\s*messaggi/i), top: g(/([\d.]+)\s*discussioni/i), usr: g(/([\d.]+)\s*utenti/i), on: top ? qa("ol.users > li > a", top).length : 0, last: last ? { n: txt(last), h: last.getAttribute("href") } : null };
  }
  function footer() {
    if (q(".pls-colophon")) return;
    var f = el("footer", "pls-colophon",
      '<div class="pls-col-big" aria-hidden="true">The <span>·</span> Pulse</div>' +
      '<div class="pls-col-r"><span>The Pulse · GDR play-by-forum Marvel · New York, oggi · sistema Doppia Vita (hack di <i>Forged in the Dark</i>)</span>' +
      '<span><a href="/?pag=manuale">Il Manuale</a> · <a href="/?f=' + S.bacheca + '">Redazione</a> · codice di Skylark · foto Unsplash · meteo Open-Meteo</span>' +
      "<span>GDR amatoriale e non ufficiale. Marvel e i suoi personaggi appartengono ai rispettivi proprietari. <i>Blades in the Dark</i> è di John Harper, licenza CC BY 3.0.</span></div>");
    var foot = q("body > .footer") || q(".footer");
    if (foot) foot.parentNode.insertBefore(f, foot);
    else d.body.appendChild(f);
  }

  /* ---------- la barra di ForumFree in alto: solo ripulita ---------- */
  function menubar() {
    var mw = q("body > .Fixed > .menuwrap, body > div > .menuwrap");
    if (!mw || mw.getAttribute("data-pls")) return;
    mw.setAttribute("data-pls", "1");
    var t = icDate();
    var lab = el("div", "pls-mb-date", '<span>' + ico("quill", 13) + t.n + " " + t.m + " " + t.y + "</span>");
    mw.insertBefore(lab, mw.firstChild);
  }

  I.l = { masthead: masthead, footer: footer, menubar: menubar, setTheme: setTheme, isLumos: isLumos, navHtml: navHtml, COMPS: COMPS, weather: weather };

  /* ---------- homepage: The Pulse in diretta ---------- */
  var NYC = {"land": {"nj": "M0.0 0.0 725.0 211.1 710.0 240.5 685.0 264.8 662.5 290.4 642.5 317.2 624.0 344.7 607.7 373.4 591.6 402.3 575.7 431.2 560.3 460.3 544.9 489.5 529.5 518.7 514.0 547.8 498.0 576.6 485.8 607.5 466.9 634.8 457.3 666.9 449.6 700.0 445.4 734.9 432.0 772.0 402.0 800.0 350.0 806.0 300.0 800.0 240.0 810.0 150.0 840.0 60.0 880.0 0.0 900.0Z", "bronx": "M709.9 379.4 715.8 362.0 721.5 344.5 726.9 326.8 731.7 308.9 735.4 290.3 735.1 269.7 741.9 252.8 750.2 236.5 700.0 20.0 880.0 20.0 900.0 120.0 880.0 230.0 840.0 270.0 800.0 285.0 760.0 290.0 720.0 300.0Z", "queens": "M603.8 620.8 614.4 597.9 625.5 575.3 636.6 552.6 647.7 530.0 658.8 507.4 669.9 484.8 680.8 462.0 691.4 439.1 702.0 416.2 712.4 393.3 700.0 315.0 760.0 330.0 820.0 322.0 890.0 300.0 1000.0 290.0 1000.0 720.0 930.0 760.0 840.0 780.0 790.0 750.0 720.0 700.0 640.0 650.0Z", "brooklyn": "M605.6 621.7 601.1 645.3 594.1 667.7 587.5 690.3 576.0 710.3 557.2 726.7 539.9 743.8 521.9 760.5 489.6 770.0 496.0 800.0 504.0 842.0 520.0 882.0 545.0 920.0 580.0 948.0 640.0 952.0 710.0 930.0 780.0 890.0 835.0 835.0 840.0 780.0 790.0 750.0 720.0 700.0 640.0 650.0Z", "staten": "M270.0 836.0 320.0 822.0 372.0 830.0 404.0 858.0 402.0 900.0 372.0 940.0 320.0 980.0 262.0 996.0 200.0 996.0 168.0 960.0 186.0 910.0 222.0 868.0Z", "li": "M1000.0 290.0 1000.0 1000.0 900.0 1000.0 930.0 930.0 960.0 850.0 990.0 760.0Z", "manhattan": "M470.0 760.0 465.6 750.2 463.9 734.9 469.4 709.4 476.1 681.4 481.3 652.6 493.7 633.8 513.5 606.2 535.4 554.5 566.8 495.1 598.2 435.7 625.4 386.7 647.5 347.7 667.3 320.0 687.9 292.8 707.7 271.5 724.2 261.0 724.2 261.0 725.5 280.5 719.9 309.1 710.0 341.8 699.2 374.0 680.7 414.8 657.0 465.6 627.4 526.0 597.8 586.3 579.4 639.8 570.4 672.9 563.3 694.4 540.3 714.1 519.3 734.8 499.6 753.1 483.4 759.3 470.0 760.0Z"}, "isl": {"roosevelt": "M631.4 528.0 638.5 531.6 662.1 487.5 655.0 483.9Z", "governors": "M470.0 792.0 490.0 786.0 502.0 800.0 488.0 814.0 472.0 808.0Z", "liberty": "M420.0 808.0 430.0 802.0 436.0 812.0 426.0 818.0Z", "rikers": "M752.0 304.0 778.0 298.0 788.0 310.0 768.0 320.0 750.0 316.0Z"}, "cp": "M594.5 471.5 630.3 489.7 669.6 409.2 636.5 392.3Z", "streets": {"manhattan": "M652 70L283 734M675 82L306 747M697 95L329 760M720 108L352 772M743 120L374 785M765 133L397 798M788 145L420 810M811 158L443 823M834 171L465 835M856 183L488 848M879 196L511 861M652 70L897 206M647 79L892 214M642 87L887 223M637 96L882 232M632 105L877 241M628 114L872 249M623 122L868 258M618 131L863 267M613 140L858 275M608 148L853 284M603 157L848 293M598 166L843 302M594 175L838 310M589 183L834 319M584 192L829 328M579 201L824 337M574 210L819 345M569 218L814 354M565 227L809 363M560 236L805 372M555 245L800 380M550 253L795 389M545 262L790 398M540 271L785 407M535 280L780 415M531 288L775 424M526 297L771 433M521 306L766 442M516 315L761 450M511 323L756 459M506 332L751 468M501 341L746 477M497 350L742 485M492 358L737 494M487 367L732 503M482 376L727 512M477 385L722 520M472 393L717 529M468 402L712 538M463 411L708 547M458 420L703 555M453 428L698 564M448 437L693 573M443 446L688 582M438 455L683 590M434 463L679 599M429 472L674 608M424 481L669 617M419 490L664 625M414 498L659 634M409 507L654 643M405 516L649 652M400 525L645 660M395 533L640 669M390 542L635 678M385 551L630 687M380 560L625 695M375 568L620 704M371 577L615 713M366 586L611 722M361 595L606 730M356 603L601 739M351 612L596 748M346 621L591 757M342 630L586 765M337 638L582 774M332 647L577 783M327 656L572 792M322 665L567 800M317 673L562 809M312 682L557 818M308 691L552 826M303 699L548 835M298 708L543 844M293 717L538 853M288 726L533 861M283 734L528 870", "bronx": "M644 -32L599 285M660 -30L615 287M676 -28L631 289M691 -25L647 291M707 -23L663 294M723 -21L679 296M739 -19L694 298M755 -17L710 300M771 -14L726 303M787 -12L742 305M802 -10L758 307M818 -8L774 309M834 -5L790 312M850 -3L805 314M866 -1L821 316M882 1L837 318M897 4L853 320M913 6L869 323M929 8L885 325M945 10L900 327M961 12L916 329M977 15L932 332M644 -32L981 15M642 -20L979 27M641 -8L977 39M639 4L976 51M637 15L974 63M636 27L972 75M634 39L971 87M632 51L969 98M631 63L967 110M629 75L966 122M627 87L964 134M626 99L962 146M624 110L961 158M622 122L959 170M621 134L957 182M619 146L956 193M617 158L954 205M616 170L952 217M614 182L951 229M612 194L949 241M611 206L947 253M609 217L946 265M607 229L944 277M606 241L942 289M604 253L941 300M602 265L939 312M601 277L937 324", "queens": "M556 316L629 831M574 313L646 828M592 311L664 826M610 308L682 823M627 306L700 821M645 303L718 818M663 301L735 816M681 298L753 813M699 296L771 811M717 293L789 808M734 291L807 806M752 288L825 803M770 286L842 801M788 283L860 798M806 281L878 796M824 278L896 793M841 276L914 791M859 273L932 788M877 271L949 786M895 268L967 783M913 266L985 781M930 263L1003 778M948 261L1021 776M966 258L1038 773M984 256L1056 771M1002 253L1074 768M1020 251L1092 766M556 316L1031 249M558 330L1033 263M560 344L1035 277M562 358L1037 291M564 371L1039 305M566 385L1041 318M568 399L1043 332M570 413L1045 346M572 427L1047 360M574 441L1049 374M576 455L1051 388M578 468L1053 402M580 482L1055 415M581 496L1057 429M583 510L1059 443M585 524L1061 457M587 538L1063 471M589 552L1065 485M591 565L1067 499M593 579L1068 513M595 593L1070 526M597 607L1072 540M599 621L1074 554M601 635L1076 568M603 649L1078 582M605 663L1080 596M607 676L1082 610M609 690L1084 623M611 704L1086 637M613 718L1088 651M615 732L1090 665M617 746L1092 679M619 760L1094 693M620 773L1096 707M622 787L1098 720M624 801L1100 734M626 815L1102 748M628 829L1104 762", "brooklyn": "M514 588L418 976M531 592L434 980M547 596L451 984M564 600L467 988M580 604L484 992M597 608L500 996M613 612L517 1000M630 616L533 1004M646 620L550 1009M663 625L566 1013M679 629L583 1017M696 633L599 1021M712 637L615 1025M729 641L632 1029M745 645L648 1033M762 649L665 1037M778 653L681 1041M795 657L698 1046M811 662L714 1050M828 666L731 1054M844 670L747 1058M861 674L764 1062M877 678L780 1066M894 682L797 1070M514 588L902 684M511 600L899 697M508 613L896 710M505 625L893 722M502 638L890 735M499 651L887 747M495 663L884 760M492 676L880 773M489 688L877 785M486 701L874 798M483 714L871 810M480 726L868 823M477 739L865 836M473 752L862 848M470 764L858 861M467 777L855 874M464 789L852 886M461 802L849 899M458 815L846 911M455 827L843 924M451 840L840 937M448 852L836 949M445 865L833 962M442 878L830 974M439 890L827 987M436 903L824 1000M433 916L821 1012M429 928L818 1025M426 941L814 1038M423 953L811 1050M420 966L808 1063", "staten": "M196 711L101 974M217 718L121 981M238 726L142 989M258 733L163 996M279 741L183 1004M300 748L204 1011M320 756L225 1019M341 763L245 1026M362 771L266 1034M382 778L287 1041M403 786L307 1049M424 793L328 1056M444 801L349 1064M196 711L459 806M189 729L453 825M183 748L446 844M176 767L439 863M169 786L432 882M162 805L425 900M155 823L418 919M148 842L412 938M142 861L405 957M135 880L398 975M128 898L391 994M121 917L384 1013M114 936L377 1032M107 955L371 1051M101 974L364 1069"}, "avenues": "M483 735L719 271M532 603L692 307M550 644L694 340", "bridges": "M506 747L516 764M528 727L543 741M559 698L578 708M627 526L645 535M688 293L668 283M706 353L717 358", "pts": {"midtown": [594, 528], "hellskitchen": [564, 519], "harlem": [673, 361], "village": [518, 659], "downtown": [485, 730], "brooklyn": [650, 830], "queens": [820, 520], "bronx": [790, 150], "staten": [290, 900], "isole": [486, 800], "tower": [597, 511], "baxter": [618, 502], "sanctum": [504, 652], "forest": [860, 610], "raft": [770, 309], "cp": [633, 441]}};
  function homeCfg(root) {
    var box = q("#pls-home-cfg", root);
    var get = function (sel) { return box ? qa(sel, box) : []; };
    var A = function (e, k, dv) { var v = e.getAttribute(k); return v == null ? (dv == null ? "" : dv) : v; };
    return {
      tick: get("[data-tick]").map(function (e) { return txt(e); }).filter(Boolean),
      hero: (function () { var e = get("[data-hero]")[0]; return e ? { kicker: A(e, "data-kicker"), l1: A(e, "data-l1"), l2: A(e, "data-l2"), l3: A(e, "data-l3"), l4: A(e, "data-l4"), img: A(e, "data-img"), text: e.innerHTML.trim() } : null; })(),
      feed: get("[data-feed]").map(function (e) { return { lv: +A(e, "data-lv", 2) || 2, f: A(e, "data-f"), title: A(e, "data-feed"), where: A(e, "data-where"), ago: A(e, "data-ago"), img: A(e, "data-img"), href: A(e, "data-href") }; }),
      clocks: get("[data-clock]").map(function (e) { var m = A(e, "data-clock").match(/(\d+)\s*\/\s*(\d+)/) || [0, 0, 8]; return { f: +m[1], n: +m[2], fac: A(e, "data-fac"), title: A(e, "data-title"), img: A(e, "data-img"), href: A(e, "data-href"), last: A(e, "data-last"), stop: A(e, "data-stop").split("|").filter(Boolean), text: e.innerHTML.trim() }; }),
      bugle: (function () { var e = get("[data-bugle]")[0]; return e ? { title: A(e, "data-bugle"), deck: A(e, "data-deck"), by: A(e, "data-by"), date: A(e, "data-date"), href: A(e, "data-href"), img: A(e, "data-img"), cap: A(e, "data-caption"), text: e.innerHTML.trim() } : null; })(),
      poll: get("[data-poll]").map(function (e) { return [A(e, "data-poll"), +A(e, "data-pct", 50) || 0]; }),
      votes: (function () { var e = get("[data-votes]")[0]; return e ? A(e, "data-votes") : ""; })(),
      ord: (function () { var e = get("[data-ordinanza]")[0]; return e ? { date: A(e, "data-ordinanza"), reg: A(e, "data-reg"), nreg: A(e, "data-nreg"), text: e.innerHTML.trim() } : null; })(),
      raft: get("[data-raft]").map(function (e) { return { n: A(e, "data-raft"), real: A(e, "data-real"), run: !/catturat|preso|dentro/i.test(A(e, "data-stato")), lv: +A(e, "data-lv", 1) || 1, bounty: A(e, "data-taglia"), href: A(e, "data-href"), note: txt(e) }; }),
      scan: get("[data-scan]").map(function (e) { return [A(e, "data-scan"), txt(e), A(e, "data-col")]; }),
      wanted: get("[data-canon]").map(function (e) { return { c: A(e, "data-canon"), id: A(e, "data-real"), z: A(e, "data-zona"), arch: A(e, "data-arch"), img: A(e, "data-img"), fama: +A(e, "data-fama", 0) || 0, seen: txt(e) }; }),
      year: (function () { var e = get("[data-year]")[0]; return e ? e.getAttribute("data-year") : ""; })()
    };
  }
  function recentRows() {
    var out = [], seen = {};
    qa(".board li[id^=f]").forEach(function (li) {
      var where = q(".zz .where a", li), who = q(".zz .who a", li), when = q(".zz .when", li), h3 = q("h3 a", li);
      if (!where || seen[where.getAttribute("href")]) return;
      seen[where.getAttribute("href")] = 1;
      var f = li.id.slice(1);
      out.push({ f: f, sec: NAMES[f] || (h3 ? txt(h3) : ""), secHref: "/?f=" + f, topic: txt(where), href: where.getAttribute("href"), who: txt(who), whoHref: who ? who.getAttribute("href") : "", when: txt(when), t: parseWhen(txt(when)), game: isGame(f) });
    });
    return out.sort(function (a, b) { return b.t - a.t; });
  }
  /* i numeri di una sezione, letti dall'indice di ForumFree */
  function secInfo(f) {
    var li = q(".board li#f" + f), o = { tp: "0", rp: "0", where: "", href: "", who: "", when: "", unread: false };
    if (!li) return o;
    var w = q(".zz .where a", li), u = q(".zz .who a", li), t = q(".zz .when", li);
    o.tp = txt(q(".topics em", li)) || "0"; o.rp = txt(q(".replies em", li)) || "0";
    if (w) { o.where = txt(w); o.href = w.getAttribute("href"); }
    if (u) o.who = txt(u);
    if (t) o.when = txt(t).replace(/,.*$/, "");
    o.unread = /(^|\s)on(\s|$)/.test(li.className);
    return o;
  }
  function dShort(s, html) {
    var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return esc(s);
    return html ? +m[3] + "<small>" + MESI[+m[2] - 1].slice(0, 3) + "</small>" : +m[3] + " " + MESI[+m[2] - 1].slice(0, 3);
  }
  function nInt(s) { return parseInt(String(s || "0").replace(/\D/g, ""), 10) || 0; }
  var SICO = {
    "65123648": "tower", "65123649": "home", "65123650": "gear", "65123651": "clock",
    "65123657": "pin", "65123658": "pin", "65123659": "pin", "65123660": "pin", "65123661": "pin", "65123662": "pin", "65123663": "pin", "65123664": "pin",
    "65123665": "route", "65123666": "compass", "65123667": "sparkle", "65123668": "rune", "65123669": "hourglass", "65123670": "clock", "65123671": "plane",
    "65123672": "chat", "65123673": "trophy", "65123674": "stamp"
  };
  I.SICO = SICO;
  var RANKC = { Strada: LVC[1], "Città": LVC[2], Nazione: LVC[3], Mondo: LVC[4], Cosmo: LVC[5], "": "#8d8b85" };
  I.RANKC = RANKC;
  function boxH(kicker, title, icon) {
    return '<header class="pls-box-h"><span class="pls-box-ico">' + ico(icon, 18) + "</span><div><small>" + kicker + "</small><h2>" + title + "</h2></div></header>";
  }
  /* un fotogramma di telecamera: bianco e nero, righe, data e ora di New York */
  function srcOf(s, w) { return !s ? "" : /^img:/.test(s) ? IMGB + s.slice(4) + ".jpg" : /^\d{9,}-/.test(s) ? PH(s, w || 900) : s; }
  function cctv(src, cam, cls, w) {
    var u = srcOf(src, w);
    return '<figure class="pls-cctv' + (cls ? " " + cls : "") + '">' + (u ? '<img src="' + esc(u) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' : "") +
      '<b class="pls-bk"></b><span class="pls-hd"><span class="pls-rec"><i></i>REC</span><span class="pls-ts" data-pls-ts>' + esc(I.nyTime(true)) + "</span>" + (cam ? '<span class="pls-cam">' + esc(cam) + "</span>" : "") + "</span></figure>";
  }
  I.cctv = cctv;
  function meter(v, n) { var o = ""; for (var i = 0; i < (n || 5); i++) o += '<i class="' + (i < v ? "on" : "") + '"></i>'; return '<span class="pls-meter">' + o + "</span>"; }
  I.meter = meter;
  function famaBar(v) {
    v = Math.max(-3, Math.min(3, v || 0));
    var col = v > 0 ? "var(--ink)" : v < 0 ? "var(--acc)" : "var(--acc2)", c = "";
    for (var i = -3; i <= 3; i++) { var on = v === 0 ? i === 0 : v > 0 ? i > 0 && i <= v : i < 0 && i >= v; c += '<i class="' + (on ? "on" : "") + (i === 0 ? " c" : "") + '"></i>'; }
    return '<span class="pls-fama" style="--fc:' + col + '">' + c + '</span><span class="pls-fama-l"><span>Minaccia</span><span>Fama ' + (v > 0 ? "+" + v : v) + "</span><span>Eroe</span></span>";
  }
  I.famaBar = famaBar;
  /* l'orologio a spicchi di Forged in the Dark */
  function bigClock(n, f) {
    var R = 50, r = 17, cx = 60, cy = 60, gap = 0.06, p = "";
    n = Math.max(2, Math.min(12, n)); f = Math.max(0, Math.min(n, f));
    for (var i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + (i / n) * 2 * Math.PI + gap / 2, a1 = -Math.PI / 2 + ((i + 1) / n) * 2 * Math.PI - gap / 2;
      var P = function (a, rr) { return (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2); };
      var big = a1 - a0 > Math.PI ? 1 : 0;
      p += '<path class="' + (i < f ? "on" : i === f ? "nx" : "") + '" d="M' + P(a0, r) + "L" + P(a0, R) + "A" + R + " " + R + " 0 " + big + " 1 " + P(a1, R) + "L" + P(a1, r) + "A" + r + " " + r + " 0 " + big + " 0 " + P(a0, r) + 'Z"/>';
    }
    return '<svg class="pls-bclock" viewBox="0 0 120 120" aria-hidden="true">' + p + '<circle cx="60" cy="60" r="12"/></svg>';
  }
  I.bigClock = bigClock;
  function secH(n, title, outline, text, id, href) {
    var t = title + (outline ? "<br><em>" + outline + "</em>" : "");
    return '<header class="pls-psh' + (href ? " has-link" : "") + '"' + (id ? ' id="' + id + '"' : "") + '><span class="pls-psh-n">' + n + "</span><h2>" + (href ? '<a href="' + href + '">' + t + '<i class="pls-psh-go" aria-hidden="true">→</i></a>' : t) + "</h2>" + (text ? "<p>" + text + "</p>" : "") + "</header>";
  }
  I.secH = secH;
  function tape(cls, words) {
    var t = (words + " · ").repeat(12);
    return '<div class="pls-tape ' + cls + '" aria-hidden="true"><div><span>' + esc(t) + "</span></div></div>";
  }

  /* 1. la prima pagina: titolo, segnalazioni in diretta */
  function homeHero(cfg, rows) {
    var h = cfg.hero || { kicker: "New York · dopo il Blackout", l1: "Tre notti", l2: "al buio.", l3: "Ora la città", l4: "vi guarda.", img: "1694665815989-235c2049ef73",
      text: "The Pulse è l’app del Daily Bugle che segnala in tempo reale ogni avvistamento potenziato nei cinque distretti. Dal <b>1° gennaio</b> l’Ordinanza 77 vi chiede un nome, un volto, una firma. <b>Voi cosa scegliete?</b>" };
    var feed = rows.filter(function (r) { return r.game; }).slice(0, 3).map(function (r) {
      var z = ZONES[r.f] || {}, pl = PLACES[r.f] || [];
      return { lv: z.lv || 1, title: r.topic, where: NAMES[r.f] || r.sec, ago: r.when.replace(/^Oggi,?\s*/i, "oggi ").replace(/^Ieri,?\s*/i, "ieri "), img: pl[1], href: r.href, who: r.who };
    });
    cfg.feed.forEach(function (x) { if (feed.length < 3) feed.push({ lv: x.lv, title: x.title, where: x.where || NAMES[x.f] || "", ago: x.ago, img: x.img || (PLACES[x.f] || [])[1], href: x.href || (x.f ? "/?f=" + x.f : "/") }); });
    var s = el("section", "pls-hero2");
    s.innerHTML = '<div class="pls-hero2-bg"><img src="' + esc(srcOf(h.img || "1694665815989-235c2049ef73", 2200)) + '" alt="" referrerpolicy="no-referrer" onerror="this.style.opacity=0"></div><div class="pls-frame"></div>' +
      '<div class="pls-hud tl">40.7128° N · 74.0060° W<br>CAM 01 · Manhattan</div><div class="pls-hud tr"><span class="pls-rec"><i></i>In diretta</span><br><span data-pls-ts>' + esc(I.nyTime(true)) + "</span> EST</div>" +
      '<div class="pls-hero2-in"><div><div class="pls-kick">' + esc(h.kicker) + "</div><h1><span>" + esc(h.l1) + "</span><span>" + esc(h.l2) + "</span><span><em>" + esc(h.l3) + "</em> <i>" + esc(h.l4) + "</i></span></h1>" +
      '<p class="pls-lede">' + h.text + '</p><div class="pls-ctas"><a class="pls-bt is-red" href="#pls-mappa">Apri la mappa <i>→</i></a><a class="pls-bt" href="/?f=' + S.prestavolti + '">Scegli il tuo personaggio</a></div></div>' +
      '<div class="pls-feed"><div class="pls-feed-h"><span><i class="pls-dot"></i>Segnalazioni in diretta</span><span data-pls-feedn></span></div>' +
      feed.map(function (x) {
        return '<a class="pls-inc" style="--lv:' + LVC[x.lv] + '" href="' + esc(x.href || "/") + '">' + cctv(x.img, "", "is-sm", 300) + '<span class="pls-inc-b"><span class="pls-inc-tg">Livello ' + LV[x.lv] + "<small>" + esc(x.ago || "") + "</small></span><b>" + esc(x.title) + "</b><small><strong>" + esc(x.where) + "</strong>" + (x.who ? " · " + esc(x.who) : "") + "</small></span></a>";
      }).join("") + '<a class="pls-feed-more" href="#pls-mappa">Tutte le zone sulla mappa →</a></div></div>' +
      '<button type="button" class="pls-cue" data-pls-cue aria-label="Scorri alla redazione"><span>Scorri</span><i></i></button>';
    var tot = 0;
    Object.keys(PLACES).forEach(function (f) { tot += nInt(secInfo(f).tp); });
    q("[data-pls-feedn]", s).textContent = tot + " scene";
    return s;
  }
  /* 2. i numeri */
  function homeStats(cfg) {
    var tot = 0;
    Object.keys(PLACES).forEach(function (f) { tot += nInt(secInfo(f).tp); });
    var run = cfg.raft.filter(function (r) { return r.run; }).length, all = cfg.raft.length || 12;
    var pol = cfg.poll.length ? Math.round(cfg.poll.reduce(function (a, p) { return a + p[1]; }, 0) / cfg.poll.length) : 46;
    var s = el("section", "pls-hstat");
    s.innerHTML = "<div><b>" + tot + "</b><span>Scene in corso nei cinque distretti</span></div>" +
      '<div><b data-pls-reg>·</b><span>Fascicoli approvati · <em data-pls-regn>registrati all’Ordinanza 77: ·</em></span></div>' +
      "<div><b>" + (cfg.raft.length ? run : 9) + "<small> / " + all + "</small></b><span>Evasi del Raft ancora in libertà</span></div>" +
      "<div><b>" + pol + "%</b><span>Approvazione pubblica dei vigilanti</span></div>";
    I.d.chars().then(function (l) {
      var live = l.filter(function (c) { return c.status === "approvata"; });
      q("[data-pls-reg]", s).textContent = live.length;
      q("[data-pls-regn]", s).textContent = "registrati all’Ordinanza 77: " + live.filter(function (c) { return /^\s*(si|sì|registrat)/i.test(c.ordinanza || ""); }).length;
    });
    return s;
  }
  /* 3. la mappa di New York: ogni punto e' una sezione */
  /* la carta vera di New York (ricalcata per Shadowhunters Rebirth): 1000 x 900 */
  var NY2 = {"land":"M883.4 767.3l0.4 1.1l2.3 0l17 -4.2l16.6 0l4.5 1.2l12.4 -0.4l11 1.9l23 1.5l4.9 1.1l24.1 0l0 -13.9l-21.1 1.1l-16.6 -0.4l-25.6 -2.2l-22.3 -3.4l-10.6 -0.4l-4.1 6.4l-5.7 0.4zM948.3 110.1l-4.1 3.1l-3 4.9l-6.1 2.2l-8.3 -2.6l-4.5 0.4l6.4 21.8l0 4.6l-8.7 9.4l-10.9 1.5l-1.1 1.9l13.5 13.6l3.4 5.6l0 12.5l1.2 3l1.9 1.9l0.7 0l-1.1 -11.3l1.5 -1.9l11.7 3.8l4.9 -1.2l3.4 -1.9l3.7 -0.3l2.3 1.8l3.4 9.1l3 0.8l6.8 -5.7l-2.6 -5.3l0 -1.1l1.9 -0.8l8.6 8.7l-0.3 3.4l-3.4 3.8l-5.7 13.2l3.4 16.2l1.1 8.7l-0.3 4.1l-2.7 0.8l-3 -2.7l-2.3 1.2l-1.9 3.7l-4.1 16.3l-1.1 9.8l4.1 2.6l-1.5 4.9l1.9 3l0 2.3l-2.3 0.4l-2.2 -1.9l-4.2 -9.1l-4.1 -15.4l0 -9.8l-5.3 -18.5l-9.8 -10.2l-7.6 -0.4l-2.2 -2.3l-2.7 -5.2l-7.1 0l-6.4 -4.2l-6.1 -7.9l-10.9 -4.2l-4.6 -9l-1.5 0.7l-1.8 5.7l-4.2 3.8l-1.9 3.4l0.8 2.2l5.6 7.6l2.3 5.6l0.4 6.1l-1.9 6.8l-3.4 4.1l-7.2 1.9l-4.5 2.6l-5.3 6.1l0 4.9l3.4 5.6l0.4 3.1l8.7 12l5.6 2.3l0.8 1.1l4.1 32.5l9.8 9.8l0.4 3l79.6 65.6l3 30.2l-14.3 26.4l-5.7 1.9l-6.8 0.4l-19.6 6.8l-6.4 3.7l7.2 29.1l0.7 71.3l-3 7.5l-1.1 21.5l1.5 2.7l-0.4 1.8l-1.5 0.8l0 1.9l4.9 10.9l0 6.4l1.1 4.2l-9.8 5.6l-8.3 1.2l-3.7 1.9l-0.8 1.5l22.3 -2.7l1.1 1.2l0 1.8l-25.3 8.7l-1.1 2.7l2.6 5.6l-0.7 1.5l-3.8 0.4l-2.3 6.8l4.6 0.8l1.5 1.1l0 6l2.2 0.8l3.8 -1.5l4.2 -4.2l12 -4.1l2.7 0l0.4 0.7l-3.8 4.9l-8.7 0.4l-5.7 4.9l-11.6 3.8l-2.7 -1.5l0 -4.6l-1.9 -0.7l-4.1 4.5l2.6 7.2l-2.6 1.1l-1.2 2.7l-2.2 0.3l-2.3 1.9l-11.7 5.3l-7.1 8.3l-1.9 0.8l-4.2 -0.8l-0.7 3.8l-4.2 1.1l0 2.6l-2.6 2.7l0 1.1l16.6 3l5.3 -4.5l3.3 4.9l-2.2 1.9l-6 2.3l-0.8 1.8l5.7 1.2l0.3 1.1l11.3 -4.9l6.1 1.5l3.4 7.2l0.4 3l8.6 9.8l0 18.9l-3.7 0.3l0 1.2l4.5 5.6l3.4 0l3 -4.1l-1.1 -14.4l-1.2 -3l6.1 -4.9l4.5 -2.2l2.3 -2.7l4.5 0l2.6 -2.2l1.5 0l0.4 3l-1.5 1.5l-10.2 5.6l-0.4 4.9l-3 5.3l0 5.7l3.4 3.8l7.2 1.5l27.1 2.2l12.5 3.8l6 0.4l20 -2.7l0 -20.3l-1.9 -0.4l-4.9 -5.3l-4.1 -0.4l-2.3 1.5l1.9 7.2l-0.7 1.1l-3.1 -1.5l-1.5 -5.6l-2.6 -1.5l-5.7 0l-2.2 4.1l-2.7 1.1l0.4 -4.5l-2.6 -3.7l-2.3 -11.4l6.8 -6.4l0 -4.1l6.4 -2.3l1.5 -4.9l-0.4 -3.8l2.7 -1.5l2.6 -3.7l3 -0.8l0.4 1.9l-1.5 2.6l0 6.8l6 10.6l2.7 2.2l-0.8 10.2l1.9 3l0 1.9l0.8 0.8l2.2 -0.4l0 -590l-34.3 -13.5l-12.1 -6.5zM607.3 2.6l0 2.3l86 33.2l2.7 0l0.3 -1.9l3.8 -3l0.8 -5.7l4.1 -3l-0.4 -3.4l3.4 -4.1l1.9 0l0.8 0.7l-2.3 3.8l0.4 1.5l1.5 1.1l3.4 -0.7l7.5 3.8l1.2 3l5.2 0l0.8 0.7l1.5 6.1l2.3 4.1l-0.8 5.3l2.3 6.8l26 9.4l0.4 -1.9l1.5 -0.3l50.9 17.3l3.8 -0.7l2.6 2.2l1.2 0l1.1 -1.5l0.4 -4.5l4.1 -2.3l0 -1.1l-2.2 -0.4l-1.2 -1.9l3 -3l1.2 0l1.1 1.9l2.3 0l6 -9.1l3.8 -7.9l1.1 -7.9l2.3 -1.9l2.6 -0.4l0.8 0.8l-4.2 14.3l-5.6 7.9l0 3.1l1.1 1.1l2.3 -0.4l7.9 -4.5l-0.8 -3.4l2.7 -4.5l3.7 0l-0.3 -5.3l5.2 -1.9l0.8 -6.8l2.6 -3.8l-0.3 -1.5l-4.9 -1.1l-1.9 -1.9l1.9 -9l-4.9 0.3l-0.8 -2.2l11.3 -17.4l0.8 -3l-254.3 0zM560.2 0l-560.2 0l0 899.7l11.3 0l1.1 -2.7l-5.2 -24.9l0 -23.7l-1.2 -2.7l0.4 -5.3l3.8 -11.3l5.3 -4.1l9.4 -3l20 -13.2l4.1 0l12.9 7.1l4.5 0.4l7.2 -14.7l0.7 -10.2l-1.1 -2.6l5.6 0.3l0 -18.8l3.1 -17.8l6.7 -9.8l-0.7 -4.1l-8.3 -7.6l0 -1.1l2.6 -1.1l5.7 3l4.9 4.5l3.8 -12l-1.2 -5.7l-7.1 -6l1.1 -24.9l1.5 -11.4l-3.8 -5.6l-0.3 -3.8l3.4 -5.3l4.9 -12.4l6.4 -6l6 -10.2l6.4 -6.8l7.2 -5.3l8.3 -1.9l8.7 -6l4.5 -0.4l5.3 -2.3l2.2 -1.9l2.7 -6l2.2 -2.2l2.7 -0.8l-0.4 -6.8l-19.2 -13.6l-1.5 -2.2l2.2 -1.9l23 16.2l6.1 -6.8l6.4 -11.7l11.3 1.1l13.2 -18.4l-1.1 -1.9l-32.5 -24.9l1.9 -3.4l2.3 -1.1l23.7 17.7l1.2 0l10.9 -17l-0.4 -2.3l-6 -10.1l-21.9 -9.5l-1.1 -1.1l2.6 -3.8l22.7 10.2l11.6 17l1.2 0.4l13.2 -17.4l5.3 -18.9l-0.4 -7.1l-3 -13.2l1.5 -16.2l2.6 -4.6l2.3 0.8l2.2 9.8l3.1 3l3.4 -1.1l7.9 -5.3l9.4 0l1.9 -2.6l3.4 -22.3l7.2 -12.1l10.5 -8.3l16.6 -5.6l6.1 -5.7l0.7 -3.4l-2.3 -2.6l-5.2 -1.5l-10.2 0.4l-6.4 -1.2l-2.3 -1.9l-2.6 -4.9l-1.2 -8.3l8 -21.5l0 -4.1l-4.2 -16.6l0.8 -7.6l4.1 -10.1l10.9 -14.4l1.9 -4.1l3.1 -12.9l3.3 -4.9l6.8 0.8l7.2 -4.5l3.8 -3.8l3 -5.7l8.3 -6.8l12.8 -2.6l24.9 -1.1l4.2 -1.5l1.5 -1.5l3.4 -8.3l0.7 -7.6l-6 -12.1l-3 -12l1.1 -2.7l4.1 -3l5 -5.6l1.5 -3.8l-4.2 -17.4l0 -6.8l2.3 -7.1l1.5 -1.2l3 4.9l0 8.7l-1.5 3.8l0 6l3.4 9.1l-1.1 3l-9.5 13.6l1.2 8.3l5.2 8.7l2.3 5.6l-0.8 6l-3 9.1l-4.9 6l-6 3.1l-31.3 2.6l-7.6 3l-4.5 4.2l-8.3 10.9l-7.9 1.5l-3.8 1.9l0.8 1.5l4.9 1.9l2.2 3.8l-7.1 1.5l-19.6 23.4l-3.1 7.5l-0.3 5.7l4.5 13.9l0 4.5l-6.4 21.5l-1.5 12.9l1.1 1.5l2.6 0.7l5.7 -0.3l9.1 -2.3l3 0.4l6 6l-0.4 10.6l-1.9 3.7l-2.6 2.7l-21.1 11.7l-8.7 9.8l-2.6 6.4l-1.5 21.9l-3.1 3.4l-7.9 3.4l-3 2.6l-1.1 1.9l0.7 4.1l-3.4 2.7l3 7.5l-0.7 8.3l3.4 1.5l3 3.8l-4.9 6.8l-5.7 1.1l-7.5 11l-1.5 3.4l1.9 1.8l-5.3 8.7l0.4 3.4l-5.3 15.1l-14 20.8l-0.4 9.4l-1.1 0.7l-3.4 -1.8l-1.9 1.1l-3.4 4.9l0 1.5l2.3 1.9l0 1.5l-8.7 9.4l-3 -0.4l-3.8 5l-0.7 4.9l-3 4.5l-2.7 1.1l-1.5 12.1l2.3 2.2l2.6 0.4l8.3 -2.2l25.7 -1.5l3 -1.2l6.4 -6.4l4.5 -2.6l-1.9 -3.1l0.8 -1.1l3 0l3.4 3.8l9.4 0l10.2 2.6l7.9 -0.3l12.1 -5.7l3.8 -4.9l1.9 -6l-5.3 -4.9l-1.5 -7.2l-2.3 -4.9l-3.8 -1.5l-2.2 4.1l-7.2 -2.6l-2.2 -1.5l0.7 -4.9l-6.4 -1.9l-7.9 -0.8l-0.8 -1.5l1.5 -3l40.8 10.2l19.2 11.3l2.3 0.4l2.2 -6.1l-0.3 -1.8l-37.8 -23.1l-1.1 -1.5l0.8 -0.7l8.3 -0.4l2.6 5.3l31.3 14.7l2.3 -6l-27.2 -15.9l1.1 -2.2l1.6 0l7.1 3.4l7.9 -14l-13.5 -14l2.2 -1.8l5.3 1.1l7.5 7.5l1.2 0l0 -14.3l1.1 -1.5l6.4 -2.3l-1.5 -3.7l-4.1 -1.9l3.4 -3.8l1.8 1.1l3.4 -1.1l6.5 7.2l0 3.4l2.6 2.2l1.9 0.4l2.6 -4.5l-3 -2.7l5.3 -4.9l3.8 1.9l4.1 -4.9l0 -1.1l-2.6 -1.5l2.6 -3.1l2.3 1.2l1.5 -0.4l9.8 -16.2l-1.9 -3.4l0.8 -0.8l14.7 1.2l-0.4 -3.1l-22.6 -3l-0.8 -3.4l3 -0.3l13.6 1.8l6 -0.3l2.3 -0.8l1.9 -7.9l3.4 -0.8l0 -2.2l-4.5 -1.2l0 -3l2.2 -0.7l0.8 -4.2l-2.7 -0.4l-0.3 -1.8l1.1 -2.3l6 0.4l0.4 -3.4l-5.3 -1.5l-0.7 -2.3l3.7 -1.1l3.1 -2.3l2.6 -11.3l-0.8 -6l1.5 -10.6l3.1 -2.3l0.7 -8.3l-3 -2.6l1.5 -15.9l-3.8 -0.7l-0.3 -3.4l4.9 0l4.5 -15.1l3.4 -3l2.2 -5.7l-1.1 -2.6l4.9 -8.3l4.9 -5.7l-2.6 -2.6l3.8 -5.7l4.5 -0.3l12.8 -23l-1.1 -3.1l7.5 -11.7l3.8 0.4l2.3 -6.4l-2.7 -1.5l11 -20.8l1.1 -1.1l5.3 -0.4l-1.2 -3.7l4.2 -2.7l2.2 -3.4l0 -1.1l-3.3 -1.5l8.3 -7.9l-0.8 -4.2l9.8 -11.7l8.3 -24.9l0 -1.9l-4.1 -1.5l4.5 -13.2l4.5 -0.7l5.7 -11.7l6.8 -7.6l-0.4 -10.5l1.5 -5.7l1.5 -2.2l2.6 0l1.9 -1.6l0 -7.9l2.7 -4.1l8.3 -19.6l1.5 -7.2l3.7 -7.2l6.5 -20.7l6.4 -13.2l2.2 -9.8l4.9 -10.2l2.3 -11.3l5.7 -15.5z","si":"M329.7 623.2l-3 0.3l-3 -2.6l0 -3l-5 -1.9l-5.6 1.5l-10.9 -0.8l-11.7 7.2l-7.2 -0.4l-1.1 1.5l-4.2 -1.1l-15.5 1.1l-2.2 1.9l-3.4 0.4l-8.7 4.5l-3 0.4l-0.8 2.7l-4.5 2.2l-6 0l-3.8 -3.4l-15.1 -0.4l-4.9 4.2l-3.4 -0.8l0 1.2l-3 2.2l-1.9 -0.7l-6.4 0.4l-0.8 3l-1.5 0l-2.6 -3l-1.1 0l-0.4 2.6l-2.7 0l-2.2 -3.8l-10.2 -1.9l-2.6 -2.6l-2.7 0l-1.1 -1.1l-1.1 0l-0.4 1.1l-9.1 -0.4l-3.8 -7.5l-4.5 -0.8l-0.4 2.7l-2.6 0.7l-1.9 1.9l-1.9 -1.1l0.4 -4.2l-1.9 0l-1.9 1.5l-3.7 0l-1.2 1.5l-2.2 -0.7l-3.8 3l-0.4 2.6l-2.2 -0.7l-6.8 7.2l-4.2 8.3l-7.1 7.5l-4.2 17l1.1 7.1l-0.3 5.3l1.1 4.2l7.5 1.9l2.7 5.6l-1.2 0.4l-3 10.6l-2.6 4.5l-1.5 -1.9l0 -3.4l3.7 -8.3l-1.1 -1.5l-3.4 0.4l-1.5 -1.2l-3 1.2l-0.8 16.6l3.8 3.4l3.8 6l1.1 -0.4l1.1 -5.6l1.2 0l2.2 6.4l-1.5 2.6l-0.7 7.2l-2.3 5.6l-10.2 12.5l-1.1 3.4l1.5 5.6l-5.7 28.3l11.4 -1.5l1.1 -6.4l2.6 -5.6l7.2 -0.8l4.2 4.9l3.3 0l0.4 2.3l-3.7 1.1l-2.3 -2.6l-7.6 -2.3l-1.5 9.8l-5.2 4.2l-9.1 -0.4l-1.5 1.5l-5.7 19.2l0.8 5.7l-5.3 10.2l-2.6 0.7l-3.8 3l-7.5 -1.1l-5.7 -2.6l-6.8 0l-8.7 8.6l-3.4 0.8l-1.5 3.4l-9 7.9l-3.4 -0.7l-4.2 4.1l-3 5.7l1.9 1.9l3.4 8.3l-1.9 3.3l0 1.9l3 0.8l3.4 3.8l1.1 7.1l-4.1 14.4l139.6 0l24.9 -16.3l7.5 -3.4l0.4 -2.6l2.6 -1.9l0.8 -2.6l3.4 -0.8l-0.4 -12.4l3 -1.2l0 -3.7l6.1 -1.2l1.1 -2.6l6.4 0l4.9 2.6l2.6 5.3l-1.1 5.3l-9.4 11.7l-10.2 0l-0.8 3.8l4.6 8.3l5.6 -2.7l21.9 -26l6.8 -2.3l3 -3.7l3 -1.2l6.4 -9.8l7.6 -7.5l3.8 0.7l7.1 -13.2l6.1 -1.5l5.2 -7.1l4.2 -8l20.4 -20.7l7.1 -6l1.2 -3.8l11.3 -9.5l6 -10.1l12.5 -10.2l10.5 -28.7l-7.1 -5.6l-3.4 -5l-4.6 -4.1l-1.9 -6.8l-4.1 -4.9l0.8 -2.6l-0.8 -3.8l-3 -1.1l0.7 -3.1l-7.1 -13.2l-0.8 -37.3z","parks":"M488.9 343.8L504.5 351.4L541.6 276.6L526 269.5ZM508.7 559.6L521.8 575.6L521.2 596.8L506.7 606.9L492.1 601.4L493.6 584.6ZM719.8 362.7L733.9 389.5L731.8 429.7L718.2 437.6L709.2 405.2L708.7 369.4ZM629.2 45.5L658.3 45.5L658.8 81.2L633.1 83.5ZM679.3 485.8L727.4 487.9L731 505.7L679.5 501.4Z","mgrid":"M393.6 437.6L501.3 490.6M396.5 431.7L504.1 484.8M399.4 425.9L507 478.9M402.2 420.1L509.9 473.1M405.1 414.2L512.8 467.3M408 408.4L515.6 461.4M410.9 402.6L518.5 455.6M413.7 396.7L521.4 449.8M416.6 390.9L524.2 443.9M419.5 385.1L527.1 438.1M422.3 379.3L530 432.3M425.2 373.4L532.9 426.5M428.1 367.6L535.7 420.6M431 361.8L538.6 414.8M433.8 355.9L541.5 409M436.7 350.1L544.4 403.1M439.6 344.3L547.2 397.3M442.4 338.4L550.1 391.5M445.3 332.6L553 385.6M448.2 326.8L555.8 379.8M451.1 320.9L558.7 374M453.9 315.1L561.6 368.1M456.8 309.3L564.5 362.3M459.7 303.5L567.3 356.5M462.6 297.6L570.2 350.7M465.4 291.8L573.1 344.8M468.3 286L575.9 339M471.2 280.1L578.8 333.2M474 274.3L581.7 327.3M476.9 268.5L584.6 321.5M479.8 262.6L587.4 315.7M482.7 256.8L590.3 309.8M485.5 251L593.2 304M488.4 245.1L596.1 298.2M491.3 239.3L598.9 292.3M494.2 233.5L601.8 286.5M497 227.7L604.7 280.7M499.9 221.8L607.5 274.8M502.8 216L610.4 269M505.6 210.2L613.3 263.2M508.5 204.3L616.2 257.4M511.4 198.5L619 251.5M514.3 192.7L621.9 245.7M517.1 186.8L624.8 239.9M520 181L627.6 234M522.9 175.2L630.5 228.2M525.7 169.3L633.4 222.4M528.6 163.5L636.3 216.5M531.5 157.7L639.1 210.7M534.4 151.8L642 204.9M537.2 146L644.9 199M540.1 140.2L647.8 193.2M543 134.4L650.6 187.4M545.9 128.5L653.5 181.6M548.7 122.7L656.4 175.7M551.6 116.9L659.2 169.9M554.5 111L662.1 164.1M557.3 105.2L665 158.2M560.2 99.4L667.9 152.4M563.1 93.5L670.7 146.6M566 87.7L673.6 140.7M568.8 81.9L676.5 134.9M571.7 76L679.4 129.1M409.8 445.5L599.5 60.3M415.1 448.2L604.9 62.9M420.5 450.8L610.3 65.6M425.9 453.5L615.7 68.2M431.3 456.1L621.1 70.9M436.7 458.8L626.4 73.5M442.1 461.4L631.8 76.2M447.4 464.1L637.2 78.8M452.8 466.7L642.6 81.5M458.2 469.4L648 84.1M463.6 472L653.4 86.8M469 474.7L658.7 89.4M474.4 477.3L664.1 92.1M479.7 480L669.5 94.8M485.1 482.6L674.9 97.4","mband":"M539 482.2L369.3 422.3L467.7 143.2L637.4 203.1Z","broad":"M441.4 488.3C443.3 485.3 448.8 477.5 453 470.2C457.3 462.8 463 453.1 466.9 444.3C470.9 435.4 474.7 423.8 476.8 417C478.8 410.1 478.3 408.3 479 403.1C479.7 397.9 480.1 391.7 480.9 385.7C481.7 379.6 482.5 373.8 483.8 366.8C485.1 359.9 488.1 351.6 488.9 343.8C489.6 336.1 485.8 330.3 488.1 320.4C490.4 310.6 498.1 295.9 502.7 284.8C507.2 273.7 510.3 265.1 515.3 253.8C520.2 242.4 526.1 229.6 532.4 216.9C538.6 204.2 547.7 190 552.8 177.6C557.9 165.1 558.2 152.7 563.1 142.2C568.1 131.6 579.2 118.8 582.4 114.2","bgrid":"M253.6 471.9L685.9 314.6M259.6 459.1L416.9 891.4M257.4 482.3L689.6 324.9M269.9 455.4L427.3 887.6M261.2 492.6L693.4 335.3M280.3 451.6L437.6 883.8M264.9 502.9L697.2 345.6M290.6 447.8L447.9 880.1M268.7 513.3L700.9 355.9M300.9 444.1L458.3 876.3M272.4 523.6L704.7 366.3M311.3 440.3L468.6 872.6M276.2 534L708.5 376.6M321.6 436.5L479 868.8M280 544.3L712.2 387M332 432.8L489.3 865M283.7 554.6L716 397.3M342.3 429L499.6 861.3M287.5 565L719.7 407.6M352.6 425.3L510 857.5M291.2 575.3L723.5 418M363 421.5L520.3 853.8M295 585.6L727.3 428.3M373.3 417.7L530.6 850M298.8 596L731 438.6M383.6 414L541 846.2M302.5 606.3L734.8 449M394 410.2L551.3 842.5M306.3 616.6L738.6 459.3M404.3 406.4L561.6 838.7M310.1 627L742.3 469.7M414.7 402.7L572 834.9M313.8 637.3L746.1 480M425 398.9L582.3 831.2M317.6 647.7L749.8 490.3M435.3 395.2L592.7 827.4M321.3 658L753.6 500.7M445.7 391.4L603 823.7M325.1 668.3L757.4 511M456 387.6L613.3 819.9M328.9 678.7L761.1 521.3M466.3 383.9L623.7 816.1M332.6 689L764.9 531.7M476.7 380.1L634 812.4M336.4 699.3L768.7 542M487 376.3L644.3 808.6M340.2 709.7L772.4 552.3M497.3 372.6L654.7 804.8M343.9 720L776.2 562.7M507.7 368.8L665 801.1M347.7 730.3L779.9 573M518 365.1L675.3 797.3M351.4 740.7L783.7 583.4M528.4 361.3L685.7 793.6M355.2 751L787.5 593.7M538.7 357.5L696 789.8M359 761.4L791.2 604M549 353.8L706.4 786M362.7 771.7L795 614.4M559.4 350L716.7 782.3M366.5 782L798.8 624.7M569.7 346.2L727 778.5M370.3 792.4L802.5 635M580 342.5L737.4 774.7M374 802.7L806.3 645.4M590.4 338.7L747.7 771M377.8 813L810 655.7M600.7 335L758 767.2M381.5 823.4L813.8 666M611 331.2L768.4 763.5M385.3 833.7L817.6 676.4M621.4 327.4L778.7 759.7M389.1 844.1L821.3 686.7M631.7 323.7L789.1 755.9M392.8 854.4L825.1 697.1M642.1 319.9L799.4 752.2M396.6 864.7L828.8 707.4M652.4 316.2L809.7 748.4M400.4 875.1L832.6 717.7M662.7 312.4L820.1 744.6M404.1 885.4L836.4 728.1M673.1 308.6L830.4 740.9","qgrid":"M431.2 224.7L1025.3 141.2M431.2 224.7L514.7 818.8M432.8 236.6L1027 153.1M443.1 223L526.6 817.2M434.5 248.4L1028.7 164.9M454.9 221.3L538.4 815.5M436.2 260.3L1030.3 176.8M466.8 219.7L550.3 813.8M437.8 272.2L1032 188.7M478.7 218L562.2 812.2M439.5 284.1L1033.7 200.6M490.6 216.3L574.1 810.5M441.2 296L1035.3 212.5M502.5 214.7L586 808.8M442.9 307.9L1037 224.4M514.4 213L597.9 807.1M444.5 319.7L1038.7 236.2M526.2 211.3L609.7 805.5M446.2 331.6L1040.4 248.1M538.1 209.6L621.6 803.8M447.9 343.5L1042 260M550 208L633.5 802.1M449.5 355.4L1043.7 271.9M561.9 206.3L645.4 800.5M451.2 367.3L1045.4 283.8M573.8 204.6L657.3 798.8M452.9 379.2L1047 295.6M585.6 203L669.2 797.1M454.5 391L1048.7 307.5M597.5 201.3L681 795.5M456.2 402.9L1050.4 319.4M609.4 199.6L692.9 793.8M457.9 414.8L1052 331.3M621.3 198L704.8 792.1M459.6 426.7L1053.7 343.2M633.2 196.3L716.7 790.4M461.2 438.6L1055.4 355.1M645.1 194.6L728.6 788.8M462.9 450.5L1057.1 366.9M656.9 192.9L740.5 787.1M464.6 462.3L1058.7 378.8M668.8 191.3L752.3 785.4M466.2 474.2L1060.4 390.7M680.7 189.6L764.2 783.8M467.9 486.1L1062.1 402.6M692.6 187.9L776.1 782.1M469.6 498L1063.7 414.5M704.5 186.3L788 780.4M471.2 509.9L1065.4 426.4M716.4 184.6L799.9 778.8M472.9 521.8L1067.1 438.2M728.2 182.9L811.8 777.1M474.6 533.6L1068.8 450.1M740.1 181.2L823.6 775.4M476.3 545.5L1070.4 462M752 179.6L835.5 773.7M477.9 557.4L1072.1 473.9M763.9 177.9L847.4 772.1M479.6 569.3L1073.8 485.8M775.8 176.2L859.3 770.4M481.3 581.2L1075.4 497.7M787.7 174.6L871.2 768.7M482.9 593.1L1077.1 509.5M799.5 172.9L883.1 767.1M484.6 604.9L1078.8 521.4M811.4 171.2L894.9 765.4M486.3 616.8L1080.4 533.3M823.3 169.6L906.8 763.7M488 628.7L1082.1 545.2M835.2 167.9L918.7 762M489.6 640.6L1083.8 557.1M847.1 166.2L930.6 760.4M491.3 652.5L1085.5 569M859 164.5L942.5 758.7M493 664.4L1087.1 580.8M870.8 162.9L954.4 757M494.6 676.2L1088.8 592.7M882.7 161.2L966.2 755.4M496.3 688.1L1090.5 604.6M894.6 159.5L978.1 753.7M498 700L1092.1 616.5M906.5 157.9L990 752M499.6 711.9L1093.8 628.4M918.4 156.2L1001.9 750.4M501.3 723.8L1095.5 640.3M930.3 154.5L1013.8 748.7M503 735.6L1097.1 652.1M942.1 152.9L1025.6 747M504.7 747.5L1098.8 664M954 151.2L1037.5 745.3M506.3 759.4L1100.5 675.9M965.9 149.5L1049.4 743.7M508 771.3L1102.2 687.8M977.8 147.8L1061.3 742M509.7 783.2L1103.8 699.7M989.7 146.2L1073.2 740.3M511.3 795.1L1105.5 711.6M1001.6 144.5L1085.1 738.7M513 806.9L1107.2 723.4M1013.4 142.8L1096.9 737M514.7 818.8L1108.8 735.3M1025.3 141.2L1108.8 735.3M488.8 21L821.4 -49.7M490.3 18.6L561 351.2M491.3 32.8L823.9 -37.9M502.1 16.1L572.8 348.7M493.8 44.5L826.3 -26.2M513.8 13.7L584.5 346.2M496.3 56.2L828.8 -14.5M525.5 11.2L596.2 343.7M498.8 68L831.3 -2.7M537.3 8.7L608 341.2M501.3 79.7L833.8 9M549 6.2L619.7 338.7M503.8 91.4L836.3 20.8M560.8 3.7L631.4 336.2M506.3 103.2L838.8 32.5M572.5 1.2L643.2 333.7M508.7 114.9L841.3 44.2M584.2 -1.3L654.9 331.3M511.2 126.7L843.8 56M596 -3.8L666.7 328.8M513.7 138.4L846.3 67.7M607.7 -6.3L678.4 326.3M516.2 150.1L848.8 79.4M619.4 -8.8L690.1 323.8M518.7 161.9L851.3 91.2M631.2 -11.3L701.9 321.3M521.2 173.6L853.8 102.9M642.9 -13.8L713.6 318.8M523.7 185.3L856.3 114.7M654.7 -16.3L725.3 316.3M526.2 197.1L858.8 126.4M666.4 -18.8L737.1 313.8M528.7 208.8L861.3 138.1M678.1 -21.3L748.8 311.3M531.2 220.6L863.8 149.9M689.9 -23.8L760.6 308.8M533.7 232.3L866.3 161.6M701.6 -26.3L772.3 306.3M536.2 244L868.8 173.3M713.3 -28.8L784 303.8M538.7 255.8L871.3 185.1M725.1 -31.3L795.8 301.3M541.2 267.5L873.7 196.8M736.8 -33.7L807.5 298.8M543.7 279.2L876.2 208.6M748.6 -36.2L819.2 296.3M546.2 291L878.7 220.3M760.3 -38.7L831 293.8M548.7 302.7L881.2 232M772 -41.2L842.7 291.3M551.2 314.5L883.7 243.8M783.8 -43.7L854.5 288.8M553.7 326.2L886.2 255.5M795.5 -46.2L866.2 286.3M556.1 337.9L888.7 267.2M807.2 -48.7L877.9 283.9M558.6 349.7L891.2 279M819 -51.2L889.7 281.4","bridges":"M548 158.2L503.9 154.6M572.9 278L586.5 318.9M522.2 364.9L539.8 373.7M495 465.9L511.1 468.6M466.5 473.2L473.6 488.8M455.7 476.4L465.9 491.6M396 706.9L362.5 717.2M741.8 252.9L747.4 297M807.1 251.8L804.4 281","runs":"M441.1 497.4C445.1 490.8 458.5 477.1 465 458.3C471.6 439.6 474.5 412.6 480.4 385C486.3 357.4 489.4 325.3 500.5 292.8C511.5 260.3 533.2 220.8 546.5 190.3C559.9 159.8 574.8 123.2 580.5 109.8M445.7 485.9C450.4 490.4 464.7 500.8 473.8 513.2C482.9 525.5 492.7 540.3 500.1 560C507.5 579.7 519.2 596.5 518.2 631.5C517.2 666.5 498.2 747 494.2 770.2M502.1 372.7C510.9 376 531.3 389 554.6 392.2C578 395.4 610.1 396.5 642.1 392C674.1 387.4 729 369.4 746.4 364.9M556.7 257.4C563.7 252.6 583.4 243 598.9 228.9C614.4 214.8 637 191.6 649.6 172.9C662.3 154.2 670.5 126.3 674.7 117","lbls":"<text class=\"m-lbl is-sea\" x=\"500\" y=\"229\" transform=\"rotate(-64 500 229)\">FIUME HUDSON</text><text class=\"m-lbl is-sea is-river\" x=\"713\" y=\"270\" transform=\"rotate(-8 713 270)\">EAST RIVER</text><text class=\"m-lbl is-sea\" x=\"468\" y=\"808\" transform=\"rotate(-5 468 808)\">BAIA DI NEW YORK</text><text class=\"m-lbl is-sea\" x=\"722\" y=\"880\" transform=\"rotate(-5 722 880)\">OCEANO ATLANTICO</text><text class=\"m-lbl is-sea\" x=\"932\" y=\"88\" transform=\"rotate(-50 932 88)\">LONG ISLAND SOUND</text><text class=\"m-lbl is-out\" x=\"170\" y=\"330\">NEW JERSEY</text><text class=\"m-lbl is-out\" x=\"205\" y=\"770\">STATEN ISLAND</text><text class=\"m-lbl is-out\" x=\"806\" y=\"26\">WESTCHESTER</text><text class=\"m-lbl is-out\" x=\"975\" y=\"600\" transform=\"rotate(-90 975 600)\">LONG ISLAND</text><text class=\"m-lbl\" x=\"690\" y=\"150\">BRONX</text><text class=\"m-lbl\" x=\"805\" y=\"490\">QUEENS</text><text class=\"m-lbl\" x=\"545\" y=\"712\">BROOKLYN</text>","d":{"nord":"M644.3 273.9l-3 16.9l3 1.2l2.6 6l16.2 3.4l11 -0.4l3.8 -1.9l-1.2 -6l-4.1 -5.7l-3.4 0.8l0 -3.4l-5.3 -3.8l-8.7 -1.9l-6 -6zM630.3 264.1l-2.2 1.5l-0.8 3l0.8 2.2l1.9 0l2.6 -3.4l0 -1.1zM818.2 133.5l-3 2.3l-1.5 5.3l5.2 9.4l-3.4 10.6l4.2 6l-0.4 3l2.7 2.3l1.1 3.4l2.2 1.9l1.2 4.5l1.9 1.9l1.5 0l3.4 -4.5l-0.4 -6.8l-3 -4.2l0 -1.9l1.9 -2.2l0.3 -2.3l-3 -7.2l-0.4 -3.4l-2.6 -0.7l-3 -3.8l-2.3 -5.3l-1.1 -7.5zM850.2 130.1l-1.8 1.2l-0.4 16.9l2.6 5.7l-0.7 6.4l4.9 4.9l1.9 0l-0.4 -2.6l-2.3 -2.7l1.1 -14.3l1.9 -2.6l3.1 -0.4l0.3 -1.5l-7.9 -9.8zM606.9 5.3l-3.4 18.8l-3.7 9.5l-7.2 29.4l-7.5 24.1l2.6 0.4l6 6l14.4 4.6l3 4.1l0 9.1l-4.2 9.4l-13.2 18.1l-3.4 7.6l-8.6 13.5l-12.1 29.5l2.3 27.9l0.3 30.2l1.5 4.9l6.1 10.1l2.2 1.6l6.8 0.3l11.4 11.3l6.4 0.8l3.4 -1.9l7.1 -9l2.7 -6.5l1.1 -1.1l3.8 -0.7l0.3 -1.5l2.3 -1.6l16.6 0l2.6 1.6l6.1 9l4.5 -1.9l6.8 0l4.1 0.8l3.1 2.2l0 1.5l3.7 -0.3l2.3 -2.3l5.3 -10.9l-6.1 -15.1l-12 -5.7l-4.2 -4.5l1.5 -1.9l4.6 3.8l10.9 4.1l6.8 9.8l8.7 0.8l1.5 -1.1l4.5 0l1.5 5.2l-0.7 5.3l3.7 8.3l15.5 -3l-1.1 -8.7l-3.8 -2.2l0 -2.7l2.6 -6l1.9 0.7l0.8 3.4l1.9 0.4l0 -2.3l2.2 -3.3l0.8 -5.7l3.4 -2.3l0.7 -4.5l2.7 -3l-2.3 -11l0.8 -3l5.2 8.7l-2.6 9.4l-0.4 15.9l4.2 10.9l9.4 1.5l2.3 -12.4l9 -0.4l6.4 -3.8l9.5 -2.2l11.3 2.2l9.4 9.5l4.5 -0.4l6.8 5.6l4.2 0.8l4.9 4.1l3 0.4l1.5 -3l-0.4 -2.3l-12 -7.5l-7.2 -1.1l-4.9 -5.3l-1.5 -3.8l0.4 -1.9l3 2.3l0.7 2.6l1.5 0l5.3 -5.6l2.3 -0.8l0 -1.5l-6.8 -4.1l-3.4 0l-4.2 -4.6l-2.2 -11.7l-1.9 -0.7l-6.4 3.4l-1.9 0.4l-1.1 -0.8l0 -4.9l1.5 -3.4l-4.2 -7.9l-1.5 -16.6l2.3 -0.8l0.4 -1.9l-1.6 -5.6l-2.6 -3l1.1 -1.2l3.1 0.4l0.3 -2.6l-3 -4.2l0.8 -8.7l-2.7 -2.6l0.8 -5.6l-3.8 -5.7l0.8 -1.9l5.6 -2.6l0 -5.3l-4.5 0l-4.2 -6.4l-0.3 -9.1l-3.8 -3.8l-2.6 -12l5.6 -18.1l-0.4 -6.8l2.7 -0.8l0.7 3l-1.5 14l-2.2 2.3l-0.4 5.6l0.7 2.7l-1.5 2.2l0.4 5.7l5.3 4.1l1.1 0l2.3 -3.4l1.9 0.4l1.1 4.2l-3 5.2l0 2.3l2.2 0l0.8 1.9l2.6 -0.4l3.1 1.9l6 8.7l1.1 0l1.2 -3.4l3.7 -0.4l-1.1 14.3l1.5 0.4l0 4.2l5.7 5.6l1.1 3l1.5 0.4l0.8 -2.2l3 -3.1l-1.5 -7.1l4.1 -4.9l2.7 -1.5l1.1 -5.3l3.8 -4.2l1.9 -15.8l8.2 -3.4l3.8 -3l0.4 -4.2l-2.3 -1.1l-3 0l-1.1 -1.1l3.8 -8.3l-0.8 -3.8l-1.5 -1.5l-6 0l0 -3.4l-2.3 0l-1.5 2.3l-3.4 1.8l-1.1 2.3l1.1 4.1l-2.3 7.6l-4.1 1.5l-7.2 14.7l-1.5 1.1l-1.1 -0.7l-0.4 -2.6l-3 -0.4l0 -3.8l3.4 -1.1l1.1 -3.4l2.6 -3l0 -2.3l3.8 -3.4l2.7 -0.8l0.3 -4.1l2.3 -4.9l-0.4 -3.8l1.9 -0.7l2.3 -6.1l-51.3 -16.6l-0.4 1.9l-1.5 0.4l-24.9 -9.4l-2.7 -7.2l0.4 -6.4l-1.9 -3l-1.5 -6.1l-5.6 -0.3l-1.2 -3.1l-7.5 -3.7l-2.3 1.1l-3.4 -2.3l1.9 -5.2l-1.9 0l-3 3.7l0.8 2.7l-4.6 3.7l-0.7 5.7l-3.8 3l-0.7 2.3l-2.7 0zM727.3 739l-2.7 4.9l0.8 2.2l6 0.4l1.2 -2.3l2.6 -1.5l1.1 0.8l-0.7 4.5l1.5 4.9l3.8 0.8l6 -0.8l0 -2.6l1.9 -3.4l0 -1.9l-1.9 -2.3l-4.5 -1.5l-3.1 -4.5l-4.5 -0.8zM784.2 715.2l-1.5 0l-6 3.8l0.7 6l4.2 6l2.3 0l1.8 -1.8l0.4 -6.5l-1.5 -1.8zM790.6 708l-3 1.9l0 2.3l3 -1.9zM755.2 705l0.4 3.8l-1.2 4.9l1.9 0.4l2.3 -0.8l0.4 -1.5l-1.2 -2.6l0 -3.4zM747.6 705l-1.5 0.8l-4.5 6l0.4 4.2l9.4 -1.9l-0.7 -5.7zM797.1 706.5l-1.6 3.4l1.6 7.6l11.7 1.1l4.9 -3.4l-0.8 -6l-3 -3.8l-4.2 -1.9l-4.5 0zM911.4 720.1l-8.7 -9.8l-0.4 -3l-3.8 -7.6l-2.6 0.4l-2.7 -1.1l-10.9 5.3l-1.9 -1.9l-7.5 -0.8l-1.2 -1.5l-4.9 -0.4l-1.8 -3.7l-2.7 -1.2l-11.3 0.4l-1.5 1.5l0.7 4.2l2.3 0l5.3 4.5l-1.1 1.5l0 5.7l-1.6 4.5l1.2 4.5l0 7.2l3 1.5l-0.4 1.9l-3.8 -0.8l-3.7 0.8l-2.7 -2.7l-1.1 -5.6l-1.9 0.4l-4.5 7.5l-3.4 1.1l-2.6 -3.4l3 -3.4l3 -0.3l4.9 -5.3l1.5 -7.6l2.3 -2.2l-0.8 -3.8l-2.2 -3l-7.2 0l-2.3 2.2l-1.1 4.2l-4.9 4.1l1.5 4.2l-10.6 14.3l0 6.1l-2.2 0.3l-1.5 -3l2.6 -7.9l4.1 -3.8l2.3 -4.5l-0.7 -1.5l-1.2 0l-9.8 9l-9 1.6l-10.2 -0.4l-1.9 2.6l1.1 5.7l-1.9 0.4l-2.2 -1.2l-3 4.6l-2.7 1.1l-0.7 3.4l-4.6 1.9l-12 9.4l-1.5 0.4l-2.7 -1.2l-9.8 3.4l-0.4 2.7l-13.9 5.3l-4.9 0l-1.5 1.5l-11 0l-3.4 -1.2l-5.3 0l-17.3 12.9l-30.2 19.2l-6.8 0l-2.2 1.1l-4.2 -1.1l-5.3 1.5l-6.4 -1.1l-4.9 4.1l-1.9 3.4l-4.1 1.5l-1.1 1.9l-4.6 -0.4l-4.1 1.5l-5.7 -1.1l-4.1 -3.4l-3.8 0l-9.1 6.1l-4.1 1.1l-8.7 0l-2.6 1.9l-16.2 4.1l-4.6 4.9l0 11l1.5 5.6l43.4 -13.2l13.6 -1.5l6 -2.3l1.9 0l1.2 1.6l49.7 -17.4l10.2 -4.5l0.8 -2.3l5.3 0.4l41.1 -21.9l54.7 -19.6l32 -6.4l3.1 -2.7l19.2 -4.9l7.2 -0.3l13.5 1.1l17.8 -1.1l4.5 -4.2l9.4 -4.9l12.9 0.8zM776.3 695.2l0 1.1l2.7 1.9l0.7 -3l-0.4 -1.1zM820.4 670.7l-4.5 0.7l-2.6 1.6l-0.8 3.7l-3.4 5.3l-0.3 2.6l-4.6 6.5l-0.7 4.1l-2.7 3.8l0 1.5l9.1 0.7l6.4 5.3l1.1 4.6l7.9 -7.6l5.7 -2.6l7.2 -6.8l-0.4 -1.9l-4.9 -3.8l-0.4 -2.6l-3 -3l0.4 -2.3l-2.3 -1.1l0.4 -2.7l-3.8 -3.4l-3 -0.7zM805.7 662.8l-2.6 0.3l-9.8 6.1l-2.7 3.8l0.4 5.2l3.4 7.6l-0.4 2.2l1.9 1.9l0 5.7l3 -0.4l2.7 -6.8l0 -6l2.2 -0.4l0.8 -5.7l3.8 -4.9l3 -1.5l0 -1.1l-2.6 0.4l-0.8 -0.8l1.9 -3zM774.8 654.1l-0.8 4.5l2.3 4.9l0.4 4.9l2.6 2.7l0.4 5.6l2.6 5.7l1.6 0.7l-1.6 -7.9l1.9 -7.5l-3.4 -9.1l-3.7 -4.1zM762.7 637.1l-1.5 0l0 5.7l-4.9 2.6l-1.1 0l-6 -5.6l-3.1 -0.4l2.3 14.3l-3.4 9.8l0.4 2.7l-1.9 1.8l0 3.8l-2.6 2.7l-1.2 6.8l1.2 6l-4.2 0.4l-1.5 2.2l4.9 4.9l-0.8 1.9l1.6 3.8l1.5 0l2.2 -2.3l0.4 -4.1l1.5 -0.8l4.5 -0.4l1.5 2.3l3.4 1.9l3.4 -0.8l5.7 11l3 1.9l-4.1 4.9l0.7 7.9l-2.2 3l-0.4 2.3l-3.4 0.3l-8.3 4.2l-2.7 0l-2.6 2.3l0 4.1l5.3 1.5l3.8 -0.7l7.5 0.3l7.9 -5.6l1.5 -1.9l2.7 -9.1l0.3 -6.7l5.3 -4.9l-0.3 -4.2l-1.9 -0.8l-4.9 -18.8l0 -1.1l5.6 -4.9l0 -2.7l-2.6 -1.9l-3 1.5l-1.9 -1.5l-0.4 -3l4.9 -0.4l0 -1.5l-2.6 -3.4l0.7 -4.9l-1.9 -4.1l-4.5 -2.7l0 -4.1l1.9 -3.4l-4.2 -5.7zM568.1 318.4l-6.8 10.2l0.8 3.7l4.9 2.3l-0.4 2.3l-2.3 3l-5.6 3.4l-3.1 3l-12.4 20.4l-14 18.8l-7.5 13.6l-1.5 15.1l9.8 -4.9l8.3 0l17.3 7.9l4.6 9.8l3.7 3.4l14.4 4.9l2.6 3.4l3 8.7l3 4.9l0.4 4.5l1.9 1.9l-1.9 4.9l0.8 2.6l3 2.7l0.8 4.5l1.5 1.9l-1.2 3l15.9 12.1l-0.4 3.4l3.4 3l-1.1 3l11.3 8.7l-1.5 4.1l6.8 5.3l1.5 10.2l6.8 9.4l1.1 0l2.6 -4.1l3 2.6l1.6 0l1.8 -1.5l2.7 0.4l3.4 -4.5l5.3 -2.7l7.9 -8.3l9.8 -7.1l7.2 -1.5l2.2 0.7l4.5 28.3l3.8 0.4l1.1 6.8l2.7 0.7l2.6 16.6l5.3 0l3.4 15.9l-0.8 2.2l-3.7 1.2l0.7 7.1l-3.7 0.8l-4.9 2.6l-0.4 1.9l3.4 5.3l2.2 0l3.4 4.9l2.3 0.4l2.6 5.2l3.4 0l4.6 -1.8l1.5 0.3l0 1.5l-4.2 6.5l0.4 4.5l3.4 3.4l12.4 -1.9l3.4 0.7l7.2 -0.7l-1.5 -8.3l2.6 -0.8l1.9 1.9l6.8 -0.4l-0.4 -5.2l2.7 0.3l4.1 4.2l1.2 0l1.1 -1.5l7.1 0l50.6 30.2l3.8 4.1l2.2 0l4.2 4.9l3 0.8l2.3 2.6l17.7 9.1l3 4.5l-2.3 10.6l-5.2 6l0 1.5l1.1 1.5l9.4 1.5l3.4 -0.4l3 -3.4l-1.1 -8.3l-4.1 -1.8l3.4 -4.2l-0.4 -6.8l2.2 -1.5l3.4 -4.9l13.6 -7.9l14 -5.3l0.7 -7.5l3 -0.8l8 -6.4l-0.8 -2.6l1.1 -2.7l0.8 -9.4l5.3 -1.5l5.6 -3.8l8.3 -1.1l9.5 -5.3l-1.2 -4.2l0 -6.4l-4.9 -10.9l0 -1.9l1.5 -0.8l0.4 -1.8l-1.5 -2.7l1.1 -21.5l3.1 -7.5l-0.8 -71.3l-7.2 -29.1l6.8 -4.1l19.6 -6.8l6.8 -0.4l6.1 -2.2l13.5 -25.7l-3 -30.2l-85.6 -70.1l-3 1.5l-4.5 9.8l0 4.5l2.6 7.6l-3.8 2.6l2.3 11.3l-1.9 0.4l-5.3 -2.3l-10.2 -12.4l-5.2 -14.7l-11.7 -15.9l1.5 -1.9l4.5 -0.7l0 -2.7l-2.6 -4.1l-4.2 -10.6l-4.9 -3.4l-4.5 0.4l-3.4 2.3l0 1.1l2.2 1.5l0 3.4l-1.1 3.4l-1.9 1.9l-18.1 0.4l-4.5 -3.4l0.7 -6.4l-3.7 -2.3l-10.6 -2.3l-3 1.2l-4.5 -1.5l-3.4 0.7l-3 -2.6l-4.2 0.7l-9.4 -7.1l-2.3 -0.8l-3.8 3l-3 4.5l-4.1 0l-1.2 1.6l-3.4 0.3l2.3 3.8l-0.7 5.3l-4.9 3l-1.6 2.3l0 2.2l-2.2 1.5l-5.7 -1.5l-1.1 -1.1l-0.8 -2.3l1.2 -1.9l-1.9 -9.8l-1.9 -2.2l-3.4 1.1l-1.1 4.5l-2.3 0l-0.4 -1.1l-7.1 1.5l-0.4 2.7l-4.2 0l-4.1 -3.1l-2.3 1.2l0 3.4l1.2 3.4l-1.2 1.8l2.3 0.8l-0.8 3.8l-2.6 2.6l-2.3 0l-2.6 2.3l-2.7 0.7l-0.3 1.2l1.5 1.1l0 2.3l3.4 1.5l0.3 1.5l9.9 0.3l0.7 8.3l2.7 1.6l0 2.6l-1.9 4.9l0.3 3l-1.8 1.5l0.7 7.2l2.7 4.9l4.5 3l7.5 0.8l-0.4 1.5l-9.8 10.5l-6 1.9l-9.8 -1.9l-8.3 -7.9l-4.9 -7.5l0.4 -1.5l11.3 -1.2l3 1.2l-0.4 -1.5l-4.9 -2.7l3 -4.9l0 -1.9l-28.3 -18.8l-5.2 -0.4l-16.3 2.6l1.9 12.9l-8.6 1.1l-1.9 1.5l-1.9 0l0.4 -4.9l-2.3 -0.8l0 -2.2l1.9 -3.8l-8.7 -7.5l0.4 -2.3l-2.7 -1.9l3.4 -3.8l0 -1.1l-1.5 -2.3l-2.2 -0.3l-8 -6.4l-2.2 1.1l0 2.2l-1.5 1.2l-4.2 -4.5l-0.4 -1.9l-5.6 -1.5l-9.1 7.9l-11.3 14.3l-13.6 11l-3 -0.4l-1.1 -3z","brooklyn":"M682.8 745.4l-3.8 3.8l1.5 8.6l4.5 0.4l-3.7 6.4l2.2 9.8l1.5 0.4l2.3 -1.5l6.8 -11.3l0.4 -7.2l-3.1 -5.6zM692.2 726.5l1.5 2.7l10.2 8.6l9 -3l1.2 -3.8l-0.4 -2.2l-15.9 -6.4zM680.1 696.7l0 6.1l2.3 2.6l-0.4 2.6l1.9 0.8l0 -3l-2.3 -4.2l0.4 -4.1zM705.4 691.8l1.5 4.9l-3.4 3l-0.7 5.7l3.7 4.1l0 4.9l4.2 0.4l7.1 -9l0.4 -10.2l-0.4 -0.8l-3.7 0l-1.5 1.5l1.1 2.7l-0.8 0.7l-3.7 0l0 -6.4zM729.2 688l-4.6 1.6l-1.1 6.4l-2.3 3.7l0.8 8.7l-3.4 1.9l-1.9 2.3l0 1.5l6.4 6l10.2 -4.5l3.4 -17.8l-3.8 0.8l-6.4 -3.8l0.8 -4.1l2.2 -0.4zM687.3 664.3l-14.7 9.8l-4.6 16.6l12.5 -3l8.7 -4.2l1.5 -14.7zM720.9 661.3l-1.9 0l-2.3 2.6l-6 -0.4l-0.4 1.9l-5.3 -1.5l-5.6 7.5l-2.3 -1.8l-3.4 0l0 5.6l3 -0.4l0.4 3.8l-0.8 6l-3.7 0.8l0.3 2.3l4.9 0.7l5.7 -4.1l16.2 -7.2l4.9 0l2.7 -1.5l0.3 -1.1l-2.2 -4.6l-2.7 -1.9l-4.1 0zM740.9 652.2l-2.7 -0.4l-6 2.3l-4.2 3.8l-0.4 1.9l4.6 9.8l1.1 0l7.2 -12.9zM728 642l-5.6 -3l-1.5 0l-15.1 10.2l-1.9 8.3l16.6 0.7l1.1 -3.7l4.2 -3zM538.3 409.7l-8.3 0l-10.2 5.2l0 9.5l1.9 5.6l0 11.7l-3.4 4.5l-3.8 9.5l-3.4 4.5l-4.5 15.1l0 5.3l-1.1 0.4l-2.7 -3.1l-1.1 0l-8.3 6.8l-4.5 1.9l-18.5 0.4l-3 -0.8l-6.1 6.4l-12.4 29.8l-27.5 22.7l-0.4 7.9l3.4 6.4l9 6.4l2.7 3.4l-2.7 7.9l-6.4 0.8l-1.5 -12.8l-2.6 -0.8l1.1 12.5l3 3.4l7.9 -0.8l10.6 -14l1.5 0.4l-1.1 7.6l1.5 0l5.3 -3.4l4.5 0.4l3 2.6l-2.3 2.3l-4.1 -1.2l-2.6 1.5l4.9 4.6l-1.6 3.4l-1.5 0l-5.2 -4.2l-1.6 0l0 1.5l2.3 3.8l-3 1.5l-5.3 -4.2l-1.5 0l-7.5 5.7l1.1 1.9l-4.9 4.1l-3.4 -1.1l-9.8 10.6l-1.1 2.6l3.3 3l0 1.2l-1.5 1.5l-2.2 0l-1.9 2.2l0.7 3l-1.1 1.6l-2.3 0.7l-4.5 -1.9l-2.6 3l1.9 3.1l-1.9 3l-1.5 0.4l-2.3 -1.2l-5.6 7.2l0.7 3l-2.3 4.2l-7.5 21.1l-0.8 5.3l0.8 15.4l5.7 20.4l5.6 6l-0.7 4.9l3 -1.1l8.3 6l15.1 2.3l4.5 3l6.8 0.4l17.3 11.7l2.7 3.8l2.6 -0.4l1.1 1.1l3.4 0.4l0.4 1.9l-3.4 3.8l0.8 0.7l3.7 -0.7l0.8 1.1l-2.3 2.3l0.8 4.9l-4.2 2.6l-0.3 5.3l8.3 3.4l7.1 -0.8l2.3 0.8l-1.5 3.7l4.1 2.3l0 1.5l-2.6 2.7l-17 -3.8l-5.3 0.4l-1.5 -1.5l-2.2 -0.4l-2.7 2.2l-5.3 1.2l-4.9 4.1l1.6 8.3l1.5 2.3l6.8 1.1l9.8 5.3l20.3 0.7l52.5 -9.4l10.9 0l29 -3.4l2.3 -1.1l4.9 0.4l1.5 -0.4l0 -13.6l3 -2.6l3.8 -1.5l2.7 0l21.1 7.1l0.4 -2.2l4.5 1.5l1.5 -0.8l0.4 -2.2l-3.8 -4.9l0 -3.1l1.1 -1.1l2.3 1.9l1.5 0l2.3 -2.3l5.6 -1.5l3 0.4l4.9 -2.6l1.9 0l1.9 6l4.2 6l0.3 4.9l-4.5 1.5l-7.2 -6l-1.8 0.8l-0.4 1.8l4.5 2.3l10.2 9.1l31.7 -8.7l2.6 -5.3l0 -2.6l-15.8 -46.4l-19.6 1.1l-4.6 -0.8l0 -2.6l12.1 -8.7l5.7 0.8l1.1 -1.2l-0.4 -2.2l-14.3 -23.4l-1.1 -4.2l3.7 -0.7l6.8 1.5l3 -2.6l0 -5.3l3.8 -1.9l5.7 -6.4l2.2 0l-0.3 -2.3l7.9 -10.2l1.5 1.2l0 1.1l1.1 0l0.4 -3.8l1.1 -1.5l5.3 1.5l7.2 -5.6l0.3 -2.7l-7.1 -12.8l0.4 -1.5l2.6 0l1.9 1.5l9.8 -2.6l1.1 2.6l8.3 -1.9l-0.4 -7.9l1.9 -4.5l-4.9 -6.4l-4.5 -3.1l1.5 -3.7l-1.9 -3.4l6.1 -3.8l3.4 -0.4l-0.8 -7.1l4.5 -1.9l-3.4 -17.4l-5.3 0l-2.6 -16.6l-2.6 -0.7l-1.2 -6.8l-2.6 0.4l-1.1 -0.8l-4.9 -28.7l-8.7 1.5l-9.8 7.2l-7.9 8.3l-5.3 2.6l-3.4 4.6l-2.7 -0.4l-3 1.9l-3.4 -3l-3.4 4.5l-7.5 -10.2l-1.5 -10.2l-6.8 -5.3l1.5 -4.1l-11.3 -8.7l0.7 -3.4l-3.4 -3l0.8 -3l-15.8 -12.1l0.7 -3.8l-1.1 -1.1l-0.8 -4.5l-3 -2.7l-0.8 -2.6l1.9 -4.9l-1.9 -1.9l-0.3 -4.5l-3 -4.9l-4.2 -10.2l-1.9 -2.3l-7.5 -1.5l-7.2 -3.4l-3 -3l-4.2 -9.4z","manhattan":"M371.9 521.3l3.1 4.9l3 0.4l1.1 -0.8l-2.3 -4.1l-2.2 -1.1zM428.9 514.9l-3 -1.1l-8.3 0.7l-1.2 3.8l-8.3 8.7l-1.1 2.6l0 3.8l2.7 2.2l3 0l10.5 -7.9l5.7 -1.1l3 -4.5l0 -3.1zM383.6 497.9l-6 6.1l3 3.4l1.5 0l2.7 -3.4l2.6 0l0.4 -3.1zM557.5 329.7l-1.1 0l-6 5.3l-1.9 5.6l-3.8 4.2l-20.4 30.5l-2.2 6.4l1.1 0l4.1 -3.7l19.3 -26.1l10.2 -15.4l1.1 -4.5zM588.1 264.4l-5.3 0.4l-2.3 6.8l0.4 7.9l-3.8 7.2l-6.4 7.2l-5.3 9.4l0 3.4l1.2 1.1l7.5 1.9l4.2 2.6l2.2 0l8.3 -5.2l4.6 -13.2l9 -9.1l-2.2 -8.7zM586.9 92l-5.6 -0.3l-3.8 1.8l-4.5 6.8l-1.9 8l0.8 3.4l-2.3 3.4l-0.8 3.3l-18.4 31.4l-4.6 4.1l1.5 12.8l-6.4 21.2l-9.4 22.6l-6.4 8.7l-2.3 -0.4l-5.6 7.5l0.7 3l-44.5 83.8l-1.5 2.3l-3.8 0l-0.4 1.5l1.2 1.5l-4.9 7.5l0 1.1l1.5 0.8l-1.5 2.3l-3.8 -1.2l-4.1 7.2l0 1.1l2.2 1.2l0.8 1.8l-0.8 0.8l-2.6 -1.1l-2.3 0.7l-7.5 15.1l0 1.5l3 1.9l-1.1 1.5l-3.4 -0.7l-4.9 6l0.7 3.8l2.3 1.1l-1.5 3.8l-3.8 0l-2.3 6.8l2.3 1.5l-1.5 4.9l-2.3 0.7l-2.6 15.5l2.6 1.1l0.8 4.9l2.2 1.2l-0.3 2.6l-5.3 0l-0.8 7.6l5.3 0.7l-0.7 4.5l-4.6 -0.7l-0.4 4.9l5.3 1.9l-0.3 6.8l-0.8 1.1l-6.4 -0.8l-7.2 48.3l3.8 0.4l0.4 5.3l4.1 3.4l3.8 0l2.3 -1.2l3 3.1l0.7 -0.4l-0.7 -3.4l2.6 -1.5l2.3 1.9l1.5 0l9.8 -9.8l-1.9 -3.4l6.4 -4.9l11.7 -1.6l0.8 2.3l17.7 -2.6l0.4 -1.5l6.4 -2.7l5.6 -14.7l3.4 -20.7l0 -5.7l-4.5 -4.9l0.4 -8.3l1.9 -0.4l1.1 -16.2l7.2 -13.6l11.7 -17.7l31.7 -43.8l0 -5.2l-2.7 -6.8l0.8 -4.9l8.3 -8.3l5.2 -11.7l11 -10.6l-0.8 -13.9l-7.5 -14l-0.8 -3l0.8 -21.5l-2.3 -35.9l2.3 -7.5l13.9 -30.9l8.7 -15.1l12.5 -17.4l3.7 -10.2l0 -5.2l-1.5 -1.9l-15.1 -4.9z"}};
  /* dove stanno le zone: coordinate sulla carta, etichetta a destra (1) o a sinistra (-1) */
  var PIN2 = {
    "65123657": [[486, 368, "Midtown", 1]],
    "65123658": [[468, 356, "Hell's Kitchen", -1]],
    "65123659": [[546, 252, "Harlem", 1]],
    "65123660": [[461, 432, "Village", -1], [447, 480, "Downtown", -1]],
    "65123661": [[556, 580, "Brooklyn", 1]],
    "65123662": [[705, 405, "Queens", 1]],
    "65123663": [[662, 168, "Bronx", 1], [232, 740, "Staten Island", 1]],
    "65123664": [[408, 548, "Isole e acque", -1]]
  };
  var POI2 = [[494, 373, "Avengers Tower"], [478, 382, "Baxter Building"], [455, 442, "Sanctum Sanctorum"], [792, 470, "Forest Hills"], [636, 272, "Il Raft"], [515, 312, "Central Park"]];
  function mapArt() {
    var X = NY2;
    return '<svg class="pls-ny2" viewBox="0 0 1000 900" aria-label="Mappa di New York"><defs>' +
      '<pattern id="pls-wv" width="26" height="12" patternUnits="userSpaceOnUse"><path d="M0 6c3.5-3.5 9.5-3.5 13 0s9.5 3.5 13 0" class="m-wave"/></pattern>' +
      '<clipPath id="pls-cl-man"><path d="' + X.d.manhattan + '"/></clipPath><clipPath id="pls-cl-band"><path d="' + X.mband + '"/></clipPath>' +
      '<clipPath id="pls-cl-bk"><path d="' + X.d.brooklyn + '"/></clipPath><clipPath id="pls-cl-nord"><path d="' + X.d.nord + '"/></clipPath></defs>' +
      '<rect class="m-sea" width="1000" height="900" data-sea="1"/><rect width="1000" height="900" fill="url(#pls-wv)" opacity=".55" pointer-events="none"/>' +
      '<g class="m-shore" pointer-events="none"><path d="' + X.land + '"/><path d="' + X.si + '"/><path d="' + X.d.manhattan + '"/><path d="' + X.d.brooklyn + '"/><path d="' + X.d.nord + '"/></g>' +
      '<path class="m-out" d="' + X.land + '"/><path class="m-out" d="' + X.si + '"/>' +
      '<path class="m-bor" data-a="manhattan" d="' + X.d.manhattan + '"/><path class="m-bor" data-a="distretti" d="' + X.d.brooklyn + '"/><path class="m-bor" data-a="distretti" d="' + X.d.nord + '"/>' +
      '<g pointer-events="none"><g clip-path="url(#pls-cl-man)"><g clip-path="url(#pls-cl-band)"><path class="m-grid" d="' + X.mgrid + '"/></g><path class="m-broad" d="' + X.broad + '"/></g>' +
      '<g clip-path="url(#pls-cl-bk)"><path class="m-grid is-soft" d="' + X.bgrid + '"/></g><g clip-path="url(#pls-cl-nord)"><path class="m-grid is-soft" d="' + X.qgrid + '"/></g>' +
      '<path class="m-park" d="' + X.parks + '"/><path class="m-bridge" d="' + X.bridges + '"/><path class="m-run" d="' + X.runs + '"/></g>' +
      '<g class="m-lbls" pointer-events="none">' + X.lbls.replace(/FIUME HUDSON/, "HUDSON RIVER").replace(/BAIA DI NEW YORK/, "UPPER BAY").replace(/OCEANO ATLANTICO/, "ATLANTICO") + "</g></svg>";
  }
  function mapPins() {
    var h = "";
    POI2.forEach(function (p) { h += '<span class="pls-poi" style="left:' + p[0] / 10 + "%;top:" + p[1] / 9 + '%"><i></i><b>' + esc(p[2]) + "</b></span>"; });
    Object.keys(PIN2).forEach(function (f) {
      if (!PLACES[f]) return;
      var z = ZONES[f] || { lv: 1 }, info = secInfo(f);
      PIN2[f].forEach(function (p) {
        h += '<button type="button" class="pls-pin2' + (p[3] < 0 ? " is-l" : "") + (info.unread ? " is-new" : "") + '" data-f="' + f + '" style="left:' + p[0] / 10 + "%;top:" + p[1] / 9 + "%;--lv:" + LVC[z.lv] + '" aria-label="' + esc(NAMES[f]) + '"><i class="pls-pin2-d"><i></i><i></i></i><span><b>' + esc(p[2]) + "</b><small>" + LV[z.lv] + " · " + nInt(info.tp) + " scene</small></span></button>";
      });
    });
    return h;
  }
  function zonePanel(f) {
    var z = ZONES[f], pl = PLACES[f], A = AREAS[pl[0]], info = secInfo(f);
    var ctl = z.ctl.map(function (c) { return '<i style="width:' + c[1] + "%;background:" + c[2] + '"></i>'; }).join("");
    var ctlL = z.ctl.map(function (c) { return '<span style="--c:' + c[2] + '">' + esc(c[0]) + " " + c[1] + "%</span>"; }).join("");
    return cctv(pl[1], "CAM " + f.slice(-2) + " · " + NAMES[f], "", 900) +
      '<div class="pls-zp-b" style="--lv:' + LVC[z.lv] + '"><div><div class="pls-zp-a">' + esc(A.n) + " · Livello " + LV[z.lv] + "</div><h3>" + esc(NAMES[f]) + '</h3></div><p class="pls-zp-d">' + esc(z.d) + "</p>" +
      '<div class="pls-kv"><div><span>Minaccia</span>' + meter(z.lv) + "</div><div><span>Discussioni</span><b>" + nInt(info.tp) + " scene · " + nInt(info.rp) + " risposte</b></div></div>" +
      '<div><span class="pls-mini-h">Chi tiene la zona</span><span class="pls-ctl">' + ctl + '</span><span class="pls-ctl-l">' + ctlL + "</span></div>" +
      '<div><span class="pls-mini-h">Ultima scena</span>' + (info.where ? '<a class="pls-zp-last" href="' + esc(info.href) + '"><b>' + esc(info.where) + "</b><small>" + esc([info.who, info.when].filter(Boolean).join(" · ")) + "</small></a>" : '<p class="pls-zp-none">Nessuna scena aperta, per ora. La prima la scrivi tu.</p>') + "</div>" +
      '<a class="pls-bt is-red is-full" href="/?f=' + f + '">Entra in zona <i>→</i></a></div>';
  }
  function homeMap() {
    var s = el("section", "pls-psec pls-map2 pls-screen");
    s.id = "pls-mappa";
    var first = Object.keys(PIN2).filter(function (f) { return PLACES[f] && ZONES[f]; });
    var start = first.reduce(function (a, f) { return nInt(secInfo(f).tp) > nInt(secInfo(a).tp) ? f : a; }, "65123658");
    s.innerHTML = secH("02", "Ogni pin", "è una zona di gioco", "Otto zone, otto sezioni del forum, sulla carta vera di New York. Il colore è il livello di minaccia. Trascinate per spostarvi, rotella o + per avvicinarvi, un pin per aprire la zona.") +
      '<div class="pls-mapwrap"><div class="pls-map pls-map3"><div class="pls-map-world">' + mapArt() + mapPins() + '</div><div class="pls-radar"></div><div class="pls-vig"></div>' +
      '<div class="pls-map-ui"><div class="pls-mchips"><button type="button" class="on" data-mf="all">Tutte le zone</button><button type="button" data-mf="hot">Minaccia alta</button><button type="button" data-mf="manhattan">Manhattan</button><button type="button" data-mf="distretti">Altri distretti</button></div>' +
      '<div class="pls-mcoord">NYC · 5 distretti<br><span data-pls-ts>' + esc(I.nyTime(true)) + "</span></div></div>" +
      '<div class="pls-map-tools"><button type="button" data-z="in" aria-label="Avvicina">+</button><button type="button" data-z="out" aria-label="Allontana">−</button><button type="button" data-z="home" aria-label="Tutta la città">⌂</button></div>' +
      '<div class="pls-legend">' + [1, 2, 3, 4, 5].map(function (i) { return '<span style="--lv:' + LVC[i] + '"><i></i>' + LV[i] + "</span>"; }).join("") + "</div></div>" +
      '<div class="pls-zp">' + zonePanel(start) + "</div></div>";
    var zp = q(".pls-zp", s), stage = q(".pls-map3", s), world = q(".pls-map-world", s);
    var sc = 1, X = 0, Y = 0, ww = 0, wh = 0, ready = false;
    function clampXY() {
      var W = stage.clientWidth, Hh = stage.clientHeight;
      X = Math.min(0, Math.max(W - ww * sc, X));
      Y = Math.min(0, Math.max(Hh - wh * sc, Y));
    }
    function apply(anim) {
      clampXY();
      world.classList.toggle("is-anim", !!anim);
      world.style.transform = "translate(" + X + "px," + Y + "px) scale(" + sc + ")";
      world.style.setProperty("--z", sc);
      stage.classList.toggle("is-zoomed", sc > 1.01);
    }
    function layout() {
      var W = stage.clientWidth, Hh = stage.clientHeight;
      if (!W || !Hh) return;
      ww = Math.max(W, Hh * 1000 / 900); wh = ww * 0.9;
      world.style.width = ww + "px"; world.style.height = wh + "px";
      if (!ready) { X = (W - ww) / 2; Y = (Hh - wh) / 2; ready = true; }
      apply(false);
    }
    function zoomAt(ns, px, py, anim) {
      ns = Math.max(1, Math.min(4, ns));
      var wx = (px - X) / sc, wy = (py - Y) / sc;
      sc = ns; X = px - wx * sc; Y = py - wy * sc;
      apply(anim);
    }
    function focusOn(f, anim) {
      var p = (PIN2[f] || [])[0];
      if (!p) return;
      var W = stage.clientWidth, Hh = stage.clientHeight;
      sc = Math.max(sc, 1.8);
      X = W / 2 - p[0] / 1000 * ww * sc; Y = Hh / 2 - p[1] / 900 * wh * sc;
      apply(anim);
    }
    function home() { var W = stage.clientWidth, Hh = stage.clientHeight; sc = 1; X = (W - ww) / 2; Y = (Hh - wh) / 2; apply(true); }
    var pick = function (f, zoom) {
      qa(".pls-pin2", s).forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-f") === f); });
      zp.innerHTML = zonePanel(f);
      if (zoom) focusOn(f, true);
    };
    var drag = null, moved = false;
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.target.closest(".pls-map-tools, .pls-mchips")) return;
      drag = { x: e.clientX, y: e.clientY, X: X, Y: Y };
      moved = false;
      stage.classList.add("is-live");
    });
    addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) > 5) { moved = true; stage.classList.add("is-drag"); }
      if (moved) { X = drag.X + dx; Y = drag.Y + dy; apply(false); }
    });
    addEventListener("pointerup", function () { if (!drag) return; drag = null; stage.classList.remove("is-drag"); setTimeout(function () { moved = false; }, 0); });
    stage.addEventListener("pointerleave", function () { if (!drag) stage.classList.remove("is-live"); });
    stage.addEventListener("wheel", function (e) {
      if (!(e.ctrlKey || stage.classList.contains("is-live"))) return;
      e.preventDefault();
      var r = stage.getBoundingClientRect();
      zoomAt(sc * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left, e.clientY - r.top, false);
    }, { passive: false });
    stage.addEventListener("dblclick", function (e) { if (e.target.closest(".pls-map-tools, .pls-mchips")) return; var r = stage.getBoundingClientRect(); zoomAt(sc * 1.6, e.clientX - r.left, e.clientY - r.top, true); });
    s.addEventListener("click", function (e) {
      var z = e.target.closest("[data-z]");
      if (z) { var k = z.getAttribute("data-z"); if (k === "home") home(); else zoomAt(sc * (k === "in" ? 1.4 : 1 / 1.4), stage.clientWidth / 2, stage.clientHeight / 2, true); return; }
      var b = e.target.closest("[data-mf]");
      if (b) {
        qa("[data-mf]", s).forEach(function (x) { x.classList.toggle("on", x === b); });
        var mf = b.getAttribute("data-mf");
        qa(".pls-pin2", s).forEach(function (p) {
          var f = p.getAttribute("data-f"), ok = mf === "all" || (mf === "hot" && ZONES[f].lv >= 3) || PLACES[f][0] === mf;
          p.classList.toggle("is-off", !ok);
        });
        qa(".m-bor", s).forEach(function (p) { p.classList.toggle("is-on", mf === p.getAttribute("data-a")); });
        return;
      }
      if (moved) return;
      var p = e.target.closest(".pls-pin2");
      if (p) pick(p.getAttribute("data-f"), true);
    });
    s.addEventListener("keydown", function (e) { var p = e.target.closest && e.target.closest(".pls-pin2"); if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(p.getAttribute("data-f"), true); } });
    if ("ResizeObserver" in window) new ResizeObserver(function () { layout(); }).observe(stage);
    setTimeout(function () { layout(); pick(start, false); }, 0);
    return s;
  }
  /* 4. gli orologi di citta' */
  var CLOCK0 = [
    { fac: "Fisk Renewal · Hell's Kitchen", title: "Il Rinascimento di Fisk", n: 8, f: 5, img: "1788820194578-6391ad798609", text: "Wilson Fisk compra il quartiere un isolato alla volta, con la benedizione del Comune e dei fotografi. A otto segmenti Hell's Kitchen è sua.", stop: ["Prove dei roghi sulla 48esima", "Un testimone protetto fino al processo", "Un voto contrario in consiglio comunale"], last: "" },
    { fac: "La Mano · Chinatown", title: "Le campane di Mott Street", n: 6, f: 3, img: "1523970887933-5b08c586ad76", text: "Ogni rintocco fuori orario coincide con una scomparsa. Sotto i ristoranti di Mott Street si scava da settimane.", stop: ["Trovare l'ingresso dei tunnel", "Riportare a casa uno degli scomparsi", "Interrompere il rintocco"], last: "" },
    { fac: "Sconosciuto · Queens", title: "Nero nella linea 7", n: 8, f: 2, img: "1643650610254-d6c2cf74e813", text: "Una sostanza nera cola dai condotti della sopraelevata. Si muove contro gravità e reagisce al suono dei treni.", stop: ["Un campione analizzato da un genio", "Chiudere una stazione con le buone", "Scoprire chi l'ha portata qui"], last: "" },
    { fac: "Hydra · Unità 77", title: "Teste nascoste", n: 8, f: 4, img: "1606022831434-91293aebf25a", text: "Due agenti della nuova Unità 77 hanno lo stesso tatuaggio sotto il cinturino dell'orologio. L'Ordinanza è il loro registro.", stop: ["Smascherare un agente in pubblico", "Rubare il database delle registrazioni", "Convincere Misty Knight"], last: "" }
  ];
  I.CLOCK0 = CLOCK0;
  function clockCard(c) {
    return '<article class="pls-ck"><div class="pls-ck-ph">' + (c.img ? '<img src="' + esc(srcOf(c.img, 700)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' : "") + "</div>" + bigClock(c.n, c.f) +
      '<div class="pls-ck-cnt">' + c.f + "<span>/" + c.n + "</span><small>segmenti</small></div>" +
      '<div class="pls-ck-b"><div class="pls-ck-fac">' + esc(c.fac) + "</div><h3>" + (c.href ? '<a href="' + esc(c.href) + '">' + esc(c.title) + "</a>" : esc(c.title)) + "</h3><p>" + (c.text || "") + "</p>" +
      (c.stop.length ? "<ul>" + c.stop.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="pls-ck-ft"><span>' + (c.last ? "Ultimo avanzamento: " + esc(c.last) : "Avanza ogni lunedì") + "</span><span>" + (c.f >= c.n ? "Pieno" : "Lunedì: +1") + "</span></div></div></article>";
  }
  I.clockCard = clockCard;
  function homeClocks(cfg) {
    var s = el("section", "pls-psec pls-screen");
    s.id = "pls-minacce";
    var list = cfg.clocks.length ? cfg.clocks : CLOCK0;
    s.innerHTML = secH("03", "Le minacce", "avanzano", "Orologi di città: avanzano ogni lunedì, con i vostri fallimenti e con il silenzio, e si fermano soltanto giocando. Toccate il titolo per leggere la trama.", "", S.trama ? "/?t=" + S.trama : "/?f=" + S.bachecaMissioni) +
      '<div class="pls-clocks">' + list.slice(0, 4).map(clockCard).join("") + "</div>" +
      '<p class="pls-psec-more"><a href="' + (S.trama ? "/?t=" + S.trama : "/?f=" + S.bachecaMissioni) + '">La trama finora →</a><a href="/?f=' + S.bachecaMissioni + '">Bacheca delle Allerte →</a></p>';
    return s;
  }
  /* 5. avvistati: i fascicoli approvati e i canon che aspettano un giocatore */
  var WANT0 = [
    { c: "L'Uomo Ragno", id: "Peter Parker", z: "Queens", arch: "Genio", img: "1561833726-f7edc0273b68", fama: -2, seen: "Sopra la linea 7, 23:12" },
    { c: "Jessica Jones", id: "Jessica Jones", z: "Hell's Kitchen", arch: "Colosso", img: "1631521835033-612c70a7b794", fama: -1, seen: "Alias Investigations, finestra rotta" },
    { c: "Luke Cage", id: "Carl Lucas", z: "Harlem", arch: "Colosso", img: "1637059880830-59a90102de77", fama: 2, seen: "Barbiere di Pop, 19:40" },
    { c: "Pugno d'Acciaio", id: "Danny Rand", z: "Chinatown", arch: "Mistico", img: "1559654189-342d45b54b1e", fama: 1, seen: "Mott Street, 01:05" },
    { c: "Il Punitore", id: "Frank Castle", z: "Bronx", arch: "Vigilante", img: "1619390613210-3199cdfeed28", fama: -3, seen: "Mott Haven, furgone nero" },
    { c: "Gatta Nera", id: "Felicia Hardy", z: "Midtown", arch: "Ombra", img: "1607459731846-449736ccc4f5", fama: -1, seen: "Terrazza di un attico, 03:30" },
    { c: "Moon Knight", id: "Marc Spector", z: "Midtown", arch: "Vigilante", img: "1570216601541-fa11cfaf03e5", fama: -2, seen: "Sotto la luna, Central Park" },
    { c: "Occhio di Falco", id: "Kate Bishop", z: "Brooklyn", arch: "Agente", img: "1642271040896-1c0ad5ecf785", fama: 1, seen: "Gru del molo di Red Hook" },
    { c: "Doctor Strange", id: "Stephen Strange", z: "Village", arch: "Mistico", img: "1415889455891-23bbf19ee5c7", fama: 1, seen: "177A Bleecker St, finestra" }
  ];
  function sgCard(p, i) {
    var st = p.st || "free";
    return '<' + (p.href ? 'a href="' + esc(p.href) + '"' : "article") + ' class="pls-sg">' + cctv(p.img, "Segnalazione #" + (4410 + i * 37) + " · " + (p.z || "NYC"), "is-port", 500) +
      '<span class="pls-sg-b"><span class="pls-sg-top"><i class="pls-tag">' + esc(p.arch || "Canon") + '</i><i class="pls-pill is-' + st + '">' + (st === "live" ? "Appena visto" : st === "play" ? "In gioco" : st === "want" ? "Ricercato" : "Disponibile") + "</i></span>" +
      "<b>" + esc(p.c) + '</b><span class="pls-sg-id">Identità: <span class="pls-rd">' + esc(p.id || "—") + "</span></span>" + famaBar(p.fama) +
      '<span class="pls-sg-seen"><b>Visto:</b> ' + esc(p.seen || p.z || "") + "</span></span>" + (p.href ? "</a>" : "</article>");
  }
  I.sgCard = sgCard;
  function homeSight(cfg) {
    var s = el("section", "pls-psec pls-screen");
    s.id = "pls-avvistati";
    s.innerHTML = secH("04", "Avvistati", "nelle ultime 24 ore", "Personaggi, non account: chi ha scritto in una zona di gioco nelle ultime ventiquattro ore, dal più recente. Si aggiorna da solo. Dopo di loro, i canon ancora liberi.") +
      '<div class="pls-sight"><p class="pls-empty">Si scaricano le segnalazioni…</p></div>';
    var g = q(".pls-sight", s), want = cfg.wanted.length ? cfg.wanted : WANT0;
    Promise.all([I.d.chars(), seenFeed().catch(function () { return []; })]).then(function (r) {
      var l = r[0], seen = r[1], cards = [], taken = {};
      var card = function (c, extra) {
        var V = HOUSES[houseKey(c.vocazione)];
        return { c: c.nome, id: c.vero || "", z: extra ? extra.z : c.zona || "", arch: V ? V.n : "Canon", img: c.ritratto, fama: num(c.fama) || 0, seen: extra ? extra.seen : c.zona ? "Ultima zona: " + c.zona : "Fascicolo approvato", st: extra ? "live" : "play", href: extra ? extra.href : "/?t=" + c.t };
      };
      seen.forEach(function (x) { if (cards.length < 10 && !taken[x.c.t]) { taken[x.c.t] = 1; cards.push(card(x.c, x)); } });
      l.filter(function (c) { return c.status === "approvata"; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).forEach(function (c) {
        if (cards.length < 10 && !taken[c.t]) { taken[c.t] = 1; cards.push(card(c)); }
      });
      var names = cards.map(function (x) { return fold(x.c); });
      want.forEach(function (w) { if (cards.length < 10 && names.indexOf(fold(w.c)) < 0) { w.st = w.st || "free"; w.href = "/?f=" + S.prestavolti; cards.push(w); } });
      g.innerHTML = cards.map(sgCard).join("");
    });
    return s;
  }
  /* 6. il Bugle: editoriale, conto alla rovescia, sondaggio */
  function homeBugle(cfg) {
    var b = cfg.bugle || { title: "Firmate o sparite.", deck: "Tre notti al buio non fanno di nessuno un eroe. Fanno di tutti noi dei testimoni.", by: "J. Jonah Jameson, editore", img: "1503694978374-8a2fa686963a", cap: "Le rotative del Bugle, ottobre. Hanno funzionato anche al buio.",
      text: "<p>Per settantadue ore questa città è rimasta senza luce, senza metropolitana, senza Avengers. E chi c’era a tenerla in piedi? Dicono: i vigilanti. Io dico: persone in maschera di cui non conosciamo il nome, l’indirizzo, la fedina penale.</p><p>Il 1° gennaio entra in vigore l’Ordinanza 77. Una firma, un nome vero, un numero a cui l’Unità 77 possa telefonare quando crolla un palazzo. È troppo? Il mio idraulico ha una licenza.</p><p>Il ragazzino che salta tra i grattacieli del Queens ha una licenza? No. Ha una ragnatela. A chi si registrerà, questo giornale stringerà la mano. A chi non lo farà dedicheremo la prima pagina.</p>" };
    var o = cfg.ord || { date: "2027-01-01", reg: "31", nreg: "57", text: "Registrarsi abbassa l’Esposizione di ogni caso, ma apre l’orologio Sorveglianza. Non registrarsi, dal 1° gennaio, è reato." };
    var poll = cfg.poll.length ? cfg.poll : [["Luke Cage", 71], ["Occhio di Falco", 64], ["Pugno d'Acciaio", 58], ["Daredevil", 49], ["L'Uomo Ragno", 38], ["Il Punitore", 22]];
    var paras = String(b.text || "").match(/<p[\s\S]*?<\/p>/gi) || ["<p>" + b.text + "</p>"], half = Math.ceil(paras.length / 2);
    var reg = nInt(o.reg), nreg = nInt(o.nreg), rt = Math.max(1, reg + nreg);
    var s = el("section", "pls-psec pls-screen");
    s.id = "pls-bugle";
    s.innerHTML = secH("05", "Il Bugle", "ha un’opinione", "Ogni settimana l’editoriale di Jameson sposta la Fama dei personaggi. I sondaggi di The Pulse la misurano. Lo staff la aggiorna sui fascicoli.") +
      '<div class="pls-bugle"><article class="pls-ed"><div class="pls-ed-mast"><span>Edizione della notte</span><b>Daily Bugle</b><span>New York · 1,50 $</span></div>' +
      '<div class="pls-ed-sub"><span>L’editoriale</span><span>' + esc(b.date || (icDate().n + " " + icDate().m + " " + icDate().y)) + "</span><span>Pagina 1</span></div>" +
      "<h3>" + (b.href ? '<a href="' + esc(b.href) + '">' + esc(b.title) + "</a>" : esc(b.title)) + '</h3><p class="pls-ed-deck">' + esc(b.deck) + "</p>" +
      '<div class="pls-ed-cols"><div>' + paras.slice(0, half).join("") + "</div><div>" + (b.img ? '<figure class="pls-ed-ph"><img src="' + esc(srcOf(b.img, 700)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.opacity=0"></figure><p class="pls-ed-cap">' + esc(b.cap || "") + "</p>" : "") +
      paras.slice(half).join("") + '<p class="pls-ed-sig">— ' + esc(b.by || "La redazione") + "</p>" + (b.href ? '<p><a class="pls-ed-more" href="' + esc(b.href) + '">Leggi e rispondi →</a></p>' : "") + "</div></div></article>" +
      '<div class="pls-bside"><div class="pls-box2"><div class="pls-box2-h"><b>Ordinanza 77 · <span data-pls-cdl>in vigore tra</span></b><i class="pls-dot"></i></div><div class="pls-cd" data-pls-cd><div><b>--</b><span>giorni</span></div><div><b>--</b><span>ore</span></div><div><b>--</b><span>minuti</span></div><div><b>--</b><span>secondi</span></div></div>' +
      '<span class="pls-regbar"><i style="width:' + Math.round(reg / rt * 100) + '%"></i><i style="width:' + Math.round(nreg / rt * 100) + '%"></i></span><span class="pls-reg-l"><span>' + reg + " registrati</span><span>" + nreg + " non registrati noti</span></span><p>" + o.text + "</p></div>" +
      '<div class="pls-box2 pls-poll"><div class="pls-box2-h"><b>Sondaggio · Eroe o minaccia?</b><span>' + esc(cfg.votes || "48.211 voti") + "</span></div>" +
      poll.map(function (p) { return '<div class="pls-poll-r"><span>' + esc(p[0]) + '</span><span class="pls-poll-b"><i style="width:' + p[1] + '%"></i><i style="width:' + (100 - p[1]) + '%"></i></span><em>' + p[1] + "%</em></div>"; }).join("") +
      '<div class="pls-poll-l"><span>Eroe</span><span>Minaccia</span></div></div></div></div>';
    var m = String(o.date).match(/(\d{4})-(\d{2})-(\d{2})/), target = m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 5, 0, 0) : Date.UTC(2027, 0, 1, 5);
    var cd = q("[data-pls-cd]", s);
    var tick = function () {
      var diff = target - Date.now(), past = diff < 0, sec = Math.abs(diff) / 1000;
      var v = [Math.floor(sec / 86400), Math.floor(sec % 86400 / 3600), Math.floor(sec % 3600 / 60), Math.floor(sec % 60)];
      qa("b", cd).forEach(function (x, i) { x.textContent = String(v[i]).padStart(2, "0"); });
      q("[data-pls-cdl]", s).textContent = past ? "in vigore da" : "in vigore tra";
    };
    tick(); setInterval(tick, 1000);
    return s;
  }
  /* 7. i Dodici del Raft */
  var RAFT0 = [["Elettro", "Max Dillon", 1, 2, "$400.000", "Sottostazione Con Ed, Hunts Point. Spegnete le luci, non accendetele."], ["Rhino", "Aleksei Sytsevich", 0, 2, "", "Fermato sul Brooklyn Bridge il 21 ottobre."], ["Bullseye", "Identità incerta", 1, 1, "$500.000", "Non lancia mai due volte. Avvicinarsi solo in gruppo."], ["Typhoid Mary", "Mary Walker", 1, 1, "$200.000", "Due personalità, nessuna amichevole."], ["Scorpione", "Mac Gargan", 0, 2, "", "Catturato in un parcheggio del Queens il 3 novembre."], ["Shocker", "Herman Schultz", 1, 1, "$150.000", "Due rapine in banca a Flushing."], ["Mister Negative", "Martin Li", 1, 2, "$350.000", "Ha finanziato mense per i poveri. Ora finanzia altro."], ["Crossbones", "Brock Rumlow", 1, 2, "$450.000", "Ex agente S.H.I.E.L.D. Possibili legami con l'Hydra."], ["L'Uomo Porpora", "Zebediah Killgrave", 1, 2, "$600.000", "Non ascoltatelo. Non rispondetegli."], ["Mysterio", "Quentin Beck", 1, 2, "$300.000", "Avvistato in tre punti della città nello stesso minuto."], ["Avvoltoio", "Adrian Toomes", 0, 2, "", "Abbattuto sopra il Navy Yard il 9 novembre."], ["Whiplash", "Mark Scarlotti", 1, 1, "$180.000", "Le fruste tagliano l'acciaio."]]
    .map(function (r) { return { n: r[0], real: r[1], run: !!r[2], lv: r[3], bounty: r[4], note: r[5], href: "" }; });
  I.RAFT0 = RAFT0;
  var SIL = '<svg class="pls-sil" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 8c13 0 22 10 22 25 0 10-4 18-9 23l-1 6c16 4 30 13 33 30v18H5V92c3-17 17-26 33-30l-1-6c-5-5-9-13-9-23C28 18 37 8 50 8z"/></svg>';
  function mug(r, i) {
    return '<article class="pls-mug ' + (r.run ? "is-run" : "is-got") + '"><i class="pls-mug-hc"></i><span class="pls-mug-no">RAFT-' + String(912 + i * 7).padStart(4, "0") + "</span>" + SIL +
      (r.run ? '<span class="pls-mug-st">In fuga</span>' : '<span class="pls-mstamp">Catturato</span>') +
      '<span class="pls-mug-pl"><b>' + esc(r.n) + "</b><small>" + esc(r.real) + "<br>" + (r.run ? "Taglia " + esc(r.bounty || "—") : "Detenuto · ala B") + " · Liv. " + LV[r.lv || 1] + "</small></span>" +
      '<span class="pls-mug-tip"><small>' + (r.run ? "Ultima segnalazione" : "Rientrato") + "</small><b>" + esc(r.n) + "</b>" + esc(r.note) + "</span></article>";
  }
  I.mug = mug;
  function homeRaft(cfg) {
    var s = el("section", "pls-psec pls-screen");
    s.id = "pls-raft";
    var list = cfg.raft.length ? cfg.raft : RAFT0;
    var free = list.filter(function (r) { return r.run; }).length;
    s.innerHTML = secH("06", "I Dodici", "del Raft", "I ricercati: dodici supercriminali evasi dal Raft durante il Blackout. " + free + " sono ancora liberi, gli altri sono tornati dentro. Damage Control paga le taglie, e anche i cattivi si possono giocare.") +
      '<div class="pls-raft">' + list.map(mug).join("") + "</div>";
    return s;
  }
  /* 8. scanner e canali */
  var SCAN0 = [["10-13", "Agente a terra, W 47th e 10th Ave. Unità 77 in arrivo", "r"], ["10-34", "Rissa in corso all'interno di Josie's. Nessun potenziato segnalato", ""], ["AVV", "Sagoma sui cavi del Queensboro Bridge. Nessun intervento richiesto", "y"], ["10-52", "Ambulanza a Mott St. Ferite da lama, armi antiche", "r"], ["10-31", "Effrazione al Navy Yard, hangar 9. Allarme disattivato da remoto", ""], ["D.C.", "Squadra 4 su Bleecker St. Anomalia gravitazionale in esaurimento", "v"], ["10-85", "Blackout localizzato a Hunts Point, quattro isolati. Richiesti rinforzi", "y"], ["10-13", "Contatto con individuo potenziato, linea 7. Sostanza nera sui binari", "r"], ["U-77", "Fermo di individuo non registrato a Harlem. Rilasciato su cauzione", ""], ["10-10", "Possibile reato al Molo 50. Container aperti, nessuno in vista", ""], ["AVV", "Armatura in volo sopra la 42esima. Transponder spento", "y"], ["S.H.I.", "Divieto di sorvolo sulla baia fino alle 06:00", "v"]];
  function homeOps(cfg, rows) {
    var s = el("section", "pls-psec pls-screen pls-ops-w");
    s.id = "pls-canali";
    var lines = (cfg.scan.length ? cfg.scan : SCAN0).slice();
    rows.slice(0, 6).forEach(function (r) { lines.unshift([r.game ? "AVV" : "OFF", (r.who ? r.who + " in " : "") + (NAMES[r.f] || r.sec) + ": " + r.topic, r.game ? "y" : "", r.href]); });
    var areas = Object.keys(AREAS);
    s.innerHTML = tape("is-dark", "Frequenze di polizia · Ascolto non autorizzato · Unità 77 · Damage Control") +
      secH("07", "Scanner", "e canali", "A sinistra le frequenze della notte. A destra il gioco: sei canali, ventiquattro sezioni. Ogni canale ha un posto nella città.") +
      '<div class="pls-ops"><div class="pls-scan"><div class="pls-scan-h"><span>Frequenza <b>NYPD 460.250</b></span><span>Manhattan sud</span><span class="pls-eq">' + Array.from({ length: 14 }, function (_, i) { return '<i style="animation-delay:' + (i * 0.13 % 0.9).toFixed(2) + "s;animation-duration:" + (0.6 + (i * 0.17) % 0.6).toFixed(2) + 's"></i>'; }).join("") + '</span></div><div class="pls-scan-b"></div></div>' +
      '<div class="pls-chans">' + areas.map(function (a, i) {
        var A = AREAS[a], ids = TREE[a].map(function (p) { return p[0]; }), tp = 0, rp = 0;
        ids.forEach(function (f) { var x = secInfo(f); tp += nInt(x.tp); rp += nInt(x.rp); });
        return '<div class="pls-ch" style="--ac:' + A.c + '"><span class="pls-ch-i">' + A.num + '</span><div><a class="pls-ch-n" href="/?f=' + ids[0] + '">' + esc(A.n) + "</a><small>" + ids.map(function (f) { return '<a href="/?f=' + f + '">' + esc(NAMES[f]) + "</a>"; }).join(" · ") + "</small></div><em>" + tp + " scene · " + rp + " risp.</em></div>";
      }).join("") + "</div></div>";
    var box = q(".pls-scan-b", s), k = 0;
    var add = function (first) {
      if (!first && !d.body.contains(box)) return;
      var L = lines[k++ % lines.length], line = el(L[3] ? "a" : "div", "pls-ln" + (L[2] ? " is-" + L[2] : ""));
      if (L[3]) line.href = L[3];
      line.innerHTML = "<time>" + esc(I.nyTime().slice(0, 5)) + "</time><b>" + esc(L[0]) + "</b><span>" + esc(L[1]) + "</span>";
      box.insertBefore(line, box.firstChild);
      while (box.children.length > 12) box.removeChild(box.lastChild);
    };
    for (var i = 0; i < 9; i++) add(true);
    setInterval(function () { add(false); }, 4200);
    return s;
  }
  function home() {
    if (d.body.id !== "board" || q(".pls-home")) return;
    var cfg = homeCfg(), c = q(".container"), mast = q("#pls-mast"), rows = recentRows();
    if (cfg.year) I.YEAR = cfg.year;
    if (cfg.tick.length) { ls("tick", cfg.tick); var ti = q(".pls-tick-in"); if (ti) { var it = cfg.tick.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join(""); ti.innerHTML = it + it; } }
    var wrap = el("div", "pls-home");
    [function () { return homeHero(cfg, rows); }, function () { return homeStats(cfg); }, function () { var t = el("div", "pls-tape-w"); t.innerHTML = tape("is-y", "Non oltrepassare · Area sotto sorveglianza · The Pulse · Allerta in corso"); return t; },
      function () { return homeOff(); }, homeMap, function () { return homeClocks(cfg); }, function () { return homeSight(cfg); }, function () { return homeBugle(cfg); }, function () { return homeRaft(cfg); }, function () { return homeOps(cfg, rows); }].forEach(function (fn, i) {
      try { wrap.appendChild(fn()); } catch (e) { if (window.console) console.warn("PULSE home", i, e); }
    });
    if (mast && mast.nextSibling) c.insertBefore(wrap, mast.nextSibling);
    else c.insertBefore(wrap, c.firstChild);
    d.body.classList.add("pls-home-page");
    homeScroll(wrap);
    var board = q(".board");
    if (board) {
      board.classList.add("pls-index");
      var gameCats = Object.keys(AREAS).map(function (a) { return AREAS[a].cat; });
      qa(":scope > li.skin_tbl", board).forEach(function (li) { if (gameCats.indexOf(li.id) > -1) li.classList.add("pls-cat-game"); });
    }
    var cfgBox = q("#pls-home-cfg");
    if (cfgBox) { var tbl = cfgBox.closest("table"); if (tbl && !q(".board", tbl)) tbl.classList.add("pls-hidden"); }
    setInterval(function () { var h = I.nyTime(true); qa("[data-pls-ts]").forEach(function (x) { x.textContent = h; }); }, 1000);
  }

  I.home = home;
  /* la configurazione della homepage letta da un'altra pagina (orologi, Raft) */
  var HCFG = null;
  function homeCfgAny() {
    if (q("#pls-home-cfg")) return Promise.resolve(homeCfg());
    if (HCFG) return HCFG;
    HCFG = getDoc("/").then(function (doc) { return homeCfg(doc); }).catch(function () { return homeCfg(d.createElement("div")); });
    return HCFG;
  }
  I.homeCfgAny = homeCfgAny;

  /* ---------- testata della sezione ---------- */
  var CERC_ICO = {}; CERC_ICO[S.platonici] = "friend"; CERC_ICO[S.romantici] = "heart"; CERC_ICO[S.famiglia] = "tree"; CERC_ICO[S.nemici] = "sword";
  function crumbs(f) {
    var out = [], p = PARENT[f];
    var a = areaOf(f);
    if (a) out.push('<a href="/?f=' + TREE[a][0][0] + '">' + esc(AREAS[a].n) + "</a>");
    if (p) out.push('<a href="/?f=' + p + '">' + esc(NAMES[p] || "") + "</a>");
    return out.join('<i class="pls-cr-sep">/</i>');
  }
  function secHead(f, name) {
    var game = isGame(f), pl = PLACES[f], off = OFF[f];
    var img = pl ? pl[1] : off ? off[0] : "", line = pl ? pl[2] : off ? off[1] : "";
    var h = el("header", "pls-sh" + (game ? " is-game" : "") + (img ? " has-ph" : ""));
    h.innerHTML = (img ? photo(img, "pls-sh-ph", name) : "") +
      '<div class="pls-sh-t"><nav class="pls-crumbs">' + (crumbs(f) || '<a href="/">The Pulse</a>') + "</nav>" +
      "<h1>" + esc(name) + "</h1>" + '<p class="pls-sh-desc" data-pls-desc></p>' + (line ? '<p class="pls-sh-line">' + esc(line) + "</p>" : "") + "</div>";
    api("/api.php?f=" + f).then(function (j) {
      var ds = j.info && j.info.desc;
      var p = q("[data-pls-desc]", h);
      if (ds && p) p.innerHTML = esc(unHtml(ds));
    }).catch(function () {});
    return h;
  }
  /* ---------- il personaggio con cui si entra ---------- */
  function pgCard(c, extra) {
    return '<button type="button" class="pls-pick-c" data-t="' + c.t + '">' + (c.ritratto ? photo(c.ritratto, "pls-ph-portrait", c.nome) : '<span class="pls-mono">' + esc(c.nome.charAt(0)) + "</span>") +
      "<b>" + esc(c.nome) + "</b><small>" + esc(subOf(c)) + "</small>" + (extra || "") + "</button>";
  }
  function entryBar(where) {
    if (!myId()) return;
    I.d.mine().then(function (list) {
      if (!list.length) return;
      var cur = I.d.current(), c = null;
      list.forEach(function (x) { if (x.t === cur) c = x; });
      if (!c && list.length === 1) { c = list[0]; I.d.setCurrent(c.t); }
      var bar = q(".pls-entry") || el("div", "pls-entry");
      var name = NAMES[fid()] || "questo luogo";
      bar.innerHTML = c
        ? '<span class="pls-entry-ph">' + (c.ritratto ? photo(c.ritratto, "pls-ph-portrait", c.nome) : "") + '</span><span class="pls-entry-t"><small>Sei in ' + esc(name) + " come</small><b>" + esc(c.nome) + "</b></span>" + (list.length > 1 ? '<button type="button" class="pls-btn pls-btn-ghost" data-pls-pick>Cambia personaggio</button>' : "")
        : '<span class="pls-entry-t"><small>Sei in ' + esc(name) + "</small><b>Con chi entri?</b></span>" + '<button type="button" class="pls-btn" data-pls-pick>Scegli il personaggio</button>';
      if (!bar.parentNode) where.parentNode.insertBefore(bar, where.nextSibling);
      if (!c || (list.length > 1 && !ss("entered"))) picker(list, name);
    });
  }
  function picker(list, name) {
    if (q(".pls-pick")) return;
    var m = el("div", "pls-pick");
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="pls-pick-in"><button type="button" class="pls-pick-x" aria-label="Chiudi">' + ico("x", 18) + '</button><small class="pls-kicker">' + esc(name || "") + "</small><h2>Con chi entri?</h2><p>Il personaggio scelto firma i tuoi post di gioco finché non lo cambi.</p>" +
      '<div class="pls-pick-list">' + list.map(function (c) { return pgCard(c, c.t === I.d.current() ? '<i class="pls-pick-on">in gioco</i>' : ""); }).join("") + "</div></div>";
    d.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add("on"); });
    var close = function () { m.classList.remove("on"); setTimeout(function () { m.remove(); }, 250); };
    m.addEventListener("click", function (e) {
      var b = e.target.closest(".pls-pick-c");
      if (b) {
        I.d.setCurrent(b.getAttribute("data-t"));
        close();
        entryBar(q(".pls-sh") || q(".pls-th") || q("#pls-mast"));
        qa("textarea[name=Post]").forEach(function (ta) { stampPg(ta); });
        qa(".pls-who").forEach(function (w) { w.remove(); });
        writeAs();
        return;
      }
      if (e.target === m || e.target.closest(".pls-pick-x")) { ss("entered", "skip"); close(); }
    });
  }
  d.addEventListener("click", function (e) {
    if (e.target.closest("[data-pls-pick]")) I.d.mine().then(function (l) { picker(l, NAMES[fid()] || ""); });
  });

  /* ---------- il Registro e le gallerie dei fascicoli ---------- */
  function regCard(c) {
    var hk = houseKey(c.vocazione), H2 = hk ? HOUSES[hk] : null, l = lvOf(c), cn = c.nome;
    return '<a class="pls-rc' + (hk ? " h-" + hk : "") + " st-" + c.status + '" href="/?t=' + c.t + '" style="--c:' + (H2 ? H2.c : "#8d8b85") + ";--lv:" + (LVC[l] || "#8d8b85") + '" data-n="' + esc(fold([c.nome, c.alias, c.player, c.poteri, c.zona, c.squadra, c.volto].join(" "))) + '" data-h="' + hk + '" data-r="' + l + '" data-s="' + c.status + '" data-m="' + (c.mid && c.mid === myId() ? 1 : 0) + '">' +
      '<span class="pls-rc-ov">' + (c.ritratto ? I.cctv(c.ritratto, "Fascicolo " + String(c.t).slice(-5), "is-port", 500) : '<span class="pls-mono">' + esc((cn || "?").charAt(0)) + "</span>") + "</span>" +
      '<span class="pls-rc-t"><span class="pls-rc-top">' + (H2 ? '<i class="pls-tag">' + esc(H2.n) + "</i>" : "") + (l ? '<i class="pls-tag is-lv">' + LV[l] + "</i>" : "") + "</span><b>" + esc(cn) + "</b>" +
      (c.vero ? '<small>Identità: <span class="pls-rd">' + esc(c.vero) + "</span></small>" : "") +
      "<em>" + esc([c.zona, c.squadra].filter(Boolean).join(" · ") || (c.player ? "Giocato da " + c.player : "")) + "</em>" + (c.status !== "approvata" ? '<i class="pls-chip">' + I.d.statusLabel(c.status) + "</i>" : "") + "</span></a>";
  }
  function registry(host, opts) {
    opts = opts || {};
    var r = el("section", "pls-reg");
    r.innerHTML = '<header class="pls-sec-h"><small class="pls-kicker">' + esc(opts.kicker || "Un fascicolo per ogni personaggio") + "</small><h2>" + esc(opts.title || "Il registro") + "</h2></header>" +
      (opts.filters === false ? "" : '<div class="pls-reg-f"><input type="search" placeholder="Cerca un nome, un potere, un giocatore, una squadra…" aria-label="Cerca nel registro">' +
        '<div class="pls-chips" data-k="h"><button class="on" data-v="">Ogni archetipo</button>' + Object.keys(HOUSES).map(function (k) { return '<button data-v="' + k + '" style="--c:' + HOUSES[k].c + '">' + HOUSES[k].n + "</button>"; }).join("") + "</div>" +
        '<div class="pls-chips" data-k="r"><button class="on" data-v="">Ogni livello</button>' + [1, 2, 3, 4, 5].map(function (x) { return '<button data-v="' + x + '" style="--c:' + LVC[x] + '">' + LV[x] + "</button>"; }).join("") + "</div>" +
        '<div class="pls-chips" data-k="s"><button class="on" data-v="">Ogni stato</button><button data-v="approvata">Approvati</button><button data-v="revisione">In revisione</button>' + (myId() ? '<button data-v="mine">I miei</button>' : "") + "</div></div>") +
      '<div class="pls-reg-g"><p class="pls-empty">Si apre il registro…</p></div>';
    host.appendChild(r);
    I.d.chars().then(function (l) {
      if (opts.sec) l = l.filter(function (c) { return c.sec === opts.sec; });
      l = l.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome); });
      var g = q(".pls-reg-g", r);
      g.innerHTML = l.length ? l.map(regCard).join("") : '<p class="pls-empty">' + esc(opts.empty || "Il registro è ancora vuoto.") + "</p>";
      var st = { h: "", r: "", s: "", n: "" };
      var apply = function () {
        qa(".pls-rc", g).forEach(function (c) {
          var ok = (!st.h || c.getAttribute("data-h") === st.h) && (!st.r || c.getAttribute("data-r") === st.r) &&
            (!st.s || (st.s === "mine" ? c.getAttribute("data-m") === "1" : c.getAttribute("data-s") === st.s)) && (!st.n || c.getAttribute("data-n").indexOf(st.n) > -1);
          c.hidden = !ok;
        });
      };
      r.addEventListener("click", function (e) {
        var b = e.target.closest(".pls-chips button");
        if (!b) return;
        var k = b.parentNode.getAttribute("data-k");
        qa("button", b.parentNode).forEach(function (x) { x.classList.toggle("on", x === b); });
        st[k] = b.getAttribute("data-v");
        apply();
      });
      var inp = q(".pls-reg-f input", r);
      if (inp) inp.addEventListener("input", function () { st.n = fold(inp.value); apply(); });
    });
    return r;
  }
  function overview(host) {
    var o = el("aside", "pls-ov");
    o.innerHTML = '<small class="pls-kicker">Panoramica</small><h3>New York in cifre</h3><p class="pls-empty">Si contano i fascicoli…</p>';
    host.appendChild(o);
    I.d.chars().then(function (l) {
      var live = l.filter(function (c) { return c.status === "approvata"; }), tot = Math.max(1, live.length);
      var aj = Object.keys(HOUSES).map(function (k) { return [HOUSES[k].n, live.filter(function (c) { return houseKey(c.vocazione) === k; }).length, HOUSES[k].c]; });
      var zones = {};
      live.forEach(function (c) { var b = (c.zona || "Non dichiarata").replace(/\s*\(.*$/, ""); zones[b] = (zones[b] || 0) + 1; });
      var reg = live.filter(function (c) { return /^\s*(si|sì|registrat)/i.test(c.ordinanza || ""); }).length;
      var newest = live.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 4);
      var bars = function (rows) { return '<ul class="pls-bars">' + rows.map(function (h) { return '<li style="--c:' + (h[2] || "var(--ink3)") + '"><span>' + esc(h[0]) + '</span><i style="--w:' + Math.round((h[1] / tot) * 100) + '%"></i><b>' + h[1] + "</b></li>"; }).join("") + "</ul>"; };
      o.innerHTML = '<small class="pls-kicker">Panoramica</small><h3>New York in cifre</h3>' +
        '<div class="pls-ov-big"><div><b>' + live.length + "</b><span>approvati</span></div><div><b>" + l.filter(function (c) { return c.status === "revisione"; }).length + "</b><span>in revisione</span></div><div><b>" + reg + "</b><span>registrati all’Ordinanza</span></div></div>" +
        "<h4>Per archetipo</h4>" + bars(aj) +
        "<h4>Per livello</h4>" + bars([1, 2, 3, 4, 5].map(function (x) { return [LV[x], live.filter(function (c) { return lvOf(c) === x; }).length, LVC[x]]; })) +
        "<h4>Per zona</h4>" + bars(Object.keys(zones).map(function (b) { return [b, zones[b], ""]; })) +
        (newest.length ? '<h4>Ultimi fascicoli</h4><ul class="pls-ov-new">' + newest.map(function (c) { return '<li><a href="/?t=' + c.t + '">' + (c.ritratto ? photo(c.ritratto, "pls-ph-portrait", c.nome) : "") + "<span><b>" + esc(c.nome) + "</b><small>" + esc(subOf(c)) + "</small></span></a></li>"; }).join("") + "</ul>" : "") +
        '<div class="pls-ov-links"><a href="/?f=' + S.prestavolti + '">' + ico("mask", 15) + "Personaggi occupati</a>" + '<a href="/?pag=manuale#cap-4">' + ico("scroll", 15) + "Modello di scheda</a>" + '<a href="/?act=Post&CODE=00&f=' + S.revisione + '">' + ico("plus", 15) + "Consegna un fascicolo</a></div>";
    });
    return o;
  }

  /* ---------- sottosezioni come cartoline ---------- */
  function subCards() {
    qa(".container > ul.board.List li[id^=f], .container > .board li[id^=f]").forEach(function (li) {
      if (li.getAttribute("data-pls")) return;
      li.setAttribute("data-pls", "1");
      var f = li.id.slice(1), pl = PLACES[f], off = OFF[f];
      var img = pl ? pl[1] : off ? off[0] : "";
      if (CERC_ICO[f]) li.insertAdjacentHTML("afterbegin", '<span class="pls-sub-ico">' + ico(CERC_ICO[f], 34) + "</span>");
      else if (img) li.insertAdjacentHTML("afterbegin", photo(img, "pls-sub-ph", NAMES[f] || ""));
      li.classList.add("pls-sub");
    });
  }
  /* ---------- annunci di Cercasi come piccola pubblicita' ---------- */
  function classifieds() {
    var list = q(".forum ol.big_list");
    if (!list) return;
    list.classList.add("pls-annunci");
    qa(":scope > li", list).forEach(function (li) {
      if (li.getAttribute("data-pls-annuncio")) return;
      li.setAttribute("data-pls-annuncio", "1");
      var a = q(".bb h3 a", li), ds = q(".bb .desc", li), au = q(".xx a", li), wh = q(".zz .when", li), rp = q(".yy .replies em", li);
      if (!a) return;
      var kind = NAMES[fid()] || "Cercasi legami";
      li.innerHTML = '<div class="pls-annuncio" data-href="' + esc(a.getAttribute("href")) + '"><small>' + esc(kind) + '</small><b><a href="' + esc(a.getAttribute("href")) + '">' + esc(txt(a)) + "</a></b>" + (ds ? "<span>" + esc(txt(ds)) + "</span>" : "") +
        "<em>" + (au ? "Rispondere a " + esc(txt(au)) : "") + (rp ? " \u00b7 " + txt(rp) + (txt(rp) === "1" ? " risposta" : " risposte") : "") + "</em>" + (wh ? "<time>" + esc(txt(wh)) + "</time>" : "") + "</div>";
      li.firstChild.style.setProperty("display", "flex", "important");
    });
  }
  d.addEventListener("click", function (e) {
    var c = e.target.closest(".pls-annuncio[data-href]");
    if (c && !e.target.closest("a")) location.href = c.getAttribute("data-href");
  });
  /* ---------- righe delle discussioni ---------- */
  function topicRows() {
    qa(".forum ol.big_list > li").forEach(function (li) {
      if (li.getAttribute("data-pls")) return;
      li.setAttribute("data-pls", "1");
      li.classList.add("pls-tr");
      var zz = q(".zz", li);
      if (zz) {
        var w = q(".when", zz);
        if (w) w.setAttribute("data-ago", (function () { var t = parseWhen(txt(w)); return t ? ago(t) : ""; })());
      }
    });
  }
  /* la testata di una zona di New York: fotogramma, dati, voci di strada */
  function zoneHead(f, name) {
    var z = ZONES[f], pl = PLACES[f], A = AREAS[pl[0]], info = { tp: qa("ol.big_list > li").filter(function (li) { return !!q("h3 a", li); }).length };
    var top = z.ctl[0];
    var h = el("header", "pls-zh");
    h.style.setProperty("--lv", LVC[z.lv]);
    h.innerHTML = '<img class="pls-zh-bg" src="' + esc(PH(pl[1], 2000)) + '" alt="" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' +
      '<div class="pls-hud tl">' + esc(z.coord) + "<br>CAM " + f.slice(-2) + " · " + esc(A.n) + '</div><div class="pls-hud tr"><span class="pls-rec"><i></i>In diretta</span><br><span data-pls-ts>' + esc(I.nyTime(true)) + "</span> EST</div>" +
      '<div class="pls-zh-in"><nav class="pls-crumbs">' + (crumbs(f) || '<a href="/">The Pulse</a>') + '</nav><div class="pls-kick">' + esc(A.n) + " · Livello " + LV[z.lv] + "</div><h1>" + esc(name) + '</h1><p class="pls-zh-d">' + esc(z.d) + "</p></div>";
    var strip = el("div", "pls-zstrip");
    strip.style.setProperty("--lv", LVC[z.lv]);
    strip.innerHTML = '<div><span>Minaccia</span><b class="is-lv">' + LV[z.lv] + "</b>" + meter(z.lv) + "</div>" +
      '<div><span>Chi comanda</span><b>' + esc(top[0]) + '</b><span class="pls-ctl">' + z.ctl.map(function (c) { return '<i style="width:' + c[1] + "%;background:" + c[2] + '"></i>'; }).join("") + "</span></div>" +
      '<div><span>Meteo</span><b data-pls-wx>' + esc(I.WX ? I.WX.t + "° · " + I.WX.w : "--") + "</b></div>" +
      '<div><span>Scene in questa pagina</span><b>' + info.tp + "</b></div>" +
      '<div><span>Ora locale</span><b data-pls-ts>' + esc(I.nyTime(true)) + "</b></div>";
    var w = el("div", "pls-zwrap");
    w.appendChild(h); w.appendChild(strip);
    setInterval(function () { var t = I.nyTime(true); qa("[data-pls-ts]", w).forEach(function (x) { x.textContent = t; }); }, 1000);
    return w;
  }
  /* accanto alle discussioni: voci di strada, chi conta, i luoghi */
  function zoneSide(f) {
    var z = ZONES[f];
    var side = el("aside", "pls-zside");
    side.innerHTML = '<h2 class="pls-zs-h">Voci di strada<small>dal feed di The Pulse</small></h2>' +
      z.rumors.map(function (r, i) { return '<div class="pls-vc"><div class="pls-vc-u"><b>@anonimo_' + ((4417 + i * 1311 + +f.slice(-3)) % 9999) + "</b><span>" + ["2 h", "5 h", "ieri"][i] + "</span></div><p>" + esc(r[0]) + '</p><div class="pls-vc-a"><span><b>▲</b> ' + r[1] + "</span><span>Segnala</span></div></div>"; }).join("") +
      '<h2 class="pls-zs-h">Chi conta qui</h2>' + z.npcs.map(function (n) { return '<div class="pls-npc"><i>' + esc(n[0].split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2)) + "</i><div><b>" + esc(n[0]) + "</b><small>" + esc(n[1]) + "</small></div></div>"; }).join("");
    var places = el("section", "pls-places-w", '<h2 class="pls-zs-h">Luoghi<small>' + z.places.length + " punti noti</small></h2><div class=\"pls-places\">" +
      z.places.map(function (p, i) { return '<div class="pls-place"><span>' + String(i + 1).padStart(2, "0") + "</span><b>" + esc(p[0]) + "</b><p>" + esc(p[1]) + "</p></div>"; }).join("") + "</div>");
    return [side, places];
  }
  /* testata delle Allerte e delle altre sezioni di gioco */
  function alertHead(f, name) {
    var pl = PLACES[f], A = AREAS[pl[0]], z = ZONES[f] || {}, lv = z.lv || 0;
    var h = el("header", "pls-zh is-small");
    if (lv) h.style.setProperty("--lv", LVC[lv]); else h.style.setProperty("--lv", A.c);
    h.innerHTML = '<img class="pls-zh-bg" src="' + esc(PH(pl[1], 2000)) + '" alt="" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' +
      '<div class="pls-zh-in"><nav class="pls-crumbs">' + (crumbs(f) || '<a href="/">The Pulse</a>') + '</nav><div class="pls-kick">' + esc(A.n) + (lv ? " · Livello " + lv + " di 5" : "") + "</div><h1>" + esc(name) + '</h1><p class="pls-zh-d">' + esc(pl[2]) + '</p><p class="pls-sh-desc" data-pls-desc></p></div>';
    api("/api.php?f=" + f).then(function (j) { var ds = j.info && j.info.desc, p = q("[data-pls-desc]", h); if (ds && p && unHtml(ds) !== pl[2]) p.textContent = unHtml(ds); }).catch(function () {});
    return h;
  }
  function forum() {
    if (d.body.id !== "forum") return;
    var f = fid(), name = NAMES[f] || txt(q("ul.nav li:last-child a")) || "Sezione";
    d.body.classList.add("pls-f-" + (isGame(f) ? "game" : SHEETS[f] ? "sheets" : CERCASI.indexOf(f) > -1 ? "cercasi" : "off"));
    var a = areaOf(f);
    if (a) H.style.setProperty("--ac", AREAS[a].c);
    var mast = q("#pls-mast"), zone = ZONES[f] && ZONES[f].d, h = zone ? zoneHead(f, name) : isGame(f) ? alertHead(f, name) : secHead(f, name);
    mast.parentNode.insertBefore(h, mast.nextSibling);
    subCards();
    topicRows();
    if (isGame(f)) entryBar(h);
    if (CERCASI.indexOf(f) > -1) classifieds();
    var main = q(".forum");
    if (zone && main) {
      d.body.classList.add("pls-zone");
      var grid = el("div", "pls-zgrid"), col = el("div", "pls-zcol");
      grid.appendChild(col);
      main.parentNode.insertBefore(grid, main);
      [q(".navsub.top"), main, q(".navsub.bottom")].forEach(function (x) { if (x) col.appendChild(x); });
      var sp = zoneSide(f);
      grid.appendChild(sp[0]);
      col.appendChild(sp[1]);
    }
    if (f === S.bachecaMissioni && main) {
      var bc = el("section", "pls-psec pls-bclocks", I.secH("", "Orologi", "di città", "Avanzano ogni lunedì, con i fallimenti e con il silenzio. Si fermano solo giocando: ogni scena che li tocca può farli scendere.") + '<div class="pls-clocks"><p class="pls-empty">Si leggono gli orologi…</p></div>');
      main.parentNode.insertBefore(bc, q(".navsub.top") || main);
      I.homeCfgAny().then(function (cfg) {
        var list = cfg.clocks.length ? cfg.clocks : I.CLOCK0;
        q(".pls-clocks", bc).innerHTML = list.map(I.clockCard).join("");
        var raft = cfg.raft.length ? cfg.raft : I.RAFT0;
        var rs = el("section", "pls-psec", I.secH("", "I Dodici", "del Raft", "Ricercati da Damage Control. Ogni cattura è un evento: si gioca nelle Allerte.") + '<div class="pls-raft">' + raft.map(I.mug).join("") + "</div>");
        bc.parentNode.insertBefore(rs, bc.nextSibling);
      });
    }
    if (f === S.manuale && main) {
      var D = {}, n = function (k) { var x = D[k] || {}; return x.items ? x.items.length : x.groups ? x.groups.reduce(function (a, g) { return a + g.items.length; }, 0) : x.shops ? x.shops.length : 0; };
      var lab = { archetipi: "archetipi", poteri: "voci", fazioni: "fazioni", ricercati: "evasi", risorse: "voci" };
      var idx = el("section", "pls-comp-idx", '<header class="pls-sec-h"><small class="pls-kicker">Da leggere prima del primo post</small><h2>Il Compendio</h2></header><div class="pls-comp-grid">' +
        COMPS.map(function (c) { return '<a class="pls-comp-card" href="' + compHref(c[0]) + '">' + ico(c[2], 34) + "<b>" + c[1] + "</b><small>" + (n(c[0]) ? n(c[0]) + " " + lab[c[0]] : "") + "</small></a>"; }).join("") + "</div>");
      var anchorM = q(".navsub.top") || main;
      anchorM.parentNode.insertBefore(idx, anchorM);
      chapterStrip(idx);
      needData().then(function (DD) {
        D = DD;
        var cards = qa(".pls-comp-card small", idx);
        COMPS.forEach(function (c, i) { if (cards[i] && n(c[0])) cards[i].textContent = n(c[0]) + " " + lab[c[0]]; });
      });
    }
    if (f === S.schedario) {
      d.body.classList.add("pls-schedario");
      var sg = el("div", "pls-sched");
      var scol = el("div", "pls-sched-main"), side = el("div", "pls-sched-side");
      sg.appendChild(scol); sg.appendChild(side);
      var anchor = q(".container > ul.board.List") || q(".navsub.top") || main;
      if (anchor) anchor.parentNode.insertBefore(sg, anchor);
      var subs = q(".container > ul.board.List");
      if (subs) scol.appendChild(subs);
      var howto = el("div", "pls-rev", '<header class="pls-sec-h"><small class="pls-kicker">Come si apre un fascicolo</small><h2>Consegnare una scheda</h2><p>Prenota il personaggio in <a href="/?f=' + S.prestavolti + '">Personaggi occupati</a>, copia il ' + '<a href="/?pag=manuale#cap-4">modello</a>' + ' dal Manuale e apri una discussione in <a href="/?f=' + S.revisione + '">Schede in revisione</a>. Lo staff risponde, timbra e sposta il fascicolo tra gli approvati.</p></header>');
      scol.appendChild(howto);
      if (main && q("ol.big_list > li", main)) [q(".navsub.top"), main, q(".navsub.bottom")].forEach(function (x) { if (x) howto.appendChild(x); });
      registry(scol);
      overview(side);
    } else if (f === S.approvate) {
      var host = el("div", "pls-gal-host");
      main.parentNode.insertBefore(host, main);
      registry(host, { sec: f, filters: false, kicker: "Timbrati dallo staff", title: "I fascicoli approvati", empty: "Ancora nessun fascicolo approvato." });
      main.classList.add("pls-folded");
    }
  }

  I.forum = forum; I.registry = registry; I.entryBar = entryBar; I.picker = picker;

  /* ---------- la pagina della discussione ---------- */
  var PGRE = /\[pg[:=](\d{5,12})\]/i, PGALL = /\s*\[pg[:=]\d{5,12}\]\s*/gi;
  function bodyCell(post) {
    var tds = qa("table.color td", post);
    if (!tds.length) return q(".color", post);
    var best = tds[0];
    tds.forEach(function (t) { if ((t.textContent || "").length > (best.textContent || "").length || (!best.textContent && t.children.length)) best = t; });
    return best;
  }
  function authorCell(post) { return q("tr.center td.left", post) || q("td.left .details", post); }
  function topicTitle() {
    var i = d.title.lastIndexOf(" - ");
    if (i > 0) return d.title.slice(0, i);
    var t = q(".topic .mback h1") || q(".topic .mback_center h1");
    return t ? txt(t) : d.title;
  }
  function topicHead() {
    var f = fid(), name = NAMES[f] || "", pl = PLACES[f];
    var h = el("header", "pls-th" + (pl ? " has-ph" : ""));
    var desc = q(".topic .mback .mdesc") || q(".topic .mback_center .desc");
    h.innerHTML = (pl ? photo(pl[1], "pls-th-ph", name) : "") + '<div class="pls-th-t"><nav class="pls-crumbs">' + (crumbs(f) ? crumbs(f) + '<i class="pls-cr-sep">/</i>' : "") + '<a href="/?f=' + f + '">' + esc(name || "Sezione") + "</a></nav><h1>" + esc(topicTitle()) + "</h1>" + (desc && txt(desc) ? '<p class="pls-th-desc">' + esc(txt(desc)) + "</p>" : "") + "</div>";
    var mast = q("#pls-mast");
    mast.parentNode.insertBefore(h, mast.nextSibling);
    return h;
  }
  /* il personaggio nel post, come in Excelsior: ritratto, nome, chi e', i numeri, chi lo interpreta */
  function pgSide(c, post) {
    var hk = houseKey(c.vocazione), A = HOUSES[hk], l = lvOf(c), cn = c.nome, nick = post ? txt(q(".nick a", post) || q(".nick", post)) : (c.player || "");
    var st = I.d.num(c.stress), es = I.d.num(c.esposizione), fa = I.d.num(c.fama);
    var desc = [A ? A.n : c.vocazione, l ? LV[l] : "", c.zona].filter(Boolean).join(" · ");
    var tags = [c.squadra, c.fazione, /pubblic/i.test(c.identita || "") ? "Identità pubblica" : "Identità segreta"].filter(Boolean).slice(0, 3);
    var staff = post && /box_(amministratore|moderatore|founder)/.test(post.className);
    return '<div class="pls-pc' + (hk ? " h-" + hk : "") + '" style="--c:' + (A ? A.c : "#ff2b2b") + ";--lv:" + (LVC[l] || "#8d8b85") + '">' +
      '<a class="pls-pc-ph" href="/?t=' + c.t + '">' + (c.ritratto ? I.cctv(c.ritratto, "Fascicolo " + String(c.t).slice(-5), "is-port", 600) : '<span class="pls-mono">' + esc(cn.charAt(0)) + "</span>") + "</a>" +
      '<a class="pls-pc-n" href="/?t=' + c.t + '">' + esc(cn) + "</a>" + (desc ? '<small class="pls-pc-d">' + esc(desc) + "</small>" : "") +
      (tags.length ? '<div class="pls-pc-tags">' + tags.map(function (t) { return "<i>" + esc(t) + "</i>"; }).join("") + "</div>" : "") +
      '<div class="pls-pc-st"><div><b>' + (st != null ? st : "–") + "</b><small>Stress</small></div><div><b>" + (es != null ? es : "–") + "</b><small>Esposiz.</small></div><div><b>" + (fa != null ? (fa > 0 ? "+" + fa : fa) : "–") + "</b><small>Fama</small></div></div>" +
      (nick ? '<span class="pls-pc-pl">Interpretato da <b>' + esc(nick) + "</b>" + (staff ? "<em>Staff</em>" : "") + "</span>" : "") + "</div>";
  }
  function pcMood(c, post) {
    var cell = bodyCell(post);
    if (!cell || !c.mood || c.mood.length < 3 || q(".pls-pc-mood", post)) return;
    cell.insertAdjacentHTML("afterbegin", '<div class="pls-pc-mood">' + c.mood.slice(0, 5).map(function (u) { return '<span><img src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.hidden=true"></span>'; }).join("") + "</div>");
  }
  function posts() {
    var f = fid(), game = isGame(f), sheetSec = !!SHEETS[f];
    var list = qa(".topic li.post");
    list.forEach(function (post, i) {
      if (post.getAttribute("data-pls")) return;
      post.setAttribute("data-pls", "1");
      var cell = bodyCell(post);
      if (!cell) return;
      var raw = cell.textContent || "";
      var m = raw.match(PGRE);
      if (m) {
        /* togli il codice dal testo */
        var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) if (PGRE.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(PGALL, " ");
        post.classList.add("pls-is-pg"); post.setAttribute("data-pg", m[1]);
        I.d.byT(m[1]).then(function (c) {
          var side = authorCell(post);
          if (!side) return;
          if (!c) { if (I.accCard) I.accCard(post); return; }
          side.insertAdjacentHTML("afterbegin", pgSide(c, post)); pcMood(c, post); post.classList.add("pls-has-pc");
        });
      }
      var isChap = i === 0 && (f === S.manuale || f === S.bachecaMissioni) && /(^|\s)first(\s|$)/.test(d.body.className) && !/#compendio:|#prestavolti/i.test(raw) && /#capitolo/i.test(raw);
      if (isChap) { post.classList.add("pls-chap-post"); chapter(cell, post); return; }
      bbNode(cell);
      if (game && !m) post.classList.add("pls-no-pg");
      if (game) cell.classList.add("pls-prose");
      /* prima lettera ornata nel primo post di gioco */
      if (i === 0 && !sheetSec) post.classList.add("pls-first");
      if (i === 0 && game && /(^|\s)first(\s|$)/.test(d.body.className)) dropCap(cell);
      if (i === 0 && /(^|\s)first(\s|$)/.test(d.body.className)) post.classList.add("pls-op");
      /* compendio */
      var cm = raw.match(/#compendio:([a-z]+)/i);
      if (cm && I.comp) { post.classList.add("pls-comp-post"); I.comp.render(cm[1].toLowerCase(), cell); }
      /* prestavolti */
      if (/#prestavolti\b/i.test(raw) && i === 0) { post.classList.add("pls-comp-post"); facesPage(cell); }
    });
    if (sheetSec && list[0] && /(^|\s)first(\s|$)/.test(d.body.className)) sheet(list[0]);
  }

  /* capolettera gotico sul primo post di una giocata */
  function dropCap(cell) {
    sceneMeta(cell);
    var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT, { acceptNode: function (x) { return x.parentNode.closest && x.parentNode.closest(".pls-scene-meta, .pls-pc-mood") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n;
    while ((n = w.nextNode())) {
      var m = n.nodeValue.match(/^(\s*)([\u00ab"'\u201c(]*)([A-Za-z\u00c0-\u017f])/);
      if (!m) { if (n.nodeValue.trim()) return; continue; }
      var at = m[1].length + m[2].length, rest = n.splitText(at);
      rest.nodeValue = rest.nodeValue.slice(1);
      var sp = el("span", "pls-drop", m[3]);
      rest.parentNode.insertBefore(sp, rest);
      return;
    }
  }

  /* vita privata come nel prototipo: lo sfogo, gli orologi, i legami con le tacche */
  function lifeHtml(c, life, bond) {
    var clocks = [], text = String(life || "");
    var RE = /\[orologio\s+(\d+)\s*\/\s*(\d+)\s+([^\]]+)\]/gi;
    text.replace(RE, function (m, a, b, n, at) {
      var s0 = text.lastIndexOf(".", at), s1 = text.indexOf(".", at + m.length);
      var sent = text.slice(s0 + 1, s1 < 0 ? text.length : s1 + 1).replace(RE, "").replace(/\s*[:,]\s*\.$/, ".").replace(/\s+/g, " ").replace(/\s*:\s*$/, "").trim();
      clocks.push([n.trim(), +a, +b, sent]);
      return m;
    });
    var prose = text.replace(RE, function (m, a, b, n) { return n.trim(); });
    var out = c.sfogo ? '<p class="pls-vp-sfogo">' + esc(c.sfogo) + "</p>" : "";
    if (prose.trim() && !clocks.length) out += '<div class="pls-ds2-prose is-small">' + para(prose) + "</div>";
    out += clocks.map(function (k) { return '<div class="pls-lclk is-life">' + I.bigClock(k[2], k[1]) + "<div><b>" + esc(k[0]) + " · " + k[1] + "/" + k[2] + "</b><small>" + esc(k[3]) + "</small></div></div>"; }).join("");
    if (bond) {
      var rows = String(bond).split("\n").map(function (l) { return l.replace(/^\s*[-–•]\s+/, "").trim(); }).filter(Boolean);
      out += '<span class="pls-mini-h is-gap">Legami<em>−3 / +3</em></span>' + rows.map(function (l) {
        var mm = l.match(/^([^:|]{2,40})[:|]\s*(.*)$/), name = mm ? mm[1].trim() : l, rest = mm ? mm[2] : "";
        var v = (rest.match(/([+\-−–]\s*[0-3])\s*$/) || [])[1], n = v ? parseInt(v.replace(/[−–]/, "-").replace(/\s+/g, ""), 10) : 0;
        var desc = rest.replace(/[,;]?\s*[+\-−–]\s*[0-3]\s*$/, "").trim();
        var pips = [-3, -2, -1, 1, 2, 3].map(function (x) { return '<i class="' + (n < 0 && x < 0 && x >= n ? "n" : n > 0 && x > 0 && x <= n ? "p" : "") + '"></i>'; }).join("");
        return '<div class="pls-bond"><div><b>' + esc(name) + "</b>" + (desc ? "<small>" + bb(desc) + "</small>" : "") + '</div><div class="pls-bpips" title="' + (n > 0 ? "+" + n : n) + '">' + pips + "</div></div>";
      }).join("");
    }
    return out;
  }
  /* equipaggiamento: il carico e gli oggetti con le loro caselle */
  function gearHtml(c, eq) {
    var ld = fold(c.carico || ""), on = /legger/.test(ld) ? 0 : /pesant/.test(ld) ? 2 : /normal/.test(ld) ? 1 : -1;
    var out = '<div class="pls-load">' + ["Leggero 3", "Normale 5", "Pesante 6"].map(function (l, i) { return '<span class="' + (i === on ? "on" : "") + '">' + l + "</span>"; }).join("") + "</div>";
    var items = String(c.inventario || "").split(/\s*[,;]\s*/).filter(Boolean);
    out += items.map(function (x) {
      var w = +((x.match(/\((\d)\)\s*$/) || [])[1] || 1);
      return '<div class="pls-gear"><span>' + esc(x.replace(/\s*\(\d\)\s*$/, "")) + '</span><div class="pls-ld">' + new Array(w + 1).join('<i class="f"></i>') + "</div></div>";
    }).join("");
    if (eq) out += '<div class="pls-ds2-prose is-small">' + para(eq) + "</div>";
    return out;
  }
  /* il diario: le scene aperte o chiuse da questo giocatore nelle zone */
  function diaryFill() {
    qa("[data-pls-diary]").forEach(function (box) {
      if (box.getAttribute("data-done")) return;
      box.setAttribute("data-done", "1");
      var who = fold(box.getAttribute("data-pls-diary") || "");
      xGameTopics().then(function (l) {
        var mine = l.filter(function (tp) { return who && (fold(tp.lastBy || "") === who || fold(tp.startBy || "") === who) && tp.f !== S.bachecaMissioni; }).sort(function (a, b) { return b.last - a.last; }).slice(0, 5);
        box.innerHTML = mine.length ? mine.map(function (tp) {
          var open = tp.status !== "closed";
          return '<a href="/?t=' + tp.t + '"><time>' + esc(nyAt(tp.last)) + "</time><span>" + esc(tp.title) + "<small>" + esc(NAMES[tp.f] || "") + '</small></span><em class="' + (open ? "on" : "") + '">' + (open ? "In corso" : "Conclusa") + "</em></a>";
        }).join("") : '<p class="pls-empty">Nessuna scena, per ora. La prima comincia in una zona della mappa.</p>';
      }).catch(function () { box.innerHTML = '<p class="pls-empty">Il diario non si apre. Riprovate tra poco.</p>'; });
    });
  }
  /* ---------- la scheda: il fascicolo dell'Ordinanza 77 ---------- */
  function para(s) {
    return String(s || "").split(/\n{2,}/).map(function (b) {
      var lines = b.split("\n");
      if (lines.every(function (l) { return /^\s*[-–•]\s+/.test(l) || !l.trim(); })) return "<ul>" + lines.filter(function (l) { return l.trim(); }).map(function (l) { return "<li>" + bb(l.replace(/^\s*[-–•]\s+/, "")).replace(/<br>/g, " ") + "</li>"; }).join("") + "</ul>";
      return "<p>" + bb(b) + "</p>";
    }).join("");
  }
  function chips(v, href) {
    return String(v || "").split(/\s*[,;]\s*/).filter(Boolean).map(function (x) {
      return href ? '<a class="pls-chip" href="' + href + "#q=" + encodeURIComponent(x.replace(/\s*\(.*$/, "")) + '">' + esc(x) + "</a>" : '<i class="pls-chip">' + esc(x) + "</i>";
    }).join("");
  }
  function dots(n, max, cls) {
    var o = "";
    for (var i = 0; i < max; i++) o += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<span class="' + (cls || "pls-dots") + '" title="' + n + " su " + max + '">' + o + "</span>";
  }
  var TRAUMI = ["Ossessionato", "Paranoico", "Spezzato", "Freddo", "Spericolato", "Instabile", "Solitario", "Vendicativo"];
  /* le azioni: tre attributi, dodici azioni, i dadi per resistere */
  function actionsHtml(c) {
    return '<div class="pls-acts3">' + AB.map(function (g) {
      var r = resist(c, g[0]);
      return '<div class="pls-attr pls-attr-' + g[0] + '"><header><b>' + g[1] + '</b><small title="Dadi per resistere">resiste con ' + r + "d</small></header>" +
        g[2].map(function (a) { var n = Math.max(0, Math.min(4, I.d.num(c[a[0]]) || 0)); return '<div class="pls-action' + (n ? "" : " is-zero") + '"><span>' + a[1] + "</span>" + dots(n, 4) + "</div>"; }).join("") + "</div>";
    }).join("") + "</div>";
  }
  function trackHtml(c) {
    var st = Math.max(0, Math.min(9, I.d.num(c.stress) || 0)), tr = String(c.traumi || "").split(/\s*[,;]\s*/).filter(function (x) { return x && !/^(nessuno|-|—)$/i.test(x); });
    var ftr = tr.map(fold);
    return '<div class="pls-dos-st"><div class="pls-blk"><h4>Stress<small>' + st + "/9</small></h4>" + dots(st, 9, "pls-trk") +
      '<h5>Traumi<small>' + tr.length + "/4</small></h5><div class=\"pls-trs\">" + TRAUMI.map(function (t) { return '<span class="' + (ftr.indexOf(fold(t)) > -1 ? "on" : "") + '">' + t + "</span>"; }).join("") +
      tr.filter(function (t) { return TRAUMI.map(fold).indexOf(fold(t)) < 0; }).map(function (t) { return '<span class="on">' + esc(t) + "</span>"; }).join("") + "</div></div>" +
      '<div class="pls-blk"><h4>Danni<small>' + esc(c.armatura ? "Armatura: " + c.armatura : "Armatura: costume") + '</small></h4><div class="pls-harm">' +
      [[3, "serve aiuto"], [2, "−1d"], [1, "meno efficace"]].map(function (h) { var m = String(c.ferite || "").match(new RegExp("(?:^|[;,]\\s*)" + h[0] + "\\s*[:=-]\\s*([^;,]+)")); return "<div><b>" + h[0] + "</b><span>" + esc(m ? m[1].trim() : "") + "</span><em>" + h[1] + "</em></div>"; }).join("") +
      "</div>" + (c.ferite && !/\d\s*[:=-]/.test(c.ferite) ? '<p class="pls-blk-n">' + esc(c.ferite) + "</p>" : "") + "</div></div>";
  }
  /* la Power Grid: il radar e le barre */
  function radar(c) {
    var cx = 120, cy = 120, R = 88, n = GRID.length, s = '<svg class="pls-radar-svg" viewBox="0 0 240 240" aria-hidden="true">', k;
    var pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [(cx + R * v / 7 * Math.cos(a)).toFixed(1), (cy + R * v / 7 * Math.sin(a)).toFixed(1)]; };
    for (k = 1; k <= 7; k++) s += '<polygon class="ax' + (k === 7 ? " out" : "") + '" points="' + GRID.map(function (_, i) { return pt(i, k).join(","); }).join(" ") + '"/>';
    GRID.forEach(function (_, i) { var p = pt(i, 7); s += '<line class="ax" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
    s += '<polygon class="val" points="' + GRID.map(function (g, i) { return pt(i, Math.max(1, Math.min(7, num(c[g[0]]) || 1))).join(","); }).join(" ") + '"/>';
    var SH = ["Intelletto", "Forza", "Velocità", "Resistenza", "Energia", "Combattimento"];
    GRID.forEach(function (g, i) { var p = pt(i, 8.8); s += '<text x="' + p[0] + '" y="' + (+p[1] + 3) + '" text-anchor="middle">' + SH[i] + "</text>"; });
    return s + "</svg>";
  }
  function gridHtml(c) {
    var tot = gridTot(c), l = lvOf(c);
    return '<div class="pls-pg">' + radar(c) + "<div>" + GRID.map(function (g) {
      var v = Math.max(0, Math.min(7, num(c[g[0]]) || 0)), cells = "";
      for (var i = 0; i < 7; i++) cells += '<i class="' + (i < v ? "on" : "") + '"></i>';
      return '<div class="pls-pgr"><span>' + g[1] + '</span><span class="pls-pgc">' + cells + "</span><em>" + (v || "—") + "</em></div>";
    }).join("") + '<div class="pls-pgt"><span>6–17 Strada · 18–23 Città · 24–29 Nazione · 30–35 Mondo · 36+ Cosmo</span><b style="color:' + (LVC[l] || "inherit") + '">' + (tot == null ? "—" : tot) + "</b></div></div></div>";
  }
  /* poteri e abilita': "- Nome: testo. Al massimo: ... Limite: ..." */
  function powerCards(src, kind) {
    var rows = String(src || "").split(/\n+/).map(function (l) { return l.replace(/^\s*[-–•]\s+/, "").trim(); }).filter(Boolean);
    return rows.map(function (l) {
      var m = l.match(/^([^:]{2,48}):\s*([\s\S]+)$/), name = m ? m[1].trim() : l, body = m ? m[2] : "";
      var mx = body.match(/\b(?:Al massimo|Effetto)\s*:\s*([^]*?)(?=\bLimite\s*:|$)/i), lim = body.match(/\bLimite\s*:\s*([\s\S]+)$/i);
      var desc = body.replace(/\b(?:Al massimo|Effetto)\s*:[\s\S]*$/i, "").replace(/\bLimite\s*:[\s\S]*$/i, "").trim();
      return '<div class="pls-pwc' + (kind === "ab" ? " is-ab" : "") + '"><i></i><div><b>' + esc(name) + "<small>" + (kind === "ab" ? "Abilità" : "Potere") + "</small></b>" + (desc ? "<p>" + bb(desc) + "</p>" : "") +
        (mx || lim ? "<dl>" + (mx ? "<dt>" + (kind === "ab" ? "Effetto" : "Al massimo") + "</dt><dd>" + bb(mx[1].trim()) + "</dd>" : "") + (lim ? "<dt>Limite</dt><dd>" + bb(lim[1].trim()) + "</dd>" : "") + "</dl>" : "") + "</div></div>";
    }).join("");
  }
  function attrBars(c) { return ""; }
  function sheetHtml(c, t) {
    var hk = houseKey(c.vocazione), A = HOUSES[hk], l = lvOf(c), sec = c.secs || {}, no = "PU-" + String(t).slice(-5);
    var cn = c.nome, real = c.vero || "";
    var reg = /^\s*(si|sì|registrat)/i.test(c.ordinanza || ""), pub = /pubblic/i.test(c.identita || "");
    var esp = Math.max(0, Math.min(9, num(c.esposizione) || 0)), idc = String(c.idclock || "").match(/(\d+)\s*\/\s*(\d+)/), fama = Math.max(-3, Math.min(3, num(c.fama) || 0));
    var facts = [["Archetipo", A ? A.n : c.vocazione], ["Livello", l ? LV[l] : c.grado], ["Zona", c.zona], ["Base", c.base], ["Squadra", c.squadra], ["Affiliazione", c.fazione], ["Vita civile", c.occupazione], ["Età", c.eta], ["Origine", c.nazione], ["Identità", c.identita], ["Prestavolto", c.volto], ["Giocatore", c.player]]
      .filter(function (x) { return x[1] && !/^da indicare$/i.test(x[1]); });
    if (c.morte || /ritirat|mort|scompars/i.test(c.stato || "")) facts.unshift(["Stato", c.morte || c.stato]);
    var hasAct = AB.some(function (g) { return g[2].some(function (a) { return c[a[0]] != null && c[a[0]] !== ""; }); }), hasGrid = gridTot(c) != null;
    var blocks = [];
    if (hasGrid) blocks.push('<section class="pls-blk" id="ds-grid"><h3>Power Grid<small>Totale ' + gridTot(c) + (l ? " · Livello " + LV[l] : "") + "</small></h3>" + gridHtml(c) + "</section>");
    if (hasAct) blocks.push('<section class="pls-blk" id="ds-azioni"><h3>Azioni<small>Corpo · Ingegno · Cuore' + (c.esperienza ? " · XP " + esc(c.esperienza) : "") + "</small></h3>" + actionsHtml(c) + "</section>");
    if (hasAct || c.stress || c.traumi) blocks.push(trackHtml(c));
    var pw = sec.poteri ? powerCards(sec.poteri) : c.poteri ? powerCards(String(c.poteri).split(/\s*[;,]\s*/).join("\n")) : "";
    var ab = sec["abilita speciali"] || sec.abilita ? powerCards(sec["abilita speciali"] || sec.abilita, "ab") : c.abilita ? powerCards(String(c.abilita).split(/\s*[;,]\s*/).join("\n"), "ab") : "";
    if (pw || ab) blocks.push('<section class="pls-blk" id="ds-poteri"><h3>Poteri e abilità<small>Al massimo costano stress</small></h3><div class="pls-pw">' + pw + ab + "</div>" + (c.limite ? '<p class="pls-blk-n"><b>Limite:</b> ' + esc(c.limite) + "</p>" : "") + "</section>");
    if (c.credo || c.citazione) blocks.push('<blockquote class="pls-credo">' + esc((c.credo || c.citazione).replace(/^["“«]|["”»]$/g, "")) + "<small>Credo · segna esperienza quando lo metti alla prova</small></blockquote>");
    var life = sec["vita privata"] || sec["vita civile"] || "", bond = sec.legami || "";
    var eq = sec.equipaggiamento || sec.inventario, pair = [];
    if (life || bond || c.sfogo) pair.push('<section class="pls-blk" id="ds-vita"><h3>Vita privata<small>Sfogo</small></h3>' + lifeHtml(c, life, bond) + "</section>");
    if (c.inventario || eq || c.carico) pair.push('<section class="pls-blk" id="ds-eq"><h3>Equipaggiamento<small>Carico</small></h3>' + gearHtml(c, eq) + '<span class="pls-mini-h is-gap">Diario delle scene</span><div class="pls-diary" data-pls-diary="' + esc(c.player || "") + '"><p class="pls-empty">Si sfogliano le scene…</p></div></section>');
    if (pair.length) blocks.push(pair.length > 1 ? '<div class="pls-g2">' + pair.join("") + "</div>" : pair[0]);
    var KICK = { aspetto: "Come lo riconoscono", carattere: "Come si comporta", storia: "Da dove viene", curiosita: "Appunti a margine", "prima di the pulse": "Prima del Blackout" };
    c.order.forEach(function (o) {
      if (!sec[o[0]] || /^(poteri|abilita|abilita speciali|vita privata|vita civile|legami|equipaggiamento|inventario)$/.test(o[0])) return;
      blocks.push('<section class="pls-blk is-prose" id="ds-' + esc(o[0].replace(/\W+/g, "-")) + '"><h3>' + esc(o[1]) + "<small>" + esc(KICK[o[0]] || "Dal fascicolo") + '</small></h3><div class="pls-ds2-prose">' + para(sec[o[0]]) + "</div></section>");
    });
    if (c.mood && c.mood.length) blocks.push('<section class="pls-blk" id="ds-mood"><h3>Galleria<small>Fotogrammi</small></h3><div class="pls-mood">' + c.mood.slice(0, 9).map(function (u) { return photo(u, "pls-mood-ph", ""); }).join("") + "</div></section>");
    return '<article class="pls-ds pls-dos' + (hk ? " h-" + hk : "") + " st-" + c.status + '" style="--c:' + (A ? A.c : "#ff2b2b") + ";--lv:" + (LVC[l] || "#8d8b85") + '">' +
      '<div class="pls-dos-top"><span>Fascicolo <b>' + no + "</b> · Ordinanza 77 · " + esc(I.d.statusLabel(c.status) || "Approvato") + "</span><span>" + esc(pub ? "Identità pubblica" : "Identità segreta") + "</span></div>" +
      '<div class="pls-dos-g"><aside class="pls-dos-l"><div class="pls-dos-ph">' + (c.ritratto ? I.cctv(c.ritratto, "Segnalazione · " + (c.zona || "New York"), "is-port", 800) : '<span class="pls-mono">' + esc((cn || "?").charAt(0)) + "</span>") +
      '<span class="pls-stamp2' + (reg ? " is-reg" : "") + '">' + (reg ? "Registrato" : "Non registrato") + "<small>Ordinanza 77 · art. 3</small></span></div>" +
      '<div><span class="pls-kick">Fascicolo ' + no + "</span><h2>" + esc(cn) + "</h2></div>" +
      (real ? '<p class="pls-ident">Identità: <span class="pls-rd">' + esc(real) + '</span><button type="button" data-pls-reveal>Mostra</button></p>' : "") +
      '<dl class="pls-dos-facts">' + facts.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<div><span class="pls-mini-h">Fama pubblica</span>' + I.famaBar(fama) + "</div>" +
      '<div><span class="pls-mini-h">Esposizione<em>' + esp + "/9</em></span>" + dots(esp, 9, "pls-trk is-y") + "</div>" +
      '<div class="pls-lclk">' + I.bigClock(idc ? +idc[2] : 8, idc ? +idc[1] : 0) + "<div><b>" + (pub ? "Pressione" : "Identità segreta") + " · " + (idc ? idc[1] + "/" + idc[2] : "0/8") + "</b><small>Avanza ogni volta che l’Esposizione arriva a 9. A otto, qualcuno sa.</small></div></div>" +
      "</aside><div class=\"pls-dos-r\">" + blocks.join("") + "</div></div></article>";
  }
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pls-reveal]");
    if (!b) return;
    var p = b.closest(".pls-ident");
    p.classList.toggle("open");
    b.textContent = p.classList.contains("open") ? "Nascondi" : "Mostra";
  });
  function mrz(c, no) { return ""; }
  function bonds(s) {
    var rows = String(s || "").split("\n").filter(function (l) { return l.trim(); });
    return '<ul class="pls-bonds">' + rows.map(function (l) {
      l = l.replace(/^\s*[-–•]\s+/, "");
      var mm = l.match(/^([^:|]{2,40})[:|]\s*(.+)$/), p = mm ? [mm[1], mm[2]] : [l];
      return p.length > 1 ? '<li><b data-bond="' + esc(p[0].trim()) + '">' + esc(p[0].trim()) + "</b><span>" + bb(p.slice(1).join("|").trim()) + "</span></li>" : "<li><span>" + bb(l) + "</span></li>";
    }).join("") + "</ul>";
  }
  function sheet(post) {
    var cell = bodyCell(post);
    if (!cell || q(".pls-ds", post)) return;
    var c = I.d.parseSheet(unHtml(cell.innerHTML.replace(/<(\/?)(?:b|strong)>/gi, "[$1b]")));
    if (!c.nome && !c.vocazione) return;
    var t = tid();
    c.t = t; c.status = SHEETS[fid()] || "approvata";
    c.player = c.player || txt(q(".nick a", post));
    post.classList.add("pls-sheet-post");
    var raw = el("div", "pls-ds-raw");
    while (cell.firstChild) raw.appendChild(cell.firstChild);
    cell.innerHTML = sheetHtml(c, t);
    cell.appendChild(raw);
    cell.addEventListener("click", function (e) {
      var b = e.target.closest(".pls-ds-tabs nav button");
      if (!b) return;
      var k = b.getAttribute("data-k");
      qa(".pls-ds-tabs nav button", cell).forEach(function (x) { x.classList.toggle("on", x === b); });
      qa(".pls-ds-pane", cell).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-k") === k); });
    });
    /* i legami che hanno una scheda diventano link */
    qa("[data-bond]", cell).forEach(function (b) {
      I.d.byName(b.getAttribute("data-bond")).then(function (x) { if (x) b.innerHTML = '<a href="/?t=' + x.t + '">' + esc(x.nome) + "</a>"; });
    });
  }

  /* ---------- prestavolti: tutti i volti dichiarati nelle schede ---------- */
  function facesPage(cell) {
    var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (/#prestavolti/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/#prestavolti/gi, "");
    var host = el("section", "pls-faces", '<p class="pls-empty">Si raccolgono i volti…</p>');
    cell.appendChild(host);
    I.d.chars().then(function (l) {
      var rows = l.filter(function (c) { return c.volto && !/^da indicare$/i.test(c.volto) && c.status !== "cimitero"; }).sort(function (a, b) { return a.volto.localeCompare(b.volto); });
      host.innerHTML = '<header class="pls-sec-h"><small class="pls-kicker">Volti già in uso</small><h2>' + rows.length + (rows.length === 1 ? " volto occupato" : " volti occupati") + '</h2></header><input type="search" class="pls-faces-f" placeholder="Cerca un volto…" aria-label="Cerca un volto">' +
        '<ol class="pls-faces-l">' + rows.map(function (c) { return '<li data-n="' + esc(fold(c.volto + " " + c.nome)) + '"><b>' + esc(c.volto) + '</b><span>→ <a href="/?t=' + c.t + '">' + esc(c.nome) + "</a> · " + esc(c.player || "") + "</span></li>"; }).join("") + "</ol>";
      var inp = q(".pls-faces-f", host);
      inp.addEventListener("input", function () { var v = fold(inp.value); qa(".pls-faces-l li", host).forEach(function (li) { li.hidden = v && li.getAttribute("data-n").indexOf(v) < 0; }); });
    });
  }

  /* ---------- "Scrivi come": il codice [pg:N] nei post di gioco ---------- */
  function stampPg(ta) {
    if (!ta || !isGame(fid() || param("f"))) return;
    var cur = I.d.current();
    if (!cur || cur === "skip") return;
    var v = ta.value.replace(/^\s*\[pg[:=]\d+\]\s*\n?/i, "");
    ta.value = "[pg:" + cur + "]\n" + v;
  }
  function writeAs() {
    var f = fid() || param("f");
    if (!isGame(f) || !myId()) return;
    qa("textarea[name=Post]").forEach(function (ta) {
      if (ta.getAttribute("data-pls-who")) { var old = ta.form && q(".pls-who", ta.form); if (old) return; }
      ta.setAttribute("data-pls-who", "1");
      var form = ta.form;
      if (!form) return;
      I.d.mine().then(function (list) {
        if (!list.length || q(".pls-who", form)) return;
        var cur = I.d.current();
        if (!list.some(function (c) { return c.t === cur; })) { cur = list[0].t; I.d.setCurrent(cur); }
        var w = el("div", "pls-who", '<span>' + ico("compass", 15) + 'Scrivi come</span><select aria-label="Personaggio che scrive">' + list.map(function (c) { return '<option value="' + c.t + '"' + (c.t === cur ? " selected" : "") + ">" + esc(c.nome) + "</option>"; }).join("") + "</select><small>Il nome compare al posto del tuo nel post.</small>");
        var anchor = ta.closest("table, .editor, div") || ta;
        anchor.parentNode.insertBefore(w, anchor);
        q("select", w).addEventListener("change", function (e) { I.d.setCurrent(e.target.value); });
        var fix = function () { stampPg(ta); };
        form.addEventListener("submit", fix, true);
        qa("input[type=submit], button[type=submit], input[name=submit_post], input[name=preview]", form).forEach(function (b) {
          b.addEventListener("mousedown", fix, true);
          b.addEventListener("click", fix, true);
          b.addEventListener("keydown", fix, true);
        });
      });
    });
  }
  /* il codice non deve comparire nemmeno mentre si modifica un post */
  function cleanEditor() {
    qa("textarea[name=Post]").forEach(function (ta) {
      if (PGRE.test(ta.value) && isGame(fid() || param("f"))) {
        var m = ta.value.match(PGRE);
        if (m) I.d.setCurrent(m[1]);
      }
    });
  }
  /* acquisti: titolo precompilato dal Mercato */
  function prefill() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    var m = h.match(/^acquisto=(.+)$/);
    if (!m) return;
    var tt = q("input[name=TopicTitle]");
    if (tt && !tt.value) tt.value = "Acquisti: " + m[1];
  }

  function topic() {
    if (d.body.id !== "topic") return;
    d.body.classList.add("pls-t-" + (isGame(fid()) ? "game" : SHEETS[fid()] ? "sheets" : "off"));
    var p0 = q(".topic li.post"), c0 = p0 && bodyCell(p0);
    if (c0 && /#compendio:[a-z]+/i.test(c0.textContent || "")) d.body.classList.add("pls-cp-page");
    topicHead();
    posts();
    var ol = q(".topic ol.List") || q(".topic");
    safe(rolls, "tiri");
    safe(oldTongue, "formule");
    if (ol) new MutationObserver(function () { posts(); rolls(); oldTongue(); }).observe(ol, { childList: true, subtree: false });
    if (isGame(fid())) entryBar(q(".pls-th"));
    writeAs();
  }
  function sendPage() {
    if (!q("textarea[name=Post]") || d.body.id === "topic") return;
    d.body.classList.add("pls-send");
    safe(rolls, "tiri");
    cleanEditor();
    writeAs();
    prefill();
  }
  I.topic = topic; I.sendPage = sendPage;

  /* ---------- il compendio: archetipi, poteri, fazioni, i Dodici del Raft, tecnologia ---------- */
  var COMPDEF = {};
  function groupsView(host, data, kind) {
    host.innerHTML = (data.intro ? '<p class="pls-cp-lead">' + esc(data.intro) + "</p>" : "") +
      '<div class="pls-cp-f"><input type="search" placeholder="Cerca nel compendio…" aria-label="Cerca"><p class="pls-cp-count"></p></div>' +
      data.groups.map(function (g) {
        var hk = houseKey(g.n), col = g.c || (hk ? HOUSES[hk].c : "");
        return '<section class="pls-cp-g"' + (col ? ' style="--c:' + col + '"' : "") + "><header><small class=\"pls-kicker\">" + esc(g.k || "") + "</small><h3>" + (hk ? ico(HOUSES[hk].ic, 22) : "") + esc(g.n) + "</h3>" + (g.intro ? "<p>" + esc(g.intro) + "</p>" : "") + (g.az ? '<p class="pls-cp-az">Punti iniziali: <b>' + esc(g.az) + "</b></p>" : "") + '</header><div class="pls-cp-list">' +
          g.items.map(function (x) {
            return '<article class="pls-cp-i" data-q="' + esc(fold([x.n, x.w, x.ds, x.req, x.lim, x.ex].join(" "))) + '"><header><h3>' + esc(x.n) + "</h3>" + (x.w ? '<span class="pls-cp-it">' + esc(x.w) + "</span>" : "") + (x.lim ? '<em class="pls-cp-lv">' + esc(x.lim) + "</em>" : "") + "</header><p>" + esc(x.ds) + "</p>" +
              (x.ex ? '<p class="pls-cp-tags">' + String(x.ex).split(",").map(function (t) { return '<i class="pls-chip">' + esc(t.trim()) + "</i>"; }).join("") + "</p>" : "") +
              (x.req ? '<p class="pls-cp-ing"><b>Nel gioco</b> ' + esc(x.req) + "</p>" : "") + "</article>";
          }).join("") + "</div></section>";
      }).join("") + (data.rules ? '<section class="pls-cp-g pls-cp-rules"><header><small class="pls-kicker">Come funziona</small><h3>' + esc(data.rulesT || "Regole") + "</h3></header>" + data.rules.map(function (r) { return "<p>" + esc(r) + "</p>"; }).join("") + "</section>" : "");
    var cards = qa(".pls-cp-i", host), inp = q(".pls-cp-f input", host), cnt = q(".pls-cp-count", host);
    var apply = function () {
      var v = fold(inp.value), n = 0;
      cards.forEach(function (c) { var ok = !v || c.getAttribute("data-q").indexOf(v) > -1; c.hidden = !ok; if (ok) n++; });
      qa(".pls-cp-g", host).forEach(function (g) { if (!g.classList.contains("pls-cp-rules")) g.hidden = !qa(".pls-cp-i:not([hidden])", g).length; });
      cnt.textContent = n + " su " + cards.length;
    };
    inp.addEventListener("input", apply);
    var hq = (location.hash.match(/#q=([^&]+)/) || [])[1];
    if (hq) { try { hq = decodeURIComponent(hq); } catch (er) {} inp.value = hq; }
    apply();
  }
  function raftView(host, data) {
    var list = (data.items || []).map(function (r) { return { n: r.n, real: r.real, run: !!r.run, lv: r.lv || 1, bounty: r.taglia, note: r.ds }; });
    host.innerHTML = (data.intro ? '<p class="pls-cp-lead">' + esc(data.intro) + "</p>" : "") + '<div class="pls-raft">' + list.map(I.mug).join("") + "</div>" +
      '<div class="pls-cp-list pls-raft-list">' + (data.items || []).map(function (r) { return '<article class="pls-cp-i"><header><h3>' + esc(r.n) + '</h3><span class="pls-cp-it">' + esc(r.real) + "</span><em class=\"pls-cp-lv\">" + (r.run ? "In fuga" : "Catturato") + " · " + LV[r.lv || 1] + "</em></header><p>" + esc(r.ds) + "</p>" + (r.pw ? '<p class="pls-cp-ing"><b>Poteri</b> ' + esc(r.pw) + "</p>" : "") + "</article>"; }).join("") + "</div>";
  }
  function render(kind, cell) {
    var wrap = el("section", "pls-cp pls-cp-" + kind);
    var title = { archetipi: "Gli archetipi", poteri: "Poteri e limiti", fazioni: "Fazioni di New York", ricercati: "I Dodici del Raft", risorse: "Tecnologia e risorse" }[kind] || kind;
    var kick = { archetipi: "Otto modi di essere un eroe (o qualcos'altro)", poteri: "Cosa fanno, quanto costano, dove si rompono", fazioni: "Chi governa la città, chi la protegge, chi la vuole", ricercati: "Evasi dal Raft durante il Blackout", risorse: "Equipaggiamento, gadget, mezzi e basi" }[kind];
    var icon = (COMPS.filter(function (c) { return c[0] === kind; })[0] || [])[2] || "book";
    var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (/#compendio:\w+/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/#compendio:\w+/gi, "");
    var intro = el("div", "pls-cp-intro");
    while (cell.firstChild) intro.appendChild(cell.firstChild);
    var edit = "";
    if (isStaff()) { var post = cell.closest("li.post"), ed = post && q('a[href*="CODE=08"]', post); if (ed) edit = '<a class="pls-cp-edit" href="' + esc(ed.getAttribute("href")) + '">' + ico("quill", 13) + " Modifica la pagina</a>"; }
    var nav = '<div class="pls-cp-crumbs"><nav class="pls-crumbs"><a href="/?pag=manuale">Il Manuale</a><i class="pls-cr-sep">/</i>Compendio</nav>' + edit + "</div>" +
      '<nav class="pls-cp-tabs" aria-label="Compendio">' + COMPS.map(function (c) { return '<a href="' + compHref(c[0]) + '"' + (c[0] === kind ? ' class="on" aria-current="page"' : "") + ">" + ico(c[2], 15) + c[1] + "</a>"; }).join("") + "</nav>";
    wrap.innerHTML = nav + '<header class="pls-cp-h">' + ico(icon, 40, "pls-cp-ico") + '<small class="pls-kicker">' + esc(kick || "Dal Manuale") + "</small><h2>" + esc(title) + "</h2></header>";
    wrap.appendChild(intro);
    var body = el("div", "pls-cp-body");
    wrap.appendChild(body);
    cell.appendChild(wrap);
    body.innerHTML = '<p class="pls-empty">Si scarica il compendio…</p>';
    needData().then(function (D) {
      var data = D[kind];
      if (!data) { body.innerHTML = '<p class="pls-empty">Il compendio non è ancora arrivato.</p>'; return; }
      body.innerHTML = "";
      if (kind === "ricercati") raftView(body, data);
      else if (data.groups) groupsView(body, data, kind);
      d.dispatchEvent(new CustomEvent("rdt:comp"));
    });
  }
  I.comp = { render: render };

  /* =====================================================================
     GLI STRUMENTI
     la barra, i segnalibri, il taccuino con i turni,
     l'archivio (ricerca), il bollettino, il profilo, gli iscritti, la posta
     ===================================================================== */
  ICO.quote = '<path d="M10 7H6.5A2.5 2.5 0 0 0 4 9.5V12h5v5H4M20 7h-3.5A2.5 2.5 0 0 0 14 9.5V12h5v5h-5"/>';
  ICO.trash = '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>';
  ICO.note = '<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7z"/><path d="M7 3v18M10.5 8h5M10.5 12h5M10.5 16h3M4.5 7h4M4.5 12h4M4.5 17h4"/>';
  ICO.dots = '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>';
  ICO.flag = '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>';
  ICO.chat = '<path d="M4 5h16v11H9.5L5 20v-4H4z"/><path d="M8 9h8M8 12h5"/>';
  ICO.up = '<path d="M6 15l6-6 6 6"/>';
  ICO.castle = '<path d="M4 21V10h2.5V7H9v3h1.5V4h3v6H15V7h2.5v3H20v11z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>';
  ICO.mail = '<path d="M3.5 6h17v12h-17z"/><path d="M3.5 6l8.5 7 8.5-7"/>';
  ICO.gear = '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>';
  ICO.out = '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>';

  var X = {};
  function xPool(list, n, fn) {
    var i = 0, out = new Array(list.length);
    function next() {
      if (i >= list.length) return Promise.resolve();
      var k = i++;
      return Promise.resolve().then(function () { return fn(list[k], k); }).then(function (r) { out[k] = r; }, function () {}).then(next);
    }
    var ps = [];
    for (var j = 0; j < Math.min(n, list.length); j++) ps.push(next());
    return Promise.all(ps).then(function () { return out; });
  }
  function xAvatar(src, name, cls) {
    var ini = esc(String(name || "?").trim().charAt(0).toUpperCase());
    return '<span class="pls-ava' + (cls ? " " + cls : "") + '">' + (src && !/avatar_nn/.test(src) ? '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : "<b>" + ini + "</b>") + "</span>";
  }
  function xDay(t) { return t.day.charAt(0).toUpperCase() + t.day.slice(1) + " " + t.n + " " + t.m + " " + t.ne; }

  /* ---------- la barra (al posto del menu di ForumFree) ---------- */
  var XBAR = [
    [/^messenger/i, "mail", "Posta"],
    [/^discussioni/i, "chat", "Discussioni"],
    [/^notifiche/i, "bell", "Avvisi"],
    [/^amministrazione/i, "gear", "Pannello"],
    [/^moderazione/i, "shield", "Moderazione"]
  ];
  var XM = [
    [/invia nuovo messaggio/i, "quill", "Scrivi una lettera"], [/visualizza messaggi/i, "mail", "La tua posta"], [/modifica cartelle/i, "book", "Cartelle"], [/archiviazione/i, "scroll", "Archivio delle lettere"], [/rubrica/i, "users", "Rubrica"], [/blocco note/i, "note", "Appunti"],
    [/discussioni attive/i, "fire", "Discussioni attive"], [/discussioni popolari/i, "star", "Le più lette"], [/^iscrizioni/i, "bell", "Discussioni che segui"], [/centro notifiche/i, "bell", "Centro notifiche"], [/gi\S lette/i, "eye", "Segna tutto come letto"], [/le mie discussioni/i, "quill", "Le mie discussioni"], [/i miei messaggi/i, "scroll", "I miei messaggi"], [/i miei post/i, "chat", "Cronologia dei miei post"], [/newsletter/i, null], [/messaggi del sito/i, "crown", "Messaggi del sito"],
    [/^sito web/i, "gear", "Impostazioni del sito"], [/^grafica/i, "camera", "Grafica"], [/funzioni aggiuntive/i, "star", "Funzioni aggiuntive"],
    [/staff/i, "crown", "Lo staff"], [/online|collegati/i, "eye", "Chi c’è adesso"], [/^utenti$/i, "users", "Utenti"], [/utenti/i, "users", "Gli iscritti"]
  ];
  var XMH = { Posta: "La posta", Discussioni: "Le discussioni", Iscritti: "Gli iscritti", Pannello: "Il pannello", Moderazione: "Moderazione", Altro: "ForumFree" };
  function xMenu(li, label) {
    var ul = q(":scope > ul", li);
    if (!ul) return;
    if (XMH[label] && !q(".pls-mb-h", ul)) ul.insertAdjacentHTML("afterbegin", '<li class="pls-mb-h">' + XMH[label] + "</li>");
    qa("li > a", ul).forEach(function (a) {
      if (a.getAttribute("data-x2")) return;
      a.setAttribute("data-x2", "1");
      var t = txt(a);
      for (var i = 0; i < XM.length; i++) if (XM[i][0].test(t)) {
        if (!XM[i][1]) { a.parentNode.classList.add("pls-mb-hide"); return; }
        a.innerHTML = ico(XM[i][1], 15) + "<span>" + esc(XM[i][2]) + "</span>";
        return;
      }
      a.insertAdjacentHTML("afterbegin", ico("seal", 15));
    });
  }
  function xDeco(li, a, icon, label) {
    li.classList.add("pls-mb-i");
    xMenu(li, label);
    a.title = label;
    var orig;
    function sync() {
      orig = q(":scope > .pls-mb-orig", a);
      if (!orig) {
        orig = d.createElement("span");
        orig.className = "pls-mb-orig";
        a.appendChild(orig);
      }
      if (!q(":scope > .pls-mb-ico", a)) a.insertAdjacentHTML("afterbegin", '<span class="pls-mb-ico">' + ico(icon, 16) + '</span><span class="pls-mb-lab">' + esc(label) + '</span><i class="pls-mb-n"></i>');
      Array.prototype.slice.call(a.childNodes).forEach(function (n) {
        if (n === orig || (n.classList && /pls-mb-(ico|lab|n)\b/.test(n.className))) return;
        orig.appendChild(n);
      });
      var m = (orig.textContent.match(/\d+/) || [])[0], nb = q(":scope > .pls-mb-n", a);
      if (nb) nb.textContent = m && +m > 0 ? (+m > 99 ? "99+" : m) : "";
      li.classList.toggle("has-n", !!(m && +m > 0));
    }
    sync();
    var mo = new MutationObserver(function () { mo.disconnect(); sync(); mo.observe(a, { childList: true, characterData: true, subtree: true }); });
    mo.observe(a, { childList: true, characterData: true, subtree: true });
  }
  function xMine(li) {
    var ul = q(":scope > ul", li);
    if (!ul) return;
    qa(":scope > li > a", ul).forEach(function (a) {
      var k = fold(txt(a)), n = /esci/.test(k) ? "out" : /notifiche dagli/.test(k) ? "bell" : /avatar|album|upload/.test(k) ? "eye" : /firma/.test(k) ? "quill" : /password/.test(k) ? "key" : /impostazioni|opzioni/.test(k) ? "gear" : "seal";
      a.insertAdjacentHTML("afterbegin", ico(n, 14));
    });
    I.d.mine().then(function (l) {
      if (!l.length) return;
      ul.insertAdjacentHTML("afterbegin", '<li class="pls-mb-h">I tuoi personaggi</li>' + l.slice(0, 8).map(function (c) {
        return '<li class="pls-mb-pg"><a href="/?t=' + c.t + '">' + xAvatar(c.ritratto, c.nome, "is-s") + esc(c.nome) + "</a></li>";
      }).join("") + '<li class="pls-mb-h">Il tuo account</li>');
    });
  }
  function xBar() {
    var mw = q(".menuwrap");
    if (!mw || mw.getAttribute("data-pls2")) return;
    mw.setAttribute("data-pls2", "1");
    if (mw.parentNode && mw.parentNode !== d.body) mw.parentNode.classList.add("pls-barwrap");
    var dt = q(".pls-mb-date", mw);
    if (dt) {
      var t = icDate(), mo = moon(t.d);
      dt.innerHTML = '<a class="pls-mb-seal" href="/" title="The Pulse">' + ico("pulse", 18) + '</a><span class="pls-mb-dates"><b>' + esc(xDay(t)) + "</b><small>" + moonSvg(mo.frac, 12) + esc(mo.name) + ' · <span class="pls-mb-clock" title="Ora a New York"></span> a New York</small></span>';
      dt.insertAdjacentHTML("afterend", '<button type="button" class="pls-mb-find" data-x="find">' + ico("search", 15) + '<span>Cerca: personaggi, poteri, zone…</span><kbd>/</kbd></button>');
      var ck = q(".pls-mb-clock", dt);
      var tick = function () { try { ck.textContent = "ore " + new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "America/New_York" }); } catch (e) {} };
      tick();
      setInterval(tick, 20000);
    }
    qa(":scope > ul > li", mw).forEach(function (li) {
      var a = li.firstElementChild;
      if (!a) return;
      var lab = txt(a), subs = qa(":scope > ul a", li).map(txt).join("|");
      if (/(^|\s)user\d+/.test(a.className || "")) {
        li.classList.add("pls-mb-me");
        a.insertAdjacentHTML("beforeend", ico("chev", 11));
        xMine(li);
        return;
      }
      if (li.classList.contains("icon")) {
        if (/rss/.test(li.className) || q(".search, form", li)) li.classList.add("pls-mb-off");
        else if (/preferiti|crea il tuo/i.test(subs)) xDeco(li, a, "dots", "Altro");
        else if (/utenti|staff|online/i.test(subs)) xDeco(li, a, "users", "Iscritti");
        else li.classList.add("pls-mb-off");
        return;
      }
      for (var i = 0; i < XBAR.length; i++) if (XBAR[i][0].test(lab)) { xDeco(li, a, XBAR[i][1], XBAR[i][2]); return; }
    });
  }

  d.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (/^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable)) return;
    e.preventDefault();
    xFind();
  });

  /* ---------- i segnalibri: le linguette sul bordo del taccuino ---------- */
  function xRail() {
    if (q(".pls-rail") || !q("#pls-mast")) return;
    var f = fid(), cp = d.body.classList.contains("pls-cp-page");
    function inS(x) { return !!f && (f === x || PARENT[f] === x); }
    var area = areaOf(f) || (PARENT[f] ? areaOf(PARENT[f]) : "");
    var items = [
      ["/", ico("pulse", 17), "Live", d.body.id === "board"],
      ["/?f=" + S.bacheca, ico("scroll", 17), "Bacheca", inS(S.bacheca)],
      ["/?f=" + S.manuale, ico("book", 17), "Il Manuale", inS(S.manuale) && !cp],
      [compHref("archetipi"), ico("mask", 17), "Il Compendio", cp],
      ["/?f=" + S.schedario, ico("idcard", 17), "Dossier", inS(S.schedario) || [S.approvate, S.revisione].indexOf(f) > -1],
      ["/?f=" + S.cercasi, ico("users", 17), "Cercasi legami", CERCASI.indexOf(f) > -1],
      "New York"
    ].concat(Object.keys(TREE).map(function (a) {
      return ["/?f=" + TREE[a][0][0], '<b class="pls-rl-num">' + AREAS[a].num + "</b>", AREAS[a].n, area === a];
    })).concat(["Fuori", ["/?f=" + S.chiacchiere, ico("fire", 17), "Fuori dal gioco", [S.chiacchiere, S.giochi, S.alleanze, S.concluse, S.presentazioni].indexOf(f) > -1]]);
    var nav = el("nav", "pls-rail");
    nav.setAttribute("aria-label", "Segnalibri");
    nav.innerHTML = '<div class="pls-rl-list">' + items.map(function (r) {
      if (typeof r === "string") return '<span class="pls-rl-g">' + r + "</span>";
      return '<a class="pls-rl-i' + (r[3] ? " on" : "") + '" href="' + r[0] + '"' + (r[3] ? ' aria-current="page"' : "") + '><span class="pls-rl-lab">' + esc(r[2]) + '</span><span class="pls-rl-tab">' + r[1] + "</span></a>";
    }).join("") + '</div><div class="pls-rl-list pls-rl-foot">' +
      (myId() ? '<button type="button" class="pls-rl-i" data-x="nb"><span class="pls-rl-lab">Il taccuino</span><span class="pls-rl-tab">' + ico("note", 17) + '<i class="pls-rl-n"></i></span></button>' : "") +
      '<button type="button" class="pls-rl-i" data-x="find"><span class="pls-rl-lab">Archivio</span><span class="pls-rl-tab">' + ico("search", 17) + "</span></button>" +
      '<button type="button" class="pls-rl-i pls-theme"><span class="pls-rl-lab"><b>' + (isLumos() ? "Notte" : "Giorno") + '</b></span><span class="pls-rl-tab">' + ico("moon", 16, "is-moon") + ico("sun", 16, "is-sun") + "</span></button>" +
      '<button type="button" class="pls-rl-i" data-x="up"><span class="pls-rl-lab">Torna su</span><span class="pls-rl-tab">' + ico("up", 17) + "</span></button></div>";
    d.body.appendChild(nav);
    H.classList.add("pls-has-rail");
    if (myId()) idle(function () {
      xTurns().then(function (r) {
        var n = r.next.length, b = q(".pls-rl-n", nav);
        if (b) b.textContent = n ? String(n) : "";
        nav.classList.toggle("has-turn", n > 0);
      });
    }, 3000);
  }

  /* ---------- finestre: taccuino e archivio ---------- */
  function xLayer(cls, html) {
    xClose();
    var o = el("div", "pls-layer " + cls, '<div class="pls-layer-bg" data-x="close"></div><div class="pls-layer-box" role="dialog" aria-modal="true">' + html + "</div>");
    d.body.appendChild(o);
    H.classList.add("pls-layer-on");
    requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add("on"); }); });
    return o;
  }
  function xClose() {
    qa(".pls-layer").forEach(function (o) { o.parentNode.removeChild(o); });
    H.classList.remove("pls-layer-on");
  }
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && q(".pls-layer")) xClose();
  });
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-x]");
    if (!b) return;
    var x = b.getAttribute("data-x");
    if (x === "close") xClose();
    else if (x === "nb") xNotebook();
    else if (x === "find") xFind();
    else if (x === "up") scrollTo({ top: 0, behavior: "smooth" });
    else return;
    e.preventDefault();
  });

  /* ---------- i turni: chi ha scritto, in che ordine, a chi tocca ---------- */
  function xThreads(f) {
    return api("/api.php?f=" + f).then(function (j) {
      return (j.threads || []).map(function (t) {
        var i = t.info || {};
        return { t: String(t.id), title: unHtml(t.title || ""), desc: unHtml(t.desc || ""), f: String(f), last: Date.parse(i.last && i.last.date) || 0, lastBy: (i.last && i.last.name) || "", startBy: (i.start && i.start.name) || "", status: i.status || "", pinned: +i.pinned || 0 };
      });
    }).catch(function () { return []; });
  }
  function xTopics(fids, key) {
    var hit = ls(key);
    if (hit && hit.list && Date.now() - hit.at < 10 * 60e3) return Promise.resolve(hit.list);
    if (X[key]) return X[key];
    X[key] = xPool(fids, 6, xThreads).then(function (r) {
      var list = [];
      r.forEach(function (x) { if (x) list = list.concat(x); });
      ls(key, { at: Date.now(), list: list });
      X[key] = null;
      return list;
    });
    return X[key];
  }
  function xGameTopics() { return xTopics(Object.keys(PLACES), "tp-game"); }
  function xAllTopics() { return xTopics(Object.keys(NAMES), "tp-all"); }
  function xByT() {
    return I.d.chars().then(function (l) { var m = {}; l.forEach(function (c) { m[c.t] = c; }); return m; });
  }
  function xTurn(tp, byT) {
    return api("/api.php?t=" + tp.t).then(function (j) {
      var msgs = j.messages || [], pages = (j.info && j.info.pages) || 1;
      var more = pages > 1 ? api("/api.php?t=" + tp.t + "&st=" + (pages - 1) * 30).then(function (k) { return k.messages || []; }).catch(function () { return []; }) : Promise.resolve([]);
      return more.then(function (m2) {
        var seen = {}, order = [], names = {}, pics = {}, last = null;
        msgs.concat(m2).forEach(function (m) {
          if (seen[m.id]) return;
          seen[m.id] = 1;
          var c = String(m.content || "").match(/\[pg:(\d+)\]/i), u = m.user || {};
          var k = c ? "pg:" + c[1] : "m:" + u.id, pc = c && byT[c[1]];
          names[k] = pc ? pc.nome : (u.nickname || "");
          pics[k] = pc ? pc.ritratto : (u.avatar || "");
          if (order.indexOf(k) < 0) order.push(k);
          last = k;
        });
        return { order: order, names: names, pics: pics, last: last, next: order.length > 1 ? order[(order.indexOf(last) + 1) % order.length] : null };
      });
    }).catch(function () { return null; });
  }
  function xTurns(force) {
    var me = myId();
    if (!me) return Promise.resolve({ next: [], wait: [] });
    var hit = ls("turns");
    if (!force && hit && hit.me === me && Date.now() - hit.at < 10 * 60e3) return Promise.resolve(hit);
    if (X.turns) return X.turns;
    X.turns = Promise.all([I.d.mine(), xGameTopics(), xByT()]).then(function (r) {
      var keys = {};
      r[0].forEach(function (c) { keys["pg:" + c.t] = 1; });
      keys["m:" + me] = 1;
      var cand = r[1].filter(function (tp) { return tp.status !== "closed" && Date.now() - tp.last < 150 * 864e5; }).sort(function (a, b) { return b.last - a.last; }).slice(0, 40);
      return xPool(cand, 5, function (tp) { return xTurn(tp, r[2]); }).then(function (res) {
        var out = { me: me, at: Date.now(), next: [], wait: [] };
        res.forEach(function (tr, i) {
          if (!tr || !tr.order.some(function (k) { return keys[k]; })) return;
          var tp = cand[i];
          var row = { t: tp.t, title: tp.title, f: tp.f, last: tp.last, lastName: tr.names[tr.last] || "", nextName: tr.names[tr.next] || "", nextPic: tr.pics[tr.next] || "", n: tr.order.length };
          if (tr.next && keys[tr.next]) out.next.push(row);
          else out.wait.push(row);
        });
        ls("turns", out);
        X.turns = null;
        return out;
      });
    }).catch(function () { X.turns = null; return { next: [], wait: [] }; });
    return X.turns;
  }
  function xTurnRow(r, mine) {
    return '<a class="pls-nb-row' + (mine ? " is-mine" : "") + '" href="/?t=' + r.t + '&view=getlastpost">' + xAvatar(r.nextPic, r.nextName, "is-s") +
      "<span><b>" + esc(r.title) + "</b><small>" + esc(NAMES[r.f] || "") + " · ultimo: " + esc(r.lastName || "—") + " · " + esc(ago(r.last)) + "</small>" +
      '<em>' + (mine ? "Tocca a " + esc(r.nextName || "te") : r.n < 2 ? "Aspetta un compagno di scena" : "Tocca a " + esc(r.nextName || "qualcun altro")) + "</em></span></a>";
  }
  /* il giro nella discussione di gioco */
  function xTopicTurn() {
    var t = tid(), f = fid();
    if (!t || !isGame(f) || q(".pls-turn")) return;
    var anchor = q(".pls-entry") || q(".pls-th");
    if (!anchor) return;
    var bar = el("div", "pls-turn", '<span class="pls-turn-k">' + ico("flag", 14) + "Il giro</span><span class=\"pls-turn-o\">Si contano i turni…</span>");
    anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    xByT().then(function (byT) { return xTurn({ t: t }, byT); }).then(function (tr) {
      if (!tr || !tr.order.length) { bar.parentNode.removeChild(bar); return; }
      q(".pls-turn-o", bar).innerHTML = tr.order.map(function (k) {
        return '<span class="pls-turn-p' + (k === tr.next ? " is-next" : "") + (k === tr.last ? " is-last" : "") + '">' + xAvatar(tr.pics[k], tr.names[k], "is-s") + esc(tr.names[k] || "?") + "</span>";
      }).join('<i class="pls-turn-sep">' + ico("arrow", 12) + "</i>") +
        '<span class="pls-turn-now">' + (tr.next ? "Tocca a <b>" + esc(tr.names[tr.next]) + "</b>" : "Si aspetta un compagno di scena") + "</span>";
    });
  }

  /* ---------- il taccuino ---------- */
  function xNotebook() {
    var t = icDate();
    var o = xLayer("pls-nb", '<header class="pls-nb-h"><small class="pls-kicker">' + esc(xDay(t)) + '</small><h2>Il taccuino</h2><p>Le tue giocate, i turni e i tuoi personaggi.</p><button type="button" class="pls-layer-x" data-x="close" aria-label="Chiudi">' + ico("x", 18) + "</button></header>" +
      '<div class="pls-nb-body"><section class="pls-nb-s"><h3>' + ico("flag", 15) + 'Tocca a te</h3><div class="pls-nb-turn"><p class="pls-empty">Si contano i turni…</p></div></section>' +
      '<section class="pls-nb-s"><h3>' + ico("hourglass", 15) + 'In attesa degli altri</h3><div class="pls-nb-wait"></div></section>' +
      '<section class="pls-nb-s"><h3>' + ico("seal", 15) + 'I tuoi personaggi</h3><div class="pls-nb-pgs"></div></section>' +
      '<nav class="pls-nb-links"><a href="/?act=Post&CODE=00&f=' + S.revisione + '">' + ico("quill", 14) + "Consegna una scheda</a>" + (I.MODELLO ? '<a href="/?t=' + I.MODELLO + '">' + ico("scroll", 14) + "Il modello</a>" : "") + '<a href="/?f=' + S.prestavolti + '">' + ico("mask", 14) + "Personaggi occupati</a>" + '<a href="/?f=' + S.cercasi + '">' + ico("users", 14) + "Squadre e legami</a></nav></div>");
    I.d.mine().then(function (l) {
      q(".pls-nb-pgs", o).innerHTML = l.length ? l.map(function (c) {
        return '<a class="pls-nb-pg" href="/?t=' + c.t + '">' + xAvatar(c.ritratto, c.nome) + "<span><b>" + esc(c.nome) + "</b><small>" + esc(I.d.subOf(c)) + "</small></span></a>";
      }).join("") : '<p class="pls-empty">Nessuna scheda approvata, per ora. Il modello è qui sotto.</p>';
    });
    xTurns().then(function (r) {
      q(".pls-nb-turn", o).innerHTML = r.next.length ? r.next.map(function (x) { return xTurnRow(x, true); }).join("") : '<p class="pls-empty">Nessuna giocata ti aspetta. Un buon momento per aprirne una.</p>';
      q(".pls-nb-wait", o).innerHTML = r.wait.length ? r.wait.map(function (x) { return xTurnRow(x, false); }).join("") : '<p class="pls-empty">Niente in sospeso.</p>';
    });
  }

  /* ---------- l'archivio: la ricerca nel taccuino ---------- */
  function xFindPool() {
    if (X.pool) return X.pool;
    X.pool = needData().then(xFindPool2);
    return X.pool;
  }
  function xFindPool2(D) {
    var items = [];
    [].forEach(function (k) {
      ((D[k[0]] || {}).items || []).forEach(function (x) {
        var sub = [x.fa, x.ca, x.ty].filter(function (v) { return v && typeof v === "string"; }).slice(0, 2).join(" · ");
        items.push({ g: "Compendio", n: x.n, s: k[1] + (sub ? " · " + sub : ""), h: compHref(k[0]) + "#q=" + encodeURIComponent(x.n), k: fold([x.n, x.it, x.en, x.ds, x.d].join(" ")) });
      });
    });
    ((D.mercato || {}).shops || []).forEach(function (s) {
      var nm = s.n || s.name || "";
      if (nm) items.push({ g: "Compendio", n: nm, s: "Risorse", h: compHref("risorse"), k: fold(nm + " " + (s.d || s.ds || "")) });
    });
    [["archetipi", "Archetipi"], ["poteri", "Poteri"], ["fazioni", "Fazioni"], ["risorse", "Tecnologia e risorse"]].forEach(function (k) {
      ((D[k[0]] || {}).groups || []).forEach(function (g) { (g.items || []).forEach(function (x) { items.push({ g: "Compendio", n: x.n, s: k[1] + (x.w ? " · " + x.w : ""), h: compHref(k[0]) + "#q=" + encodeURIComponent(x.n), k: fold([x.n, x.w, x.ds].join(" ")) }); }); });
    });
    Object.keys(NAMES).forEach(function (f) {
      items.push({ g: "Luoghi e sezioni", n: NAMES[f], s: isGame(f) ? ((AREAS[areaOf(f)] || {}).n || "Luogo di gioco") : "Fuori dal gioco", h: "/?f=" + f, k: fold(NAMES[f]) });
    });
    return Promise.all([I.d.chars().catch(function () { return []; }), xAllTopics().catch(function () { return []; })]).then(function (r) {
      r[0].forEach(function (c) {
        items.push({ g: "Personaggi", n: c.nome, s: [I.d.subOf(c), I.d.statusLabel(c.status)].filter(Boolean).join(" · "), h: "/?t=" + c.t, img: c.ritratto || "", k: fold([c.nome, c.alias, c.vocazione, c.fazione, c.squadra, c.poteri, c.zona, c.occupazione, c.volto, c.player].join(" ")) });
      });
      r[1].forEach(function (t) {
        items.push({ g: "Discussioni", n: t.title, s: (NAMES[t.f] || "") + (t.desc ? " · " + t.desc : ""), h: "/?t=" + t.t, k: fold(t.title + " " + t.desc) });
      });
      return items;
    });
  }
  function xMark(s, qy) {
    var f = fold(s), i = qy ? f.indexOf(qy) : -1;
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + qy.length)) + "</mark>" + esc(s.slice(i + qy.length));
  }
  function xFind(pre) {
    var o = xLayer("pls-fd", '<header class="pls-fd-h"><small class="pls-kicker">L’archivio di The Pulse</small><label class="pls-fd-in">' + ico("search", 20) + '<input type="search" autocomplete="off" placeholder="Un personaggio, un potere, una zona…" aria-label="Cerca"></label><button type="button" class="pls-layer-x" data-x="close" aria-label="Chiudi">' + ico("x", 18) + '</button></header><div class="pls-fd-r"><p class="pls-fd-tip">Personaggi, compendio, luoghi e discussioni: basta qualche lettera.</p></div>');
    var inp = q("input", o), res = q(".pls-fd-r", o), timer = 0;
    var ORDER = ["Personaggi", "Discussioni", "Compendio", "Luoghi e sezioni"];
    function run() {
      var qy = fold(inp.value);
      if (qy.length < 2) { res.innerHTML = '<p class="pls-fd-tip">Personaggi, compendio, luoghi e discussioni: basta qualche lettera.</p>'; return; }
      res.innerHTML = '<p class="pls-fd-tip">Si sfogliano gli archivi…</p>';
      xFindPool().then(function (items) {
        if (fold(inp.value) !== qy) return;
        var words = qy.split(/\s+/), by = {};
        items.forEach(function (x) {
          if (!words.every(function (w) { return x.k.indexOf(w) > -1; })) return;
          x.sc = fold(x.n).indexOf(words[0]) === 0 ? 0 : fold(x.n).indexOf(words[0]) > -1 ? 1 : 2;
          (by[x.g] = by[x.g] || []).push(x);
        });
        var html = ORDER.filter(function (g) { return by[g]; }).map(function (g) {
          var l = by[g].sort(function (a, b) { return a.sc - b.sc || a.n.localeCompare(b.n); });
          return '<section class="pls-fd-g"><h3>' + g + " <small>" + l.length + "</small></h3>" + l.slice(0, 7).map(function (x) {
            return '<a class="pls-fd-i" href="' + x.h + '">' + (g === "Personaggi" ? xAvatar(x.img, x.n, "is-s") : "") + "<span><b>" + xMark(x.n, words[0]) + "</b><small>" + esc(x.s) + "</small></span>" + ico("arrow", 14) + "</a>";
          }).join("") + "</section>";
        }).join("");
        res.innerHTML = html || '<p class="pls-fd-tip">Nessuna traccia negli archivi. Prova con un’altra parola.</p>';
      });
    }
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 140); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var a = q(".pls-fd-i", res); if (a) location.href = a.getAttribute("href"); }
    });
    setTimeout(function () { inp.focus(); }, 60);
    xFindPool();
    if (pre) { inp.value = pre; run(); }
  }
  function xFindHook() {
    qa("form.pls-find").forEach(function (f) {
      if (f.getAttribute("data-x2")) return;
      f.setAttribute("data-x2", "1");
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var i = q("input[type=search]", f);
        xFind(i ? i.value : "");
        if (i) i.value = "";
      });
    });
    /* nel compendio: #q=nome apre la voce cercata */
    var m = location.hash.match(/^#q=(.+)/);
    if (m) d.addEventListener("pls:comp", function () {
      var inp = q(".pls-cp-f input");
      if (inp) {
        inp.value = decodeURIComponent(m[1]);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        var w = q(".pls-cp-f");
        if (w) setTimeout(function () { w.scrollIntoView({ block: "start" }); scrollBy(0, -90); }, 200);
      }
    }, { once: true });
  }

  /* ---------- il bollettino (al posto delle statistiche di ForumFree) ---------- */
  function xMembers() {
    var hit = ls("mem");
    if (hit && hit.at > Date.now() - 15 * 60e3) return Promise.resolve(hit.users);
    return getDoc("/?act=Members&max_results=100&sort_key=posts&sort_order=desc").then(function (doc) {
      var ids = qa(".members .big_list > li", doc).map(function (li) { return (li.className.match(/box_m(\d+)/) || [])[1]; }).filter(Boolean).slice(0, 120);
      var chunks = [];
      for (var i = 0; i < ids.length; i += 40) chunks.push(ids.slice(i, i + 40));
      return Promise.all(chunks.map(function (c) { return api("/api.php?mid=" + c.join(",")).catch(function () { return {}; }); }));
    }).then(function (res) {
      var users = [];
      res.forEach(function (o) {
        Object.keys(o || {}).forEach(function (k) {
          var u = o[k];
          if (/^m\d+$/.test(k) && u && u.id && !+u.banned) users.push({ id: String(u.id), nick: u.nickname, ava: u.avatar || "", grp: (u.group && u.group.name) || "", cls: (u.group && u.group["class"]) || "", act: Date.parse(u.lastActivity || u.lastVisit) || 0, on: /online/i.test(u.status || ""), reg: Date.parse(u.registration) || 0, msg: u.messages || 0 });
        });
      });
      ls("mem", { at: Date.now(), users: users });
      return users;
    }).catch(function () { return []; });
  }
  function xPerson(u, sub) {
    return '<a class="pls-bul-p" href="/?act=Profile&MID=' + esc(u.id) + '">' + xAvatar(u.ava, u.nick) + "<span><b>" + esc(u.nick) + "</b><small>" + esc(sub || u.grp || "") + "</small></span></a>";
  }
  function xMedal(u, sub) {
    return '<a class="pls-bul-m" href="/?act=Profile&MID=' + esc(u.id) + '" title="' + esc(u.nick + (sub ? " · " + sub : "")) + '">' + xAvatar(u.ava, u.nick) + "<b>" + esc(u.nick) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</a>";
  }
  function xBulletin() {
    if (d.body.id !== "board" || q(".pls-bul")) return;
    var top = q("li.skin_tbl.top"), bot = q("li.skin_tbl.bottom");
    if (!top && !bot) return;
    var on = top ? qa("ol.users > li > a", top).map(function (a) { return { id: ((a.getAttribute("href") || "").match(/MID=(\d+)/i) || [])[1] || "", nick: txt(a), ava: "" }; }) : [];
    function num(sel) { var e = top ? q(sel + " b", top) : null; return e ? txt(e) : "0"; }
    var st = bot ? txt(q(".zz", bot) || bot) : "";
    function grab(re) { var m = st.match(re); return m ? m[1] : "—"; }
    var rec = st.match(/stato di\s*(\d+)\s*il\s*([\d/]+)/i), lastA = bot ? q(".lastreg a", bot) : null, topA = bot ? q("#top a", bot) : null;
    var legend = top ? qa("dl.groups a", top).map(txt).filter(Boolean) : [];
    if (!legend.length && top) { var dd = q("dl.groups dd", top); if (dd) legend = txt(dd).split(/[\],]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
    var nums = [[grab(/([\d.]+)\s*messaggi/i), "messaggi"], [grab(/([\d.]+)\s*discussioni/i), "discussioni"], [grab(/([\d.]+)\s*utenti/i), "iscritti"], [grab(/([\d.]+)\s*visite totali/i), "visite"], [grab(/([\d.]+)\s*visite mensili/i), "questo mese"]];
    var sec = el("section", "pls-bul");
    sec.innerHTML = '<header class="pls-sec-h"><small class="pls-kicker">Ultima pagina</small><h2>Il bollettino</h2><p>Chi c’è adesso, chi è passato di qui, chi è appena arrivato, e i numeri di New York.</p></header>' +
      '<div class="pls-bul-band">' + nums.map(function (n) { return "<div><b>" + esc(n[0]) + "</b><span>" + n[1] + "</span></div>"; }).join('<i aria-hidden="true">·</i>') + "</div>" +
      '<p class="pls-bul-rec">' + (rec ? "Record di presenze: <b>" + esc(rec[1]) + "</b> il " + esc(rec[2]) : "") + (topA ? (rec ? " · " : "") + 'Top Forum: <a href="' + esc(topA.href) + '" target="_blank" rel="nofollow">' + esc(txt(q("b", topA) || topA)) + "</a>" : "") + "</p>" +
      '<div class="pls-bul-g4">' +
      '<article class="pls-bul-c"><h3><i class="pls-bul-dot"></i>In città adesso<small>' + on.length + '</small></h3><div class="pls-bul-meds" data-now>' + (on.length ? on.map(function (u) { return xMedal(u, "qui ora"); }).join("") : '<p class="pls-empty">Strade vuote. Solo la pioggia e le sirene.</p>') + "</div>" +
      '<p class="pls-bul-sub">' + esc(num(".online_guests")) + " visitatori · " + esc(num(".online_anon")) + ' in incognito · <a href="/?act=Online">chi c’è e dove</a></p></article>' +
      '<article class="pls-bul-c"><h3>' + ico("hourglass", 15) + 'Passati di qui<small>7 giorni</small></h3><div class="pls-bul-ppl" data-week><p class="pls-empty">Si leggono le firme sul registro…</p></div></article>' +
      '<article class="pls-bul-c pls-bul-newc"><h3>' + ico("seal", 15) + 'Ultima scheda approvata</h3><div data-newpg><p class="pls-empty">Si cerca il sigillo più fresco…</p></div>' +
      (lastA ? '<p class="pls-bul-sub">Ultimo arrivato: <a href="' + esc(lastA.getAttribute("href")) + '">' + esc(txt(lastA)) + "</a></p>" : "") + "</article>" +
      '<article class="pls-bul-c"><h3>' + ico("mask", 15) + 'Gli archetipi</h3><div class="pls-bul-houses" data-houses></div><h3>' + ico("crown", 15) + 'Lo staff</h3><div class="pls-bul-meds is-staff" data-staff></div>' +
      (legend.length ? '<p class="pls-bul-leg">' + legend.map(function (g) { return "<span>" + esc(g) + "</span>"; }).join("") + "</p>" : "") + "</article></div>";
    var anc = top || bot;
    while (anc.parentNode && anc.parentNode !== d.body && !(anc.parentNode.classList && anc.parentNode.classList.contains("container"))) anc = anc.parentNode;
    anc.parentNode.insertBefore(sec, anc.nextSibling);
    [top, bot].forEach(function (b) { if (b) b.classList.add("pls-ff-off"); });
    I.d.chars().then(function (l) {
      var live = l.filter(function (c) { return c.status === "approvata" || c.status === "png"; });
      var by = {}, max = 1;
      live.forEach(function (c) { var k = houseKey(c.vocazione); if (k) by[k] = (by[k] || 0) + 1; });
      var rows = Object.keys(HOUSES).map(function (k) { return [HOUSES[k].n, by[k] || 0, k]; });
      rows.forEach(function (r) { if (r[1] > max) max = r[1]; });
      q("[data-houses]", sec).innerHTML = rows.map(function (r) { return '<div class="pls-bul-h h-' + r[2] + '"><span>' + esc(r[0]) + '</span><i><em style="width:' + Math.round(r[1] / max * 100) + '%"></em></i><b>' + r[1] + "</b></div>"; }).join("");
      var nw = l.filter(function (c) { return c.status === "approvata"; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0];
      q("[data-newpg]", sec).innerHTML = nw ? '<a class="pls-bul-pg" href="/?t=' + nw.t + '">' + (nw.ritratto ? photo(nw.ritratto, "pls-ph-portrait", nw.nome) : '<span class="pls-mono">' + esc(nw.nome.charAt(0)) + "</span>") + "<span><b>" + esc(nw.nome) + "</b><small>" + esc(I.d.subOf(nw)) + "</small><em>interpretato da " + esc(nw.player || "—") + "</em></span></a>" : '<p class="pls-empty">Nessun fascicolo nuovo, per ora.</p>';
    });
    xMembers().then(function (users) {
      var byId = {};
      users.forEach(function (u) { byId[u.id] = u; });
      var now = q("[data-now]", sec);
      if (on.length) now.innerHTML = on.map(function (u) { var x = byId[u.id] || u; return xMedal(x, "qui ora"); }).join("");
      var week = users.filter(function (u) { return u.on || Date.now() - u.act < 7 * 864e5; }).sort(function (a, b) { return b.act - a.act; });
      q("[data-week]", sec).innerHTML = week.length ? week.slice(0, 12).map(function (u) { return xPerson(u, u.on ? "qui ora" : ago(u.act)); }).join("") : '<p class="pls-empty">Nessuno, questa settimana.</p>';
      var staff = users.filter(function (u) { return /staff|ammin|moder|admin/i.test(u.grp); });
      q("[data-staff]", sec).innerHTML = staff.length ? staff.map(function (u) { return xMedal(u, u.grp); }).join("") : '<p class="pls-empty">Lo staff è di pattuglia.</p>';
    });
  }

  /* ---------- l'indice (al posto delle categorie di ForumFree) ---------- */
  function xIndex() {
    if (d.body.id !== "board" || q(".pls-idx")) return;
    var board = q(".board");
    if (!board) return;
    var cats = qa(":scope > li.skin_tbl", board).filter(function (li) { return !li.classList.contains("pls-cat-game") && q(".big_list > li", li); });
    if (!cats.length) return;
    var page = 1;
    var html = cats.map(function (cat) {
      var rows = qa(".big_list > li", cat).map(function (r) {
        var a = q(".bb h3 a", r);
        if (!a) return "";
        var f = ((a.getAttribute("href") || "").match(/f=(\d+)/) || [])[1] || "";
        var desc = txt(q(".desc", r)), subs = qa(".subs dd a", r), off = OFF[f];
        var tp = txt(q(".topics em", r)) || "0", rp = txt(q(".replies em", r)) || "0";
        var lw = q(".zz .where a", r), lu = q(".zz .who a", r), lt = txt(q(".zz .when", r)).replace(/,.*$/, "");
        var unread = /(^|\s)on(\s|$)/.test(r.className);
        page++;
        return '<article class="pls-idx-r' + (unread ? " is-new" : "") + '">' +
          '<a class="pls-idx-ph" href="/?f=' + f + '">' + (off ? photo(off[0], "", NAMES[f] || txt(a)) : "") + '<span class="pls-idx-pg">pag. ' + roman(page) + "</span></a>" +
          '<div class="pls-idx-b"><h4><a href="/?f=' + f + '">' + esc(txt(a)) + "</a>" + (unread ? '<i class="pls-idx-new">Novità</i>' : "") + "</h4>" +
          (off ? '<p class="pls-idx-line">' + esc(off[1]) + "</p>" : "") + (desc ? '<p class="pls-idx-desc">' + esc(desc) + "</p>" : "") +
          (subs.length ? '<p class="pls-idx-subs">' + subs.map(function (x) { return '<a href="' + esc(x.getAttribute("href")) + '">' + esc(txt(x)) + "</a>"; }).join("") + "</p>" : "") +
          '<footer class="pls-idx-f"><span><b>' + esc(tp) + "</b> discussioni</span><span><b>" + esc(rp) + "</b> risposte</span>" +
          (lw ? '<span class="pls-idx-last">' + ico("quill", 13) + '<a href="' + esc(lw.getAttribute("href")) + '">' + esc(txt(lw)) + "</a><small>" + esc(lt) + (lu ? " · " + esc(txt(lu)) : "") + "</small></span>" : '<span class="pls-idx-last"><small>Ancora nessuna discussione</small></span>') +
          "</footer></div></article>";
      }).join("");
      return '<section class="pls-idx-cat"><h3><span>' + esc(txt(q("h2", cat))) + '</span></h3><div class="pls-idx-g">' + rows + "</div></section>";
    }).join("");
    var sec = el("section", "pls-idx", '<header class="pls-sec-h"><small class="pls-kicker">Fuori dal gioco</small><h2>Fuori dal gioco</h2><p>La redazione, il Manuale, i fascicoli, i legami e tutto ciò che sta fuori dalle scene.</p></header>' + html);
    var oldH = q(".pls-index-h");
    if (oldH) oldH.parentNode.removeChild(oldH);
    board.parentNode.insertBefore(sec, board);
    cats.forEach(function (c) { c.classList.add("pls-ff-off"); });
    board.classList.add("pls-board-off");
  }

  /* ---------- le fotografie si muovono solo quando si vedono ---------- */
  function xLive() {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("is-live", e.isIntersecting); }); }, { rootMargin: "40px" });
    qa(".pls-photo.pls-sh-ph, .pls-photo.pls-th-ph, .pls-photo.pls-front-ph").forEach(function (p) { io.observe(p); });
  }

  /* ---------- il profilo ---------- */
  function xProfile() {
    if (!/^profile$/i.test(param("act"))) return;
    var p = q(".profile");
    if (!p || p.getAttribute("data-pls2")) return;
    p.setAttribute("data-pls2", "1");
    var heads = { tab1: "Chi è", tab2: "Nel registro", tab3: "Posta e contatti", tab4: "Firma", tab5: "Tracker", tab102: "Chi è passato di qui" };
    var open = function () {
      qa(".main_list > li.list", p).forEach(function (li) {
        li.classList.remove("nascosta");
        li.style.display = "";
        if (heads[li.id] && !q(".pls-pf-h", li)) li.insertAdjacentHTML("afterbegin", '<h3 class="pls-pf-h">' + heads[li.id] + "</h3>");
      });
      xIcons(p);
    };
    open();
    setTimeout(open, 1200);
    setTimeout(open, 3500);
    var left = q(".skin_tbl > .left", p), grp = q(".profile-group dd", p), mid = param("MID");
    if (left && !q(".pls-pf-k", left)) {
      left.insertAdjacentHTML("afterbegin", '<small class="pls-kicker pls-pf-k">Giocatore n° ' + esc(String(mid).slice(-5)) + "</small>");
      var h2 = q("h2", left);
      if (grp && h2) h2.insertAdjacentHTML("afterend", '<span class="pls-pf-grp">' + esc(txt(grp)) + "</span>");
      if (mid && mid !== myId()) left.insertAdjacentHTML("beforeend", '<a class="pls-pf-owl" href="/?act=Msg&CODE=04&MID=' + esc(mid) + '">' + ico("stamp", 15) + "Scrivi un messaggio</a>");
    }
  }

  /* ---------- icone di ForumFree sostituite ---------- */
  var XI = [[/cancella|elimina|delete/i, "trash"], [/modifica|edit/i, "quill"], [/cita|quote/i, "quote"], [/^mp$|messaggio privato|p_msg|^msg$/i, "mail"], [/contatti|contact/i, "users"], [/member_posts|messaggi/i, "scroll"], [/profilo|profile/i, "seal"], [/email/i, "mail"]];
  function xIcons(root) {
    qa(".mini_buttons img, .title2 .lt img, .u_status img, #online_link img, .profile .left img.member_posts_img", root).forEach(function (img) {
      if (img.getAttribute("data-x2")) return;
      img.setAttribute("data-x2", "1");
      var a = img.closest("a"), k = [img.alt, img.className, img.getAttribute("src"), a ? txt(a) : ""].join(" ");
      for (var i = 0; i < XI.length; i++) if (XI[i][0].test(img.alt || "") || XI[i][0].test(k)) {
        img.insertAdjacentHTML("beforebegin", ico(XI[i][1], 14, "pls-ffi"));
        break;
      }
      img.style.display = "none";
    });
  }

  /* ---------- liste di servizio: gli iscritti, chi c'è ---------- */
  function xLists() {
    var b = d.body;
    var act = fold(param("act"));
    if (act === "members" || act === "online") {
      b.classList.add("pls-albo");
      var host = q(".members, .online") || q(".skin_tbl");
      var h = host && q("h2.mtitle", host);
      if (host && !q(".pls-albo-h", d)) {
        var head = el("header", "pls-sec-h pls-albo-h", act === "members" ? '<small class="pls-kicker">I giocatori</small><h2>Gli iscritti</h2><p>Tutti i giocatori di The Pulse.</p>' : '<small class="pls-kicker">In questo momento</small><h2>Chi c’è adesso</h2><p>Chi sta leggendo, e quale pagina ha aperto.</p>');
        host.parentNode.insertBefore(head, host);
        if (h) h.closest("table") && (h.closest("table").style.display = "none");
      }
    }
  }

  /* ---------- la posta (Messenger) e il pannello dell'utente ---------- */
  function xPost() {
    var id = d.body.id;
    if (id !== "msg" && id !== "usercp" && !/usercp/i.test(param("act"))) return;
    d.body.classList.add("pls-cpanel");
    var cp = q(".cp") || q(".container > .skin_tbl");
    if (!cp || q(".pls-cp-h")) return;
    var isMsg = id === "msg" || /msg/i.test(param("act"));
    var head = el("header", "pls-sec-h pls-cp-h", isMsg ? '<small class="pls-kicker">La posta</small><h2>I tuoi messaggi</h2><p>Messaggi privati, avvisi e la tua rubrica.</p>' : '<small class="pls-kicker">Il tuo account</small><h2>Il pannello</h2><p>Profilo, avatar, firma e impostazioni del tuo account.</p>');
    cp.parentNode.insertBefore(head, cp);
  }

  /* ---------- risultati di ricerca: il BBCode e il codice del personaggio ---------- */
  function xSearchPage() {
    if (fold(param("act")) !== "search") return;
    d.body.classList.add("pls-results");
    qa("li.post td").forEach(function (td) {
      if (q("td", td)) return;
      if (/\[pg:\d+\]/i.test(td.innerHTML)) td.innerHTML = td.innerHTML.replace(/\[pg:\d+\]\s*(<br\s*\/?>)?/gi, "");
      I.d.bbNode(td);
    });
  }

  /* ---------- avvio degli strumenti ---------- */
  function tools() {
    safe(xBar, "barra2");
    safe(xRail, "segnalibri");
    safe(xFindHook, "archivio");
    safe(v2Bul, "bollettino");
    safe(xLive, "foto");
    safe(xProfile, "tessera");
    safe(xLists, "albo");
    safe(xPost, "posta");
    safe(xTopicTurn, "giro");
    safe(xSearchPage, "ricerca");
    safe(function () { xIcons(d); }, "icone");
  }
  I.x = { find: xFind, notebook: xNotebook, turns: xTurns, members: xMembers };

  /* ---------- profilo: i personaggi del giocatore ---------- */
  function profile() {
    if (!/^profile$/i.test(param("act"))) return;
    var mid = param("MID");
    if (!mid) return;
    d.body.classList.add("pls-profile");
    var host = el("section", "pls-prof-pgs", '<header class="pls-sec-h"><small class="pls-kicker">I fascicoli di questo giocatore</small><h2>I personaggi</h2></header><div class="pls-reg-g"><p class="pls-empty">Si sfoglia il registro…</p></div>');
    var anchor = q(".profile") || q(".container .skin_tbl");
    if (!anchor) return;
    anchor.parentNode.insertBefore(host, anchor.nextSibling);
    I.d.chars(function (c) { return c.mid === mid; }).then(function (l) {
      q(".pls-reg-g", host).innerHTML = l.length ? l.map(regCard).join("") : '<p class="pls-empty">Nessuna scheda, per ora.</p>';
    });
  }
  /* ---------- pagine di servizio: ricerca, membri, errori ---------- */
  function misc() {
    var act = fold(param("act"));
    if (act) d.body.classList.add("pls-act-" + act.replace(/[^a-z]/g, ""));
    /* link "torna su" */
    var up = el("button", "pls-up", ico("chev", 18));
    up.type = "button";
    up.setAttribute("aria-label", "Torna in cima");
    up.addEventListener("click", function () { scrollTo({ top: 0, behavior: "smooth" }); });
    d.body.appendChild(up);
    addEventListener("scroll", function () { up.classList.toggle("on", scrollY > 900); }, { passive: true });
  }

  /* =====================================================================
     IL MANUALE · capitoli, tiri di Doppia Vita (Forged in the Dark), orologi
     ===================================================================== */
  /* il numero romano di un capitolo ("Capitolo IV · ..." nella descrizione) */
  function romanVal(s) {
    var v = { I: 1, V: 5, X: 10, L: 50, C: 100 }, n = 0, p = 0;
    String(s || "").toUpperCase().split("").reverse().forEach(function (ch) { var x = v[ch] || 0; n += x < p ? -x : x; p = Math.max(p, x); });
    return n;
  }
  function chapNo(desc) {
    var m = String(desc || "").match(/capitolo\s+([ivxlc]+|\d+)/i);
    if (!m) return 0;
    return /^\d+$/.test(m[1]) ? +m[1] : romanVal(m[1]);
  }
  var CHAPS = null;
  function chapters() {
    if (CHAPS) return CHAPS;
    CHAPS = api("/api.php?f=" + S.manuale).then(function (j) {
      return (j.threads || []).map(function (t) { var de = unHtml(t.desc || ""); return { t: String(t.id), title: unHtml(t.title || ""), desc: de, no: chapNo(de) }; })
        .filter(function (x) { return x.no; }).sort(function (a, b) { return a.no - b.no; });
    }).catch(function () { return []; });
    return CHAPS;
  }
  function chapterStrip(after) {
    var s = el("section", "pls-chaps", '<header class="pls-sec-h"><small class="pls-kicker">Da leggere in ordine</small><h2>I capitoli del Manuale</h2></header><div class="pls-chaps-g"><p class="pls-empty">Si sfogliano le pagine…</p></div>');
    after.parentNode.insertBefore(s, after);
    chapters().then(function (l) {
      if (!l.length) { s.parentNode.removeChild(s); return; }
      q(".pls-chaps-g", s).innerHTML = l.map(function (c) {
        var sub = c.desc.replace(/^\s*capitolo\s+[ivxlc\d]+\s*[·:.\-–—]?\s*/i, "");
        return '<a class="pls-chap-card" href="/?t=' + c.t + '"><i>' + roman(c.no) + "</i><b>" + esc(c.title) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</a>";
      }).join("");
    });
  }
  /* strumenti dentro i capitoli: {{vie}}, {{mappa}}, {{azioni}}, {{esiti}}, {{ranghi}} */
  function chapTool(k) {
    k = fold(k);
    if (k === "archetipi" || k === "vie") return '<div class="pls-arch-g is-tool">' + Object.keys(HOUSES).map(function (h, i) { var A = HOUSES[h]; return '<article class="pls-arch h-' + h + '" style="--c:' + A.c + '"><span class="pls-arch-n">' + (i + 1) + '</span>' + ico(A.ic, 22) + "<b>" + esc(A.n) + "</b><p>" + esc(A.v) + '</p><small>Punti iniziali: <em>' + esc(A.az) + "</em></small></article>"; }).join("") + "</div>";
    if (k === "livelli" || k === "ranghi") return '<div class="pls-scale">' + TREE.allerte.map(function (p, i) { var pl = PLACES[p[0]]; return '<a href="/?f=' + p[0] + '" style="--lv:' + LVC[i + 1] + '"><span>Livello ' + (i + 1) + "</span><b>" + LV[i + 1] + "</b><p>" + esc(pl[2]) + "</p></a>"; }).join("") + "</div>";
    if (k === "mappa" || k === "zone") return '<div class="pls-tool-lands">' + Object.keys(TREE).map(function (a) { var A = AREAS[a]; return '<div class="pls-tl" style="--ac:' + A.c + '"><b><i>' + A.num + "</i>" + esc(A.n) + "</b><small>" + esc(A.s) + "</small>" + TREE[a].map(function (p) { return '<a href="/?f=' + p[0] + '">' + esc(NAMES[p[0]]) + "</a>"; }).join("") + "</div>"; }).join("") + "</div>";
    if (k === "azioni") return '<div class="pls-tool-acts">' + AB.map(function (g) { return '<div class="pls-attr pls-attr-' + g[0] + '"><header><b>' + g[1] + "</b></header>" + g[2].map(function (a) { return '<div class="pls-action"><span>' + a[1] + "</span></div>"; }).join("") + "</div>"; }).join("") + "</div>";
    if (k === "esiti") return '<div class="pls-tool-esiti">' + [["66", "Critico", "Due 6 o più: ci riesci, e meglio del previsto.", "crit"], ["6", "Successo pieno", "Fai quello che volevi, senza prezzi.", "ok"], ["4–5", "Successo con un prezzo", "Ci riesci, ma arriva una conseguenza.", "mid"], ["1–3", "Le cose vanno storte", "Arriva la conseguenza, e non ottieni quello che volevi.", "ko"]].map(function (e) { return '<div class="pls-es is-' + e[3] + '"><b>' + e[0] + "</b><strong>" + e[1] + "</strong><p>" + e[2] + "</p></div>"; }).join("") + "</div>";
    if (k === "orologi" || k === "minacce") return '<div class="pls-clocks pls-tool-clocks" data-pls-clocks><p class="pls-empty">Si leggono gli orologi…</p></div>';
    if (k === "griglia" || k === "powergrid") return '<div class="pls-tool-grid">' + GRID.map(function (g) { return "<div><b>" + g[1] + "</b><span>1–7</span></div>"; }).join("") + "</div>";
    return "";
  }
  function chapter(cell, post) {
    /* i riquadri [code] di ForumFree tornano testo, per diventare modelli con il tasto Copia */
    qa(".code", cell).forEach(function (c) {
      if (/code_top/.test(c.className)) return;
      var t = unHtml(c.innerHTML), top = c.previousElementSibling;
      if (top && /code_top/.test(top.className)) top.parentNode.removeChild(top);
      c.parentNode.replaceChild(d.createTextNode("\n[code]\n" + t + "\n[/code]\n"), c);
    });
    qa(".code_top", cell).forEach(function (x) { x.parentNode.removeChild(x); });
    var raw = unHtml(cell.innerHTML.replace(/<(\/?)(?:b|strong)>/gi, "[$1b]").replace(/<(\/?)(?:i|em)>/gi, "[$1i]")).replace(/#capitolo/gi, "");
    var secs = chapParse(raw);
    renderChap(cell, post, secs);
  }
  /* il testo di un capitolo diventa sezioni: titoli in grassetto, elenchi, definizioni, note, codice, strumenti {{...}} */
  function chapParse(raw) {
    var blocks = raw.replace(/\r/g, "").split("\n"), secs = [], cur = { id: "intro", t: "", html: [] }, buf = [], defs = [];
    function flushP() { if (buf.length) { cur.html.push("<p>" + bb(buf.join("\n")) + "</p>"); buf = []; } }
    function flushD() { if (defs.length) { cur.html.push('<div class="pls-defs">' + defs.join("") + "</div>"); defs = []; } }
    var code = null;
    blocks.forEach(function (ln) {
      if (code) {
        if (/^\s*\[\/code\]\s*$/i.test(ln)) { cur.html.push('<div class="pls-code"><button type="button" class="pls-code-cp" data-pls-copy>' + ico("scroll", 14) + 'Copia</button><pre>' + esc(code.join("\n").replace(/^\n+|\n+$/g, "")) + "</pre></div>"); code = null; }
        else code.push(ln);
        return;
      }
      if (/^\s*\[code\]\s*$/i.test(ln)) { flushP(); flushD(); code = []; return; }
      var h = ln.match(/^\s*\[b\]\s*([^\[\]]{2,60}?)\s*\[\/b\]\s*:?\s*$/i);
      var tool = ln.match(/^\s*\{\{\s*([a-zà-ù]+)\s*\}\}\s*$/i);
      var df = ln.match(/^\s*[-–•]\s*\[b\]([^\[\]]{1,60})\[\/b\]\s*[:–—-]?\s*(.*)$/i);
      var li = ln.match(/^\s*[-–•]\s+(.*)$/);
      var nt = ln.match(/^\s*(?:>|&gt;)\s?(.*)$/);
      if (h) { flushP(); flushD(); if (cur.t || cur.html.length) secs.push(cur); cur = { id: slug(h[1]) || "s" + secs.length, t: h[1].trim(), html: [] }; return; }
      if (tool) { flushP(); flushD(); cur.html.push(chapTool(tool[1])); return; }
      if (df) { flushP(); defs.push('<div class="pls-def"><b>' + bb(df[1]) + "</b><span>" + bb(df[2]) + "</span></div>"); return; }
      if (li) { flushP(); flushD(); var last = cur.html[cur.html.length - 1]; var item = "<li>" + bb(li[1]) + "</li>"; if (last && /^<ul class="pls-ul">/.test(last)) cur.html[cur.html.length - 1] = last.replace(/<\/ul>$/, item + "</ul>"); else cur.html.push('<ul class="pls-ul">' + item + "</ul>"); return; }
      if (nt) { flushP(); flushD(); cur.html.push('<aside class="pls-note">' + ico("flame", 15) + "<p>" + bb(nt[1]) + "</p></aside>"); return; }
      if (!ln.trim()) { flushP(); flushD(); return; }
      flushD();
      buf.push(ln);
    });
    flushP(); flushD();
    if (cur.t || cur.html.length) secs.push(cur);
    return secs;
  }
  I.chapParse = chapParse;
  function renderChap(cell, post, secs) {
    var desc = txt(q(".topic .mback .mdesc") || q(".topic .mback_center .desc")), no = chapNo(desc);
    var sub = desc.replace(/^\s*capitolo\s+[ivxlc\d]+\s*[·:.\-–—]?\s*/i, "");
    var titled = secs.filter(function (s) { return s.t; });
    var art = el("article", "pls-chap");
    art.innerHTML = '<header class="pls-chap-h">' + I.ECG + '<small class="pls-kicker">' + (no ? "Capitolo " + roman(no) : fid() === S.bachecaMissioni ? "Bacheca delle Allerte" : "Il Manuale") + "</small><h2>" + esc(topicTitle()) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + stole("pls-chap-stole") + "</header>" +
      '<div class="pls-chap-g">' + (titled.length > 1 ? '<nav class="pls-chap-toc" aria-label="In questo capitolo"><small class="pls-kicker">In questo capitolo</small>' + titled.map(function (s, i) { return '<a href="#cp-' + s.id + '"><i>' + (i + 1) + "</i>" + esc(s.t) + "</a>"; }).join("") + "</nav>" : "") +
      '<div class="pls-chap-body">' + secs.map(function (s) { return '<section class="pls-chap-s" id="cp-' + s.id + '">' + (s.t ? "<h3>" + esc(s.t) + "</h3>" : "") + s.html.join("") + "</section>"; }).join("") + "</div></div>" +
      '<nav class="pls-chap-nav" data-pls-chapnav></nav>';
    var edit = "";
    if (isStaff() && post) { var ed = q('a[href*="CODE=08"]', post); if (ed) edit = '<a class="pls-cp-edit" href="' + esc(ed.getAttribute("href")) + '">' + ico("quill", 13) + " Modifica il capitolo</a>"; }
    cell.innerHTML = "";
    if (edit) cell.insertAdjacentHTML("beforeend", '<div class="pls-cp-crumbs"><nav class="pls-crumbs"><a href="/?pag=manuale">Il Manuale</a></nav>' + edit + "</div>");
    cell.appendChild(art);
    d.body.classList.add("pls-chap-page");
    chapters().then(function (l) {
      var i = -1, t = tid();
      l.forEach(function (c, k) { if (c.t === t) i = k; });
      var nav = q("[data-pls-chapnav]", art);
      if (i < 0 || !nav) return;
      var p = l[i - 1], n = l[i + 1];
      nav.innerHTML = (p ? '<a class="is-prev" href="/?t=' + p.t + '"><small>' + ico("arrow", 13) + " Capitolo " + roman(p.no) + "</small><b>" + esc(p.title) + "</b></a>" : "<span></span>") +
        '<a class="is-up" href="/?pag=manuale">' + ico("book", 16) + "Tutti i capitoli</a>" +
        (n ? '<a class="is-next" href="/?t=' + n.t + '"><small>Capitolo ' + roman(n.no) + " " + ico("arrow", 13) + "</small><b>" + esc(n.title) + "</b></a>" : "<span></span>");
    });
  }

  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pls-copy]");
    if (!b) return;
    var pre = b.parentNode.querySelector("pre"), txt0 = pre ? pre.textContent : "";
    var done = function () { var o = b.innerHTML; b.innerHTML = ico("seal", 14) + "Copiato"; setTimeout(function () { b.innerHTML = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt0).then(done, function () {});
    else { var ta = el("textarea"); ta.value = txt0; d.body.appendChild(ta); ta.select(); try { d.execCommand("copy"); done(); } catch (er) {} ta.remove(); }
  });

  /* ---------- i tiri, Forged in the Dark ----------
     [tira 3d Studiare rischiosa]   azione: un d6 per punto, conta il piu' alto
     [tira 0d Combattere disperata] con zero punti si tirano due dadi e conta il piu' basso
     [resisti 2d Corpo]             resistenza: lo stress e' 6 meno il dado piu' alto
     [fortuna 2d]  [ingaggio 2d]    fortuna e ingaggio della missione
     [orologio 3/6 Le guardie]      un orologio con 3 spicchi pieni su 6
     Il risultato dipende dal numero del messaggio: e' uguale per tutti e modificare il testo non lo cambia. */
  var ROLL = /\[\s*(?:(tira|resisti|fortuna|ingaggio)\s+(\d)\s*d(?:6)?(?![a-z0-9])([^\]]{0,60})|orologio\s+(\d{1,2})\s*\/\s*(\d{1,2})([^\]]{0,60}))\]/gi;
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6d2b79f5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var POS = { controllata: "controllata", rischiosa: "rischiosa", disperata: "disperata" }, EFF = { nullo: 1, limitato: 1, standard: 1, grande: 1, eccezionale: 1 };
  var HINT = {
    controllata: { mid: "ci riesci, con un piccolo prezzo", ko: "non ci riesci: puoi riprovare in un altro modo" },
    rischiosa: { mid: "ci riesci, ma arriva una conseguenza", ko: "le cose vanno storte" },
    disperata: { mid: "ci riesci, a caro prezzo", ko: "le cose vanno molto male" }
  };
  function roll(m, seed) {
    var kind = m[1].toLowerCase(), n = Math.max(0, Math.min(9, +m[2])), zero = n === 0, k = zero ? 2 : n, r = rng(seed), faces = [];
    for (var i = 0; i < k; i++) faces.push(1 + Math.floor(r() * 6));
    var top = zero ? Math.min.apply(null, faces) : Math.max.apply(null, faces), keep = faces.indexOf(top);
    var sixes = faces.filter(function (f) { return f === 6; }).length, crit = !zero && sixes >= 2;
    var words = String(m[3] || "").trim().split(/\s+/).filter(Boolean), pos = "", eff = "", lab = [];
    words.forEach(function (w) { var f = fold(w); if (POS[f] && !pos) pos = POS[f]; else if (EFF[f] && !eff) eff = f; else lab.push(w); });
    var lv = crit ? "crit" : top === 6 ? "ok" : top >= 4 ? "mid" : "ko", out = "", hint = "";
    if (kind === "resisti") {
      var st = crit ? -1 : 6 - top;
      out = crit ? "Critico: recuperi 1 stress" : st === 0 ? "Resisti senza fatica" : "Resisti: " + st + " stress";
      lv = crit ? "crit" : st <= 1 ? "ok" : st <= 3 ? "mid" : "ko";
    } else if (kind === "ingaggio") {
      out = crit ? "Critico: si parte in vantaggio" : top === 6 ? "Si parte da posizione controllata" : top >= 4 ? "Si parte da posizione rischiosa" : "Si parte da posizione disperata";
    } else if (kind === "fortuna") {
      out = crit ? "Critico: effetto eccezionale" : top === 6 ? "Buono: effetto pieno" : top >= 4 ? "Così così: effetto limitato" : "Male: effetto scarso o nullo";
    } else {
      out = crit ? "Critico" : top === 6 ? "Successo pieno" : top >= 4 ? "Successo con un prezzo" : "Fallimento";
      if ((lv === "mid" || lv === "ko") && HINT[pos || "rischiosa"]) hint = HINT[pos || "rischiosa"][lv];
      if (crit) hint = "ci riesci, e meglio del previsto";
    }
    return { kind: kind, n: n, zero: zero, faces: faces, keep: keep, top: top, lv: lv, out: out, hint: hint, pos: pos, eff: eff, what: lab.join(" ") };
  }
  function clockSvg(a, b) {
    b = Math.max(2, Math.min(12, b)); a = Math.max(0, Math.min(b, a));
    var o = "";
    for (var i = 0; i < b; i++) {
      var a0 = (i / b) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / b) * Math.PI * 2 - Math.PI / 2;
      o += '<path class="' + (i < a ? "on" : "") + '" d="M0 0L' + (Math.cos(a0) * 10).toFixed(2) + " " + (Math.sin(a0) * 10).toFixed(2) + "A10 10 0 0 1 " + (Math.cos(a1) * 10).toFixed(2) + " " + (Math.sin(a1) * 10).toFixed(2) + 'Z"/>';
    }
    return '<svg class="pls-clock-svg" viewBox="-11 -11 22 22" aria-hidden="true">' + o + "</svg>";
  }
  var KINDS = { tira: "Tiro", resisti: "Resistenza", fortuna: "Fortuna", ingaggio: "Ingaggio" };
  function rolls() {
    if (d.body.id !== "topic" && d.body.id !== "send") return;
    qa("li.post").forEach(function (li) {
      if (li.getAttribute("data-pls-dice")) return;
      var pid = String(li.id || "").replace(/[^0-9]/g, "");
      var w = d.createTreeWalker(li, NodeFilter.SHOW_TEXT), nodes = [], t;
      while ((t = w.nextNode())) if (/\[\s*(tira|resisti|fortuna|ingaggio|orologio)\s/i.test(t.nodeValue) && !(t.parentNode.closest && t.parentNode.closest("textarea, .pls-ds-raw, pre"))) nodes.push(t);
      li.setAttribute("data-pls-dice", "1");
      if (!nodes.length) return;
      var k = 0;
      nodes.forEach(function (tn) {
        var s = tn.nodeValue, frag = d.createDocumentFragment(), last = 0, m;
        ROLL.lastIndex = 0;
        while ((m = ROLL.exec(s))) {
          frag.appendChild(d.createTextNode(s.slice(last, m.index)));
          var span = d.createElement("span");
          if (m[4] != null) {
            var ca = +m[4], cb = +m[5];
            span.className = "pls-clock" + (ca >= cb ? " is-full" : "");
            span.title = "Orologio: " + ca + " spicchi su " + cb;
            span.innerHTML = clockSvg(ca, cb) + "<b>" + esc(String(m[6] || "").trim() || "Orologio") + "</b><small>" + Math.min(ca, cb) + "/" + cb + (ca >= cb ? " · pieno" : "") + "</small>";
          } else if (!pid) {
            span.className = "pls-roll is-wait";
            span.innerHTML = '<i class="pls-die">?</i><b>' + esc(m[0].replace(/^\[\s*|\s*\]$/g, "")) + "</b><em>i dadi si tirano quando il messaggio è inviato</em>";
          } else {
            var R = roll(m, "pulse:" + pid + ":" + k++);
            span.className = "pls-roll is-" + R.lv + " k-" + R.kind;
            span.title = "Tiro legato al messaggio n. " + pid + ": è uguale per tutti e non cambia.";
            span.innerHTML = '<span class="pls-dice">' + R.faces.map(function (f, i) { return '<i class="pls-die' + (i === R.keep ? " is-keep" : "") + (f === 6 ? " is-six" : "") + '">' + f + "</i>"; }).join("") + "</span>" +
              '<span class="pls-roll-t"><small>' + KINDS[R.kind] + (R.zero ? " · zero dadi" : " · " + R.n + "d") + (R.pos ? " · " + R.pos : "") + (R.eff ? " · effetto " + R.eff : "") + "</small>" + (R.what ? "<u>" + esc(R.what) + "</u>" : "") + "<strong>" + esc(R.out) + "</strong>" + (R.hint ? "<em>" + esc(R.hint) + "</em>" : "") + "</span>";
          }
          frag.appendChild(span);
          last = ROLL.lastIndex;
        }
        frag.appendChild(d.createTextNode(s.slice(last)));
        tn.parentNode.replaceChild(frag, tn);
      });
    });
  }

  /* ---------- il glossario: le parole del gioco si accendono al passaggio ---------- */
  var OTR = null, OTM = {};
  function oldTongue() {
    if (d.body.id !== "topic") return;
    needData().then(function (D) {
      var list = D.glossario || [];
      if (!list.length) return;
      if (!OTR) {
        list.forEach(function (e) { OTM[e[0].toLowerCase().replace(/’/g, "'")] = e[1]; });
        OTR = new RegExp("(^|[^\\wÀ-ÿ'’])(" + list.map(function (e) { return e[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]"); }).sort(function (a, b) { return b.length - a.length; }).join("|") + ")(?![\\wÀ-ÿ'’])", "i");
      }
      qa("li.post .pls-prose, li.post .pls-chap-body, li.post .pls-ds2-prose").forEach(function (root) {
        if (root.getAttribute("data-ot")) return;
        root.setAttribute("data-ot", "1");
        var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, nodes = [];
        while ((t = w.nextNode())) if (OTR.test(t.nodeValue) && !(t.parentNode.closest && t.parentNode.closest("a, abbr, h2, h3, h4, button, .pls-roll"))) nodes.push(t);
        nodes.forEach(function (tn) {
          var s = tn.nodeValue, frag = d.createDocumentFragment(), m, guard = 0;
          while ((m = s.match(OTR)) && guard++ < 20) {
            var i = m.index + m[1].length;
            frag.appendChild(d.createTextNode(s.slice(0, i)));
            var ab = d.createElement("abbr");
            ab.className = "pls-ot";
            ab.title =  (OTM[m[2].toLowerCase().replace(/’/g, "'")] || "");
            ab.textContent = m[2];
            frag.appendChild(ab);
            s = s.slice(i + m[2].length);
          }
          frag.appendChild(d.createTextNode(s));
          tn.parentNode.replaceChild(frag, tn);
        });
      });
    });
  }

  /* ---------- le scritte giganti in filigrana dietro i titoli di sezione ---------- */
  function ghosts() {
    var run = function () { qa(".pls-sec-h").forEach(function (h) { if (h.hasAttribute("data-ghost")) return; var t = q("h2", h); if (t && txt(t)) h.setAttribute("data-ghost", txt(t)); }); };
    run(); setTimeout(run, 1200); setTimeout(run, 4000);
  }

  /* =====================================================================
     The Pulse v2: una barra sola, la redazione in prima pagina, avvistati automatici,
     bollettino, testate di sezione e discussione, post e pagine di servizio come il prototipo
     ===================================================================== */
  function barH() { var n = q("#pls-mast .pls-nav"); return n ? n.getBoundingClientRect().height : 58; }

  /* ---------- la barra di ForumFree dentro quella di The Pulse, come icone ---------- */
  function v2Bar() {
    var slot = q("#pls-mast [data-pls-fbar]"), mw = q(".menuwrap");
    if (!slot || !mw || slot.contains(mw)) return;
    var wrap = mw.parentNode;
    qa(".pls-mb-date, .pls-mb-find", mw).forEach(function (x) { x.parentNode.removeChild(x); });
    var ul = q(":scope > ul.left", mw) || q(":scope > ul", mw);
    if (ul && !q(".pls-mb-search", ul)) {
      var li = el("li", "menu pls-mb-i pls-mb-search", '<a href="#" data-x="find" title="Cerca: personaggi, poteri, zone"><span class="pls-mb-ico">' + ico("search", 16) + '</span><span class="pls-mb-lab">Cerca</span></a>');
      ul.insertBefore(li, ul.firstChild);
    }
    qa("li.menu > a", mw).forEach(function (a) { if (!a.title) a.title = txt(q(".pls-mb-lab", a) || a); });
    /* l'account: un'icona come le altre, niente avatar e niente nome */
    var me = q("li.pls-mb-me", mw), ma = me && q(":scope > a", me);
    if (ma && !q(".pls-mb-ico", ma)) {
      ma.setAttribute("data-pls-nick", txt(q(".nick", ma) || ma).trim());
      var keep = el("span", "pls-mb-orig");
      while (ma.firstChild) keep.appendChild(ma.firstChild);
      ma.innerHTML = '<span class="pls-mb-ico">' + ico("user", 17) + '</span><span class="pls-mb-lab">Il mio account</span>';
      ma.appendChild(keep);
      ma.title = "Il mio account";
      me.classList.add("pls-mb-i");
    }
    slot.appendChild(mw);
    popMenus(mw);
    if (wrap && wrap !== d.body) wrap.classList.add("pls-ff-gone");
    H.classList.add("pls-onebar");
  }

  /* ---------- i menu della barra si aprono con un clic, in una finestra ---------- */
  var PNAME = { account: "Il mio account", msg: "La posta", disc: "Discussioni", admin: "Pannello", mod: "Moderazione", users: "Iscritti", more: "Altro" };
  var PKICK = { account: "Il tuo fascicolo", msg: "Messaggi privati", disc: "Il forum", admin: "Staff", mod: "Staff", users: "Chi gioca", more: "ForumFree" };
  var PKI = { account: "user", msg: "mail", disc: "chat", admin: "gear", mod: "shield", users: "users", more: "list" };
  var PW = [
    [/esci|logout/, "out"], [/password/, "key"], [/avatar|album|logo|immagin|emotic/, "img"], [/upload/, "upl"],
    [/firma|modifica (profilo|titolo|nome)|modifica$/, "pen"], [/profilo|utente|convalida|account/, "user"],
    [/impostaz|opzion|colori|skin|codice|script|grafica|tabs|men[uù]|sito/, "gear"], [/email|newsletter|lettera|posta|messagg|invia|rubrica|messenger/, "mail"],
    [/notific|segui/, "bell"], [/attive|popolari|lette di piu|piu lette/, "fire"], [/cartell|archivi/, "folder"], [/chiudi|apri discus|blocca|coda/, "lock"],
    [/rilievo|annuncio|importante/, "pin"], [/spost|trasferisc|unisci|dividi/, "arrow"], [/elimin|cancell|ban\b/, "trash"],
    [/gruppi|staff|utenti|membri|livelli|iscritti/, "users"], [/cerca|search/, "search"], [/online/, "eye"], [/preferit|top /, "star"],
    [/forumfree|crea il tuo|mobile|app|blog|forum/, "globe"], [/segna tutto|approva/, "check"], [/discussion|post|iscrizion|sezion|cronologia/, "scroll"],
    [/pagine|wiki|guida|aiuto|categorie|regolam/, "book"], [/note|blocco|appunti/, "quill"], [/statistic|registro/, "list"]
  ];
  function pico(label) {
    var f = fold(label);
    for (var i = 0; i < PW.length; i++) if (PW[i][0].test(f)) return ico(PW[i][1], 16);
    return ico("pulse", 16);
  }
  var POP = null, PLAST = null;
  function closePop() {
    if (!POP) return;
    var p = POP;
    p.classList.remove("is-open");
    H.classList.remove("pls-pop-on");
    setTimeout(function () { if (p.parentNode && !p.classList.contains("is-open")) p.parentNode.removeChild(p); }, 240);
    POP = null;
    if (PLAST && PLAST.focus) PLAST.focus({ preventScroll: true });
  }
  function popKind(li) {
    var a = q(":scope > a", li);
    if (!a) return "";
    if (li.classList.contains("pls-mb-me")) return "account";
    var t = fold((a.getAttribute("title") || "") + " " + txt(q(".pls-mb-lab", a) || a));
    if (/posta|messenger/.test(t)) return "msg";
    if (/pannello|amministraz/.test(t)) return "admin";
    if (/moderaz/.test(t)) return "mod";
    if (/discussioni/.test(t)) return "disc";
    if (/iscritti|utenti/.test(t)) return "users";
    if (/altro/.test(t)) return "more";
    return "";
  }
  function openPop(li, kind, trigger) {
    closePop();
    var ul = q(":scope > ul", li), top = q(":scope > a", li);
    if (!ul) return;
    var groups = [{ h: "", items: [] }], links = [];
    function add(a, label) {
      links.push(a);
      var href = a.getAttribute("href") || "#";
      groups[groups.length - 1].items.push('<a class="pls-pop-i" href="' + esc(/^javascript:/i.test(href) ? "#" : href) + '"' + (a.target ? ' target="' + esc(a.target) + '" rel="noopener"' : "") +
        ' data-i="' + (links.length - 1) + '"><i>' + pico(label) + "</i><span>" + esc(label) + "</span></a>");
    }
    var th = top && (top.getAttribute("href") || "");
    if (th && !/^(#|javascript:)/i.test(th) && (kind === "account" || kind === "msg")) add(top, kind === "account" ? "Il mio profilo" : "Apri la posta");
    qa(":scope > li", ul).forEach(function (x) {
      if (x.classList.contains("pls-mb-hide")) return;
      var sub = q(":scope > ul", x), a = q(":scope > a", x), label = txt(a || x).trim().replace(/\s+/g, " ");
      if (sub) {
        groups.push({ h: label, items: [] });
        qa("a", sub).forEach(function (s2) { var tx = txt(s2).trim(); if (tx) add(s2, tx); });
        groups.push({ h: "", items: [] });
        return;
      }
      if (a && label) { add(a, label); return; }
      if (label) groups.push({ h: label, items: [] });
      else if (groups[groups.length - 1].items.length) groups.push({ h: "", items: [] });
    });
    var nick = kind === "account" && top ? top.getAttribute("data-pls-nick") || "" : "";
    var h = '<div class="pls-pop-bg" data-x="1"></div><div class="pls-pop-card" role="dialog" aria-modal="true" aria-labelledby="pls-pop-t">' +
      '<header class="pls-pop-h"><span class="pls-pop-ico">' + ico(PKI[kind] || "pulse", 20) + '</span><div class="pls-pop-tt"><small><i class="pls-dot"></i>The Pulse · ' + esc(PKICK[kind] || "") + '</small><h2 id="pls-pop-t">' + esc(nick || PNAME[kind] || "") + "</h2>" +
      (kind === "account" ? '<p data-pls-pop-pg></p>' : "") + '</div><button type="button" class="pls-pop-x" data-x="1" aria-label="Chiudi">' + ico("x", 16) + '</button></header><div class="pls-pop-body">';
    groups.forEach(function (g) { if (g.items.length) h += '<section class="pls-pop-g">' + (g.h ? "<h3>" + esc(g.h) + "</h3>" : "") + '<div class="pls-pop-grid">' + g.items.join("") + "</div></section>"; });
    h += '</div><footer class="pls-pop-f"><span>Esc per chiudere</span><span data-pls-ts>' + esc(I.nyTime(true)) + " EST</span></footer></div>";
    var p = el("div", "pls-pop pls-pop-" + kind, h);
    d.body.appendChild(p);
    POP = p;
    PLAST = trigger;
    H.classList.add("pls-pop-on");
    if (kind === "account") I.d.mine().then(function (l) { var x = q("[data-pls-pop-pg]", p); if (x && l.length) x.innerHTML = l.length === 1 ? "Gioca come <b>" + esc(l[0].nome) + "</b>" : "Gioca con <b>" + l.length + "</b> personaggi"; }).catch(function () {});
    p.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { e.preventDefault(); closePop(); return; }
      var it = e.target.closest(".pls-pop-i");
      if (!it) return;
      var orig = links[+it.getAttribute("data-i")];
      if (!orig) return;
      var hr = orig.getAttribute("href") || "", special = !hr || /^(#|javascript:)/i.test(hr) || orig.getAttribute("onclick");
      if (special) { e.preventDefault(); closePop(); setTimeout(function () { orig.click(); }, 30); }
    });
    requestAnimationFrame(function () { p.classList.add("is-open"); var f = q(".pls-pop-i", p); if (f) f.focus({ preventScroll: true }); });
  }
  function popMenus(mw) {
    qa("li.menu", mw).forEach(function (li) {
      if (li.getAttribute("data-pls-pop")) return;
      var kind = popKind(li), top = q(":scope > a", li);
      if (!kind || !top || !q(":scope > ul", li)) return;
      li.setAttribute("data-pls-pop", kind);
      li.classList.add("pls-mb-pop");
      top.setAttribute("aria-haspopup", "dialog");
      top.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); openPop(li, kind, top); }, true);
    });
  }
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  /* ---------- prima pagina: la redazione, prima di scendere in strada ---------- */
  var OFF8 = [
    [S.bacheca, "Staff", "r", "Comunicati, novità e i turni di città del lunedì."],
    [S.presentazioni, "Benvenuti", "y", "Appena arrivati a New York? Presentatevi qui."],
    [S.manuale, "Da leggere", "r", "Ambientazione, regolamento e il sistema Doppia Vita."],
    [S.schedario, "Fascicoli", "y", "Il registro delle schede: in revisione, approvate, risorse."],
    [S.prestavolti, "Canon", "v", "I personaggi già presi e i prestavolto in uso."],
    [S.cercasi, "Legami", "v", "Alleati, nemici, amori e vecchi debiti da trovare."],
    [S.chiacchiere, "Off topic", "w", "Fuori dal personaggio, davanti a un caffè. Con giochi e contest."],
    [S.concluse, "Archivio", "w", "Le scene e i casi chiusi, in ordine di data."]
  ];
  function offCard(o, i) {
    var f = o[0], info = secInfo(f), li = q(".board li#f" + f), subs = li ? qa(".subs dd a", li) : [], off = OFF[f] || [], u = srcOf(off[0], 700);
    var name = NAMES[f] || (li ? txt(q("h3 a", li)) : ""), href = f === S.manuale ? "/?pag=manuale" : "/?f=" + f;
    if (f === S.manuale) subs = [];
    return '<article class="pls-oc is-' + o[2] + (info.unread ? " is-new" : "") + '"><a class="pls-oc-ph" href="' + href + '" tabindex="-1">' + (u ? '<img src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' : "") +
      '<span class="pls-oc-n">' + String(i + 1).padStart(2, "0") + '</span><span class="pls-oc-tag">' + esc(o[1]) + "</span>" + (info.unread ? '<span class="pls-oc-new">Novità</span>' : "") + "</a>" +
      '<div class="pls-oc-b"><h3><a href="' + href + '">' + esc(name) + "</a></h3><p>" + esc(o[3]) + "</p>" +
      (subs.length ? '<div class="pls-oc-subs">' + subs.map(function (a) { return '<a href="' + esc(a.getAttribute("href")) + '">' + esc(txt(a)) + "</a>"; }).join("") + "</div>" : "") +
      '<footer><span class="pls-oc-cnt"><b>' + nInt(info.tp) + "</b> disc. · <b>" + nInt(info.rp) + "</b> risp.</span>" +
      (info.where ? '<a class="pls-oc-last" href="' + esc(info.href) + '"><b>' + esc(info.where) + "</b><small>" + esc([info.who, info.when].filter(Boolean).join(" · ")) + "</small></a>" : '<span class="pls-oc-last is-empty"><small>Ancora vuota: la prima la apri tu.</small></span>') +
      "</footer></div></article>";
  }
  function homeOff() {
    var s = el("section", "pls-psec pls-off pls-screen");
    s.id = "pls-redazione";
    s.innerHTML = secH("01", "Prima di uscire", "passa in redazione", "Regole, fascicoli, presentazioni e comunicati: tutto quello che serve prima della prima scena. Otto porte, e dietro ognuna qualcuno che risponde.") +
      '<div class="pls-off-news"><div class="pls-off-nh"><span><i class="pls-dot"></i>Il notiziario della redazione</span><a href="/?f=' + S.bacheca + '">Tutti i comunicati →</a></div><div class="pls-off-nl"><p class="pls-empty">Si leggono i comunicati…</p></div></div>' +
      '<div class="pls-off-g">' + OFF8.map(offCard).join("") + "</div>";
    var nl = q(".pls-off-nl", s);
    api("/api.php?f=" + S.bacheca).then(function (j) {
      var th = (j.threads || []).map(function (t) { var i = t.info || {}, st = i.start || {}; return { t: t.id, title: unHtml(t.title || ""), desc: unHtml(t.desc || ""), by: st.name || "", at: Date.parse(st.date) || 0 }; })
        .sort(function (a, b) { return b.at - a.at; }).slice(0, 3);
      if (!th.length) { nl.innerHTML = '<p class="pls-empty">Nessun comunicato, per ora. Quando lo staff scrive, lo trovate qui.</p>'; return; }
      nl.innerHTML = th.map(function (x) {
        var dd = new Date(x.at);
        return '<a class="pls-nw" href="/?t=' + x.t + '"><span class="pls-nw-d"><b>' + String(dd.getDate()).padStart(2, "0") + "</b><small>" + MESI[dd.getMonth()].slice(0, 3) + "</small></span><span><b>" + esc(x.title) + "</b><small>" + esc(x.desc || (x.by ? "Scritto da " + x.by : "")) + "</small></span></a>";
      }).join("");
    }).catch(function () { nl.innerHTML = '<p class="pls-empty">Il notiziario non risponde. Riprovate tra poco.</p>'; });
    return s;
  }
  /* chi si e' visto nelle zone di gioco: personaggi, dal [pg:] dei post o dall'account */
  function nyAt(t) {
    if (!t) return "";
    try {
      var o = { timeZone: "America/New_York" }, dd = new Date(t), now = new Date();
      var day = function (x) { return x.toLocaleDateString("it-IT", o); };
      var hm = dd.toLocaleTimeString("it-IT", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit" });
      if (day(dd) === day(now)) return hm;
      if (day(dd) === day(new Date(now - 864e5))) return "ieri, " + hm;
      return dd.toLocaleDateString("it-IT", { timeZone: "America/New_York", day: "numeric", month: "short" });
    } catch (e) { return ""; }
  }
  function seenIn(tp) {
    return api("/api.php?t=" + tp.t).then(function (j) {
      var pages = (j.info && j.info.pages) || 1;
      if (pages < 2) return j.messages || [];
      return api("/api.php?t=" + tp.t + "&st=" + (pages - 1) * 30).then(function (k) { return (j.messages || []).concat(k.messages || []); });
    }).then(function (msgs) {
      var z = NAMES[tp.f] || "";
      return msgs.map(function (m) {
        var at = Date.parse(m.info && m.info.date) || 0, c = String(m.content || "").match(/\[pg[:=](\d{5,12})\]/i);
        return { pg: c ? c[1] : "", uid: String((m.user || {}).id || ""), at: at, z: z, href: "/?t=" + tp.t + (m.id ? "#entry" + m.id : "") };
      });
    }).catch(function () { return []; });
  }
  function seenFeed() {
    var hit = ls("seen2");
    var get = hit && hit.list && Date.now() - hit.at < 5 * 60e3 ? Promise.resolve(hit.list) : xGameTopics().then(function (tps) {
      tps = tps.filter(function (tp) { return tp.last && tp.f !== S.bachecaMissioni; }).sort(function (a, b) { return b.last - a.last; });
      var day = tps.filter(function (tp) { return Date.now() - tp.last < 864e5; });
      return xPool((day.length ? day : tps).slice(0, 6), 3, seenIn).then(function (res) {
        var out = [];
        res.forEach(function (a) { if (a) out = out.concat(a); });
        out.sort(function (a, b) { return b.at - a.at; });
        ls("seen2", { at: Date.now(), list: out.slice(0, 80) });
        return out;
      });
    });
    return Promise.all([get, I.d.chars()]).then(function (r) {
      var byT = {}, byMid = {}, out = [];
      r[1].forEach(function (c) { byT[c.t] = c; if ((c.status === "approvata" || c.status === "png") && c.mid && !byMid[c.mid]) byMid[c.mid] = c; });
      r[0].forEach(function (x) {
        var c = x.pg ? byT[x.pg] : byMid[x.uid];
        if (c) out.push({ c: c, z: x.z, at: x.at, href: x.href, seen: x.z + (x.at ? ", " + nyAt(x.at) : "") });
      });
      return out;
    });
  }
  /* la prima schermata scorre da sola fino al resto del sito */
  function homeScroll(wrap) {
    var hero = q(".pls-hero2", wrap);
    if (!hero) return;
    var target = function () { return hero.nextElementSibling || q("#pls-redazione", wrap); };
    var busy = false;
    var go = function () {
      var n = target();
      if (!n) return;
      busy = true;
      scrollTo({ top: n.getBoundingClientRect().top + scrollY - barH(), behavior: "smooth" });
      setTimeout(function () { busy = false; }, 900);
    };
    var cue = q("[data-pls-cue]", hero);
    if (cue) cue.addEventListener("click", go);
    var onHero = function () { var r = hero.getBoundingClientRect(); return r.top > -40 && scrollY < r.height * 0.3; };
    addEventListener("wheel", function (e) {
      if (busy) { if (e.deltaY > 0) e.preventDefault(); return; }
      if (e.deltaY <= 4 || e.ctrlKey || !onHero()) return;
      e.preventDefault();
      go();
    }, { passive: false });
    addEventListener("keydown", function (e) {
      var t = e.target;
      if (t && (/^(input|textarea|select|button)$/i.test(t.tagName) || t.isContentEditable)) return;
      if (!/^(PageDown|ArrowDown| )$/.test(e.key) || !onHero()) return;
      e.preventDefault();
      go();
    });
    var y0 = null;
    addEventListener("touchstart", function (e) { y0 = onHero() ? e.touches[0].clientY : null; }, { passive: true });
    addEventListener("touchend", function (e) { if (y0 != null && y0 - e.changedTouches[0].clientY > 40) go(); y0 = null; }, { passive: true });
  }
  /* il bollettino: pochi numeri, in fondo alla prima pagina */
  function v2Bul() {
    if (d.body.id !== "board" || q(".pls-bul2")) return;
    var home = q(".pls-home");
    if (!home) return;
    var n = statGrab(), bot = q("li.skin_tbl.bottom"), st = bot ? txt(q(".zz", bot) || bot) : "", rec = st.match(/stato di\s*(\d+)\s*il\s*([\d/]+)/i), t = icDate();
    var s = el("section", "pls-bul2");
    s.innerHTML = '<div class="pls-bul2-h"><span class="pls-psh-n">08</span><div><b>Il bollettino</b><small>' + esc(t.n + " " + t.m + " " + t.y) + ' · <span data-pls-ts>' + esc(I.nyTime(true)) + "</span> EST</small></div></div>" +
      '<div class="pls-bul2-n"><div><b>' + esc(n.usr) + "</b><span>Iscritti</span></div><div><b>" + esc(n.msg) + "</b><span>Messaggi</span></div><div><b>" + esc(n.top) + "</b><span>Discussioni</span></div><div><b>" + esc(String(n.on || 0)) + '</b><span>Collegati ora</span></div></div>' +
      '<div class="pls-bul2-x"><div><small>Ultimo arrivato</small>' + (n.last ? '<a href="' + esc(n.last.h) + '">' + esc(n.last.n) + "</a>" : "<b>—</b>") + '</div><div><small>Ultimo fascicolo approvato</small><span data-pls-lastpg><b>—</b></span></div>' +
      (rec ? "<div><small>Record di presenze</small><b>" + esc(rec[1]) + " · " + esc(rec[2]) + "</b></div>" : "") + "</div>";
    home.appendChild(s);
    I.d.chars().then(function (l) {
      var c = l.filter(function (x) { return x.status === "approvata"; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0];
      if (c) q("[data-pls-lastpg]", s).innerHTML = '<a href="/?t=' + c.t + '">' + esc(c.nome) + "</a>";
    });
  }
  /* la prima pagina senza tagboard ne' indice di ForumFree */
  function v2HomeClean() {
    if (d.body.id !== "board") return;
    var c = q(".container");
    qa("div.tag, #tagboard, .tagboard").forEach(function (t) {
      var w = t;
      while (w.parentNode && w.parentNode !== c && w.parentNode !== d.body) w = w.parentNode;
      w.classList.add("pls-tb-off");
    });
  }

  /* ---------- pulsanti di ForumFree, piccoli, dentro le testate ---------- */
  function actHtml(scope) {
    var b = q(scope + " .buttons");
    if (!b) return "";
    var out = qa("a", b).map(function (a, i) {
      var t = fold(txt(a)), lab = /rispond/.test(t) ? "Rispondi" : /sondagg/.test(t) ? "Sondaggio" : /nuov/.test(t) ? (isGame(fid()) ? "Apri una scena" : "Nuova discussione") : txt(a);
      var icn = /rispond/.test(t) ? "quill" : /sondagg/.test(t) ? "target" : "plus";
      return '<a class="pls-ab' + (i === 0 ? " is-main" : "") + '" href="' + esc(a.getAttribute("href") || "#") + '"' + (a.getAttribute("onclick") ? ' data-pls-proxy="' + i + '"' : "") + ">" + ico(icn, 13) + "<span>" + esc(lab) + "</span></a>";
    }).join("");
    d.body.classList.add("pls-acts-moved");
    return out ? '<div class="pls-abar">' + out + "</div>" : "";
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest("[data-pls-proxy]");
    if (!a) return;
    var orig = qa(".navsub.top .buttons a")[+a.getAttribute("data-pls-proxy")];
    if (orig) { e.preventDefault(); orig.click(); }
  });
  function stripHtml(cells, acts) {
    return '<div class="pls-hstrip">' + cells.filter(Boolean).map(function (c) { return "<div><span>" + c[0] + "</span><b>" + c[1] + "</b></div>"; }).join("") + (acts || "") + "</div>";
  }

  /* ---------- sezioni: testata, numeri, pulsanti, elenco ---------- */
  function v2Sec() {
    if (d.body.id !== "forum") return;
    var f = fid(), game = isGame(f), rp = 0, last = 0, lastTxt = "";
    var rows = qa(".forum ol.big_list > li").filter(function (li) { if (q("h3 a", li)) return true; li.classList.add("pls-gone"); return false; });
    rows.forEach(function (li) {
      rp += nInt(txt(q(".yy .replies em", li)) || txt(q(".yy em", li)));
      var w = q(".zz .when", li), t = w ? parseWhen(txt(w)) : 0;
      if (t > last) { last = t; lastTxt = txt(w).replace(/,.*$/, ""); }
    });
    var head = q(".pls-zwrap") || q(".pls-zh") || q(".pls-sh");
    var acts = actHtml(".navsub.top");
    if (q(".pls-zstrip")) { if (acts) q(".pls-zstrip").insertAdjacentHTML("beforeend", acts); }
    else if (head) head.insertAdjacentHTML("afterend", stripHtml([[game ? "Scene" : "Discussioni", rows.length], ["Risposte", rp], ["Ultima attività", last ? esc(ago(last)) : "—"], PARENT[f] ? ["Dentro", '<a href="/?f=' + PARENT[f] + '">' + esc(NAMES[PARENT[f]] || "") + "</a>"] : null], acts));
    var main = q(".forum");
    if (f === S.manuale && main) main.parentNode.insertBefore(el("a", "pls-moved", ico("book", 22) + '<span><small>Il Manuale ha traslocato</small><b>Ora si legge come un libro, capitolo per capitolo</b></span><i>Apri il Manuale →</i>'), main).setAttribute("href", "/?pag=manuale");
    if (!main || q(".pls-gal-host") || f === S.schedario) return;
    var list = q("ol.big_list", main);
    var hh = el("div", "pls-tl-h", "<h2>" + (game ? "Scene in corso" : f === S.bacheca ? "Comunicati" : "Discussioni") + "</h2><span>" + rows.length + (game ? (rows.length === 1 ? " scena" : " scene") : (rows.length === 1 ? " discussione" : " discussioni")) + " · " + rp + " risposte</span>");
    main.parentNode.insertBefore(hh, main);
    if (!rows.length && !q(".pls-gal-host") && f !== S.schedario) {
      var nb = q(".navsub.top .buttons a");
      var e2 = el("div", "pls-tl-empty", game ? '<p>Una nuova storia comincia con un post. Scegli il luogo, il livello e chi può entrare.</p>' : "<p>Qui non ha ancora scritto nessuno. La prima discussione la apri tu.</p>");
      if (nb) e2.insertAdjacentHTML("beforeend", '<a class="pls-bt is-red" href="' + esc(nb.getAttribute("href")) + '">' + (game ? "Apri una scena" : "Nuova discussione") + " <i>→</i></a>");
      main.parentNode.insertBefore(e2, main);
      main.classList.add("pls-tl-none");
    }
    if (rows.length) v2Rows();
    v2Subs();
    if (list && game && rows.length) {
      var nb2 = q(".navsub.top .buttons a");
      if (nb2) main.insertAdjacentHTML("afterend", '<div class="pls-tl-cta"><p>Una nuova storia comincia con un post. Scegli il luogo, il livello e chi può entrare.</p><a class="pls-bt is-red" href="' + esc(nb2.getAttribute("href")) + '">Apri una scena <i>→</i></a></div>');
    }
  }

  /* ---------- le righe delle discussioni, come le "scene in corso" del prototipo ---------- */
  function initials(n) { return String(n || "?").replace(/[^\wÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase() || "?"; }
  function v2Rows() {
    var f = fid(), main = q(".forum"), list = main && q("ol.big_list", main);
    if (!list || q(".pls-scenes") || q(".pls-gal-host") || f === S.schedario || CERCASI.indexOf(f) > -1) return;
    var game = isGame(f), z = ZONES[f], lvZ = z ? z.lv : 0;
    var lis = qa(":scope > li", list).filter(function (li) { return q("h3 a", li); });
    if (!lis.length) return;
    var box = el("div", "pls-scenes");
    lis.forEach(function (li) {
      var a = q(".bb h3 a", li), ds = q(".bb .desc", li), au = q(".xx a", li), w = q(".zz .when a", li) || q(".zz .when", li), who = q(".zz .who a", li);
      var rp = nInt(txt(q(".yy .replies em", li))), vw = nInt(txt(q(".yy .views em", li)));
      var tid = ((li.className.match(/(?:^|\s)t(\d+)/) || [])[1]) || "", pin = /(^|\s)importante(\s|$)/.test(li.className) || /pin/i.test((q(".aa img", li) || {}).alt || "");
      var isNew = /(^|\s)on(\s|$)/.test(li.className), closed = /closed|chius/i.test(li.className + " " + ((q(".aa img", li) || {}).alt || ""));
      var t = w ? parseWhen(txt(w)) : 0;
      var r = el("article", "pls-sc" + (pin ? " is-pin" : "") + (isNew ? " is-new" : "") + (closed ? " is-closed" : ""));
      if (lvZ) r.style.setProperty("--lv", LVC[lvZ]);
      r.setAttribute("data-t", tid);
      r.innerHTML = '<i class="pls-sc-bar"></i><div class="pls-sc-m"><div class="pls-sc-tags">' +
        (pin ? '<span class="pls-tag is-pin">' + ico("pin", 11) + "In evidenza</span>" : "") + (isNew ? '<span class="pls-tag is-new">Nuovi messaggi</span>' : "") + (closed ? '<span class="pls-tag">' + ico("lock", 11) + "Chiusa</span>" : "") +
        '<span class="pls-sc-lv"></span></div>' +
        '<h3><a href="' + esc(a.getAttribute("href")) + '">' + esc(txt(a)) + "</a></h3>" + (ds && txt(ds) ? "<p>" + esc(txt(ds)) + "</p>" : "") +
        '<div class="pls-sc-who"></div>' +
        '<small class="pls-sc-by">' + (au ? "Aperta da <b>" + esc(txt(au)) + "</b>" : "") + (who && rp ? " · ultimo messaggio di <b>" + esc(txt(who)) + "</b>" : "") + "</small></div>" +
        '<a class="pls-sc-rt" href="' + esc(w && w.getAttribute && w.getAttribute("href") ? w.getAttribute("href") : a.getAttribute("href")) + '" title="Vai all\'ultimo messaggio"><b>' + rp + "</b>" + (rp === 1 ? "risposta" : "risposte") + "<br>" + vw + " visite · " + esc(t ? ago(t) : txt(w)) + "</a>";
      var cb = q(".zz input[type=checkbox]", li);
      if (cb) { var cw = el("label", "pls-sc-mod"); cw.title = "Seleziona per la moderazione"; cw.appendChild(cb); r.appendChild(cw); }
      box.appendChild(r);
      if (game && tid) sceneInfo(tid, rp).then(function (inf) { fillScene(r, inf, au ? txt(au) : ""); });
      else if (au) q(".pls-sc-who", r).innerHTML = '<i class="is-me" title="' + esc(txt(au)) + '">' + esc(initials(txt(au))) + "</i>";
    });
    main.parentNode.insertBefore(box, main);
    main.classList.add("pls-folded");
  }
  /* chi c'e' in una scena e con che livello e' aperta: dal primo post e dai codici [pg:N] */
  function sceneInfo(tid, rp) {
    var key = "sc-" + tid + "-" + rp, c = null;
    try { c = JSON.parse(sessionStorage.getItem("pls-" + key) || "null"); } catch (e) {}
    if (c) return Promise.resolve(c);
    return api("/api.php?t=" + tid).then(function (j) {
      var ms = j.messages || [], first = ms[0] ? unHtml(ms[0].content || "") : "";
      var lv = (first.match(/livello\s+(strada|città|citta|nazione|mondo|cosmo)/i) || [])[1] || "";
      var acc = /su invito/i.test(first) ? "Su invito" : /aperta a tutti/i.test(first) ? "Aperta a tutti" : "";
      var kind = (first.match(/^\s*(?:\[b\])?\s*(allerta|what if|flashback|crossover|universo alternativo|scena del narratore|caso concluso)/im) || [])[1] || "";
      var who = [], seen = {};
      ms.forEach(function (m) {
        var tx = unHtml(m.content || ""), pg = (tx.match(/\[pg[:=](\d+)\]/i) || [])[1] || "", nick = m.user ? unHtml(m.user.nickname || "") : "";
        var k = pg ? "pg" + pg : "u" + nick;
        if (seen[k]) return;
        seen[k] = 1;
        who.push({ pg: pg, nick: nick });
      });
      var out = { lv: lv, acc: acc, kind: kind, who: who.slice(0, 8) };
      try { sessionStorage.setItem("pls-" + key, JSON.stringify(out)); } catch (e) {}
      return out;
    }).catch(function () { return { lv: "", acc: "", kind: "", who: [] }; });
  }
  function fillScene(r, inf, au) {
    var tags = q(".pls-sc-lv", r), lvN = { strada: 1, "città": 2, citta: 2, nazione: 3, mondo: 4, cosmo: 5 }[fold(inf.lv)] || 0;
    if (lvN) r.style.setProperty("--lv", LVC[lvN]);
    tags.outerHTML = (inf.kind && !/^allerta$/i.test(inf.kind) ? '<span class="pls-tag">' + esc(inf.kind) + "</span>" : /^allerta$/i.test(inf.kind) ? '<span class="pls-tag is-al">' + ico("target", 11) + "Allerta</span>" : "") +
      (lvN ? '<span class="pls-tag is-lv">Livello ' + LV[lvN] + "</span>" : "") + (inf.acc ? '<span class="pls-tag">' + esc(inf.acc) + "</span>" : "");
    I.d.chars().then(function (l) {
      var byT = {};
      l.forEach(function (c) { byT[c.t] = c; });
      q(".pls-sc-who", r).innerHTML = inf.who.map(function (w, i) {
        var c = w.pg ? byT[w.pg] : null, name = c ? c.nome : w.nick;
        return '<i class="' + (i === 0 ? "is-me" : "") + (c && c.ritratto ? " has-ph" : "") + '" title="' + esc(name + (c ? " · " + w.nick : "")) + '">' + (c && c.ritratto ? photo(c.ritratto, "", name) : esc(initials(name))) + "</i>";
      }).join("");
    });
  }
  /* sottosezioni: riquadri con la foto, come le zone in fondo alla vista del prototipo */
  function v2Subs() {
    var f = fid(), ul = q(".container > ul.board.List");
    if (!ul || f === S.schedario || q(".pls-subs2")) return;
    var lis = qa("ol.big_list > li, ul.big_list > li", ul).filter(function (li) { return q("h3 a", li); });
    if (!lis.length) return;
    var g = el("section", "pls-subs2");
    g.innerHTML = '<header class="pls-subs2-h"><small class="pls-kicker">Dentro ' + esc(NAMES[f] || "questa sezione") + "</small></header>" + '<div class="pls-subs2-g">' + lis.map(function (li) {
      var a = q("h3 a", li), id = (li.id || "").replace(/^f/, ""), pl = PLACES[id], off = OFF[id], img = pl ? pl[1] : off ? off[0] : "";
      var ds = q(".desc", li), tp = nInt(txt(q(".yy .topics em", li))), rp = nInt(txt(q(".yy .replies em", li))), last = q(".zz .when", li);
      var z = ZONES[id], lv = z ? z.lv : 0;
      return '<a class="pls-sub2" href="' + esc(a.getAttribute("href")) + '"' + (lv ? ' style="--lv:' + LVC[lv] + '"' : "") + ">" + (img ? '<img src="' + esc(PH(img, 900)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.opacity=0">' : "") +
        "<span class=\"pls-sub2-k\">" + (lv ? LV[lv] + " · " : "") + tp + (tp === 1 ? " discussione" : " discussioni") + " · " + rp + " risposte</span><b>" + esc(txt(a)) + "</b>" + (ds && txt(ds) ? "<small>" + esc(txt(ds)) + "</small>" : "") +
        (last && txt(last) ? '<em>Ultimo: ' + esc(txt(last)) + "</em>" : "") + ico("arrow", 18) + "</a>";
    }).join("") + "</div>";
    ul.parentNode.insertBefore(g, ul);
    ul.classList.add("pls-gone");
  }
  /* il menu Mappa non deve uscire dallo schermo */
  function ddClamp() {
    qa(".pls-dd.on .pls-dd-panel").forEach(function (p) {
      p.style.left = ""; p.style.transform = "";
      var r = p.getBoundingClientRect(), vw = d.documentElement.clientWidth, dx = 0;
      if (r.left < 16) dx = 16 - r.left; else if (r.right > vw - 16) dx = vw - 16 - r.right;
      if (dx) p.style.marginLeft = (parseFloat(p.style.marginLeft) || 0) + dx + "px";
    });
  }
  d.addEventListener("click", function (e) { if (e.target.closest(".pls-dd > button")) setTimeout(ddClamp, 0); });
  window.addEventListener("resize", function () { if (q(".pls-dd.on")) ddClamp(); });

  /* ---------- il Manuale come pagina personalizzata (?pag=manuale): un libro con capitoli ---------- */
  function pageWrap(node) {
    var w = node;
    while (w.parentNode && w.parentNode !== d.body && !(w.parentNode.classList && w.parentNode.classList.contains("container"))) w = w.parentNode;
    return w;
  }
  function splitTitle(t) {
    var w = String(t).split(/\s+/), k = Math.max(1, Math.ceil(w.length / 2));
    if (w.length > 2 && /^(a|e|il|lo|la|i|gli|le|di|del|della|dei|delle|da|in|con|per|un|una)$/i.test(w[k - 1])) k--;
    return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
  }
  function manualPage() {
    var src = q(".pls-man-src");
    if (!src || q(".pls-book")) return;
    var CH = qa(".pls-man-ch", src).map(function (pre) {
      qa(".code", pre).forEach(function (c) { if (!/code_top/.test(c.className)) c.parentNode.replaceChild(d.createTextNode("\n[code]\n" + unHtml(c.innerHTML) + "\n[/code]\n"), c); });
      qa(".code_top", pre).forEach(function (x) { x.parentNode.removeChild(x); });
      var raw = unHtml(pre.innerHTML.replace(/<(\/?)(?:b|strong)>/gi, "[$1b]").replace(/<(\/?)(?:i|em)>/gi, "[$1i]")).replace(/[ \t]+\n/g, "\n").replace(/\{\{\s*code\s*\}\}/gi, "[code]").replace(/\{\{\s*\/code\s*\}\}/gi, "[/code]");
      return { n: +pre.getAttribute("data-n"), t: pre.getAttribute("data-t") || "", s: pre.getAttribute("data-s") || "", secs: I.chapParse(raw) };
    }).sort(function (a, b) { return a.n - b.n; });
    if (!CH.length) return;
    var wrap = pageWrap(src);
    var book = el("section", "pls-book");
    var mins = Math.round(CH.reduce(function (a, c) { return a + c.secs.reduce(function (x, s2) { return x + s2.html.join(" ").replace(/<[^>]+>/g, " ").split(/\s+/).length; }, 0); }, 0) / 200);
    book.innerHTML = '<header class="pls-book-hero">' + I.ECG + '<small class="pls-kicker">Il manuale di The Pulse · sistema Doppia Vita</small><h1>Il<br><span>Manuale</span></h1>' +
      "<p>Tutto quello che serve prima del primo post: la città, le regole, il fascicolo, i dadi. Otto capitoli brevi, da leggere in ordine, e il compendio quando serve.</p>" +
      '<div class="pls-book-meta"><span><b>' + CH.length + "</b> capitoli</span><span><b>" + COMPS.length + '</b> schede del compendio</span><span><b>' + mins + "</b> minuti di lettura</span></div></header>" +
      '<nav class="pls-book-strip" aria-label="Capitoli">' + CH.map(function (c) { return '<a href="#cap-' + c.n + '" data-n="' + c.n + '"><i>' + roman(c.n) + "</i><b>" + esc(c.t) + "</b><small>" + esc(c.s) + "</small></a>"; }).join("") +
      '<a class="is-comp" href="/?pag=compendio"><i>' + ico("book", 16) + "</i><b>Il Compendio</b><small>Archetipi, poteri, fazioni, ricercati, risorse</small></a></nav>" +
      '<div class="pls-book-g"><aside class="pls-book-toc"></aside><article class="pls-book-ch"></article></div>';
    wrap.parentNode.insertBefore(book, wrap);
    wrap.classList.add("pls-gone");
    d.body.classList.add("pls-book-page");
    var toc = q(".pls-book-toc", book), art = q(".pls-book-ch", book);
    function show(n, scroll) {
      var i = 0;
      CH.forEach(function (c, k) { if (c.n === n) i = k; });
      var c = CH[i], prev = CH[i - 1], next = CH[i + 1], tt = splitTitle(c.t), titled = c.secs.filter(function (s2) { return s2.t; });
      qa(".pls-book-strip a[data-n]", book).forEach(function (a) { a.classList.toggle("on", +a.getAttribute("data-n") === c.n); });
      toc.innerHTML = '<small class="pls-kicker">Capitolo ' + roman(c.n) + " di " + roman(CH.length) + "</small><b>" + esc(c.t) + "</b>" +
        (titled.length ? "<ol>" + titled.map(function (s2, k) { return '<li><a href="#cp-' + s2.id + '" data-sec="' + s2.id + '"><i>' + String(k + 1).padStart(2, "0") + "</i>" + esc(s2.t) + "</a></li>"; }).join("") + "</ol>" : "") +
        '<div class="pls-book-prog"><i></i></div><a class="pls-book-top" href="#cap-' + c.n + '">' + ico("arrow", 13) + " Torna all’inizio del capitolo</a>";
      art.innerHTML = '<header class="pls-book-ch-h"><span class="pls-book-no">' + String(c.n).padStart(2, "0") + '</span><small class="pls-kicker">Capitolo ' + roman(c.n) + "</small><h2>" + esc(tt[0]) + (tt[1] ? "<br><span>" + esc(tt[1]) + "</span>" : "") + "</h2>" + (c.s ? "<p>" + esc(c.s) + "</p>" : "") + "</header>" +
        '<div class="pls-chap-body">' + c.secs.map(function (s2, k) { return '<section class="pls-chap-s" id="cp-' + s2.id + '">' + (s2.t ? '<h3><i>' + String(titled.indexOf(s2) + 1).padStart(2, "0") + "</i>" + esc(s2.t) + "</h3>" : "") + s2.html.join("") + "</section>"; }).join("") + "</div>" +
        '<nav class="pls-book-nav">' + (prev ? '<a class="is-prev" href="#cap-' + prev.n + '"><small>' + ico("arrow", 13) + " Capitolo " + roman(prev.n) + "</small><b>" + esc(prev.t) + "</b></a>" : "<span></span>") +
        (next ? '<a class="is-next" href="#cap-' + next.n + '"><small>Capitolo ' + roman(next.n) + " " + ico("arrow", 13) + "</small><b>" + esc(next.t) + "</b></a>" : '<a class="is-next" href="/?pag=compendio"><small>Poi ' + ico("arrow", 13) + "</small><b>Il Compendio</b></a>") + "</nav>";
      if (q("[data-pls-clocks]", art) && I.fillClocks) I.fillClocks(art);
      if (scroll) { var y = book.querySelector(".pls-book-g").getBoundingClientRect().top + window.pageYOffset - barH() - 20; window.scrollTo({ top: y, behavior: "smooth" }); }
      prog();
    }
    function prog() {
      var r = art.getBoundingClientRect(), vh = window.innerHeight, p = Math.max(0, Math.min(1, (vh * .35 - r.top) / Math.max(1, r.height - vh * .5)));
      var bar = q(".pls-book-prog i", toc);
      if (bar) bar.style.width = Math.round(p * 100) + "%";
      var on = null;
      qa(".pls-chap-s[id]", art).forEach(function (s2) { if (s2.getBoundingClientRect().top < barH() + 140) on = s2.id; });
      qa("a[data-sec]", toc).forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-sec") === on); });
    }
    window.addEventListener("scroll", prog, { passive: true });
    function route(scroll) {
      var m = location.hash.match(/^#cap-(\d+)/);
      if (m) show(+m[1], scroll);
      else if (!/^#cp-/.test(location.hash)) show(CH[0].n, false);
    }
    window.addEventListener("hashchange", function () { route(true); });
    book.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#cp-"]');
      if (!a) return;
      e.preventDefault();
      var t = q(a.getAttribute("href"), art);
      if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - barH() - 24, behavior: "smooth" });
    });
    route(!!location.hash);
  }
  /* il Compendio come pagina (?pag=compendio#archetipi) */
  function compPage() {
    var host = q(".pls-cpage");
    if (!host || q(".pls-cpage-in")) return;
    var wrap = pageWrap(host), box = el("section", "pls-cpage-in");
    wrap.parentNode.insertBefore(box, wrap);
    wrap.classList.add("pls-gone");
    d.body.classList.add("pls-book-page", "pls-comp-page");
    function go() {
      var k = (location.hash.match(/^#([a-z]+)/) || [])[1];
      if (!COMPS.some(function (c) { return c[0] === k; })) k = COMPS[0][0];
      box.innerHTML = "";
      var cell = el("div", "pls-cpage-cell", "<p>" + esc(host.getAttribute("data-intro") || "") + "</p>");
      box.appendChild(cell);
      I.comp.render(k, cell);
    }
    window.addEventListener("hashchange", go);
    go();
  }

  /* la prima riga in grassetto di una scena (livello, posizione, chi entra) diventa una fila di etichette */
  function sceneMeta(cell) {
    var first = null, w0 = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT), n0;
    while ((n0 = w0.nextNode())) { if (n0.nodeValue.trim()) { first = n0.parentNode; break; } }
    if (!first || !/^(B|STRONG)$/.test(first.tagName)) return;
    var t = (first.textContent || "").trim();
    if (!/^(livello|allerta|what if|flashback|crossover|universo alternativo|scena del narratore|caso concluso)\b/i.test(t)) return;
    var LVN = { strada: 1, "città": 2, citta: 2, nazione: 3, mondo: 4, cosmo: 5 };
    var tags = t.split(/\s*·\s*/).map(function (x) {
      var m = x.match(/^livello\s+(\S+)/i), lv = m ? LVN[fold(m[1])] : 0;
      return '<span class="pls-tag' + (lv ? ' is-lv" style="--lv:' + LVC[lv] : /^allerta/i.test(x) ? " is-al" : "") + '">' + esc(x) + "</span>";
    }).join("");
    var box = el("div", "pls-scene-meta", tags);
    first.parentNode.insertBefore(box, first);
    var nx = first.nextSibling;
    first.parentNode.removeChild(first);
    while (nx && (nx.nodeName === "BR" || (nx.nodeType === 3 && !nx.nodeValue.trim()))) { var k = nx.nextSibling; nx.parentNode.removeChild(nx); nx = k; }
  }

  /* ---------- discussioni: testata con i numeri, pulsanti piccoli ---------- */
  function v2Topic() {
    if (d.body.id !== "topic") return;
    if (fid() === S.manuale && q(".pls-chap, .pls-cp") && !q(".pls-moved")) {
      var host0 = q(".pls-chap, .pls-cp"), no0 = (txt(q(".pls-chap-h .pls-kicker")).match(/capitolo\s+([ivxlc]+)/i) || [])[1];
      var mv = el("a", "pls-moved", ico("book", 22) + '<span><small>Questa è la vecchia copia</small><b>Il Manuale ora vive nella sua pagina</b></span><i>Leggilo lì →</i>');
      mv.setAttribute("href", q(".pls-cp") ? "/?pag=compendio" : "/?pag=manuale" + (no0 ? "#cap-" + romanVal(no0) : ""));
      host0.parentNode.insertBefore(mv, host0);
    }
    var f = fid(), th = q(".pls-th"), first = q(".topic li.post"), sheetPage = !!SHEETS[f] && /(^|\s)first(\s|$)/.test(d.body.className) && first && q(".pls-ds, .pls-dossier, .pls-sheet", first);
    if (!th) return;
    if (sheetPage) {
      d.body.classList.add("pls-dos-page");
      var top = q(".pls-dos-top", first), acts0 = actHtml(".navsub.top"), ed = q('a[href*="CODE=08"]', first);
      if (top) {
        var crumbs0 = '<a href="/?f=' + S.schedario + '">Registro</a><i>/</i><a href="/?f=' + f + '">' + esc(NAMES[f] || "") + "</a>";
        top.insertAdjacentHTML("afterbegin", '<span class="pls-dos-cr">' + crumbs0 + "</span>");
        top.insertAdjacentHTML("beforeend", '<span class="pls-dos-acts">' + (ed ? '<a class="pls-ab" href="' + esc(ed.getAttribute("href")) + '">' + ico("pen", 13) + "<span>Modifica</span></a>" : "") + acts0.replace(/^<div class="pls-abar">|<\/div>$/g, "") + "</span>");
      }
      var nv = q(".topic .title.top");
      if (nv) nv.classList.add("pls-gone");
      return;
    }
    var nav = q(".topic .title.top");
    var links = nav ? qa(".left a, .right a", nav).map(function (a) {
      var t = fold(txt(a)), lab = /precedent/.test(t) ? "← Precedente" : /successiv/.test(t) ? "Successiva →" : /simil/.test(t) ? "Simili" : /stampa/.test(t) ? "Stampa" : /iscri|segui|track/.test(t) || /track/.test(a.className) ? "Segui" : txt(a);
      return '<a href="' + esc(a.getAttribute("href") || "#") + '"' + (a.getAttribute("onclick") ? ' onclick="' + esc(a.getAttribute("onclick")) + '"' : "") + ">" + esc(lab) + "</a>";
    }).join("") : "";
    if (nav) nav.classList.add("pls-gone");
    var views = q(".topic .title.bottom .views"), posts = qa(".topic li.post").length, au = first ? q(".nick a", first) : null;
    var acts = actHtml(".navsub.top");
    th.insertAdjacentHTML("beforeend", stripHtml([
      ["Sezione", '<a href="/?f=' + f + '">' + esc(NAMES[f] || "Sezione") + "</a>"],
      au ? ["Aperta da", esc(txt(au))] : null,
      ["Messaggi", posts + (q(".topic .jump, .pages") ? "+" : "")],
      views ? ["Visite", esc((txt(views).match(/[\d.]+/) || ["—"])[0])] : null
    ], acts) + (links ? '<nav class="pls-tnav">' + links + "</nav>" : ""));
    if (sheetPage) d.body.classList.add("pls-dos-page");
    postCards();
  }
  /* ogni post: la scheda di chi scrive, come in Excelsior; nel gioco il luogo in fondo e il riepilogo della giocata */
  function postCards() {
    var f = fid(), game = isGame(f), desc = txt(q(".topic .mback .mdesc") || q(".topic .mback_center .desc") || q(".pls-th-desc"));
    var posts = qa(".topic li.post");
    posts.forEach(function (p, i) {
      p.classList.add("pls-p2");
      var lt = q("tr.title2 .lt", p) || q("tr.title2 .left", p);
      if (lt && !q(".pls-pno", p)) lt.insertAdjacentHTML("afterbegin", '<span class="pls-pno">#' + (i + 1 + (+(param("st") || 0))) + "</span>");
      if (game && !p.classList.contains("pls-chap-post") && !q(".pls-pc-loc", p)) {
        var cell = bodyCell(p);
        if (cell) cell.insertAdjacentHTML("beforeend", '<p class="pls-pc-loc">' + ico("pin", 13) + "<span>" + esc(NAMES[f] || "") + (desc ? " · " + esc(desc) : "") + "</span></p>");
      }
      if (!p.classList.contains("pls-is-pg")) accCard(p);
    });
    if (game && posts.length && !q(".pls-sum")) playSummary(f, posts);
  }
  /* la scheda del giocatore, per i post fuori dal gioco (o senza fascicolo) */
  function accCard(p) {
    var side = authorCell(p), det = q(".details", p);
    if (!side || !det || q(".pls-pc", p)) return;
    var av = q(".avatar img", det), nick = txt(q(".nick a", p) || q(".nick", p)), grp = txt(q("dl.u_group dd", det)), msgs = txt(q("dl.u_posts dd", det)), stt = txt(q("dl.u_status dd", det)).replace(/[*]/g, "").trim();
    var mid = ((p.className.match(/box_m(\d+)/) || [])[1]) || "", staff = /box_(amministratore|moderatore|founder)/.test(p.className);
    side.insertAdjacentHTML("afterbegin", '<div class="pls-pc is-acc"><a class="pls-pc-ph" href="/?act=Profile&MID=' + esc(mid) + '">' + (av ? I.cctv(av.getAttribute("src"), "Giocatore", "is-port", 600) : '<span class="pls-mono">' + esc(nick.charAt(0)) + "</span>") + "</a>" +
      '<a class="pls-pc-n" href="/?act=Profile&MID=' + esc(mid) + '">' + esc(nick) + "</a><small class=\"pls-pc-d\">" + esc(grp || "Giocatore") + (/online/i.test(stt) && !/offline/i.test(stt) ? " · online" : "") + "</small>" +
      '<div class="pls-pc-st is-2"><div><b>' + esc(msgs || "–") + '</b><small>Messaggi</small></div><div><b data-pls-npg="' + esc(mid) + '">–</b><small>Personaggi</small></div></div>' +
      (staff ? '<span class="pls-pc-pl"><em>Staff</em></span>' : "") + "</div>");
    p.classList.add("pls-has-pc");
    var b = q("[data-pls-npg]", p);
    if (b) I.d.chars().then(function (l) { var m = b.getAttribute("data-pls-npg"); b.textContent = l.filter(function (c) { return c.mid === m && c.status === "approvata"; }).length; });
  }
  I.accCard = accCard;
  function playSummary(f, posts) {
    var views = q(".topic .title.bottom .views"), first = q("tr.title2 .lt", posts[0]) || q("tr.title2 .left", posts[0]);
    var when = first ? txt(first).replace(/^#\d+\s*/, "").replace(/^inviato il\s*/i, "") : "";
    var box = el("section", "pls-sum", '<header class="pls-sum-h"><span class="pls-psh-n">Riepilogo</span><h3>La giocata</h3></header>' +
      '<div class="pls-sum-f"><div>' + ico("pin", 15) + "<span>Luogo</span><b>" + esc(NAMES[f] || "") + "</b></div><div>" + ico("clock", 15) + "<span>Iniziata</span><b>" + esc(when || "—") + "</b></div><div>" + ico("chat", 15) + "<span>Messaggi</span><b>" + posts.length + "</b></div>" +
      (views ? "<div>" + ico("eye", 15) + "<span>Visite</span><b>" + esc((txt(views).match(/[\d.]+/) || ["—"])[0]) + "</b></div>" : "") + '</div><div class="pls-sum-who"></div>');
    var topic = q(".topic");
    if (!topic) return;
    topic.parentNode.insertBefore(box, topic.nextSibling);
    var keys = [], cnt = {}, uid = {};
    posts.forEach(function (p) {
      var pg = p.getAttribute("data-pg") || "", m = ((p.className.match(/box_m(\d+)/) || [])[1]) || "", k = pg ? "pg:" + pg : "m:" + m;
      if (!cnt[k]) { cnt[k] = 0; keys.push(k); uid[k] = { pg: pg, m: m, nick: txt(q(".nick a", p) || q(".nick", p)) }; }
      cnt[k]++;
    });
    I.d.chars().then(function (l) {
      var byT = {}, byM = {};
      l.forEach(function (c) { byT[c.t] = c; if (c.status === "approvata" && c.mid && !byM[c.mid]) byM[c.mid] = c; });
      q(".pls-sum-who", box).innerHTML = keys.map(function (k) {
        var u = uid[k], c = u.pg ? byT[u.pg] : byM[u.m], V = c ? HOUSES[houseKey(c.vocazione)] : null;
        var href = c ? "/?t=" + c.t : "/?act=Profile&MID=" + u.m;
        return '<a class="pls-sum-p" href="' + esc(href) + '">' + (c && c.ritratto ? '<span class="pls-sum-pic">' + photo(c.ritratto, "", c.nome) + "</span>" : '<span class="pls-sum-pic pls-mono">' + esc((c ? c.nome : u.nick).charAt(0)) + "</span>") +
          "<span><b>" + esc(c ? c.nome : u.nick) + "</b><small>" + esc(c ? [V ? V.n : "", c.zona].filter(Boolean).join(" · ") : "Senza fascicolo") + "</small><em>" + cnt[k] + (cnt[k] === 1 ? " messaggio" : " messaggi") + " · " + esc(u.nick) + "</em></span></a>";
      }).join("");
    });
  }

  /* ---------- il profilo, come in Excelsior: scheda del giocatore, personaggi, schede a linguette ---------- */
  var PFI = { group: "shield", gender: "user", lang: "globe", posts: "chat", joined: "clock", lastaction: "clock", favs: "star", lastforum: "eye", mp: "mail", email: "mail", contacts: "chat", search: "search" };
  function v2Profile() {
    if (!/^profile$/i.test(param("act"))) return;
    var pr = q(".profile");
    if (!pr || q(".pls-pf")) return;
    var mid = param("MID") || "", nick = txt(q(".nick", pr)), st = txt(q(".u_status dd", pr)).replace(/[*]/g, "").trim();
    var on = /online/i.test(st) && !/offline/i.test(st), grp = txt(q(".profile-group dd", pr));
    var av = q(".left .avatar img", pr), mpA = q(".profile-mp dd a", pr), postsA = q("a.member_posts", pr);
    var mine = myId() && String(myId()) === mid;
    var SKIP = /profile-(title|www|location|interests|credits)/;
    function btn(href, ic, t) { return href ? '<a class="pls-ab" href="' + esc(href) + '">' + ico(ic, 13) + "<span>" + t + "</span></a>" : ""; }
    function facts(list) {
      var box = el("div", "pls-pf-facts");
      list.forEach(function (dl) {
        if (!dl || !dl.className || SKIP.test(dl.className)) return;
        var dt = q("dt", dl), dd = q("dd", dl), k = (dl.className.match(/profile-([a-z]+)/) || [])[1];
        if (!dd) return;
        var fc = el("div", "pls-pf-fact", '<i>' + ico(PFI[k] || "pulse", 16) + "</i><span>" + esc(txt(dt) || (k === "search" || q("a[href*='act=Search']", dd) ? "Ricerca" : "Altro")) + "</span><b></b>"), bb2 = q("b", fc);
        while (dd.firstChild) bb2.appendChild(dd.firstChild);
        if (k === "posts") bb2.textContent = txt(bb2).replace(/\s*[(][\s\S]*/, "");
        if (!txt(bb2) && !q("img", bb2)) bb2.textContent = "–";
        box.appendChild(fc);
      });
      return box;
    }
    function dls(id) { var li = q("#" + id, pr); return li ? qa(":scope > dl", li) : []; }
    var t1 = dls("tab1"), t2 = dls("tab2"), t3 = dls("tab3");
    var main = t1.concat(t2.filter(function (x) { return /profile-(posts|joined|lastaction)/.test(x.className); }));
    var rest = t2.filter(function (x) { return main.indexOf(x) < 0; });
    var joined = txt(q(".profile-joined dd", pr)).split(",")[0];
    var root = el("section", "pls-pf",
      '<header class="pls-pf-hero"><span class="pls-pf-wm" aria-hidden="true">' + esc(nick) + '</span><div class="pls-pf-who"><span class="pls-pf-chip">Profilo · giocatore n° ' + esc(String(mid).slice(-5)) + '</span><h1>' + esc(nick) + "</h1>" +
      '<p class="pls-pf-sub"><span class="' + (on ? "is-on" : "") + '"><i></i>' + esc(on ? "Online" : st || "Offline") + "</span>" + (grp ? "<span><b>" + esc(grp) + "</b></span>" : "") + (joined ? "<span>Iscritto dal " + esc(joined) + "</span>" : "") + "</p></div>" +
      '<nav class="pls-pf-acts">' + (mine ? "" : btn(mpA ? mpA.getAttribute("href") : (mid ? "/?act=Msg&CODE=04&MID=" + mid : ""), "mail", "Messaggio")) + btn(postsA ? postsA.getAttribute("href") : "", "chat", "Messaggi") + (mine ? btn("/?act=UserCP&CODE=01", "pen", "Modifica") : "") + "</nav></header>" +
      '<div class="pls-pf-body"><aside class="pls-pf-side"><figure class="pls-pf-pic">' + (av ? I.cctv(av.getAttribute("src"), "Giocatore n° " + String(mid).slice(-5), "is-port", 700) : "") + "</figure>" +
      '<div class="pls-pf-plate"><i>' + ico("shield", 18) + "</i><b>" + esc(grp || "Giocatore") + "</b><small>Gruppo</small></div></aside>" +
      '<div class="pls-pf-main"><div class="pls-pf-chars"><p class="pls-empty">Si sfoglia il registro…</p></div><nav class="pls-pf-tabs">' +
      ["Generale", "Statistiche", "Contatti", "Firma", "Tracker"].map(function (t, i) { return '<button type="button"' + (i ? "" : ' class="on"') + ">" + t + "</button>"; }).join("") + "</nav></div></div>");
    var mainEl = q(".pls-pf-main", root), panes = [];
    function pane(kid) { var pn = el("div", "pls-pf-pane" + (panes.length ? "" : " on")); if (kid) pn.appendChild(kid); mainEl.appendChild(pn); panes.push(pn); return pn; }
    pane(facts(main));
    pane(facts(rest));
    pane(facts(t3));
    var sig = q("#tab4", pr), qq = el("div", "pls-pf-sig");
    if (sig) qqFill(sig, qq);
    pane(txt(qq) || q("img", qq) ? qq : el("p", "pls-empty", "Nessuna firma."));
    var tw = pane(null), tb = q(".pls-pf-tabs button:last-child", root);
    function mvTr() { var tr = q("#tab102", pr); if (!tr) return false; tr.className = ""; tr.style.display = "block"; tw.appendChild(tr); tb.style.display = ""; return true; }
    if (!mvTr()) { tb.style.display = "none"; try { var mo = new MutationObserver(function () { if (mvTr()) mo.disconnect(); }); mo.observe(pr, { childList: true, subtree: true }); } catch (e) {} }
    qa(".pls-pf-tabs button", root).forEach(function (bt, i) {
      bt.addEventListener("click", function () {
        qa(".pls-pf-tabs button", root).forEach(function (x, j) { x.classList.toggle("on", i === j); });
        panes.forEach(function (pn, j) { pn.classList.toggle("on", i === j); });
      });
    });
    pr.parentNode.insertBefore(root, pr);
    pr.style.display = "none";
    d.body.classList.add("pls-pf-page");
    I.d.chars(function (c) { return c.mid === mid; }).then(function (l) {
      var box = q(".pls-pf-chars", root);
      l = l.slice().sort(function (a, b2) { return (a.status === "approvata" ? 0 : 1) - (b2.status === "approvata" ? 0 : 1); });
      box.innerHTML = l.length ? l.map(function (c) {
        var V = HOUSES[houseKey(c.vocazione)], lv = lvOf(c);
        return '<a class="pls-pf-char" href="/?t=' + c.t + '" style="--c:' + (V ? V.c : "#ff2b2b") + '">' + (c.ritratto ? '<span class="pls-pf-cp">' + photo(c.ritratto, "", c.nome) + "</span>" : '<span class="pls-pf-cp pls-mono">' + esc(c.nome.charAt(0)) + "</span>") +
          "<span><small>Personaggio" + (c.status !== "approvata" ? " · " + esc(I.d.statusLabel(c.status)) : "") + "</small><b>" + esc(c.nome) + "</b><em>" + esc([V ? V.n : c.vocazione, lv ? LV[lv] : "", c.zona].filter(Boolean).join(" · ")) + "</em></span>" + ico("arrow", 16) + "</a>";
      }).join("") : '<div class="pls-pf-char is-none"><span><small>Personaggio</small><b>Nessun fascicolo, per ora</b><em>' + (mine ? '<a href="/?f=' + S.schedario + '">Apri il registro</a>' : "Ancora nessuna scheda approvata") + "</em></span></div>";
    });
  }
  /* la risposta rapida, come in Excelsior: «Scrivi come …» con il volto di chi scrive */
  function quickAs() {
    var f = d.getElementById("newReply"), t = f && q(".mtitle", f);
    if (!t || f.classList.contains("pls-qr")) return;
    f.classList.add("pls-qr");
    var me = myId(), fd = fid(), game = isGame(fd);
    function put(pic, name, sub) {
      var keepW = q(".pls-who", t);
      t.innerHTML = '<span class="pls-qr-pic">' + (pic ? (/^</.test(pic) ? pic : '<img src="' + esc(pic) + '" alt="" referrerpolicy="no-referrer">') : esc((name || "?").charAt(0))) + '</span><span class="pls-qr-t"><small>Risposta rapida' + (sub ? " · " + esc(sub) : "") + "</small><b>Scrivi come <em>" + esc(name) + "</em></b></span>";
      if (keepW) t.appendChild(keepW);
    }
    var nick = (q(".pls-fbar [data-pls-nick]") || {}).getAttribute ? q(".pls-fbar [data-pls-nick]").getAttribute("data-pls-nick") : "";
    var ai = q(".pls-fbar .pls-mb-orig img") || q("li.post.box_m" + me + " .details .avatar img"), accPic = ai ? ai.getAttribute("src") : "";
    put(accPic, nick || "te", game ? "nel gioco" : "fuori dal gioco");
    if (!game || !me) return;
    function asChar(tid) {
      I.d.mine().then(function (l) {
        var c = l.filter(function (x) { return x.t === tid; })[0] || l[0];
        if (c) put(c.ritratto ? photo(c.ritratto, "", c.nome) : "", c.nome, "nel gioco");
        var w = q(".pls-who", f);
        if (w && w.parentNode !== t) t.appendChild(w);
      });
    }
    asChar(I.d.current());
    f.addEventListener("change", function (e) { if (e.target.closest(".pls-who select")) asChar(e.target.value); });
    try {
      var mo = new MutationObserver(function () { var w = q(".pls-who", f); if (w && w.parentNode !== t) { t.appendChild(w); mo.disconnect(); } });
      mo.observe(f, { childList: true, subtree: true });
    } catch (e) {}
  }
  function qqFill(from, to) { while (from.firstChild) to.appendChild(from.firstChild); }

  /* ---------- pagine di servizio: una testata come il prototipo ---------- */
  var PAGES = {
    msg: ["La posta", "I tuoi messaggi", "Messaggi privati, avvisi e rubrica."],
    usercp: ["Il tuo account", "Il pannello", "Profilo, avatar, firma e impostazioni."],
    members: ["I giocatori", "Gli iscritti", "Tutti i giocatori di The Pulse."],
    online: ["In questo momento", "Chi c’è adesso", "Chi sta leggendo, e quale pagina ha aperto."],
    search: ["L’archivio", "Ricerca", "Messaggi, discussioni e fascicoli."],
    post: ["Nuovo messaggio", "Scrivi", "Titolo, testo e, nel gioco, con quale personaggio entri."],
    help: ["Guida", "Aiuto", "Le domande frequenti di ForumFree."]
  };
  function v2Pages() {
    var act = fold(param("act") || "").replace(/[^a-z]/g, "");
    if (d.body.id === "msg" || /msg/.test(act)) act = "msg";
    if (/usercp/.test(act) || d.body.id === "usercp") act = "usercp";
    var P = PAGES[act];
    if (!P) return;
    d.body.classList.add("pls-svc", "pls-svc-" + act);
    var old = q(".pls-cp-h, .pls-albo-h");
    if (old) old.parentNode.removeChild(old);
    if (q(".pls-ph2")) return;
    var mast = q("#pls-mast");
    if (!mast) return;
    var h = el("header", "pls-ph2", '<div class="pls-ph2-in"><span class="pls-psh-n">' + esc(P[0]) + "</span><h1>" + esc(P[1]) + "</h1><p>" + esc(P[2]) + "</p></div>");
    mast.parentNode.insertBefore(h, mast.nextSibling);
  }

  /* gli orologi dentro la trama: {{orologi}} */
  function v2ChapClocks() {
    qa("[data-pls-clocks]").forEach(function (b) {
      if (b.getAttribute("data-done")) return;
      b.setAttribute("data-done", "1");
      I.homeCfgAny().then(function (cfg) {
        var list = cfg.clocks.length ? cfg.clocks : I.CLOCK0;
        b.innerHTML = list.map(I.clockCard).join("");
      });
    });
  }

  function v2() {
    safe(v2Bar, "una barra");
    safe(v2HomeClean, "tagboard");
    safe(v2Sec, "sezione v2");
    safe(v2Topic, "discussione v2");
    safe(v2Pages, "pagine v2");
    safe(v2Profile, "profilo v2");
    safe(quickAs, "risposta rapida");
    safe(manualPage, "manuale");
    safe(compPage, "compendio");
    safe(v2ChapClocks, "orologi");
    safe(diaryFill, "diario");
  }

  function init() {
    if (I.ready) return;
    I.ready = true;
    H.classList.add("pls-skin");
    if (!H.classList.contains("pls-giorno")) H.classList.add("pls-notte");
    safe(menubar, "barra");
    safe(masthead, "testata");
    safe(home, "home");
    safe(forum, "sezione");
    safe(topic, "discussione");
    safe(sendPage, "modulo");
    safe(profile, "profilo");
    safe(misc, "varie");
    safe(footer, "piede");
    tools();
    v2();
    safe(ghosts, "scritte");
    d.body.classList.add("pls-ready");
    /* il registro si aggiorna in silenzio */
    setTimeout(function () { I.d.index(); }, 1200);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();
})();
