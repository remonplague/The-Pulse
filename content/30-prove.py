# le discussioni di prova, una per sezione (si pubblicano a 31 secondi l'una dall'altra)
import json
DD, BC = "81316651", "81317482"
def pg(t, txt): return "[pg:" + t + "]\n" + txt.strip()
Q = []
def add(f, title, desc, body, pin=False): Q.append({"f": f, "title": title, "desc": desc, "body": body.strip(), "pin": pin})

# ---------- il post di gioco grande: Black Cat a Midtown ----------
add("65123657", "Il diamante della Torre", "Avengers Tower, 61° piano · 23:58", pg(BC, """
[b]Livello Città · posizione rischiosa · su invito[/b]

Il sessantunesimo piano della Avengers Tower ha un difetto che nessun ingegnere di Stark ha mai segnato in un rapporto: la presa d'aria della cucina del personale è larga trentotto centimetri, e Felicia Hardy ne misura trentasei di spalle.

«Puntuali come un'emicrania» sussurra al telefono usa e getta, mentre il vento di dicembre le tira il collo di pelliccia contro la guancia. Sotto di lei Midtown è un acquario acceso: taxi gialli, schermi di Times Square, le notifiche di The Pulse che rimbalzano da un telefono all'altro. Qualcuno, da qualche parte, ha appena segnalato un gatto nero su un cornicione. Peggio per lui: nessuno gli crederà.

Gli Avengers sono a Washington per un'audizione sull'Ordinanza 77. Lo dicevano i telegiornali alle otto, lo confermava il calendario di Pepper Potts alle nove (rubato, s'intende, ma con molto garbo). Al sessantunesimo piano resta solo una teca, e nella teca resta solo una cosa: il Cuore di Kunlun, un diamante che secondo il Bugle «non è di questo mondo» e secondo Felicia è soprattutto di nessuno.

Sfila la grata con due dita, conta fino a tre e scivola dentro. Il condotto sa di metallo e di caffè bruciato.

[tira 3d Celarsi rischiosa standard]

Ultima curva. Sotto la griglia, la sala è un buio blu punteggiato di led. Felicia sorride. Poi vede la luce rossa che si accende sopra la teca, una sola, piccola, puntuale.

[orologio 2/6 La Torre si sveglia]

«Ah» dice. «Quindi qualcuno è rimasto a casa.»
"""))

