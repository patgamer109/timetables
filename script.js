// Variabili globali
let employeesList = [];
const MAX_ROWS = 12;
const DAYS = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];

// Inizializzazione al caricamento della pagina
document.addEventListener('DOMContentLoaded', async () => {
    await loadEmployees();
    initializeDateInput();
    createTableRows();
    loadDataForDate();
    setupEventListeners();
});

// Carica la lista dei dipendenti dal tag script nell'HTML
async function loadEmployees() {
    try {
        // Prima prova a caricare dai dati incorporati nell'HTML
        const dataElement = document.getElementById('dipendenti-data');
        if (dataElement) {
            const data = JSON.parse(dataElement.textContent);
            employeesList = data.dipendenti;
            console.log('Dipendenti caricati con successo:', employeesList.length);
            return;
        }
        
        // Se non trova i dati incorporati, prova con fetch (per server)
        const response = await fetch('data/dipendenti.json');
        const data = await response.json();
        employeesList = data.dipendenti;
        console.log('Dipendenti caricati da file:', employeesList.length);
    } catch (error) {
        console.error('Errore nel caricamento dei dipendenti:', error);
        alert('Errore nel caricamento della lista dipendenti. Verifica che il file sia presente.');
    }
}

// Ottiene il lunedì della settimana per una data specifica
function getMondayOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay(); // 0 = domenica, 1 = lunedì, ..., 6 = sabato
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Aggiusta se è domenica
    return new Date(d.setDate(diff));
}

// Aggiorna la label del range di settimana
function updateWeekRangeLabel() {
    const selectedDate = document.getElementById('date-input-start').value;
    if (selectedDate) {
        const date = new Date(selectedDate + 'T00:00:00');
        const monday = getMonday(date);
        const sunday = getSunday(date);
        
        const mondayStr = monday.toLocaleDateString('it-IT');
        const sundayStr = sunday.toLocaleDateString('it-IT');
        
        document.getElementById('week-range').textContent = mondayStr + ' - ' + sundayStr;
    }
}

// Inizializza i campi data con la data attuale
function initializeDateInput() {
    const today = new Date();
    
    document.getElementById('date-input-start').value = today.toISOString().split('T')[0];
    updateWeekRangeLabel();
}

// Crea le righe della tabella (massimo 12)
function createTableRows() {
    const tbody = document.getElementById('timetable-body');
    tbody.innerHTML = '';

    for (let i = 0; i < MAX_ROWS; i++) {
        const row = document.createElement('tr');
        
        // Colonna dipendente (combobox)
        const employeeCell = document.createElement('td');
        employeeCell.className = 'employee-cell';
        const select = document.createElement('select');
        select.className = 'employee-select';
        select.dataset.row = i;
        
        // Opzione vuota
        const emptyOption = document.createElement('option');
        emptyOption.value = '';
        emptyOption.textContent = '-- Seleziona --';
        select.appendChild(emptyOption);
        
        // Aggiungi dipendenti
        employeesList.forEach(emp => {
            const option = document.createElement('option');
            option.value = emp;
            option.textContent = emp;
            select.appendChild(option);
        });
        
        select.addEventListener('change', () => calculateTotals(i));
        employeeCell.appendChild(select);
        row.appendChild(employeeCell);

        // Colonne giorni della settimana
        DAYS.forEach(day => {
            const dayCell = document.createElement('td');
            dayCell.className = 'day-cell';
            
            const timeGroup = document.createElement('div');
            timeGroup.className = 'time-group';
            
            // Prima coppia ora inizio/fine
            const pair1 = createTimePair(i, day, 0);
            timeGroup.appendChild(pair1);
            
            // Seconda coppia ora inizio/fine
            const pair2 = createTimePair(i, day, 1);
            timeGroup.appendChild(pair2);
            
            dayCell.appendChild(timeGroup);
            row.appendChild(dayCell);
        });

        // Colonna totale settimanale
        const totalCell = document.createElement('td');
        totalCell.className = 'total-cell';
        totalCell.dataset.row = i;
        totalCell.textContent = '0:00';
        row.appendChild(totalCell);

        tbody.appendChild(row);
    }
}

