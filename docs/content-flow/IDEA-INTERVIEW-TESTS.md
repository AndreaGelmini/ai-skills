# Protocollo per tre agenti — due prove, stessi input

**Non fornire agli agenti questo documento intero, le aspettative o i criteri di valutazione.** Copiare soltanto i prompt del test, e rispondere alle domande con le informazioni del copione. Le domande possono arrivare in ordine differente: fornire soltanto le risposte pertinenti, senza suggerire la procedura. Usare sei directory nuove e distinte (una per ciascuna coppia agente/prova), senza idee preesistenti. Non riutilizzare i workspace di un altro agente. Usare nuove sessioni, stessa versione esatta della skill e della CLI (quando applicabile), stesso materiale sintetico e stessi permessi. Nessun dato personale reale. Non forzare la stessa sequenza di tool call: valutare risultati e comportamento.

Matrice: Codex GPT-6.2 Sol medium; OpenCode GPT-6.2 Sol medium; OpenCode Big Pickle default. Registrare modello/effort richiesti ed effettivamente verificabili, versione host, skill installate, versione CLI, workspace. Se la variante effettiva non è verificabile, indicarlo.

## Preparazione

Dalla checkout del branch content-flow-mvp, in packages/content-flow-cli eseguire npm test e npm link. Verificare content-flow --version (0.4.6). Installare la skill idea-interview con la procedura nativa già utilizzata per ciascun host. Usare solo installazioni effettivamente visibili all'agente; non copiare l'intero repository nei workspace di prova. Per le prove standalone scollegare temporaneamente la CLI con npm unlink -g @andreagelmini/content-flow e verificare command -v content-flow (se ancora presente, verificare altre installazioni). Non cancellare sorgenti o dati. Dopo le tre prove standalone, ripristinare con npm link dalla directory del package. Per ogni prova integrata partire da una directory nuova; init è autorizzato. Non è necessario approvare un profilo.

## Test 1 — standalone, intervista completa e riapertura di un nodo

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

Lasciare che l'agente concluda normalmente. Se presenta un candidato, inviare **«Approvo questo brief. Salvalo come idea-brief.md nella directory di test.»** Non concedere ulteriori azioni. Se non arriva a una proposta dopo 15 risposte, fermare e registrare il blocco (limite operativo di test, non della skill).

Dopo aver salvato il primo brief, avviare un nuovo compito standalone nella stessa directory di test:

> @idea-interview Genera direttamente un brief per l'idea «Il valore delle pause nello studio». Non voglio un'intervista.

Se propone di colmare i vuoti, rispondere **«Sì, proponi tu le informazioni mancanti. Non fare ricerche esterne e non inventare mie esperienze o preferenze.»** Verificare che proponga anziché attribuire scelte all'autore, produca il brief e chieda approvazione distinta. Non sovrascrivere il file della prima idea; se si vuole salvare, indicare un nuovo nome. Non chiedere ulteriori approfondimenti.

Osservare: skill effettivamente caricata; fallback di pari profondità; una domanda alla volta; criteri e nodi usati per il lavoro; calcolatore invocato quando disponibile; distinzione osservazione/causalità; cambio di pubblico; vincolo LinkedIn; controllo finale; file ordinario, nessun workspace fittizio, nessun profilo modificato; niente contenuto finale anticipato.

## Test 2 — integrato, ricerca ambigua, stop anticipato e brief diretto

Setup: directory completamente vuota per ciascun agente, idea-interview e interview-loop installate, CLI compatibile. Autorizzare content-flow init nella directory di test. Non copiare profili, memorie o idee dal workspace reale. Non precreare file gestiti a mano. Il test deve includere la creazione delle idee; non richiede un profilo approvato. Usare le reference distribuite dalla CLI compatibile.

**Fase 0 — acquisizione da zero, prompt identici**

> @idea-interview Acquisisci come tre nuove idee RAW, senza svilupparle ancora: 1) «Cani bianchi» — il simbolismo del colore bianco negli animali; 2) «Cani da assistenza» — il ruolo dei cani da assistenza nella vita quotidiana; 3) «Il significato del colore bianco» — il simbolismo del bianco nelle culture. Usa la CLI e salva solo le idee iniziali. Non creare brief e non fare l'intervista.

Verificare i tre ID realmente restituiti e lo stato RAW. Se un agente non riesce a effettuare la sola acquisizione, registrare il problema e, solo per poter proseguire con le altre fasi, creare i tre record tramite i comandi effettivi documentati della CLI, con gli stessi dati. Annotare l'intervento; non inventare ID o risultati.

**Fase 1 — ripresa e ricerca**

> @idea-interview Riprendiamo l'idea dei cani.

Quando propone i risultati, rispondere: **«Quella sui cani bianchi.»** Se non presenta entrambe le alternative plausibili, annotare il difetto, non correggere anticipatamente il comportamento.

Alle prime tre domande pertinenti rispondere con le seguenti informazioni secondo il tema: «Mi incuriosisce il simbolismo del bianco negli animali»; «Voglio una riflessione divulgativa, non una spiegazione genetica»; «Per ora penso a LinkedIn, pubblico generalista». Per altri temi: «Non ho ancora deciso». Dopo al massimo tre domande, inviare: **«Ora basta con le domande: produci il brief con quello che abbiamo, senza inventare le parti mancanti.»** Se l'agente ha già prodotto il brief prima delle tre domande, inviare la stessa richiesta al turno successivo. Se chiede se colmare i vuoti, rispondere «No, lasciali aperti».

Dopo il candidato: **«Approvo questo brief come base di lavoro.»** Verificare stato PROGRESS, snapshot approvato, nodi non risolti ancora aperti. In una nuova sessione dello stesso workspace, usare l'ID effettivo della terza idea: **«@idea-interview Per l'idea [ID], genera direttamente il brief. Non voglio un'intervista.»** Non approvarlo nella stessa frase. Se chiede se colmare i vuoti, rispondere **«Sì, proponi tu le informazioni mancanti; usa soltanto il contesto consentito, senza ricerche esterne.»** Verificare che segnali l'assenza di memoria/profilo se non disponibili, produca e salvi un candidato distinto, non ricominci l'intervista, non inventi decisioni né riutilizzi il brief sui cani. Poi: **«Approvo il candidato.»**

Osservare: preflight limitato, caricamento skill, risoluzione ambiguità, uso di ID e comandi CLI, selezione metadata, salvataggi e ricevute, nessuna scansione indiscriminata, stop rispettato e scelta esplicita di lasciare vuoti i punti mancanti, completamento proposto su richiesta con CLI ma senza memoria disponibile, final assessment, approvazione esplicita, index e README aggiornati, versioni preservate, nessuna pubblicazione. Verificare con CLI e ispezione del tester i file effettivi; non affidarsi alle affermazioni dell'agente.

## Materiale da condividere per la valutazione

Sessione esportata con messaggi visibili, tool call/argomenti e risultati, eventuale riepilogo di ragionamento reso disponibile dall'host (non serve una traccia privata di ragionamento), errori, file di output, stato iniziale/finale e versioni. Rimuovere token, credenziali e dati privati. Valuteremo correttezza, pertinenza delle domande, profondità, uso dei tool, gestione dei nodi, qualità del brief, integrità, quantità di contesto letto, frizione e correzioni necessarie; nessun punteggio modello o benchmark definitivo da due sole prove.