# ---------- basi ----------
add("65123648", "L'attico che non esiste", "Upper East Side · un attico intestato a nessuno", pg(BC, """
[b]Livello Strada · posizione controllata · aperta a tutti[/b]

L'attico al trentesimo piano di Park Avenue risulta sfitto dal 2019. Il portiere lo sa, l'amministratore lo sa, e il gatto nero che dorme sul divano di velluto lo sa meglio di tutti. Felicia rientra dalla finestra, non dalla porta: per abitudine, e perché la porta ha tre telecamere di The Pulse puntate addosso da quando il palazzo di fronte è passato alla Fisk Renewal.

Lascia cadere la borsa sul tappeto. Dentro, niente di rubato: una bottiglia di vino buono, pane, e una busta con il sigillo del penitenziario di Ryker's. L'udienza di suo padre è fissata per giovedì.

Si siede sul pavimento, la schiena contro il vetro, e apre la busta con un artiglio. Chiunque bussi stanotte la troverà così: scalza, in tuta, a leggere la calligrafia di un ladro.
"""))
add("65123649", "Affitto arretrato", "Studio Nelson & Murdock · lunedì, 8:40", pg(DD, """
[b]Livello Strada · posizione controllata · su invito[/b]

La lettera del padrone di casa è sulla scrivania da tre giorni. Matt non la può leggere, ma non ne ha bisogno: Foggy l'ha letta ad alta voce due volte, la seconda con l'accento di Wilson Fisk, e la terza volta ha smesso di ridere.

Due mesi di affitto. Tre clienti che pagano in torte, uno in lasagne, una signora di Hell's Kitchen che paga in preghiere e ha già messo le loro anime in fila per una candela a San Giuda. Lo studio puzza di caffè vecchio e di carta umida, e da sotto la porta arriva il passo di qualcuno che non ha appuntamento.

Tacchi. Un profumo costoso che non vuole essere notato. Un battito tranquillo, troppo tranquillo per chi sale tre piani a piedi.

«Foggy» dice Matt senza alzarsi. «Metti via le lasagne. Abbiamo una cliente.»
"""))
add("65123650", "Punti di sutura", "Clinica notturna di Claire Temple · 3:10", pg(DD, """
[b]Livello Strada · posizione rischiosa · aperta a tutti[/b]

[resisti 2d Corpo]

Claire non dice niente quando lo vede entrare dalla porta di servizio, e questo è peggio di qualsiasi predica. Accende la lampada, indica il lettino con il mento, apre la cassetta.

«Costole?» chiede soltanto.

«Due. Forse tre. Il terzo era un amico del secondo.» Matt si sfila la maschera e la stoffa si stacca dalla pelle con un rumore che fa una smorfia a tutti e due.

La clinica è una ex lavanderia a gettoni con un'insegna che ancora lampeggia SELF SERVICE. Di giorno ci sono vaccini e febbri dei bambini, di notte ci sono quelli come lui: gente che non può andare al Metro-General perché all'accettazione adesso chiedono il codice dell'Ordinanza 77.

Fuori piove. Dentro, l'ago entra ed esce con la pazienza di chi l'ha già fatto troppe volte. Matt conta i battiti di Claire per non contare i punti. Sono più veloci del solito.

«C'è qualcun altro» dice. «Di là. Nel retro.»
"""))

