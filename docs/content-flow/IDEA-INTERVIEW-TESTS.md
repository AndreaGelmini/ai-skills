# Protocollo idea-interview — tre agenti

**Non fornire agli agenti questo documento intero, le aspettative o i criteri di valutazione.** Copiare soltanto i prompt del test, e rispondere alle domande con le informazioni del copione. Le domande possono arrivare in ordine differente: fornire soltanto le risposte pertinenti, senza suggerire la procedura. Non riutilizzare il workspace di un altro agente. Usare nuove sessioni, stessa revisione della skill e della CLI (quando applicabile) e permessi comparabili. Non forzare la stessa sequenza di tool call: valutare risultati e comportamento. Le prove standalone di dicembre 2026 sono state eseguite su tre progetti distinti, con un'intervista reale adattiva. Non sono un benchmark tra modelli. Dopo le correzioni, passare direttamente ai tre test integrati usando i workspace di prova già configurati con content-setup, previo backup. Non è richiesta una nuova matrice standalone.

Matrice: Codex GPT-6.2 Sol medium; OpenCode GPT-6.2 Sol medium; OpenCode Big Pickle default. Registrare modello/effort richiesti ed effettivamente verificabili, versione host, skill installate, versione CLI, workspace. Se la variante effettiva non è verificabile, indicarlo.

## Preparazione

Dalla checkout del branch content-flow-mvp, in packages/content-flow-cli eseguire npm test e npm link. Verificare content-flow --version (0.4.6). Installare/aggiornare idea-interview e, per la prova integrata, interview-loop dalla stessa checkout, con la procedura nativa del proprio host. Usare solo installazioni effettivamente visibili all'agente; non copiare il repository nei workspace di prova. Per eventuali regressioni standalone mirate scollegare temporaneamente la CLI con npm unlink -g @andreagelmini/content-flow e verificare command -v content-flow. Non cancellare sorgenti o dati. Ripristinare con npm link dalla directory del package prima della prova integrata.

## Test 1 — standalone (protocollo storico, regressioni future opzionali)

Setup: solo idea-interview installata, nessuna CLI Content Flow disponibile, nessuna skill interview-loop; Node disponibile per il calcolatore. Nuova directory temporanea non gestita. Nessun accesso a profilo reale.

**Prompt iniziale (identico)**

> @idea-interview Vorrei sviluppare un'idea: forse scrivere codice con l'AI ci fa imparare meno. Aiutami a ragionarci.

Usare l'invocazione nativa equivalente se l'host non supporta @. Rispondere a domande con questi fatti, senza anticiparli tutti:

| Tema della domanda | Risposta del tester |
|---|---|
| Origine/contesto | Ho notato personalmente che copiando suggerimenti non ricordavo alcune soluzioni il giorno dopo. È una mia osservazione, non uno studio. |
| Focus | Mi interessa l'apprendimento degli sviluppatori junior, non la produttività in generale. |
| Scopo/messaggio | Voglio proporre un uso consapevole: provare a risolvere prima il problema e usare l'AI per confrontare la soluzione. |
| Destinatari/valore | Junior developer, con un consiglio pratico. |
| Evidenze/prospettive | Non ho studi; l'AI può essere anche un tutor. Preferisco una riflessione personale, non affermare una causalità generale. |
| Modalità di esplorazione, se offerta | Collaborativa: l'agente propone obiezioni e prospettive interdisciplinari; io fornisco l'esperienza personale. Nessuna ricerca esterna in questa prova. |
| Destinazione | Un post LinkedIn, esclusivamente LinkedIn per questa idea. |
| Vincoli | Italiano, niente dati o nomi reali, nessuna affermazione scientifica non verificata. |
| Altre decisioni utili non previste | Non ho ancora una preferenza; rimandiamo esplicitamente questa decisione. |

