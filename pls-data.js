/* The Pulse - Marvel GDR - il compendio (dati). marvelprovacciagdr.forumfree.it
   Archetipi, poteri e limiti, fazioni di New York, i Dodici del Raft, tecnologia e risorse.
   Marvel e i suoi personaggi appartengono ai rispettivi proprietari: gioco amatoriale non ufficiale.
   Il sistema Doppia Vita (azioni, posizione ed effetto, stress, orologi) e' basato su Blades in the Dark
   di John Harper (One Seven Design), licenza Creative Commons Attribuzione 3.0. Codice e testi di Skylark. */
window.PLS_DATA = window.PLS_DATA || {};
(function () {
  var D = window.PLS_DATA;

  D.archetipi = {
    intro: "L'archetipo non è una classe: è il modo in cui il personaggio risolve i problemi. Dà tre punti azione già assegnati e una lista di abilità speciali: se ne sceglie una alla creazione, le altre arrivano con l'esperienza di archetipo (8 caselle).",
    groups: [
      { n: "Vigilante", k: "Daredevil · Il Punitore · Moon Knight", az: "Colpire, Muoversi, Intimidire", intro: "Combatte per strada, di notte, con quello che ha. Conosce ogni tetto del suo quartiere e ogni nome di chi lo sporca.",
        items: [
          { n: "Il diavolo del quartiere", w: "Reputazione", ds: "Nella tua zona i criminali di Livello Strada ti riconoscono prima di vederti.", req: "+1 effetto a Intimidire contro criminali di Livello Strada nella tua zona." },
          { n: "Testa dura", w: "Difesa", ds: "Hai incassato più colpi di quanto un corpo dovrebbe.", req: "Una casella di armatura speciale contro i danni da mischia, una volta per scena." },
          { n: "Notte di caccia", w: "Inseguimento", ds: "Quando insegui qualcuno a piedi, la città lavora per te.", req: "Spendi 1 stress: la tua posizione migliora di un grado per tutto l'inseguimento." },
          { n: "Arsenale di fortuna", w: "Equipaggiamento", ds: "Un tubo, una catena, un estintore: tutto è un'arma.", req: "Puoi dichiarare un'arma improvvisata senza carico; la prima volta che la usi non costa." },
          { n: "Nessuno resta indietro", w: "Protezione", ds: "Ti metti in mezzo, sempre.", req: "Puoi subire tu la conseguenza destinata a un civile o a un compagno; resisti con +1d." },
          { n: "Senza pietà", w: "Paura", ds: "Il tuo metodo funziona, e tutti lo sanno.", req: "+1d a Intimidire, ma ogni volta che lo usi l'Esposizione sale di 1 a fine caso." }
        ] },
      { n: "Genio", k: "Iron Man · L'Uomo Ragno · Ironheart", az: "Inventare ×2, Studiare", intro: "Risolve i problemi costruendo la soluzione, spesso alle tre di notte, spesso con materiale che non era suo.",
        items: [
          { n: "Prototipo", w: "Tecnologia", ds: "Hai sempre in lavorazione un congegno a metà.", req: "Una volta per caso, tira fuori un gadget non dichiarato: costa 1 carico e 1 stress." },
          { n: "Ci avevo già pensato", w: "Piani", ds: "Ogni problema è un problema che hai già simulato.", req: "Una volta per caso, racconta un flashback di preparazione senza pagare stress." },
          { n: "Laboratorio portatile", w: "Analisi", ds: "Uno zaino, un tablet, un microscopio da taschino.", req: "Puoi usare Studiare e Inventare sul campo senza penalità di posizione." },
          { n: "Overclock", w: "Potenza", ds: "Spingi la tecnologia oltre le specifiche.", req: "Al massimo con un'arma o un'armatura: +2 effetto invece di +1, ma rischi un contraccolpo anche con 4–5." },
          { n: "Rete di sensori", w: "Sorveglianza", ds: "Hai occhi in giro per la città.", req: "+1d a Indagare quando cerchi qualcuno o qualcosa nella tua zona." },
          { n: "Brevetto", w: "Risorse", ds: "Qualcosa che hai inventato paga le bollette.", req: "+1 Risorse alla squadra; una volta per caso un'attività di vita privata extra senza costo." }
        ] },
      { n: "Colosso", k: "Luke Cage · Jessica Jones · She-Hulk", az: "Distruggere ×2, Intimidire", intro: "Il corpo è il potere: forza, resistenza, pelle che non si buca. Il problema non è vincere, è non rompere tutto intorno.",
        items: [
          { n: "Pelle d'acciaio", w: "Difesa", ds: "Le pallottole rimbalzano. Di solito.", req: "Armatura speciale contro armi convenzionali: sempre attiva, non si consuma." },
          { n: "Lancio", w: "Forza", ds: "Auto, cassonetti, persone.", req: "Puoi usare Distruggere al posto di Colpire a distanza con oggetti pesanti." },
          { n: "Muro", w: "Protezione", ds: "Dietro di te si sta al sicuro.", req: "I compagni dietro di te migliorano la posizione di un grado finché resti in piedi." },
          { n: "Carro armato", w: "Resistenza", ds: "Non ti fermi.", req: "Ignori la penalità del danno di livello 2 (−1d) nelle azioni di Corpo." },
          { n: "Delicatezza", w: "Controllo", ds: "Hai imparato a non rompere le cose che contano.", req: "Quando usi la forza vicino ai civili, l'Esposizione del caso sale di 1 in meno." },
          { n: "Spalle larghe", w: "Carattere", ds: "Il quartiere ti conosce di persona.", req: "+1d a Ispirare con i civili della tua zona." }
        ] },
      { n: "Mutante", k: "Wolverine · Tempesta · Jubilee", az: "Muoversi, Celarsi, Contatti", intro: "Nato diverso, in una città che conta i diversi. Il gene X dà poteri, e anche nemici che non hai scelto.",
        items: [
          { n: "Gene X", w: "Poteri", ds: "Il tuo potere cresce con te.", req: "Uno dei tuoi poteri ha due usi al massimo diversi; scegli quale ogni volta." },
          { n: "Fratellanza", w: "Rete", ds: "Esiste sempre qualcuno come te, da qualche parte.", req: "+1d a Contatti quando cerchi aiuto da altri mutanti." },
          { n: "Guarigione", w: "Corpo", ds: "Le ferite si chiudono da sole.", req: "Il tuo orologio di guarigione ha 2 segmenti invece di 4." },
          { n: "Sguardo basso", w: "Mimetismo", ds: "Hai imparato a passare inosservato.", req: "+1d a Celarsi in mezzo alla folla." },
          { n: "Allenamento della Sala del Pericolo", w: "Squadra", ds: "Sai combattere in formazione.", req: "Quando aiuti un compagno, lui riceve +1 effetto oltre a +1d." },
          { n: "Odio e paura", w: "Resistenza", ds: "Sei abituato a essere il bersaglio.", req: "+1d ai tiri di resistenza contro paura, insulti e pressioni sociali." }
        ] },
      { n: "Mistico", k: "Doctor Strange · Pugno d'Acciaio · Wong", az: "Studiare ×2, Ispirare", intro: "Vede porte dove gli altri vedono muri. Ogni incantesimo ha un prezzo, e lui sa sempre chi lo pagherà.",
        items: [
          { n: "Rituale", w: "Magia", ds: "Con tempo e componenti, quasi tutto è possibile.", req: "Un orologio di rituale (4–8 segmenti) può ottenere un effetto di Livello superiore al tuo." },
          { n: "Chi", w: "Energia", ds: "Concentri la forza vitale in un solo punto.", req: "Al massimo con Colpire o Distruggere: ignori l'armatura del bersaglio." },
          { n: "Mani mistiche", w: "Difesa", ds: "Scudi, sigilli, cerchi di protezione.", req: "Una casella di armatura speciale contro attacchi magici o energetici." },
          { n: "Il Velo", w: "Percezione", ds: "Vedi ciò che si nasconde in altre dimensioni.", req: "Puoi Indagare su presenze mistiche che nessun altro percepisce." },
          { n: "Biblioteca proibita", w: "Conoscenza", ds: "Hai letto libri che non esistono.", req: "+1d a Studiare su entità, culti e artefatti." },
          { n: "Specchio", w: "Spazio", ds: "Porti la lotta altrove.", req: "Una volta per caso, sposti una scena nella Dimensione Specchio: niente danni collaterali né Esposizione." }
        ] },
      { n: "Agente", k: "Vedova Nera · Occhio di Falco · Maria Hill", az: "Colpire, Hackerare, Convincere", intro: "Addestrato, armato, con un'organizzazione alle spalle. O alle calcagna. Pianifica tutto, tranne quello che conta.",
        items: [
          { n: "Sempre un'uscita", w: "Fuga", ds: "Non entri mai da nessuna parte senza sapere come uscirne.", req: "Una volta per caso, ti sganci da una scena senza tirare." },
          { n: "Mai senza", w: "Equipaggiamento", ds: "Hai sempre l'attrezzo giusto.", req: "Il tuo carico ha una casella in più per oggetti da agente." },
          { n: "Copertura", w: "Identità", ds: "Hai tre nomi e quattro passaporti.", req: "Puoi resistere all'avanzamento dell'orologio Identità con Ingegno invece di subirlo." },
          { n: "Tiratore", w: "Distanza", ds: "Non sbagli.", req: "+1 effetto a Colpire con armi a distanza quando hai tempo di mirare." },
          { n: "Rete di contatti", w: "Informazioni", ds: "S.H.I.E.L.D., ex S.H.I.E.L.D., ex ex S.H.I.E.L.D.", req: "+1d a Contatti con istituzioni e servizi segreti." },
          { n: "Interrogatorio", w: "Pressione", ds: "Sai quando una persona sta per cedere.", req: "Quando Convinci o Intimidisci qualcuno in custodia, ottieni sempre un'informazione vera." }
        ] },
      { n: "Ombra", k: "Gatta Nera · Elektra · Prowler", az: "Celarsi ×2, Convincere", intro: "Entra, prende, sparisce. Gli eroi la chiamano complice, i criminali la chiamano concorrenza.",
        items: [
          { n: "Sfortuna altrui", w: "Fortuna", ds: "Quando c'è lei, agli altri va tutto storto.", req: "Una volta per scena, un avversario ritira il suo dado migliore." },
          { n: "Non c'ero", w: "Alibi", ds: "Nessuno sa dimostrare che eri lì.", req: "A fine caso puoi ridurre di 1 l'Esposizione guadagnata." },
          { n: "Bersaglio facile", w: "Furto", ds: "Cassaforti, serrature, tasche.", req: "+1 effetto a Celarsi quando rubi qualcosa." },
          { n: "Lama", w: "Combattimento", ds: "Veloce, silenziosa, definitiva.", req: "Colpire in posizione controllata contro chi non ti ha visto: +1 effetto." },
          { n: "Doppio gioco", w: "Fazioni", ds: "Lavori per tutti e per nessuno.", req: "Puoi alzare di 1 il rapporto con una fazione abbassandolo con un'altra, una volta per caso." },
          { n: "Charme", w: "Persuasione", ds: "Ti perdonano sempre.", req: "+1d a Convincere quando chiedi scusa, mentendo." }
        ] },
      { n: "Cosmico", k: "Capitan Marvel · Nova · Quasar", az: "Distruggere, Studiare, Ispirare", intro: "Viene da più lontano della mappa. Per ora abita qui, e la scala delle sue minacce non è quella di un quartiere.",
        items: [
          { n: "Volo", w: "Movimento", ds: "Il cielo è la tua strada.", req: "Muoversi in volo: nessuna penalità per distanza o ostacoli a terra." },
          { n: "Energia pura", w: "Potenza", ds: "Quando esplodi, si vede da Jersey.", req: "Al massimo con Distruggere: +2 effetto, ma l'Esposizione del caso sale di 1." },
          { n: "Fuori scala", w: "Livello", ds: "Le minacce di Strada non ti preoccupano.", req: "Contro avversari di due livelli sotto il tuo, le loro azioni ti infliggono danni ridotti di 1." },
          { n: "Linguaggio universale", w: "Comunicazione", ds: "Capisci tutto, anche chi non parla.", req: "Puoi Convincere esseri non umani senza penalità." },
          { n: "Casa lontana", w: "Rete", ds: "Hai alleati tra le stelle.", req: "Una volta per arco narrativo, chiedi aiuto fuori dal pianeta." },
          { n: "Esempio", w: "Carisma", ds: "La gente guarda in alto quando passi.", req: "+1d a Ispirare quando agisci in pubblico; Fama +1 se il caso finisce bene." }
        ] }
    ]
  };

  D.poteri = {
    intro: "Esempi di poteri canon, con l'uso al massimo e il limite. Il potere di un personaggio si scrive nella scheda allo stesso modo: nome, cosa fa, al massimo, limite. Lo staff approva.",
    groups: [
      { n: "Sensi e percezione", k: "Vedere quello che gli altri non vedono", items: [
        { n: "Senso radar", w: "Daredevil", ds: "Percezione a 360 gradi attraverso suoni, vibrazioni e odori; sente i battiti del cuore e riconosce le bugie.", lim: "Rumori assordanti, sirene", req: "Al massimo: +1 effetto a Indagare, Studiare o Colpire al buio. Limite: un ambiente troppo rumoroso lo acceca." },
        { n: "Senso di ragno", w: "L'Uomo Ragno", ds: "Un brivido anticipa il pericolo, anche quello che non vede.", lim: "Non distingue le minacce", req: "Al massimo: annulla l'effetto sorpresa di un attacco. Limite: avverte anche quando il pericolo non lo riguarda." },
        { n: "Telepatia", w: "Jean Grey, Emma Frost", ds: "Legge e proietta pensieri.", lim: "Menti schermate", req: "Al massimo: +1 effetto a Studiare e Convincere. Limite: il dolore altrui la travolge (stress)." }
      ] },
      { n: "Corpo potenziato", k: "Forza, resistenza, agilità", items: [
        { n: "Superforza", w: "Luke Cage, Jessica Jones, La Cosa", ds: "Solleva auto, sfonda muri, regge travi.", lim: "Danni collaterali", req: "Al massimo: +1 effetto a Distruggere. Limite: con 1–3 qualcosa crolla, Esposizione +1." },
        { n: "Pelle impenetrabile", w: "Luke Cage, Colosso", ds: "Proiettili e lame non lo scalfiscono.", lim: "Munizioni speciali", req: "Armatura speciale permanente. Limite: proiettili Judas, adamantio, attacchi energetici." },
        { n: "Fattore rigenerante", w: "Wolverine, Deadpool", ds: "Guarisce da quasi tutto.", lim: "Dolore, memoria", req: "Al massimo: elimina un danno di livello 1 durante la scena. Limite: guarire non significa non sentire." },
        { n: "Agilità sovrumana", w: "L'Uomo Ragno, Black Panther", ds: "Salti, equilibrio, riflessi oltre il limite umano.", lim: "Stanchezza", req: "Al massimo: +1 effetto a Muoversi. Limite: dopo tre usi nella stessa scena, −1d al Corpo." }
      ] },
      { n: "Energia ed elementi", k: "Fuoco, fulmini, luce", items: [
        { n: "Controllo del meteo", w: "Tempesta", ds: "Vento, pioggia, fulmini.", lim: "Spazi chiusi", req: "Al massimo: +1 effetto a Distruggere su un'area. Limite: al chiuso la claustrofobia diventa stress." },
        { n: "Raffiche fotoniche", w: "Capitan Marvel, Monica Rambeau", ds: "Assorbe e proietta energia.", lim: "Visibilità", req: "Al massimo: +2 effetto contro bersagli corazzati. Limite: si vede da chilometri, Esposizione +1." },
        { n: "Elettrocinesi", w: "Elettro", ds: "Genera e controlla elettricità.", lim: "Acqua", req: "Al massimo: spegne o accende una rete intera. Limite: l'acqua lo scarica e lo ferisce." },
        { n: "Fuoco", w: "Torcia Umana", ds: "Fiamme e volo.", lim: "Ossigeno", req: "Al massimo: +1 effetto e volo veloce. Limite: senza ossigeno si spegne." }
      ] },
      { n: "Tecnologia", k: "Armature, gadget, intelligenze artificiali", items: [
        { n: "Armatura", w: "Iron Man, Ironheart, War Machine", ds: "Volo, raggi repulsori, sensori, IA di supporto.", lim: "Energia, manutenzione", req: "Al massimo: +1 effetto a Distruggere o Muoversi. Limite: l'armatura si può hackerare e va riparata." },
        { n: "Spararagnatele", w: "L'Uomo Ragno", ds: "Fluido sintetico ad alta resistenza.", lim: "Cartucce", req: "Al massimo: blocca un avversario o un oggetto pesante. Limite: le cartucce finiscono (carico)." },
        { n: "Arco e frecce speciali", w: "Occhio di Falco", ds: "Frecce esplosive, elettriche, a rampino.", lim: "Faretra", req: "Al massimo: una freccia speciale con effetto Notevole. Limite: ogni freccia speciale si usa una volta per caso." }
      ] },
      { n: "Mistica", k: "Arti mistiche, chi, dei", items: [
        { n: "Arti mistiche", w: "Doctor Strange, Wong", ds: "Incantesimi, portali, sigilli.", lim: "Prezzo", req: "Al massimo: un effetto impossibile per un tiro. Limite: ogni grande magia chiede qualcosa in cambio (stress o orologio)." },
        { n: "Pugno d'acciaio", w: "Danny Rand", ds: "Il chi concentrato in un colpo.", lim: "Concentrazione", req: "Al massimo: Colpire ignora l'armatura. Limite: dopo l'uso, −1d al Corpo fino a fine scena." },
        { n: "Avatar di Khonshu", w: "Moon Knight", ds: "Forza che cresce con la luna, identità multiple.", lim: "Il dio parla", req: "Al massimo: +1 effetto di notte con la luna visibile. Limite: Khonshu chiede, e chi dice no prende stress." }
      ] }
    ]
  };

  D.fazioni = {
    intro: "Chi governa New York, chi la protegge e chi la vuole. Ogni squadra ha un rapporto da −3 a +3 con ciascuna fazione; le fazioni con un orologio aperto stanno nella Bacheca delle Allerte.",
    groups: [
      { n: "Istituzioni", k: "La legge, o qualcosa che le somiglia", c: "#eeece6", items: [
        { n: "NYPD · Unità 77", w: "Capitano Yuri Watanabe", ds: "Il reparto misto NYPD e Damage Control che applica l'Ordinanza 77: registra, sorveglia, arresta.", req: "Base: One Police Plaza, deposito mezzi allo Yankee Stadium." },
        { n: "Damage Control", w: "Anne-Marie Hoag", ds: "Ripulisce dopo gli scontri e paga le taglie sugli evasi del Raft. Assume chiunque sappia tenere la bocca chiusa.", req: "Base: Governors Island, Deposito 9." },
        { n: "S.H.I.E.L.D.", w: "Maria Hill", ds: "Spionaggio e minacce di Livello Nazione. Da ottobre gestisce la sicurezza del Raft.", req: "Base: il Raft e un piano che non esiste a Midtown." },
        { n: "Comune di New York", w: "Consigliera Mariah Dillard", ds: "Ha votato l'Ordinanza 77 e decide dove finiscono i soldi della ricostruzione.", req: "Base: City Hall." },
        { n: "Daily Bugle", w: "J. Jonah Jameson", ds: "Il giornale, l'app The Pulse e la crociata contro le maschere. Ogni settimana sposta la Fama di qualcuno.", req: "Base: redazione al 39° piano, Midtown." }
      ] },
      { n: "Eroi", k: "Chi c'era durante il Blackout, e chi no", c: "#ffd21f", items: [
        { n: "Avengers", w: "Avengers Tower", ds: "Fuori dal pianeta durante il Blackout. La città se lo ricorda.", req: "Livello Mondo. Raramente scendono in strada." },
        { n: "Fantastici Quattro", w: "Baxter Building", ds: "Scienza, famiglia, portali. Ancora a Midtown, quasi sempre.", req: "Livello Mondo." },
        { n: "Difensori", w: "Hell's Kitchen e Harlem", ds: "Non un gruppo, un'abitudine: Daredevil, Jessica Jones, Luke Cage, Pugno d'Acciaio.", req: "Livello Strada e Città." },
        { n: "X-Men", w: "Westchester", ds: "La scuola è fuori città, ma i mutanti di New York contano su di loro.", req: "Livello Nazione." }
      ] },
      { n: "Crimine", k: "Chi guadagna dal buio", c: "#ff2b2b", items: [
        { n: "Fisk Renewal", w: "Wilson Fisk", ds: "La fondazione filantropica che compra Hell's Kitchen un isolato alla volta.", req: "Orologio aperto: Il Rinascimento di Fisk." },
        { n: "La Mano", w: "Madame Gao", ds: "Antica, paziente, immortale quanto basta. Scava sotto Chinatown.", req: "Orologio aperto: Le campane di Mott Street." },
        { n: "Maggia", w: "Hammerhead, Silvermane", ds: "Le famiglie di sempre: moli, bische, protezione.", req: "Brooklyn." },
        { n: "Tombstone", w: "Lonnie Lincoln", ds: "Il South Bronx è suo, e non ha bisogno di maschere.", req: "Bronx." },
        { n: "Gli evasi del Raft", w: "Nove in libertà", ds: "Ognuno per conto suo. Per ora.", req: "Vedi I Dodici del Raft." }
      ] },
      { n: "Ombre", k: "Chi lavora senza insegna", c: "#b07cff", items: [
        { n: "Hydra", w: "Sconosciuto", ds: "Teste nascoste dentro l'Unità 77. Il registro dell'Ordinanza fa gola.", req: "Orologio aperto: Teste nascoste." },
        { n: "A.I.M.", w: "Scienziati in giallo", ds: "Comprano tecnologia del Blackout ai mercati di Hunts Point.", req: "Bronx, Brooklyn Navy Yard." },
        { n: "Oscorp", w: "Norman Osborn", ds: "Un capannone ad Astoria, camion frigorifero, guardie armate.", req: "Queens." },
        { n: "Roxxon", w: "Consiglio d'amministrazione", ds: "Energia, appalti, la rete elettrica che si è spenta a ottobre.", req: "Financial District." }
      ] }
    ]
  };

  D.ricercati = {
    intro: "Durante il Blackout le porte del Raft si sono aperte da sole. Dodici detenuti non sono rientrati: tre sono stati ripresi, nove sono liberi. Damage Control paga le taglie, l'Unità 77 vuole i meriti. Anche gli evasi si possono giocare.",
    items: [
      { n: "Elettro", real: "Max Dillon", run: 1, lv: 2, taglia: "$400.000", ds: "Visto alla sottostazione Con Ed di Hunts Point. Ogni blackout localizzato potrebbe essere lui.", pw: "Elettrocinesi" },
      { n: "Rhino", real: "Aleksei Sytsevich", run: 0, lv: 2, ds: "Fermato sul Brooklyn Bridge il 21 ottobre dopo aver ribaltato tre autobus.", pw: "Superforza, armatura" },
      { n: "Bullseye", real: "Identità incerta", run: 1, lv: 1, taglia: "$500.000", ds: "Non lancia mai due volte. Avvicinarsi solo in gruppo.", pw: "Mira perfetta" },
      { n: "Typhoid Mary", real: "Mary Walker", run: 1, lv: 1, taglia: "$200.000", ds: "Due personalità, nessuna amichevole. Vista a Hell's Kitchen.", pw: "Pirocinesi, telecinesi" },
      { n: "Scorpione", real: "Mac Gargan", run: 0, lv: 2, ds: "Catturato in un parcheggio del Queens il 3 novembre.", pw: "Tuta, coda" },
      { n: "Shocker", real: "Herman Schultz", run: 1, lv: 1, taglia: "$150.000", ds: "Due rapine in banca a Flushing. Lascia crepe nei caveau.", pw: "Guanti vibranti" },
      { n: "Mister Negative", real: "Martin Li", run: 1, lv: 2, taglia: "$350.000", ds: "Ha finanziato mense per i poveri. Ora finanzia altro.", pw: "Energia Darkforce" },
      { n: "Crossbones", real: "Brock Rumlow", run: 1, lv: 2, taglia: "$450.000", ds: "Ex agente S.H.I.E.L.D. Possibili legami con l'Hydra.", pw: "Addestramento militare" },
      { n: "L'Uomo Porpora", real: "Zebediah Killgrave", run: 1, lv: 2, taglia: "$600.000", ds: "Non ascoltatelo. Non rispondetegli. Non obbedite.", pw: "Controllo mentale con la voce" },
      { n: "Mysterio", real: "Quentin Beck", run: 1, lv: 2, taglia: "$300.000", ds: "Avvistato in tre punti della città nello stesso minuto.", pw: "Illusioni, effetti speciali" },
      { n: "Avvoltoio", real: "Adrian Toomes", run: 0, lv: 2, ds: "Abbattuto sopra il Navy Yard il 9 novembre.", pw: "Imbracatura di volo" },
      { n: "Whiplash", real: "Mark Scarlotti", run: 1, lv: 1, taglia: "$180.000", ds: "Lavora su commissione. Le fruste tagliano l'acciaio.", pw: "Fruste energetiche" }
    ]
  };

  D.risorse = {
    intro: "Equipaggiamento, mezzi e basi. Ogni oggetto occupa caselle di carico (Leggero 3, Normale 5, Pesante 6). Gli oggetti speciali si ottengono con progetti di vita privata, Risorse della squadra o in gioco.",
    rulesT: "Carico e Risorse",
    rules: ["Prima di una scena scegli il carico: Leggero (3), Normale (5) o Pesante (6). Gli oggetti si dichiarano quando servono, finché c'è spazio.", "Risorse (0–4) è il valore della squadra: denaro, tecnologia, favori. Una Risorsa spesa può comprare un oggetto speciale, un'attività di vita privata in più o un mezzo per un caso.", "Gli oggetti di Livello superiore al personaggio richiedono un progetto (orologio da 6 o 8) e l'approvazione dello staff."],
    groups: [
      { n: "Equipaggiamento", k: "Si porta addosso", items: [
        { n: "Costume", w: "0 carico", ds: "Nasconde l'identità. Armatura 1 per scena.", req: "Rinforzato: armatura 2, ma carico 1." },
        { n: "Telefono criptato", w: "0 carico", ds: "Comunicazioni sicure con la squadra.", req: "+1d a Hackerare contro intercettazioni." },
        { n: "Rampino", w: "1 carico", ds: "Per i tetti di chi non vola.", req: "Muoversi in verticale senza penalità." },
        { n: "Kit medico", w: "1 carico", ds: "Bende, adrenalina, punti di sutura.", req: "Riduci di un livello un danno, una volta per scena." },
        { n: "Arma da mischia", w: "1 carico", ds: "Bastone, katana, sai, manganello.", req: "" },
        { n: "Arma da fuoco", w: "1–2 carico", ds: "Pistola o fucile. Rumorosa.", req: "Esposizione +1 se usata in pubblico." }
      ] },
      { n: "Tecnologia", k: "Costosa, rara, fragile", items: [
        { n: "Ricetrasmittente della polizia", w: "1 carico", ds: "Ascolti l'Unità 77 prima che arrivi.", req: "+1d a Indagare sugli incidenti in corso." },
        { n: "Drone", w: "2 carico", ds: "Occhi in cielo, per pochi minuti.", req: "Indagare a distanza; si può abbattere." },
        { n: "Inibitore di potere", w: "2 carico", ds: "Tecnologia del Raft, rubata.", req: "Per un'azione, un potere nemico non può andare al massimo." },
        { n: "Armatura completa", w: "Pesante", ds: "Solo per chi sa costruirla o può pagarla.", req: "Richiede l'archetipo Genio o un progetto approvato." }
      ] },
      { n: "Mezzi e basi", k: "Della squadra", items: [
        { n: "Furgone", w: "Risorse 1", ds: "Discreto, capiente, rintracciabile.", req: "" },
        { n: "Moto", w: "Risorse 1", ds: "Veloce nel traffico.", req: "+1d a Muoversi negli inseguimenti in strada." },
        { n: "Covo", w: "Base", ds: "Un retrobottega, un magazzino, un tetto.", req: "Recuperare in vita privata con +1d." },
        { n: "Laboratorio", w: "Base", ds: "Per progetti e analisi.", req: "+1 segmento ai progetti di tecnologia." },
        { n: "Torre", w: "Base, Livello Città+", ds: "Visibile, protetta, sorvegliata.", req: "Esposizione −1 a fine caso, ma la squadra è sempre rintracciabile." }
      ] }
    ]
  };

  D.glossario = [
    ["Ordinanza 77", "Dal 1° gennaio 2027 ogni individuo potenziato che opera a New York deve registrarsi presso l'Unità 77."],
    ["Unità 77", "Reparto misto NYPD e Damage Control che applica l'Ordinanza 77."],
    ["Damage Control", "L'agenzia che ripulisce dopo gli scontri e paga le taglie sugli evasi del Raft."],
    ["Blackout", "Le 72 ore senza corrente, dal 17 al 19 ottobre 2026."],
    ["Raft", "Il carcere di massima sicurezza per detenuti potenziati, vicino a Rikers Island."],
    ["Fisk Renewal", "La fondazione di Wilson Fisk che finanzia la ricostruzione di Hell's Kitchen."],
    ["Esposizione", "Da 0 a 9: quanto ti hanno visto. A 9 avanza l'orologio Identità."],
    ["Fama", "Da −3 (minaccia) a +3 (eroe): cosa pensa di te New York."],
    ["Doppia Vita", "Il sistema di gioco del forum, un hack di Forged in the Dark."],
    ["The Pulse", "L'app del Daily Bugle per le segnalazioni di individui potenziati."]
  ];
})();