// Crea una coppia di input per ora inizio/fine
function createTimePair(row, day, pairIndex) {
    const pair = document.createElement('div');
    pair.className = 'time-pair';
    
    // Aggiungi classe per il colore del bordo basato sull'indice
    const colorClass = pairIndex === 0 ? 'pair-first' : 'pair-second';
    
    const startInput = document.createElement('input');
    startInput.type = 'time';
    startInput.className = `time-input ${colorClass}`;
    startInput.dataset.row = row;
    startInput.dataset.day = day;
    startInput.dataset.pair = pairIndex;
    startInput.dataset.type = 'start';
    startInput.addEventListener('change', () => calculateTotals(row));
    
    const endInput = document.createElement('input');
    endInput.type = 'time';
    endInput.className = `time-input ${colorClass}`;
    endInput.dataset.row = row;
    endInput.dataset.day = day;
    endInput.dataset.pair = pairIndex;
    endInput.dataset.type = 'end';
    endInput.addEventListener('change', () => calculateTotals(row));
    
    pair.appendChild(startInput);
    pair.appendChild(endInput);
    
    return pair;
}

// Calcola i totali per una riga specifica
function calculateTotals(row) {
    let weeklyMinutes = 0;

    DAYS.forEach(day => {
        let dailyMinutes = 0;

        // Calcola per entrambe le coppie di orari
        for (let pair = 0; pair < 2; pair++) {
            const startInput = document.querySelector(
                `input[data-row="${row}"][data-day="${day}"][data-pair="${pair}"][data-type="start"]`
            );
            const endInput = document.querySelector(
                `input[data-row="${row}"][data-day="${day}"][data-pair="${pair}"][data-type="end"]`
            );

            if (startInput && endInput && startInput.value && endInput.value) {
                const minutes = calculateMinutesDifference(startInput.value, endInput.value);
                if (minutes > 0) {
                    dailyMinutes += minutes;
                }
            }
        }

        weeklyMinutes += dailyMinutes;
    });

    // Aggiorna il totale settimanale
    const totalCell = document.querySelector(`.total-cell[data-row="${row}"]`);
    if (totalCell) {
        totalCell.textContent = formatMinutes(weeklyMinutes);
    }
}

// Calcola la differenza in minuti tra due orari
function calculateMinutesDifference(start, end) {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    return endMinutes - startMinutes;
}

// Formatta i minuti in ore:minuti
function formatMinutes(totalMinutes) {
    if (totalMinutes < 0) return '0:00';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

// Ottieni il numero della settimana ISO 8601 per una data
function getWeekNumber(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    // Imposta al giovedì della settimana corrente (ISO 8601)
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    // Ottieni il primo giorno dell'anno
    const yearStart = new Date(d.getFullYear(), 0, 1);
    // Calcola il numero della settimana
    const weekNumber = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return weekNumber;
}

// Ottieni il nome del file basato sulla data (formato AAAAss dove ss = settimana)
function getFilenameFromDate(date) {
    const d = new Date(date + 'T00:00:00');
    const year = d.getFullYear();
    const weekNumber = getWeekNumber(date);
    return `${year}${weekNumber.toString().padStart(2, '0')}.json`;
}

// Pulisce la griglia degli orari
function clearGrid() {
    // Pulisci tutti i combobox dei dipendenti
    const employeeSelects = document.querySelectorAll('.employee-select');
    employeeSelects.forEach(select => {
        select.value = '';
    });
    
    // Pulisci tutti gli input tempo
    const timeInputs = document.querySelectorAll('.time-input');
    timeInputs.forEach(input => {
        input.value = '';
    });
    
    // Pulisci tutti i totali
    const totalCells = document.querySelectorAll('.total-cell');
    totalCells.forEach(cell => {
        cell.textContent = '0:00';
    });
    
    alert('✓ Griglia pulita con successo!');
}

// Carica i dati per la data corrente
async function loadDataForDate() {
    const dateInput = document.getElementById('date-input-start');
    const filename = getFilenameFromDate(dateInput.value);
    const filepath = `tables/${filename}`;

    try {
        const response = await fetch(filepath);
        if (response.ok) {
            const data = await response.json();
            populateTableWithData(data);
        } else {
            // File non trovato, resetta la tabella
            resetTable();
        }
    } catch (error) {
        // File non trovato o errore, resetta la tabella
        resetTable();
    }
}

// Popola la tabella con i dati caricati
function populateTableWithData(data) {
    resetTable();

    if (!data.dipendenti || !Array.isArray(data.dipendenti)) return;

    data.dipendenti.forEach((dipendente, index) => {
        if (index >= MAX_ROWS) return;

        // Seleziona il dipendente
        const select = document.querySelector(`.employee-select[data-row="${index}"]`);
        if (select && dipendente.nome) {
            select.value = dipendente.nome;
        }

        // Popola gli orari per ogni giorno
        DAYS.forEach(day => {
            if (dipendente[day] && Array.isArray(dipendente[day])) {
                dipendente[day].forEach((timeRange, pairIndex) => {
                    if (pairIndex < 2) {
                        const [start, end] = timeRange.split('-');
                        
                        const startInput = document.querySelector(
                            `input[data-row="${index}"][data-day="${day}"][data-pair="${pairIndex}"][data-type="start"]`
                        );
                        const endInput = document.querySelector(
                            `input[data-row="${index}"][data-day="${day}"][data-pair="${pairIndex}"][data-type="end"]`
                        );

                        if (startInput && start) startInput.value = start;
                        if (endInput && end) endInput.value = end;
                    }
                });
            }
        });

        // Ricalcola i totali
        calculateTotals(index);
    });
}

// Resetta la tabella
function resetTable() {
    for (let i = 0; i < MAX_ROWS; i++) {
        const select = document.querySelector(`.employee-select[data-row="${i}"]`);
        if (select) select.value = '';

        DAYS.forEach(day => {
            for (let pair = 0; pair < 2; pair++) {
                const startInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="start"]`
                );
                const endInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="end"]`
                );

                if (startInput) startInput.value = '';
                if (endInput) endInput.value = '';
            }
        });

        calculateTotals(i);
    }
}