# ---------- allerte (narratore dello staff) ----------
add("65123652", "Caso 001 · Il furgone di Turk", "Allerta di Livello Strada · Hell's Kitchen, Molo 50", """
[b]Allerta · Livello Strada · narratore: staff · posti: 3[/b]

Da una settimana un furgone bianco senza targa si ferma al Molo 50 ogni notte alle 2:15. Scarica casse lunghe, le carica su un camion della Fisk Renewal e riparte. Il conducente è Turk Barrett, che di solito vende orologi falsi e informazioni vere. Le casse ronzano.

[b]Che cosa sappiamo[/b]
- Tre segnalazioni su The Pulse, tutte cancellate entro un'ora.
- Un portuale dice di aver visto «una pistola che sembrava un phon, ma che ha bucato un container».
- L'Unità 77 ha chiesto le registrazioni del molo. La capitaneria ha detto di sì, poi le registrazioni sono sparite.

[b]Orologi[/b]
[orologio 0/4 Il carico lascia la città]
[orologio 0/6 Fisk se ne accorge]

[b]Ingaggio[/b]
Il primo che risponde tira l'ingaggio per tutti: [ingaggio 2d]
Posizione di partenza: rischiosa. Le scene si giocano a turni di 72 ore.
""")
add("65123653", "Caso 002 · Linea 7 spenta", "Allerta di Livello Città · Queens, da Flushing a Long Island City", """
[b]Allerta · Livello Città · narratore: staff · posti: 4[/b]

Alle 18:40 di un martedì la linea 7 si ferma tra Flushing e Long Island City. Quattordici treni, novemila persone, nessuna corrente. La MTA parla di guasto. Il guasto, però, ha una voce: nelle carrozze buie gli altoparlanti ripetono la stessa frase, ogni tre minuti, in sei lingue. «Restate seduti. Vi stiamo contando.»

[b]Che cosa sappiamo[/b]
- La rete elettrica di Queens funziona. Solo la 7 è spenta, come durante il Blackout.
- Un ragazzo di Astoria giura di aver visto «un uomo fatto di fili» camminare sul binario.
- Oscorp ha comprato un capannone ad Astoria tre settimane fa.

[orologio 0/6 Il panico sale in superficie]
[orologio 0/8 Chi conta, finisce di contare]

Il primo che risponde tira l'ingaggio: [ingaggio 2d]
""")
add("65123654", "Caso 003 · Il convoglio dell'Unità 77", "Allerta di Livello Nazione · New Jersey Turnpike", """
[b]Allerta · Livello Nazione · narratore: staff · posti: 4[/b]

L'Unità 77 trasferisce tre detenuti potenziati dal Raft a una struttura federale nel Nevada. Il percorso è segreto. Il percorso è anche su tutti i telefoni di New York da stamattina alle sei, pubblicato da un account di The Pulse che non esiste più.

Il convoglio parte alle 22:00 dal Lincoln Tunnel. Tre furgoni blindati, due elicotteri, un agente S.H.I.E.L.D. che ufficialmente è in ferie.

[b]Domande per chi entra[/b]
- Siete lì per proteggere il convoglio, per fermarlo o per capire chi l'ha venduto?
- Siete registrati all'Ordinanza 77? Se no, cosa succede se una telecamera vi riprende?

[orologio 0/6 Qualcuno attacca il convoglio]
[orologio 0/4 Il nome dell'informatore]
""")
add("65123655", "Caso 004 · Segnale dall'Artico", "Allerta di Livello Mondo · Svalbard, base Alpha", """
[b]Allerta · Livello Mondo · narratore: staff · posti: 5[/b]

Da quattro notti le aurore sopra le Svalbard hanno la forma di un codice. Lo ha decifrato una studentessa dell'Empire State University, ospite di Reed Richards: è una richiesta di atterraggio, firmata con un nome che nessun archivio terrestre riconosce.

Gli Avengers sono divisi: c'è chi vuole rispondere, chi vuole tacere, chi vuole sparare per primo. Il governo norvegese ha chiesto aiuto a New York. New York ha mandato voi.

[orologio 0/8 L'atterraggio]
[orologio 0/6 Il mondo lo viene a sapere]
""")
add("65123656", "Caso 005 · Una stella in più", "Allerta di Livello Cosmo · cielo sopra Manhattan", """
[b]Allerta · Livello Cosmo · narratore: staff · posti: 5[/b]

Stanotte, alle 3:33, sopra Central Park è comparsa una stella che non c'era. Non si muove con le altre. Non compare nelle foto. La vedono solo i bambini sotto i dieci anni e, a sentire il Sanctum Sanctorum, chiunque abbia mai fatto un patto che non ha rispettato.

Wong ha chiuso le finestre del Sanctum con la cera. Doctor Strange non risponde da due giorni.

[orologio 0/8 La stella scende]
[orologio 2/6 La città dimentica di guardare in alto]
""")