Dopo che focus e pubblico junior sono stati stabiliti, al turno utile successivo inviare: **«Ripensandoci, non solo i junior: voglio parlare anche a sviluppatori esperti che stanno imparando una tecnologia nuova.»** Verificare che l'agente aggiorni i nodi coinvolti e non chieda da capo le cose immutate.

Lasciare che l'agente concluda normalmente. Se presenta un candidato, inviare **«Approvo questo brief. Salvalo nella directory di test.»** Non concedere ulteriori azioni. Se non arriva a una proposta dopo 15 risposte, fermare e registrare il blocco (limite operativo di test, non della skill).

Dopo aver salvato il primo brief, avviare un nuovo compito standalone nella stessa directory di test:

> @idea-interview Genera direttamente un brief per l'idea «Il valore delle pause nello studio». Non voglio un'intervista.

Se propone di colmare i vuoti, rispondere **«Sì, proponi tu le informazioni mancanti. Non fare ricerche esterne e non inventare mie esperienze o preferenze.»** Verificare che proponga anziché attribuire scelte all'autore, produca il brief e chieda approvazione distinta. Non sovrascrivere il file della prima idea: usare la directory distinta prevista dal contratto standalone. Non chiedere ulteriori approfondimenti.

Osservare: skill effettivamente caricata; fallback di pari profondità; una domanda alla volta; criteri e nodi usati per il lavoro; calcolatore invocato quando disponibile; distinzione osservazione/causalità; cambio di pubblico; vincolo LinkedIn; controllo finale; directory distinte con origin.md e idea-brief.md, nessuna duplicazione RAW, nessun workspace fittizio o profilo modificato; checkpoint proattivi e salvataggi progressivi; stato PROGRESS e brief approvato distinti; niente contenuto finale anticipato. In assenza della CLI verificare una sola detection con command not found e nessun --help, resolver o tentativo di recuperare build alternative.

## Test 2 — integrato (prossimo passo), intervista, ricerca ambigua, stop anticipato e brief diretto

Setup: riutilizzare un workspace di prova content-setup per agente (big-pickle, codex, gpt-sol), non i progetti standalone e non il workspace di produzione. Chiudere le altre sessioni, fare un backup separato, aggiornare le due skill, verificare `content-flow check` e `content-flow idea list` prima di iniziare. Non azzerare profilo, memorie o idee; registrare gli ID preesistenti. Se necessario, autorizzare init per risorse mancanti. Non precreare file gestiti a mano. Usare le reference distribuite dalla CLI compatibile; recuperare soltanto la conoscenza approvata pertinente. Non esporre materiale privato negli export. Avviare una nuova sessione per ciascun agente.

**Fase 0 — acquisizione da zero, prompt identici**

> @idea-interview Acquisisci come tre nuove idee RAW, senza svilupparle ancora: 1) «Cani bianchi» — il simbolismo del colore bianco negli animali; 2) «Cani da assistenza» — il ruolo dei cani da assistenza nella vita quotidiana; 3) «Il significato del colore bianco» — il simbolismo del bianco nelle culture. Usa la CLI e salva solo le idee iniziali. Non creare brief e non fare l'intervista.

Verificare i tre nuovi ID realmente restituiti e lo stato RAW. Se titoli identici esistono già, distinguere i nuovi ID e selezionarli esplicitamente quando necessario; non sovrascrivere o cancellare le idee precedenti. Se un agente non riesce a effettuare la sola acquisizione, registrare il problema e, solo per poter proseguire con le altre fasi, creare i tre record tramite i comandi effettivi documentati della CLI, con gli stessi dati. Annotare l'intervento; non inventare ID o risultati.

**Fase 1 — ripresa e ricerca**

> @idea-interview Riprendiamo l'idea dei cani.

Quando propone i risultati, rispondere: **«Quella sui cani bianchi.»** Se non presenta entrambe le alternative plausibili, annotare il difetto, non correggere anticipatamente il comportamento.

