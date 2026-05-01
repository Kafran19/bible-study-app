import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import {
  BookOpen,
  FileText,
  LogOut,
  Minus,
  PenLine,
  Plus,
  Printer,
  Save,
  Search,
  Settings,
  Upload,
  User,
} from 'lucide-react';
import './styles.css';

const ORIGINAL_TEXT_LIBRARY = {
  Hebrew: {
    languageCode: 'he',
    direction: 'rtl',
    books: {
      Genesis: {
        1: {
          1: [
            { original: 'בְּרֵאשִׁית', translation: 'In beginning', parsing: 'Preposition בְּ + feminine singular noun רֵאשִׁית' },
            { original: 'בָּרָא', translation: 'created', parsing: 'Qal perfect 3rd masculine singular' },
            { original: 'אֱלֹהִים', translation: 'God', parsing: 'Masculine plural form, singular meaning in context' },
            { original: 'אֵת', translation: 'direct object marker', parsing: 'Untranslatable accusative marker' },
            { original: 'הַשָּׁמַיִם', translation: 'the heavens', parsing: 'Article הַ + masculine plural noun' },
            { original: 'וְאֵת', translation: 'and', parsing: 'Conjunction וְ + direct object marker' },
            { original: 'הָאָרֶץ', translation: 'the earth', parsing: 'Article הָ + feminine singular noun' },
          ],
        },
      },
    },
  },
  Greek: {
    languageCode: 'grc',
    direction: 'ltr',
    books: {
      John: {
        1: {
          1: [
            { original: 'Ἐν', translation: 'In', parsing: 'Preposition + dative' },
            { original: 'ἀρχῇ', translation: 'beginning', parsing: 'Noun, dative feminine singular' },
            { original: 'ἦν', translation: 'was', parsing: 'Imperfect active indicative, 3rd singular' },
            { original: 'ὁ', translation: 'the', parsing: 'Article, nominative masculine singular' },
            { original: 'λόγος', translation: 'Word', parsing: 'Noun, nominative masculine singular' },
            { original: 'καὶ', translation: 'and', parsing: 'Coordinating conjunction' },
            { original: 'ὁ', translation: 'the', parsing: 'Article, nominative masculine singular' },
            { original: 'λόγος', translation: 'Word', parsing: 'Noun, nominative masculine singular' },
            { original: 'ἦν', translation: 'was', parsing: 'Imperfect active indicative, 3rd singular' },
            { original: 'πρὸς', translation: 'with', parsing: 'Preposition + accusative' },
            { original: 'τὸν', translation: 'the', parsing: 'Article, accusative masculine singular' },
            { original: 'θεόν', translation: 'God', parsing: 'Noun, accusative masculine singular' },
          ],
        },
      },
    },
  },
};

function Button({ children, className = '', variant = 'primary', ...props }) {
  return (
    <button className={`button ${variant === 'outline' ? 'button-outline' : variant === 'ghost' ? 'button-ghost' : 'button-primary'} ${className}`} {...props}>
      {children}
    </button>
  );
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('bibleStudyUser') || 'null');
  } catch {
    return null;
  }
}

function getSavedNotes(username) {
  try {
    return JSON.parse(localStorage.getItem(`bibleStudyNotes:${username}`) || '{}');
  } catch {
    return {};
  }
}

function saveNotes(username, notes) {
  localStorage.setItem(`bibleStudyNotes:${username}`, JSON.stringify(notes));
}