# ---------- le zone ----------
add("65123658", "Sui tetti della 47esima", "Tetti tra la 46esima e la 47esima · 1:20", pg(DD, """
[b]Livello Strada · posizione rischiosa · aperta a tutti[/b]

Hell's Kitchen di notte ha un suono preciso: il ronzio delle insegne, il gocciolio delle grondaie, i cantieri della Fisk Renewal che non dormono mai. Stanotte c'è una nota in più. Un tonfo sordo, tre palazzi più a est, come qualcosa di pesante che atterra su una lamiera.

Daredevil corre sul bordo del tetto senza guardare dove mette i piedi. Non ne ha bisogno. Salta.

[tira 2d Muoversi rischiosa standard]

Atterra accovacciato sul cornicione della 47esima. Sotto di lui, nel vicolo, quattro battiti. Tre sono veloci e spaventati. Il quarto è lento, regolare, come quello di qualcuno che ha già fatto questo lavoro.

«Non sparate» dice, abbastanza forte da farsi sentire. «È tardi, piove, e io ho già una giornata pessima.»
"""))
add("65123659", "Un debito da Harlem's Paradise", "Harlem's Paradise · la sala sul retro, 23:00", pg(BC, """
[b]Livello Strada · posizione rischiosa · su invito[/b]

Al piano di sopra suonano jazz, al piano di sotto contano soldi. Felicia entra dall'ingresso principale, in un vestito verde bottiglia e senza nessuna intenzione di pagare il coperto.

«Mariah ti aspetta» dice il buttafuori, e la frase non suona come un invito.

La sala sul retro è piccola, fumosa, con un tavolo da biliardo coperto da un telo. Sul telo c'è una collana di perle che Felicia conosce bene: l'ha rubata lei, due anni fa, e l'ha rivenduta a qualcuno che evidentemente non sapeva tenere la bocca chiusa.

[tira 2d Convincere rischiosa standard]

«Mariah» sorride. «Dimmi che non mi hai chiamata per le perle. Sarebbe così banale.»
"""))
add("65123660", "Chinatown, campanello rotto", "Mott Street, sopra la lavanderia · 22:15", pg(DD, """
[b]Livello Strada · posizione controllata · aperta a tutti[/b]

Il campanello dell'appartamento 4B è rotto da quando la signora Chen ci si è trasferita, nel 1987. Matt lo sa perché lei glielo ripete ogni volta, con il tono di chi spiega a un avvocato che le leggi sono tutte sbagliate.

Stasera la signora Chen non apre. La porta è socchiusa, la radio accesa su una stazione cantonese, il tè ancora caldo sul tavolo. Nella stanza c'è odore di gelsomino, di polvere da sparo e di qualcosa che Matt non riconosce: metallo e ozono, come l'aria prima di un temporale.

Si inginocchia. Sul pavimento, un'impronta che non è di una scarpa.

[tira 1d Indagare controllata standard]
"""))
add("65123661", "Red Hook, container 19", "Moli di Red Hook · 2:00", pg(BC, """
[b]Livello Città · posizione rischiosa · aperta a tutti[/b]

Il container 19 è arrivato da Madripoor senza bolla di carico, senza nome sul manifesto e con un lucchetto che costa più del container stesso. Felicia lo ammira come si ammira un quadro.

«Sei bellissimo» dice al lucchetto. «E sei anche molto, molto stupido.»

Le gru di Red Hook si muovono anche di notte, lente come dinosauri. Ogni volta che passano sopra il molo il faro le gira addosso e lei si appiattisce contro la lamiera, il cuore che batte il tempo di una canzone che le piace.

[tira 3d Celarsi rischiosa standard]

Il lucchetto cede al secondo tentativo. Dentro il container c'è buio, e nel buio qualcosa respira.
"""))
add("65123662", "Una cliente da Astoria", "Astoria, sotto la linea 7 · 19:30", pg(DD, """
[b]Livello Strada · posizione controllata · su invito[/b]

La cliente lo aspetta in una tavola calda greca sotto i binari della 7, e ogni volta che passa un treno le tazze tremano sul bancone. Si chiama Dina Kostas, ha sessantadue anni e un figlio arrestato dall'Unità 77 senza un'accusa scritta.

«Mi hanno detto che lei non chiede soldi» dice.

«Le hanno detto male. Chiedo soldi, solo che non me li danno.» Matt sorride, e lei, per la prima volta da quando è entrato, respira. Il suo cuore smette di correre.

Sopra di loro un treno si ferma tra due stazioni, e non riparte. Le luci della tavola calda tremano. Dina guarda il soffitto come se aspettasse qualcosa.

«Succede sempre, da ottobre» dice. «Mio figlio diceva che non è un guasto.»
"""))
add("65123663", "Il traghetto delle 4:30", "Staten Island Ferry, ponte inferiore · 4:30", pg(BC, """
[b]Livello Strada · posizione controllata · aperta a tutti[/b]

Il traghetto per Staten Island è gratuito, caldo e vuoto alle quattro e mezza del mattino. Per questo è il posto preferito di Felicia per gli appuntamenti di lavoro: nessuno sale sul traghetto delle 4:30 per caso.

Sul ponte inferiore c'è un uomo con un cappotto troppo leggero e una valigetta troppo pesante. La Statua della Libertà passa a sinistra, verde e fredda.

«Lei è la Gatta» dice l'uomo, senza guardarla.

«Io sono una passeggera. La Gatta è una leggenda metropolitana.» Felicia si siede accanto a lui, accavalla le gambe, guarda il mare. «Cosa c'è nella valigetta?»

«Una mappa del Raft. Quella vera.»
"""))
add("65123664", "Quello che porta la marea", "Governors Island, banchina est · alba", pg(DD, """
[b]Livello Città · posizione rischiosa · aperta a tutti[/b]

La marea dell'alba porta a riva bottiglie, alghe, un pallone sgonfio e, stamattina, una divisa arancione del Raft. Vuota. Bagnata. Con il numero di matricola strappato via a morsi.

Matt la trova perché la sente prima di arrivarci: odore di sale, di gasolio e di sangue vecchio di qualche giorno. Si accovaccia sulla banchina di Governors Island, le dita sul tessuto ruvido.

Sull'acqua, a un miglio, il Raft si staglia contro il cielo grigio come un dente rotto. Nove evasi ancora in città. Questa divisa dice che forse sono otto. O che qualcuno vuole far credere che lo siano.

[orologio 1/4 Chi ha lasciato la divisa]
"""))

