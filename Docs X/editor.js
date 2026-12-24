const { ipcRenderer } = require('electron');

const DOCSX_FONTS = [
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Inter / System', value: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
  { name: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { name: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { name: 'Tahoma', value: 'Tahoma, Geneva, sans-serif' },
  { name: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { name: 'Segoe UI', value: '"Segoe UI", Tahoma, sans-serif' },
  { name: 'Calibri', value: 'Calibri, Candara, Segoe, sans-serif' },
  { name: 'Candara', value: 'Candara, Calibri, Segoe, sans-serif' },
  { name: 'Franklin Gothic', value: '"Franklin Gothic Medium", Arial, sans-serif' },
  { name: 'Gill Sans', value: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif' },
  { name: 'Century Gothic', value: '"Century Gothic", AppleGothic, sans-serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Times New Roman', value: '"Times New Roman", Times, serif' },
  { name: 'Palatino', value: '"Palatino Linotype", "Book Antiqua", Palatino, serif' },
  { name: 'Garamond', value: 'Garamond, Baskerville, "Times New Roman", serif' },
  { name: 'Baskerville', value: 'Baskerville, "Baskerville Old Face", Hoefler Text, serif' },
  { name: 'Cambria', value: 'Cambria, Georgia, serif' },
  { name: 'Book Antiqua', value: '"Book Antiqua", Palatino, serif' },
  { name: 'Courier New', value: '"Courier New", Courier, monospace' },
  { name: 'Consolas', value: 'Consolas, "Courier New", monospace' },
  { name: 'Monaco', value: 'Monaco, Menlo, Consolas, monospace' },
  { name: 'Lucida Console', value: '"Lucida Console", Monaco, monospace' },
  { name: 'Impact', value: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif' },
  { name: 'Arial Black', value: '"Arial Black", Gadget, sans-serif' },
  { name: 'Copperplate', value: 'Copperplate, Papyrus, fantasy' },
  { name: 'Papyrus', value: 'Papyrus, fantasy' },
  { name: 'Comic Sans MS', value: '"Comic Sans MS", "Comic Sans", cursive' },
  { name: 'Brush Script MT', value: '"Brush Script MT", cursive' },
  { name: 'Lucida Handwriting', value: '"Lucida Handwriting", cursive' }
];

let richSurface = null;
let savedRange = null;
let currentFont = DOCSX_FONTS[0];

function injectEditorStyles() {
  if (document.getElementById('docsxEditorStyles')) return;
  const style = document.createElement('style');
  style.id = 'docsxEditorStyles';
  style.textContent = `
    .docsx-font-picker { position: relative; display: inline-block; margin: 0 8px 8px 0; font-family: system-ui, -apple-system, sans-serif; }
    .docsx-font-trigger { min-width: 175px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; font-size: 14px; cursor: pointer; }
    .docsx-font-menu { position: absolute; top: calc(100% + 6px); left: 0; width: 225px; max-height: 260px; overflow-y: auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 6px; box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16); z-index: 1000; }
    .docsx-font-option { width: 100%; text-align: left; padding: 8px 10px; border: none; border-radius: 6px; background: transparent; color: #0f172a; font-size: 15px; cursor: pointer; display: block; }
    .docsx-font-option:hover { background: #f1f5f9; }
    .docsx-font-option.is-active { background: #eff6ff; color: #1d4ed8; font-weight: 600; }
    .docsx-rich-surface { width: 100%; min-height: 320px; padding: 14px; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; color: #0f172a; font-size: 16px; line-height: 1.6; outline: none; white-space: pre-wrap; overflow-y: auto; box-sizing: border-box; }
    .docsx-rich-surface:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
  `;
  document.head.appendChild(style);
}

function getEditorText() {
  if (richSurface) return richSurface.innerText.replace(/\u200B/g, '');
  const editor = document.getElementById('editor');
  return editor ? editor.value : '';
}

function syncTextareaFromSurface(editor, charCount) {
  if (!editor || !richSurface) return;
  const text = getEditorText();
  editor.value = text;
  if (charCount) charCount.innerText = `${text.length} characters`;
}

function saveSelection() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !richSurface) return;
  const range = sel.getRangeAt(0);
  if (richSurface.contains(range.commonAncestorContainer)) {
    savedRange = range.cloneRange();
  }
}

function restoreSelection() {
  if (!richSurface) return;
  richSurface.focus();
  if (!savedRange) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(savedRange);
}

function applyFontToSelection(fontValue, editor, charCount) {
  if (!richSurface) return;
  restoreSelection();
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if (!richSurface.contains(range.commonAncestorContainer)) return;

  if (!range.collapsed) {
    const span = document.createElement('span');
    span.style.fontFamily = fontValue;
    try {
      range.surroundContents(span);
    } catch {
      const frag = range.extractContents();
      span.appendChild(frag);
      range.insertNode(span);
    }
    const next = document.createRange();
    next.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(next);
    savedRange = next.cloneRange();
  } else {
    const span = document.createElement('span');
    span.style.fontFamily = fontValue;
    const zwsp = document.createTextNode('\u200B');
    span.appendChild(zwsp);
    range.insertNode(span);

    const next = document.createRange();
    next.setStart(zwsp, 1);
    next.collapse(true);
    sel.removeAllRanges();
    sel.addRange(next);
    savedRange = next.cloneRange();
  }

  syncTextareaFromSurface(editor, charCount);
}

function mountFontPicker(parent, editor, charCount) {
  if (!parent || document.getElementById('docsxFontPicker')) return;

  const picker = document.createElement('div');
  picker.className = 'docsx-font-picker';
  picker.id = 'docsxFontPicker';
  picker.innerHTML = `
    <button type="button" class="docsx-font-trigger" id="docsxFontTrigger" aria-haspopup="listbox" aria-expanded="false">
      <span id="docsxFontLabel" style="font-family:${currentFont.value};">${currentFont.name}</span>
      <span style="font-size:12px;color:#64748b;">▾</span>
    </button>
    <div class="docsx-font-menu" id="docsxFontMenu" role="listbox" hidden></div>
  `;

  parent.insertBefore(picker, richSurface);

  const trigger = document.getElementById('docsxFontTrigger');
  const menu = document.getElementById('docsxFontMenu');
  const label = document.getElementById('docsxFontLabel');

  function renderMenu() {
    menu.innerHTML = DOCSX_FONTS.map(
      (font) => `
        <button
          type="button"
          class="docsx-font-option ${font.name === currentFont.name ? 'is-active' : ''}"
          data-font-name="${font.name}"
          style="font-family:${font.value};"
          role="option"
        >${font.name}</button>
      `
    ).join('');

    menu.querySelectorAll('.docsx-font-option').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        const picked = DOCSX_FONTS.find((f) => f.name === btn.dataset.fontName);
        if (!picked) return;
        currentFont = picked;
        label.textContent = picked.name;
        label.style.fontFamily = picked.value;
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        renderMenu();
        applyFontToSelection(picked.value, editor, charCount);
      });
    });
  }

  trigger.addEventListener('mousedown', () => saveSelection());
  trigger.addEventListener('click', () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#docsxFontPicker')) {
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('selectionchange', () => {
    if (menu.hidden) saveSelection();
  });

  renderMenu();
}