// Salva i dati in un file JSON
async function saveData() {
    const dateInput = document.getElementById('date-input-start');
    const filename = getFilenameFromDate(dateInput.value);
    
    const data = {
        dipendenti: []
    };

    // Raccogli i dati da tutte le righe
    for (let i = 0; i < MAX_ROWS; i++) {
        const select = document.querySelector(`.employee-select[data-row="${i}"]`);
        if (!select || !select.value) continue;

        const employeeData = {
            nome: select.value
        };

        DAYS.forEach(day => {
            const timeRanges = [];

            for (let pair = 0; pair < 2; pair++) {
                const startInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="start"]`
                );
                const endInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="end"]`
                );

                if (startInput && endInput && startInput.value && endInput.value) {
                    timeRanges.push(`${startInput.value}-${endInput.value}`);
                }
            }

            employeeData[day] = timeRanges;
        });

        data.dipendenti.push(employeeData);
    }

    // Crea il JSON
    const jsonString = JSON.stringify(data, null, 4);
    
    // Verifica se stiamo usando un server (localhost o http)
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        try {
            const response = await fetch('/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    filename: filename,
                    content: data
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                alert(`✓ File ${filename} salvato con successo nella cartella "tables"!`);
                return;
            }
        } catch (error) {
            console.log('Server non disponibile, uso metodo alternativo');
        }
    }
    
    // Prova a usare File System Access API (Chrome/Edge moderni)
    if ('showSaveFilePicker' in window) {
        try {
            const opts = {
                suggestedName: filename,
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] }
                }]
            };
            
            const handle = await window.showSaveFilePicker(opts);
            const writable = await handle.createWritable();
            await writable.write(jsonString);
            await writable.close();
            
            alert(`File ${filename} salvato con successo!\nRICORDA: Salvalo nella cartella "tables" per poterlo ricaricare.`);
            return;
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Errore nel salvataggio:', error);
            }
        }
    }
    
    // Fallback: download tradizionale
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    alert(`File ${filename} scaricato nella cartella Download.\n\n⚠ IMPORTANTE: Per salvare automaticamente nella cartella "tables":\n1. Avvia il server con: python server.py\n2. Apri http://localhost:8000 nel browser\n\nOppure sposta manualmente il file dalla cartella Download a "tables"`);
}