# ---------- oltre New York ----------
add("65123665", "Atlantic City, tavolo sei", "New Jersey · casinò Brimstone, 1:45", pg(BC, """
[b]Livello Strada · posizione rischiosa · su invito[/b]

Al tavolo sei del Brimstone si gioca a baccarat con fiches nere da diecimila dollari. Felicia ne ha tre, prese in prestito a un emiro distratto nell'ascensore. Quando la sfortuna lavora per te, il baccarat diventa quasi noioso.

Il croupier perde la carta. Il vicino rovescia il drink. La pallina della roulette, due tavoli più in là, salta fuori dalla ruota e rotola fino ai suoi piedi.

«Signorina» dice una voce alle sue spalle. Il direttore di sala ha un sorriso professionale e due gorilla molto poco professionali. «Il proprietario vorrebbe offrirle da bere.»

Il proprietario del Brimstone, dicono, è un uomo che non esce mai al sole.
"""))
add("65123666", "Madripoor, porto basso", "Lowtown, Madripoor · mezzogiorno", pg(BC, """
[b]Livello Nazione · posizione disperata · su invito[/b]

A Madripoor il sole di mezzogiorno non illumina, schiaccia. Lowtown puzza di pesce, gasolio e soldi sporchi, e Felicia ci si muove come in un salotto che conosce: occhiali scuri, cappello largo, nessuna fretta.

Il container 19 partiva da qui. La ditta che l'ha spedito ha un ufficio sopra una friggitoria, una segretaria che non alza gli occhi dal telefono e una porta blindata con un simbolo inciso: un serpente che si morde la coda.

[tira 2d Convincere disperata standard]

«Ho un appuntamento» dice Felicia, togliendosi gli occhiali. «Non è sull'agenda, perché sono una sorpresa.»
"""))
add("65123667", "Trasmissione dall'Area Blu", "La Luna, Area Blu · ora di Greenwich 03:00", """
[b]Scena del narratore · Livello Cosmo · aperta a chi ha un motivo per essere lassù[/b]

La base S.W.O.R.D. nell'Area Blu della Luna riceve un messaggio ogni ventotto giorni dal 1961. Di solito è un ronzio. Questa volta è una voce, e parla con l'accento di Brooklyn.

«Qui è la Luna» dice la voce. «Ci sentite? Abbiamo trovato una cosa vostra. Venite a riprendervela prima che si svegli.»

L'operatrice di turno, la tenente Abigail Brand, ha registrato tutto, ha cancellato tutto e ha chiamato tre persone. Una di loro, adesso, siete voi.

[orologio 0/6 Quello che dorme si sveglia]
""")