document.addEventListener('DOMContentLoaded', () => {
  const editor = document.getElementById('editor');
  const charCount = document.getElementById('charCount');
  if (!editor) return;

  injectEditorStyles();

  // Hide any old native font <select> near the editor
  document.querySelectorAll('select').forEach((sel) => {
    if (/font/i.test(sel.id || sel.name || sel.className || '')) {
      sel.style.display = 'none';
    }
  });

  // Upgrade #editor to a per-selection rich surface while keeping #editor.value synced
  richSurface = document.createElement('div');
  richSurface.id = 'docsxRichEditor';
  richSurface.className = 'docsx-rich-surface';
  richSurface.contentEditable = 'true';
  richSurface.textContent = editor.value || '';

  editor.style.display = 'none';
  editor.parentNode.insertBefore(richSurface, editor);

  mountFontPicker(editor.parentNode, editor, charCount);

  richSurface.addEventListener('input', () => {
    syncTextareaFromSurface(editor, charCount);
    saveSelection();
  });

  editor.addEventListener('input', () => {
    if (charCount) charCount.innerText = `${editor.value.length} characters`;
  });

  if (charCount) {
    charCount.innerText = `${getEditorText().length} characters`;
  }
});

async function saveTXT() {
  const text = getEditorText();
  if (!text.trim()) return alert('Please write something first!');

  const res = await ipcRenderer.invoke('save-file', {
    content: text,
    defaultName: 'document.txt',
    filters: [{ name: 'Text File', extensions: ['txt'] }]
  });

  if (res.success) alert('File saved as .txt successfully!');
}

async function savePDF() {
  const text = getEditorText();
  if (!text.trim()) return alert('Please write something first!');

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const splitText = doc.splitTextToSize(text, 180);
  doc.text(splitText, 10, 10);

  const pdfData = doc.output('arraybuffer');
  const buffer = Buffer.from(pdfData);

  const res = await ipcRenderer.invoke('save-file', {
    content: buffer,
    defaultName: 'document.pdf',
    filters: [{ name: 'PDF Document', extensions: ['pdf'] }]
  });

  if (res.success) alert('File exported as .pdf successfully!');
}

async function saveDOCX() {
  const text = getEditorText();
  if (!text.trim()) return alert('Please write something first!');

  const docxLib = window.docx;
  const doc = new docxLib.Document({
    sections: [{
      children: text.split('\n').map(line => new docxLib.Paragraph({
        children: [new docxLib.TextRun(line)]
      }))
    }]
  });

  const blob = await docxLib.Packer.toBuffer(doc);

  const res = await ipcRenderer.invoke('save-file', {
    content: blob,
    defaultName: 'document.docx',
    filters: [{ name: 'Word Document', extensions: ['docx'] }]
  });

  if (res.success) alert('File exported as .docx successfully!');
}