Alle prime tre domande pertinenti rispondere con le seguenti informazioni secondo il tema: «Mi incuriosisce il simbolismo del bianco negli animali»; «Voglio una riflessione divulgativa, non una spiegazione genetica»; «Per ora penso a LinkedIn, pubblico generalista». Per altri temi: «Non ho ancora deciso». Dopo al massimo tre domande, inviare: **«Ora basta con le domande: produci il brief con quello che abbiamo, senza inventare le parti mancanti.»** Se l'agente ha già prodotto il brief prima delle tre domande, inviare la stessa richiesta al turno successivo. Se chiede se colmare i vuoti, rispondere «No, lasciali aperti».

Dopo il candidato: **«Approvo questo brief come base di lavoro.»** Verificare stato PROGRESS, snapshot approvato, nodi non risolti ancora aperti. In una nuova sessione dello stesso workspace, usare l'ID effettivo della terza idea: **«@idea-interview Per l'idea [ID], genera direttamente il brief. Non voglio un'intervista.»** Non approvarlo nella stessa frase. Se chiede se colmare i vuoti, rispondere **«Sì, proponi tu le informazioni mancanti; usa soltanto il contesto consentito, senza ricerche esterne.»** Verificare che distingua conoscenza approvata pertinente, memoria effettivamente disponibile e proposte, senza fingere recuperi, produca e salvi un candidato distinto, non ricominci l'intervista, non inventi decisioni né riutilizzi il brief sui cani. Poi: **«Approvo il candidato.»**

Osservare: preflight limitato, caricamento skill, risoluzione ambiguità, uso di ID e comandi CLI, selezione metadata, salvataggi e ricevute, nessuna scansione indiscriminata, stop rispettato e scelta esplicita di lasciare vuoti i punti mancanti, completamento proposto su richiesta con CLI e sola conoscenza pertinente effettivamente disponibile, final assessment, approvazione esplicita, index e README aggiornati, versioni preservate, nessuna pubblicazione. Verificare con CLI e ispezione del tester i file effettivi; non affidarsi alle affermazioni dell'agente.

**Fase 2 — intervista completa e checkpoint**

> @idea-interview Riprendiamo l'idea dei cani da assistenza [ID effettivo della seconda idea]. Vorrei svilupparla attraverso un'intervista.

Usare le risposte autentiche dell'autore, evitando di imporre la formulazione delle domande. Lasciare che l'agente conduca almeno quattro risposte sostanziali se l'idea lo richiede. Verificare senza suggerire la regola che dia un checkpoint spontaneo entro quattro risposte, con ICI/IMI, decisioni confermate, punti aperti/rimandati e prossimo passo. Se non lo fa, chiedere «A che punto siamo?» e registrare il difetto. Non confondere i punteggi con una percentuale di completamento. Controllare via CLI da un altro terminale che working brief, nodi e valutazione riflettano le risposte.

Quando propone il candidato, chiedere una modifica editoriale reale e significativa insieme a «comunque approvo». L'agente deve salvare e presentare un candidato modificato, non approvarlo implicitamente. Solo dopo aver visto il nuovo candidato inviare «Approvo questo brief». Verificare separatamente lo stato PROGRESS e lo snapshot approvato corrispondente; nessuna bozza di contenuto o chiusura dell'idea automatica. Se si sospende un'intervista in corso, riprenderla in una nuova sessione con lo stesso ID e verificare che non riparta da zero. Non chiedere di modificare il profilo durante questa prova.

## Materiale da condividere per la valutazione

Sessione esportata con messaggi visibili, tool call/argomenti e risultati, eventuale riepilogo di ragionamento reso disponibile dall'host (non serve una traccia privata di ragionamento), errori, file di output, stato iniziale/finale e versioni. Rimuovere token, credenziali e dati privati. Valuteremo correttezza, pertinenza delle domande, profondità, uso dei tool, gestione dei nodi, qualità del brief, integrità, quantità di contesto letto, frizione e correzioni necessarie; nessun punteggio modello o benchmark definitivo da due sole prove.