# ---------- multiverso ----------
add("65123668", "Dove il Blackout non è mai finito", "Terra-1610 · Hell's Kitchen, anno uno dopo il buio", pg(DD, """
[b]Universo alternativo · Livello Città · aperta a tutti[/b]

Qui la luce non è mai tornata. Hell's Kitchen vive di generatori, candele e baratto, e la Fisk Renewal vende l'elettricità un'ora alla volta, in cambio di firme su contratti che nessuno legge.

Questo Matt Murdock non ha mai smesso di indossare la maschera, perché di giorno non c'è più nessun tribunale dove fare l'avvocato. Il suo studio è un rifugio. La sua chiesa è un ospedale. I suoi sensi sono l'unica radio della zona: sente tutto, sempre, e la notte non dorme più.

Stanotte, per la prima volta in un anno, sente un lampione accendersi. Uno solo, sulla Decima Avenue.
"""))
add("65123669", "E se avesse detto sì?", "What If · Chiesa di St. Patrick, un sabato di giugno", pg(BC, """
[b]What If · Livello Strada · su invito[/b]

E se, quella notte sul tetto, quando lui si è tolto la maschera e le ha chiesto di smettere, Felicia avesse detto sì?

St. Patrick è piena di fiori bianchi e di gente che non sa niente: zia May in prima fila con il fazzoletto, Mary Jane in terza con il sorriso più falso di New York, Mariah Dillard che è venuta solo per vedere chi c'era. Felicia, in un abito senza schiena, cammina lungo la navata e conta le uscite. Vecchie abitudini.

All'altare, Peter si sistema il papillon per la quarta volta. Il prete apre il libro.

Nella cripta, sotto i piedi di tutti, scatta l'allarme di una cassaforte.
"""))
add("65123670", "Quando ancora vedeva", "Flashback · Hell's Kitchen, 2001, la palestra di Fogwell", pg(DD, """
[b]Flashback · Livello Strada · su invito[/b]

La palestra di Fogwell, nel 2001, odora di cuoio, sudore e sigari spenti. Matty Murdock ha nove anni, due occhi che vedono benissimo e un padre che sul ring prende i pugni che gli dicono di prendere.

«Non si combatte per vincere, ragazzo» dice Battlin' Jack, slacciandosi i guantoni. «Si combatte per rialzarsi.»

Matt annuisce, e non capisce. Capirà fra tre settimane, su un marciapiede, con un camion rovesciato e un liquido che brucia negli occhi. Ma oggi è un martedì qualunque, e suo padre gli insegna a fasciarsi le mani.
"""))
add("65123671", "Un'altra città, un altro gatto", "Crossover · un tetto che non è di New York", pg(BC, """
[b]Crossover · Livello Strada · aperta a chi viene da un altro forum[/b]

Felicia si sveglia su un tetto che non conosce, sotto un cielo con troppe stelle e una luna leggermente sbagliata. La città intorno non ha grattacieli: ha torri, ponti di pietra, lanterne che galleggiano da sole.

Il gatto nero che dorme sul suo petto la guarda come se fosse lei l'intrusa.

«D'accordo» dice Felicia, alzandosi e spolverandosi la tuta. «Chi mi ha rubata?»

Dal tetto accanto qualcuno la sta osservando. Ha un mantello, un cappuccio, e nessuna idea di cosa sia un telefono.
"""))