// Ottiene la data di inizio (lunedì) della settimana per una data
function getMonday(date) {
    const d = new Date(date);
    const day = d.getDay(); // 0 = domenica, 1 = lunedì, ..., 6 = sabato
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

// Ottiene la data di fine (domenica) della settimana per una data
function getSunday(date) {
    const d = new Date(date);
    const day = d.getDay(); // 0 = domenica, 1 = lunedì, ..., 6 = sabato
    const diff = d.getDate() - day + (day === 0 ? 0 : 7);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

// Aggiorna il testo di informazione nel modale di copia con il range della settimana
// Genera il titolo completo per il PDF
function generatePDFTitle(selectedDate) {
    const monday = getMonday(new Date(selectedDate));
    const sunday = getSunday(new Date(selectedDate));
    const weekNumber = getWeekNumber(selectedDate);
    const year = monday.getFullYear();
    
    const mondayFormatted = monday.toLocaleDateString('it-IT', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
    });
    
    const sundayFormatted = sunday.toLocaleDateString('it-IT', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
    });
    
    return {
        weekNumber: weekNumber,
        year: year,
        mondayFormatted: mondayFormatted,
        sundayFormatted: sundayFormatted,
        dateRange: `${mondayFormatted} - ${sundayFormatted}`
    };
}

// Genera e stampa il PDF
function printToPDF() {
    const dateInput = document.getElementById('date-input-start');
    const selectedDate = new Date(dateInput.value);
    const titleInfo = generatePDFTitle(dateInput.value);

    // Verifica che jsPDF sia caricato
    if (typeof window.jspdf === 'undefined') {
        alert('Errore nel caricamento della libreria PDF');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('l', 'mm', 'a4'); // landscape, millimetri, A4

    // Titolo
    doc.setFontSize(18);
    doc.text('Orario di Lavoro Dipendenti', 148, 15, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Anno: ${titleInfo.year} - Settimana: ${titleInfo.weekNumber} - Dal: ${titleInfo.mondayFormatted} - Al: ${titleInfo.sundayFormatted}`, 148, 22, { align: 'center' });

    // Prepara i dati per la tabella
    const tableData = [];
    const headers = ['Dipendente', ...DAYS.map(d => d.charAt(0).toUpperCase() + d.slice(1)), 'Totale'];

    for (let i = 0; i < MAX_ROWS; i++) {
        const select = document.querySelector(`.employee-select[data-row="${i}"]`);
        if (!select || !select.value) continue;

        const row = [select.value];

        DAYS.forEach(day => {
            const times = [];
            for (let pair = 0; pair < 2; pair++) {
                const startInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="start"]`
                );
                const endInput = document.querySelector(
                    `input[data-row="${i}"][data-day="${day}"][data-pair="${pair}"][data-type="end"]`
                );

                if (startInput && endInput && startInput.value && endInput.value) {
                    times.push(`${startInput.value}-${endInput.value}`);
                }
            }

            const dailyTotal = document.querySelector(
                `.daily-total[data-row="${i}"][data-day="${day}"]`
            );
            const totalText = dailyTotal ? dailyTotal.textContent : '0:00';
            
            row.push(times.length > 0 ? times.join('\n') + `\n(${totalText})` : '-');
        });

        const weeklyTotal = document.querySelector(`.total-cell[data-row="${i}"]`);
        row.push(weeklyTotal ? weeklyTotal.textContent : '0:00');

        tableData.push(row);
    }

    // Genera la tabella con autoTable
    doc.autoTable({
        head: [headers],
        body: tableData,
        startY: 30,
        theme: 'grid',
        styles: {
            fontSize: 8,
            cellPadding: 2,
            valign: 'middle',
            halign: 'center'
        },
        headStyles: {
            fillColor: [52, 73, 94],
            textColor: 255,
            fontStyle: 'bold'
        },
        columnStyles: {
            0: { cellWidth: 30, halign: 'left' },
            8: { fillColor: [248, 249, 250], fontStyle: 'bold' }
        }
    });

    // Scarica il PDF
    const filename = `orari_${getFilenameFromDate(dateInput.value).replace('.json', '.pdf')}`;
    doc.save(filename);
}

// Aggiorna il testo di informazione nel modale di copia con il range della settimana
function updateCopyTargetInfo() {
    const selectedDate = document.getElementById('copy-target-date').value;
    const infoDiv = document.getElementById('copy-target-info');
    
    if (selectedDate) {
        const selectedDateObj = new Date(selectedDate + 'T00:00:00');
        const monday = getMonday(selectedDateObj);
        const sunday = getSunday(selectedDateObj);
        const weekNumber = getWeekNumber(selectedDateObj);
        const year = monday.getFullYear();
        
        const mondayStr = monday.toLocaleDateString('it-IT');
        const sundayStr = sunday.toLocaleDateString('it-IT');
        const filename = `${year}${String(weekNumber).padStart(2, '0')}.json`;
        
        infoDiv.innerHTML = `<strong>Settimana:</strong> ${mondayStr} - ${sundayStr}<br><strong>File:</strong> ${filename}`;
    } else {
        infoDiv.innerHTML = '';
    }
}

