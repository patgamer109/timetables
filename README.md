# Gestione Orari Dipendenti

Sistema web per la gestione degli orari di lavoro settimanali dei dipendenti.

## Caratteristiche

### Barra Menu
- **Pulsante Calendario**: Clicca per selezionare una data da un calendario
- **Campi Data**: Mostrano il lunedì (\"Da:\") e la domenica (\"A:\") della settimana selezionata (sola lettura)
- **Pulsante Salva**: Salva gli orari in formato JSON nella cartella `tables`
- **Pulsante Stampa**: Genera un PDF stampabile con gli orari della settimana
- **Pulsante Informazioni**: Mostra le istruzioni per l'uso

### Griglia Orari
- **12 righe** per i dipendenti
- **9 colonne**: Dipendente, Lunedì-Domenica, Totale
- Ogni cella giornaliera contiene:
  - 2 coppie di orari (ora inizio - ora fine)
  - Totale ore giornaliere (calcolato automaticamente)
- Totale settimanale per dipendente

## Utilizzo

### Metodo Consigliato: Con Server Locale

Per salvare automaticamente i file nella cartella `tables` (metodo più veloce):

1. **Avviare l'applicazione**:
   - Windows: Doppio click su `avvia_tutto.bat`
   - Il server si avvierà e il browser si aprirà automaticamente

2. Usare l'applicazione normalmente - i file verranno salvati automaticamente in `tables/`

3. **Fermare l'applicazione** quando hai finito:
   - Chiudi la finestra del browser
   - Oppure chiudi la finestra del server ("Server Orari Dipendenti")

### Metodo Alternativo: Senza Server

1. **Aprire** il file `index.html` direttamente nel browser

2. **Utilizzare l'applicazione**:
   - I file verranno scaricati nella cartella Download
   - **Importante**: Spostare manualmente i file scaricati nella cartella `tables/` per poterli ricaricare

### Funzionalità

1. **Selezionare la data della settimana**: 
   - Clicca il pulsante calendario 📅 nella barra menu
   - Scegli qualsiasi giorno della settimana desiderata
   - I campi "Da" e "A" si aggiornano automaticamente (lunedì e domenica)
   - La griglia carica i dati della settimana corrispondente

2. **Selezionare un dipendente**: Cliccare sulla combobox nella colonna "Dipendente" e scegliere un nome

3. **Inserire gli orari**: 
   - Cliccare sui campi ora per inserire l'orario di inizio e fine
   - È possibile inserire fino a 2 turni per giorno
   - I totali vengono calcolati automaticamente

4. **Salvare i dati**:
   - Cliccare sul pulsante "Salva"
   - Verrà salvato un file JSON con nome `AAAAss.json` (anno + numero settimana)
   - Esempio: `202608.json` per la settimana 8 del 2026
   - **Con server**: Il file viene salvato automaticamente in `tables/`
   - **Senza server**: Spostare manualmente il file dalla cartella Download a `tables/`

5. **Stampare/Esportare PDF**:
   - Cliccare sul pulsante "Stampa"
   - Verrà generato un PDF con la visualizzazione completa degli orari della settimana

## Struttura File

```
timetables/
├── index.html          # Pagina principale
├── style.css           # Stili dell'applicazione
├── script.js           # Logica JavaScript
├── server.py           # Server Python per salvataggio automatico
├── avvia_tutto.bat     # Avvia server e apre browser (Windows)
├── data/
│   └── dipendenti.json # Lista dei dipendenti
└── tables/
    └── *.json          # File con gli orari salvati
```

## Formato File JSON

I file salvati hanno il seguente formato:

```json
{
    "data": "2026-02-24",
    "dipendenti": [
        {
            "nome": "Maria",
            "lunedì": ["09:00-13:00", "14:00-18:00"],
            "martedì": ["09:00-13:00", "14:00-18:00"],
            ...
        }
    ]
}
```

## Requisiti Tecnici

### Per l'uso con server locale (consigliato):
- Python 3.x installato
- Browser web moderno (Chrome, Firefox, Edge, Safari)
- JavaScript abilitato

### Per l'uso senza server:
- Browser web moderno (Chrome, Firefox, Edge, Safari)
- JavaScript abilitato
- Connessione internet (per librerie PDF: jsPDF e autoTable)

## Note

- I totali ore/minuti vengono calcolati automaticamente
- Il formato orario è HH:MM (24 ore)
- **Libertà di scelta della data**: Puoi selezionare qualsiasi data, il sistema caricherà i dati della settimana corrispondente
- **Con server locale**: I file vengono salvati automaticamente in `tables/`
- **Senza server**: I file devono essere spostati manualmente dalla cartella Download a `tables/`
- Il nome del file è basato sulla settimana nel formato `AAAAss.json` dove:
  - `AAAA` = anno (es. 2026)
  - `ss` = numero settimana (01-53)
  - Esempio: `202608.json` per la settimana 8 del 2026
- Prima coppia di orari: **bordo verde**
- Seconda coppia di orari: **bordo blu**

## Dipendenze Esterne

- [jsPDF](https://github.com/parallax/jsPDF) - Generazione PDF
- [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) - Tabelle PDF