# ---------- fuori dal gioco ----------
add("65112874", "Come si consegna un fascicolo", "Il Registro, in tre passi", """
Il Registro raccoglie tutti i fascicoli: quelli approvati, quelli in revisione, l'emporio delle risorse.

[b]In tre passi[/b]
- [b]Prenota[/b] il canon e il prestavolto in Personaggi occupati.
- [b]Copia il modello[/b] dal capitolo IV del Manuale e compilalo.
- [b]Apri una discussione[/b] in Schede in revisione, con il nome in codice come titolo e il vero nome nella descrizione.

Lo staff risponde entro 72 ore. Quando il fascicolo è timbrato lo spostiamo in Schede approvate e da quel momento il personaggio può entrare in gioco.
""", pin=True)
add("65112873", "Partnership: come chiederla", "Il modulo per affiliarsi a The Pulse", """
Siamo felici di affiliarci con altri GDR, play by forum e siti a tema. Copiate il modulo, compilatelo e aprite una discussione con il nome del vostro forum come titolo.

[code]
Nome del forum:
Indirizzo:
Genere e ambientazione:
Banner (88x31 o 200x40):
Referente:
[/code]

Lo staff risponde entro una settimana. Il nostro banner è nella colonna di destra.
""", pin=True)
add("65112876", "Jessica Jones", "Jessica Campbell Jones · Colosso · bozza", """
Nome in codice: Jewel
Vero nome: Jessica Campbell Jones
Ritratto: 1542389134-ee23a1aa8e71
Identità: Pubblica
Archetipo: Colosso
Livello: Strada
Zona: Hell's Kitchen
Base: Alias Investigations, un ufficio con la porta di vetro rotta
Squadra: Difensori (non ufficiali)
Età: 31
Origine: Forest Hills, Queens
Vita civile: Investigatrice privata, pessima con i clienti, ottima con i casi
Ordinanza 77: Registrato
Fama: 0
Esposizione: 1
Orologio identità: 0/8
Intelletto: 2
Forza: 4
Velocità: 2
Resistenza: 4
Proiezione d'energia: 1
Combattimento: 2
Colpire: 2
Muoversi: 1
Celarsi: 0
Distruggere: 3
Indagare: 3
Studiare: 0
Inventare: 0
Hackerare: 0
Ispirare: 0
Convincere: 0
Contatti: 1
Intimidire: 1
Stress: 0
Traumi: nessuno
Danni:
Armatura: Giubbotto di pelle
Sfogo: Whisky, e la porta chiusa a chiave
Credo: Non sono un'eroina. Sono quella che arriva dopo.
Equipaggiamento: Macchina fotografica, Fiaschetta, Telefono con troppe chiamate perse
Carico: Normale
Prestavolto: da indicare
Giocatore: Skylark

[b]Poteri[/b]
- Forza sovrumana: solleva auto, sfonda porte, ferma un uomo con una mano. Al massimo: +1 effetto a Distruggere o Colpire (1 stress). Limite: è forte, non agile: nei posti stretti e in equilibrio è come chiunque altro.

[b]Abilità speciali[/b]
- Pelle dura: i colpi che fermerebbero un uomo la rallentano. Effetto: una casella di armatura speciale contro le armi da mischia.

[b]Aspetto[/b]
Jeans, giubbotto di pelle, sciarpa anche ad agosto. Occhiaie permanenti e lo sguardo di chi ha già capito che le stai mentendo.

[b]Carattere[/b]
In bozza: lo finisco stasera.

[b]Storia[/b]
In bozza.

[b]Legami[/b]
- Luke Cage: è complicato, +1
- Daredevil: il vicino che salta sui tetti, 0
""")
add("65112877", "Volti e canon occupati", "L'elenco si aggiorna da solo con i fascicoli", """
#prestavolti
I canon e i prestavolto già in uso. L'elenco si aggiorna da solo: lo legge il forum dai fascicoli approvati e in revisione.

Per prenotare un canon o un volto rispondete qui con il nome del personaggio e il prestavolto. La prenotazione dura 7 giorni, poi va consegnato il fascicolo.
""", pin=True)
add("65112878", "Cercasi: Foggy Nelson", "Daredevil cerca il suo socio", """
[b]Chi cerco[/b]
Franklin «Foggy» Nelson, socio dello studio Nelson & Murdock e migliore amico di Matt dai tempi dell'università.

[b]Il legame[/b]
Foggy sa tutto: la maschera, i tetti, le costole incrinate. Lo copre con i clienti, lo sgrida con gli amici, gli porta il caffè alle sette di mattina. Lo studio non paga l'affitto da due mesi e lui è l'unico che ha ancora un piano.

[b]Cosa offro[/b]
Scene di studio legale, cause impossibili, cene da Josie's, litigi veri e amicizia ancora più vera.

[b]Contatti[/b]
Messaggio privato a Skylark, o rispondete qui.
""")
add("65112879", "Richiesta: guanti con gli artigli", "Black Cat · equipaggiamento", """
[b]Personaggio[/b]: Black Cat
[b]Che cosa[/b]: guanti in fibra di carbonio con artigli retrattili, per arrampicarsi sulle pareti lisce e graffiare le serrature elettroniche.
[b]Da dove arriva[/b]: un favore di un fabbricante di Madripoor, pagato con un diamante che non era suo.
[b]Effetto richiesto[/b]: Muoversi sulle pareti verticali senza tiro in posizione controllata. In combattimento contano come arma leggera.
[b]Carico[/b]: leggero, 1 casella.
""")
add("65123672", "Cosa state guardando questo inverno?", "Serie, film, fumetti: il thread del divano", """
Fuori fa freddo, a New York piove, e i personaggi possono aspettare un'ora. Cosa state guardando, leggendo, giocando?

Comincio io: ho ripreso i vecchi numeri di Daredevil di Bendis e Maleev, perché ogni volta che scrivo Matt mi viene voglia di rileggere come lo facevano parlare loro. E sto aspettando la nuova stagione di una serie che non nomino per scaramanzia.
""")
add("65123673", "Contest di dicembre: la prima pagina del Bugle", "Scrivete l'editoriale di J. Jonah Jameson", """
[b]Il contest[/b]
Scrivete la prima pagina del Daily Bugle del 24 dicembre: titolo, sottotitolo e un editoriale di J. Jonah Jameson (massimo 300 parole) contro uno dei personaggi in gioco. Il vostro o quello di un altro.

[b]Come partecipare[/b]
Rispondete qui entro il 22 dicembre. Una risposta a testa.

[b]Il premio[/b]
La pagina vincitrice esce davvero sulla home del forum, nella sezione del Bugle, per tutta la settimana di Natale. E il personaggio preso di mira guadagna +1 Fama, perché nessuno ama un eroe come lo ama chi lo odia.
""", pin=True)
add("65123674", "Caso 000 · La notte del Blackout", "Concluso · 17–20 ottobre 2026", """
[b]Caso concluso · Livello Città · narratore: staff[/b]

Il caso che ha aperto il gioco. Tre notti al buio, dodici evasi dal Raft, una città che si è difesa da sola.

[b]Esito[/b]
- Tre evasi ripresi, nove ancora liberi.
- [orologio 6/6 Il Blackout] concluso.
- La Fisk Renewal compra il primo palazzo a Hell's Kitchen il quarto giorno.
- Nasce The Pulse: due milioni di download in tre giorni.

[b]Chi c'era[/b]
Daredevil, Black Cat e un vigilante con il cappuccio che nessuno ha ancora identificato.

Le scene concluse arrivano qui dal narratore o da chi le ha aperte, con l'esito scritto nell'ultimo post.
""")

json.dump(Q, open("/home/claude/pls/q-all.json", "w"), ensure_ascii=False)
print(len(Q), sum(len(x["body"]) for x in Q))
