# The Pulse · Marvel GDR

GDR play-by-forum Marvel su ForumFree: **[marvelprovacciagdr.forumfree.it](https://marvelprovacciagdr.forumfree.it)** (forum chiuso agli ospiti finché non apre).

- **Ambientazione:** New York, oggi, dopo il Blackout di ottobre e l'Ordinanza 77. Solo personaggi canon, timeline libera. → [AMBIENTAZIONE.md](AMBIENTAZIONE.md)
- **Sistema:** *Doppia Vita*, hack di Forged in the Dark. → [DOPPIA-VITA.md](DOPPIA-VITA.md)
- **Skin:** il forum è l'app *The Pulse* del Daily Bugle: mappa in diretta, segnalazioni, orologi di città, scanner, fascicoli. Fotografica, niente fumetto. Attiva sul forum, vedi sotto.

## Prototipo

Un solo file HTML con quattro viste: live, zona, dossier e sistema.

**[Apri il prototipo](https://htmlpreview.github.io/?https://github.com/remonplague/The-Pulse/blob/main/prototipo/index.html)** · [Zona: Hell's Kitchen](https://htmlpreview.github.io/?https://github.com/remonplague/The-Pulse/blob/main/prototipo/index.html#zona/hellskitchen) · [Dossier](https://htmlpreview.github.io/?https://github.com/remonplague/The-Pulse/blob/main/prototipo/index.html#dossier) · [Sistema](https://htmlpreview.github.io/?https://github.com/remonplague/The-Pulse/blob/main/prototipo/index.html#sistema)

Ora e meteo di New York sono reali (Open-Meteo). Il resto è di esempio. Foto da Unsplash.

## La skin sul forum

La skin è attiva su ForumFree: il codice del commit in uso è nel riquadro HTML "in cima". Il forum resta chiuso agli ospiti: chi non ha un account vede solo la schermata bloccata di The Pulse.

| File | Cosa fa |
|---|---|
| `pls.js` | Il motore: una sola barra (i menu di ForumFree sono icone che aprono finestre al clic), prima pagina a schermate intere (redazione con le otto sezioni fuori gioco, mappa di New York, orologi di città, avvistati, Bugle, i Dodici del Raft, scanner, bollettino), testate di sezioni e discussioni, post, fascicoli, registro, capitoli del Manuale, compendio, profilo, posta e pagine di servizio, tiri di Doppia Vita e orologi nei post |
| `pls.css` | La grafica |
| `pls-boot.js` | Tema e ingresso riservato |
| `pls-data.js` | Il compendio: archetipi, poteri, fazioni, ricercati, risorse, glossario |
| `forumfree/` | I quattro riquadri HTML e i colori di emergenza |
| `content/` | I testi del Manuale e del compendio, come sono stati pubblicati |

**Aggiornare la skin.** Si caricano i file nuovi su GitHub e, nel riquadro HTML "in cima" di ForumFree, si sostituisce il codice del commit (compare quattro volte).

**La prima pagina.** Orologi di città, editoriale del Bugle, sondaggio, conto alla rovescia, nastro dell'ultim'ora, Raft, scanner e canon disponibili si scrivono nel riquadro HTML "homepage" (`forumfree/3-homepage.html`): ogni riga ha un attributo spiegato in cima al file. Le segnalazioni in diretta, i numeri delle zone e gli avvistati arrivano da soli dal forum.

**Gli avvistati.** Si aggiornano da soli: sono i personaggi (non gli account) che hanno scritto in una zona di gioco nelle ultime 24 ore, riconosciuti dal codice `[pg:numero]` nel post o dall'account che ha la scheda approvata. Dopo di loro vengono le schede approvate e i canon liberi del riquadro homepage.

**Le sezioni fuori gioco.** Otto, in alto nella prima pagina: Redazione (con Alleanze), Ingresso, Il Manuale, Registro (con Schede approvate, Schede in revisione, Risorse e tecnologia), Personaggi occupati, Cercasi legami, Off Topic (con Giochi e contest), Archivio dei casi chiusi.

**Le discussioni.** La trama: 81317410, nella Bacheca delle Allerte (il titolo "Le minacce avanzano" in prima pagina porta lì). Manuale: 81316635–81316644 (il modello di scheda è 81316640). Compendio: archetipi 81316645, poteri 81316646, fazioni 81316647, ricercati 81316649, risorse 81316650. Scheda di esempio: Daredevil 81316651.

**I tiri nei post.** `[tira 3d Colpire rischiosa standard]`, `[resisti 2d Corpo]`, `[fortuna 2d]`, `[ingaggio 2d]`, `[orologio 3/6 Nome]`. Il risultato dipende dal numero del messaggio, quindi è uguale per tutti e non cambia se il post viene modificato.

## Struttura del forum

| Categoria | Sezioni |
|---|---|
| The Pulse | Redazione · Ingresso · Il Manuale · Alleanze |
| Dossier | Registro · Schede approvate · Schede in revisione · Personaggi occupati · Cercasi legami · Risorse e tecnologia |
| Basi | Torri e covi · Vita privata · Laboratori e infermerie · Bacheca delle Allerte |
| Allerte | Livello Strada · Livello Città · Livello Nazione · Livello Mondo · Livello Cosmo |
| Manhattan | Midtown e Times Square · Hell's Kitchen · Harlem e Upper Manhattan · Greenwich Village e Downtown |
| Gli altri distretti | Brooklyn · Queens · Bronx e Staten Island · Isole e acque |
| Oltre New York | Stati Uniti · Il resto del mondo · Fuori dal pianeta |
| Multiverso | Universi alternativi · What If… · Flashback e flashforward · Crossover |
| Fuori dal gioco | Off Topic · Giochi e contest · Archivio dei casi chiusi |

Il progetto prima si chiamava *Fairy-Tail-GDR*: i vecchi file sono nella cronologia dei commit.

---
GDR amatoriale e non ufficiale. Marvel e i suoi personaggi appartengono ai rispettivi proprietari.
