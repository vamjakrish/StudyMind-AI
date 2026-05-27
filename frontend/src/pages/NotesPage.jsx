import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Trash2, Star, Search, Download, Tag, Edit3, X, Loader, Sparkles, FileText, Filter } from 'lucide-react';
import { notesAPI, filesAPI, aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const MODES = [
  { id: 'detailed', label: 'Detailed', desc: 'Comprehensive notes' },
  { id: 'exam', label: 'Exam Mode', desc: 'Exam-ready key points' },
  { id: 'revision', label: 'Quick Revision', desc: 'Concise summary' },
  { id: 'beginner', label: 'Beginner', desc: 'Simple language' },
];

const NOTE_TYPES = [
  { id: 'summary', label: 'Summary' },
  { id: 'detailed', label: 'Detailed Notes' },
  { id: 'bullets', label: 'Bullet Points' },
  { id: 'definitions', label: 'Key Definitions' },
  { id: 'exam', label: 'Exam Notes' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'cheatsheet', label: 'Cheat Sheet' },
];

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [search, setSearch] = useState('');
  const [filterFav, setFilterFav] = useState(false);
  const [genForm, setGenForm] = useState({ fileId: '', type: 'detailed', mode: 'detailed' });

  useEffect(() => {
    Promise.all([
      notesAPI.getAll().then(r => setNotes(r.notes)),
      filesAPI.getAll().then(r => setFiles(r.files.filter(f => f.status === 'ready'))),
    ]).catch(() => toast.error('Failed to load data')).finally(() => setLoading(false));
  }, []);

  const generateNote = async () => {
    if (!genForm.fileId) return toast.error('Select a file');
    setGenerating(true);
    try {
      const { note } = genForm.type === 'cheatsheet'
        ? await aiAPI.generateCheatsheet({ fileId: genForm.fileId })
        : await aiAPI.generateNotes(genForm);
      setNotes(prev => [note, ...prev]);
      setShowGenerator(false);
      toast.success('Notes generated! +50 XP 🎉');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const deleteNote = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await notesAPI.delete(id);
      setNotes(prev => prev.filter(n => n._id !== id));
      if (selectedNote?._id === id) setSelectedNote(null);
      toast.success('Note deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleFav = async (id) => {
    try {
      const { note } = await notesAPI.toggleFavorite(id);
      setNotes(prev => prev.map(n => n._id === id ? note : n));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const saveEdit = async () => {
    try {
      const { note } = await notesAPI.update(editNote._id, { title: editNote.title, content: editNote.content });
      setNotes(prev => prev.map(n => n._id === editNote._id ? note : n));
      if (selectedNote?._id === editNote._id) setSelectedNote(note);
      setEditNote(null);
      toast.success('Note saved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const downloadNote = (note) => {
    const blob = new Blob([`# ${note.title}\n\n${note.content}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${note.title}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase());
    const matchFav = !filterFav || n.isFavorite;
    return matchSearch && matchFav;
  });

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Notes</h1>
          <p className="text-slate-500 mt-1">{notes.length} notes created</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowGenerator(true)}
            className="flex items-center gap-2 gradient-purple text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-indigo-200 transition-all">
            <Sparkles className="w-4 h-4" /> Generate with AI
          </button>
          <button onClick={() => setEditNote({ title: '', content: '', subject: 'General', tags: [] })}
            className="flex items-center gap-2 bg-white text-slate-700 px-5 py-2.5 rounded-2xl font-bold text-sm border border-slate-200 hover:border-indigo-300 transition-all">
            <Plus className="w-4 h-4" /> New Note
          </button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2 flex-1 min-w-48">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search notes..." className="bg-transparent text-sm text-slate-700 outline-none w-full" />
        </div>
        <button onClick={() => setFilterFav(!filterFav)}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-semibold text-sm border transition-all ${filterFav ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-white border-slate-200 text-slate-600'}`}>
          <Star className="w-4 h-4" /> Favorites
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Notes List */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-100">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm font-medium">No notes found</p>
              <p className="text-slate-400 text-xs mt-1">Generate your first AI note!</p>
            </div>
          ) : (
            filtered.map(note => (
              <motion.div key={note._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedNote(note)}
                className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all hover:shadow-md ${selectedNote?._id === note._id ? 'border-indigo-400 shadow-md shadow-indigo-50' : 'border-slate-100'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-800 text-sm truncate">{note.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{note.subject} · {new Date(note.updatedAt).toLocaleDateString()}</div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{note.content.substring(0, 100)}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); toggleFav(note._id); }}
                    className={`flex-shrink-0 ${note.isFavorite ? 'text-yellow-400' : 'text-slate-300 hover:text-yellow-400'} transition-colors`}>
                    <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-yellow-400' : ''}`} />
                  </button>
                </div>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {note.tags?.slice(0, 2).map(tag => (
                    <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    note.type === 'exam' ? 'bg-red-50 text-red-600' :
                    note.type === 'cheatsheet' ? 'bg-purple-50 text-purple-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>{note.type}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Note Viewer */}
        <div className="lg:col-span-2">
          {selectedNote ? (
            <div className="bg-white rounded-3xl border border-slate-100 card-shadow h-full">
              <div className="flex items-center justify-between p-5 border-b border-slate-100">
                <div className="flex-1 min-w-0 mr-3">
                  <h2 className="font-black text-slate-800 truncate">{selectedNote.title}</h2>
                  <div className="text-xs text-slate-500 mt-0.5">{selectedNote.subject} · Updated {new Date(selectedNote.updatedAt).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => downloadNote(selectedNote)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-indigo-600 transition-colors" title="Download">
                    <Download className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditNote({ ...selectedNote })} className="p-2 rounded-xl hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 transition-colors" title="Edit">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteNote(selectedNote._id)} className="p-2 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-500 transition-colors" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">{selectedNote.content}</pre>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 card-shadow flex items-center justify-center h-64">
              <div className="text-center">
                <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">Select a note to view it</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Generator Modal */}
      <AnimatePresence>
        {showGenerator && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800">Generate AI Notes</h2>
                <button onClick={() => setShowGenerator(false)} className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select File *</label>
                  <select value={genForm.fileId} onChange={e => setGenForm(p => ({ ...p, fileId: e.target.value }))}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Choose a file...</option>
                    {files.map(f => <option key={f._id} value={f._id}>{f.originalName}</option>)}
                  </select>
                  {files.length === 0 && <p className="text-xs text-amber-600 mt-1">No ready files. Upload and wait for processing.</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Note Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {NOTE_TYPES.map(t => (
                      <button key={t.id} onClick={() => setGenForm(p => ({ ...p, type: t.id }))}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${genForm.type === t.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Study Mode</label>
                  <div className="space-y-2">
                    {MODES.map(m => (
                      <button key={m.id} onClick={() => setGenForm(p => ({ ...p, mode: m.id }))}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border transition-all ${genForm.mode === m.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
                        <span className={`font-bold text-sm ${genForm.mode === m.id ? 'text-indigo-700' : 'text-slate-700'}`}>{m.label}</span>
                        <span className="text-xs text-slate-500">{m.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={generateNote} disabled={generating || !genForm.fileId}
                  className="w-full gradient-purple text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-60 hover:shadow-lg transition-all">
                  {generating ? <><Loader className="w-5 h-5 animate-spin" />Generating...</> : <><Sparkles className="w-5 h-5" />Generate Notes</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editNote && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800">{editNote._id ? 'Edit Note' : 'New Note'}</h2>
                <button onClick={() => setEditNote(null)} className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <input value={editNote.title} onChange={e => setEditNote(p => ({ ...p, title: e.target.value }))}
                  placeholder="Note title..." className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <textarea value={editNote.content} onChange={e => setEditNote(p => ({ ...p, content: e.target.value }))}
                  placeholder="Note content..." rows={10}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                <div className="flex gap-3">
                  <button onClick={() => editNote._id ? saveEdit() : notesAPI.create(editNote).then(({ note }) => { setNotes(p => [note, ...p]); setEditNote(null); toast.success('Note created!'); }).catch(e => toast.error(e.message))}
                    className="flex-1 gradient-purple text-white py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all">
                    {editNote._id ? 'Save Changes' : 'Create Note'}
                  </button>
                  <button onClick={() => setEditNote(null)} className="px-6 py-3 border border-slate-200 rounded-2xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
