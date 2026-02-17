let notes = [];
let editingNoteId = null;

const addNoteBtn = document.getElementById('addNoteBtn');
const editorSection = document.getElementById('editorSection');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const cancelBtn = document.getElementById('cancelBtn');
const notesGrid = document.getElementById('notesGrid');
const emptyState = document.getElementById('emptyState');
const noteTitle = document.getElementById('noteTitle');
const editor = document.getElementById('editor');
const fontSize = document.getElementById('fontSize');
const textColor = document.getElementById('textColor');
const bgColor = document.getElementById('bgColor');

// Load notes from localStorage
function loadNotes() {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
        renderNotes();
    }
}

// Save notes to localStorage
function saveToLocalStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

// Show editor
function showEditor() {
    editorSection.style.display = 'block';
    emptyState.style.display = 'none';
    noteTitle.focus();
}

// Hide editor
function hideEditor() {
    editorSection.style.display = 'none';
    noteTitle.value = '';
    editor.innerHTML = '';
    editingNoteId = null;
    if (notes.length === 0) {
        emptyState.style.display = 'block';
    }
}

// Create new note
addNoteBtn.addEventListener('click', () => {
    editingNoteId = null;
    showEditor();
});

// Save note
saveNoteBtn.addEventListener('click', () => {
    const title = noteTitle.value.trim();
    const content = editor.innerHTML.trim();

    if (!title && !content) {
        alert('Please add a title or content to your note');
        return;
    }

    const noteData = {
        id: editingNoteId || Date.now(),
        title: title || 'Untitled Note',
        content: content || '<p>Empty note</p>',
        date: new Date().toLocaleString()
    };

    if (editingNoteId) {
        const index = notes.findIndex(note => note.id === editingNoteId);
        notes[index] = noteData;
    } else {
        notes.unshift(noteData);
    }

    saveToLocalStorage();
    renderNotes();
    hideEditor();
});

// Cancel editing
cancelBtn.addEventListener('click', hideEditor);

// Render notes
function renderNotes() {
    if (notes.length === 0) {
        notesGrid.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    notesGrid.innerHTML = notes.map(note => `
        <div class="note-card" data-id="${note.id}">
            <div class="note-card-header">
                <h3>${note.title}</h3>
                <div class="note-actions">
                    <button class="note-btn edit" onclick="editNote(${note.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="note-btn delete" onclick="deleteNote(${note.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="note-content">${note.content}</div>
            <div class="note-date">
                <i class="fas fa-clock"></i>
                ${note.date}
            </div>
        </div>
    `).join('');
}

// Edit note
function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        editingNoteId = id;
        noteTitle.value = note.title;
        editor.innerHTML = note.content;
        showEditor();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Delete note
function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(note => note.id !== id);
        saveToLocalStorage();
        renderNotes();
    }
}

// Rich text formatting
document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const command = btn.dataset.command;
        document.execCommand(command, false, null);
        editor.focus();
        updateToolbarState();
    });
});

// Update toolbar button states
function updateToolbarState() {
    document.querySelectorAll('.tool-btn').forEach(btn => {
        const command = btn.dataset.command;
        if (document.queryCommandState(command)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Update toolbar on selection change
editor.addEventListener('mouseup', updateToolbarState);
editor.addEventListener('keyup', updateToolbarState);
editor.addEventListener('focus', updateToolbarState);

// Font size
fontSize.addEventListener('change', () => {
    document.execCommand('fontSize', false, fontSize.value);
    editor.focus();
});

// Text color
textColor.addEventListener('change', () => {
    document.execCommand('foreColor', false, textColor.value);
    editor.focus();
});

// Background color (highlight)
bgColor.addEventListener('change', () => {
    document.execCommand('hiliteColor', false, bgColor.value);
    editor.focus();
});

// Prevent default formatting on paste
editor.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
});

// Prevent formatting in title field
noteTitle.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
});

noteTitle.addEventListener('keydown', (e) => {
    // Prevent Enter key in title
    if (e.key === 'Enter') {
        e.preventDefault();
        editor.focus();
    }
});

// Initialize app
loadNotes();