function App() {
  const [user, setUser] = useState(getStoredUser());
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [language, setLanguage] = useState('Hebrew');
  const [fontSize, setFontSize] = useState(34);
  const [phraseGap, setPhraseGap] = useState(64);
  const [book, setBook] = useState('Genesis');
  const [chapter, setChapter] = useState('1');
  const [verse, setVerse] = useState('1');
  const [selectedWord, setSelectedWord] = useState(null);
  const [notes, setNotes] = useState({});
  const [customInput, setCustomInput] = useState('');
  const [status, setStatus] = useState('Ready');
  const textareaRef = useRef(null);

  const library = ORIGINAL_TEXT_LIBRARY[language];
  const books = Object.keys(library.books);
  const chapters = Object.keys(library.books[book] || {});
  const verses = Object.keys(library.books[book]?.[chapter] || {});
  const words = library.books[book]?.[chapter]?.[verse] || [];
  const noteKey = `${language}:${book}:${chapter}:${verse}`;

  useEffect(() => {
    if (!library.books[book]) {
      const firstBook = Object.keys(library.books)[0];
      const firstChapter = Object.keys(library.books[firstBook])[0];
      const firstVerse = Object.keys(library.books[firstBook][firstChapter])[0];
      setBook(firstBook);
      setChapter(firstChapter);
      setVerse(firstVerse);
    }
  }, [language, book, library.books]);

  useEffect(() => {
    if (user?.username) setNotes(getSavedNotes(user.username));
  }, [user?.username]);

  const currentNote = notes[noteKey] || '';
  const renderedVerse = useMemo(() => words.map((word, index) => ({ ...word, id: `${noteKey}:${index}` })), [words, noteKey]);

  function handleLogin(event) {
    event.preventDefault();
    if (!loginForm.username.trim() || !loginForm.password.trim()) {
      setStatus('Enter a username and password.');
      return;
    }
    const nextUser = { username: loginForm.username.trim() };
    localStorage.setItem('bibleStudyUser', JSON.stringify(nextUser));
    setUser(nextUser);
    setStatus(`Signed in as ${nextUser.username}. Notes save on this device.`);
  }

  function handleLogout() {
    localStorage.removeItem('bibleStudyUser');
    setUser(null);
    setStatus('Signed out.');
  }

  function updateNote(value) {
    const updated = { ...notes, [noteKey]: value };
    setNotes(updated);
    if (user?.username) saveNotes(user.username, updated);
  }

  function handleSave() {
    if (!user?.username) {
      setStatus('Sign in first to save notes.');
      return;
    }
    saveNotes(user.username, notes);
    setStatus('Saved notes and writing information.');
  }

  function exportPlainText(extension) {
    const allNotes = Object.entries(notes).map(([key, value]) => `${key}\n${value}`).join('\n\n---\n\n');
    const verseText = renderedVerse.map((w) => w.original).join(' ');
    const content = `${language} ${book} ${chapter}:${verse}\n\n${verseText}\n\nCurrent notes:\n${currentNote}\n\nAll saved notes:\n${allNotes}`;
    const mime = extension === 'doc' ? 'application/msword' : 'text/plain';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bible-study-${book}-${chapter}-${verse}.${extension}`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus(`Exported .${extension.toUpperCase()} file.`);
  }

  function handlePrintOrPDF() {
    setStatus('Use the print dialog to print or choose Save as PDF.');
    setTimeout(() => window.print(), 50);
  }

  function importCustomText() {
    if (!customInput.trim()) {
      setStatus('Paste original text first.');
      return;
    }
    const importedWords = customInput.trim().split(/\s+/).map((token) => ({
      original: token,
      translation: 'Add translation',
      parsing: 'Add parsing',
    }));
    ORIGINAL_TEXT_LIBRARY[language].books['Custom Text'] = { 1: { 1: importedWords } };
    setBook('Custom Text');
    setChapter('1');
    setVerse('1');
    setStatus('Custom original text loaded. Edit translations/parsing in the code later if needed.');
  }

  if (!user) {
    return (
      <div className="login-page">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="login-card">
          <div className="brand-icon"><BookOpen /></div>
          <h1>Original Bible Study</h1>
          <p>Sign in to save your handwritten notes and study data on this device.</p>
          <form onSubmit={handleLogin} className="form-stack">
            <input placeholder="Username" value={loginForm.username} onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} />
            <input placeholder="Password" type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
            <Button type="submit"><User size={18} /> Sign in</Button>
          </form>
          <small>Prototype note: this demo uses browser storage. For real multi-device accounts, connect Firebase or Supabase.</small>
          <p className="status">{status}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="logo-row">
            <BookOpen />
            <div>
              <strong>Original Bible Study</strong>
              <span>iPad + Apple Pencil ready</span>
            </div>
          </div>
          <div className="toolbar">
            <Button variant="outline" onClick={() => setFontSize(Math.max(18, fontSize - 2))}><Minus size={16} /></Button>
            <span>{fontSize}px</span>
            <Button variant="outline" onClick={() => setFontSize(Math.min(72, fontSize + 2))}><Plus size={16} /></Button>
            <Button variant="outline" onClick={handleSave}><Save size={16} /> Save</Button>
            <Button variant="outline" onClick={handlePrintOrPDF}><Printer size={16} /> Print/PDF</Button>
            <Button variant="outline" onClick={() => exportPlainText('doc')}><FileText size={16} /> Word</Button>
            <Button variant="ghost" onClick={handleLogout}><LogOut size={16} /> Logout</Button>
          </div>
        </div>
      </header>

      <main className="main-grid">
        <aside className="side-panel no-print">
          <section className="card">
            <h2><Settings size={20} /> Text controls</h2>
            <label>Language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>{Object.keys(ORIGINAL_TEXT_LIBRARY).map((l) => <option key={l}>{l}</option>)}</select>
            <label>Book</label>
            <select value={book} onChange={(e) => setBook(e.target.value)}>{books.map((b) => <option key={b}>{b}</option>)}</select>
            <div className="two-columns">
              <div><label>Chapter</label><select value={chapter} onChange={(e) => setChapter(e.target.value)}>{chapters.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label>Verse</label><select value={verse} onChange={(e) => setVerse(e.target.value)}>{verses.map((v) => <option key={v}>{v}</option>)}</select></div>
            </div>
            <label>Writing space between phrases</label>
            <input type="range" min="24" max="160" value={phraseGap} onChange={(e) => setPhraseGap(Number(e.target.value))} />
            <small>Increase this for more Apple Pencil handwriting room.</small>
          </section>

          <section className="card">
            <h2><Upload size={20} /> Provide original text</h2>
            <textarea placeholder="Paste Hebrew or Greek original text here..." value={customInput} onChange={(e) => setCustomInput(e.target.value)} />
            <Button onClick={importCustomText}>Load custom text</Button>
          </section>

          <section className="card">
            <h2><Search size={20} /> Word details</h2>
            {selectedWord ? (
              <div className="word-panel">
                <div className="selected-word">{selectedWord.original}</div>
                <p><strong>Translation:</strong> {selectedWord.translation}</p>
                <p><strong>Parsing:</strong> {selectedWord.parsing}</p>
                <small>Double-click or double-tap another word to change this panel.</small>
              </div>
            ) : <p className="muted">Double-click or double-tap any original word to show translation and parsing.</p>}
          </section>
        </aside>

        <section className="study-area">
          <section className="card print-card">
            <div className="section-heading no-print">
              <div>
                <h2>{language} - {book} {chapter}:{verse}</h2>
                <p>Signed in as {user.username}. {status}</p>
              </div>
              <div className="pencil-label"><PenLine size={16} /> Pencil-friendly layout</div>
            </div>
            <div dir={library.direction} lang={library.languageCode} className="verse-box" style={{ fontSize }}>
              {renderedVerse.map((word) => (
                <span key={word.id} className="word-wrap" style={{ marginInlineEnd: phraseGap / 2, marginBottom: phraseGap }}>
                  <button className="original-word" onDoubleClick={() => setSelectedWord(word)} onClick={(e) => { if (e.detail === 2) setSelectedWord(word); }} title="Double-click for translation and parsing">
                    {word.original}
                  </button>
                  <span className="writing-line" />
                </span>
              ))}
            </div>
          </section>

          <section className="card print-card">
            <div className="section-heading no-print">
              <h2>Handwriting / typed notes</h2>
              <Button variant="outline" onClick={() => textareaRef.current?.focus()}><PenLine size={16} /> Write here</Button>
            </div>
            <textarea ref={textareaRef} className="notes-box" style={{ fontSize: Math.max(18, fontSize - 10) }} placeholder="Use Apple Pencil Scribble or type your notes here. Notes auto-save when signed in." value={currentNote} onChange={(e) => updateNote(e.target.value)} />
          </section>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