// Gestisce la conferma della copia tra settimane
async function handleCopyConfirm(targetDate) {
    const currentDateInput = document.getElementById('date-input-start').value;
    const sourceFilename = getFilenameFromDate(currentDateInput);
    
    const targetDateObj = new Date(targetDate + 'T00:00:00');
    const targetFilename = getFilenameFromDate(targetDate);
    
    try {
        const response = await fetch('/copy-file', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sourceFile: sourceFilename,
                targetFile: targetFilename
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            const targetDateObj = new Date(targetDate + 'T00:00:00');
            const monday = getMonday(targetDateObj);
            const sunday = getSunday(targetDateObj);
            
            alert(`✓ Settimana copiata con successo!\n\nDa: ${sourceFilename}\nA: ${targetFilename}\n\nPeriodo: ${monday.toLocaleDateString('it-IT')} - ${sunday.toLocaleDateString('it-IT')}`);
        } else {
            alert('Errore nel salvataggio della copia');
        }
    } catch (error) {
        alert('Errore nella comunicazione con il server');
        console.error('Errore:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Bottone Salva
    document.getElementById('save-btn').addEventListener('click', saveData);

    // Bottone Copia
    document.getElementById('copy-btn').addEventListener('click', async function() {
        // Prima salva i dati della settimana corrente
        await saveData();
        
        // Poi apri il modale di copia
        const copyModal = document.getElementById('copy-modal');
        const targetDateInput = document.getElementById('copy-target-date');
        const today = new Date();
        targetDateInput.value = today.toISOString().split('T')[0];
        updateCopyTargetInfo();
        copyModal.style.display = 'block';
    });

    // Bottone Reset
    document.getElementById('reset-btn').addEventListener('click', function() {
        const confirm = window.confirm('Sei sicuro? Questa azione pulirà tutti i dati della griglia degli orari attualmente visualizzati.');
        if (confirm) {
            clearGrid();
        }
    });

    // Bottone Stampa
    document.getElementById('print-btn').addEventListener('click', printToPDF);

    // Bottone Informazioni
    const infoBtn = document.getElementById('info-btn');
    const modal = document.getElementById('info-modal');
    const closeBtn = document.querySelector('.close');

    infoBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Cambio data nel campo "Da"
    document.getElementById('date-input-start').addEventListener('change', function() {
        // Aggiorna la label con il range della settimana
        updateWeekRangeLabel();
        // Carica i dati della settimana basato sul lunedì
        loadDataForDate();
    });
    
    // Aggiorna il range label anche quando la pagina riceve il focus
    document.getElementById('date-input-start').addEventListener('input', function() {
        updateWeekRangeLabel();
    });
    
    // Chiudere il modale di copia con il pulsante X
    document.querySelector('.close-copy').addEventListener('click', function() {
        document.getElementById('copy-modal').style.display = 'none';
    });
    
    // Chiudere il modale di copia quando clicchi su Annulla
    document.getElementById('copy-cancel-btn').addEventListener('click', function() {
        document.getElementById('copy-modal').style.display = 'none';
    });
    
    // Conferma della copia
    document.getElementById('copy-confirm-btn').addEventListener('click', async function() {
        const targetDate = document.getElementById('copy-target-date').value;
        if (targetDate) {
            await handleCopyConfirm(targetDate);
            document.getElementById('copy-modal').style.display = 'none';
        }
    });
    
    // Aggiorna il testo di info quando cambia la data nel modale
    document.getElementById('copy-target-date').addEventListener('change', updateCopyTargetInfo);
    document.getElementById('copy-target-date').addEventListener('input', updateCopyTargetInfo);
    
    // Chiudi il modale se clicchi su background
    window.addEventListener('click', function(event) {
        const copyModal = document.getElementById('copy-modal');
        if (event.target === copyModal) {
            copyModal.style.display = 'none';
        }
    });
}
