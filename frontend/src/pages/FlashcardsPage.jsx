import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Shuffle, Sparkles, X, Loader, ChevronLeft, ChevronRight, RotateCcw, Trash2, Brain } from 'lucide-react';
import { flashcardsAPI, filesAPI, aiAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function FlashcardsPage() {
  const [cards, setCards] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGen, setShowGen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [studyMode, setStudyMode] = useState(false);
  const [studyDeck, setStudyDeck] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [genForm, setGenForm] = useState({ fileId: '', count: 10 });
  const [newCard, setNewCard] = useState({ front: '', back: '', difficulty: 'medium', deck: 'General' });
  const [filterDeck, setFilterDeck] = useState('all');

  useEffect(() => {
    Promise.all([
      flashcardsAPI.getAll().then(r => setCards(r.flashcards)),
      filesAPI.getAll().then(r => setFiles(r.files.filter(f => f.status === 'ready'))),
    ]).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const generate = async () => {
    if (!genForm.fileId) return toast.error('Select a file');
    setGenerating(true);
    try {
      const { flashcards } = await aiAPI.generateFlashcards(genForm);
      setCards(prev => [...flashcards, ...prev]);
      setShowGen(false);
      toast.success(`${flashcards.length} flashcards generated! +30 XP 🎉`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const createCard = async () => {
    if (!newCard.front || !newCard.back) return toast.error('Fill front and back');
    try {
      const { flashcard } = await flashcardsAPI.create(newCard);
      setCards(prev => [flashcard, ...prev]);
      setShowCreate(false);
      setNewCard({ front: '', back: '', difficulty: 'medium', deck: 'General' });
      toast.success('Flashcard created!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteCard = async (id) => {
    try {
      await flashcardsAPI.delete(id);
      setCards(prev => prev.filter(c => c._id !== id));
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startStudy = (deckCards) => {
    const shuffled = [...deckCards].sort(() => Math.random() - 0.5);
    setStudyDeck(shuffled);
    setCurrentIdx(0);
    setFlipped(false);
    setStudyMode(true);
  };

  const reviewCard = async (quality) => {
    const card = studyDeck[currentIdx];
    try {
      await flashcardsAPI.review(card._id, quality);
    } catch { /* silent */ }
    if (currentIdx < studyDeck.length - 1) {
      setCurrentIdx(p => p + 1);
      setFlipped(false);
    } else {
      setStudyMode(false);
      toast.success('Study session complete! 🎉');
    }
  };

  const decks = ['all', ...new Set(cards.map(c => c.deck))];
  const filteredCards = filterDeck === 'all' ? cards : cards.filter(c => c.deck === filterDeck);

  const diffColor = (d) => d === 'easy' ? 'bg-green-50 text-green-600' : d === 'hard' ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-600';

  if (studyMode && studyDeck.length > 0) {
    const card = studyDeck[currentIdx];
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => setStudyMode(false)} className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-semibold text-sm transition-colors">
            <ChevronLeft className="w-4 h-4" /> Exit Study Mode
          </button>
          <div className="text-sm font-semibold text-slate-500">{currentIdx + 1} / {studyDeck.length}</div>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="h-full gradient-purple rounded-full transition-all" style={{ width: `${((currentIdx + 1) / studyDeck.length) * 100}%` }} />
        </div>

        <div className="flip-card cursor-pointer h-72" onClick={() => setFlipped(p => !p)}>
          <div className={`flip-card-inner h-full ${flipped ? 'flipped' : ''}`}>
            <div className="flip-card-front bg-white rounded-3xl border-2 border-indigo-100 flex flex-col items-center justify-center p-8 h-full card-shadow">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-4">Front · Click to flip</div>
              <div className="text-2xl font-bold text-slate-800 text-center">{card.front}</div>
              <div className={`mt-4 text-xs font-bold px-3 py-1 rounded-full ${diffColor(card.difficulty)}`}>{card.difficulty}</div>
            </div>
            <div className="flip-card-back bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl flex flex-col items-center justify-center p-8 h-full">
              <div className="text-xs font-bold text-indigo-200 uppercase tracking-wider mb-4">Answer</div>
              <div className="text-xl font-bold text-white text-center">{card.back}</div>
            </div>
          </div>
        </div>

        {flipped && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-3 gap-3">
            {[
              { label: 'Hard', quality: 1, color: 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100' },
              { label: 'Good', quality: 3, color: 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100' },
              { label: 'Easy', quality: 5, color: 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100' },
            ].map(({ label, quality, color }) => (
              <button key={label} onClick={() => reviewCard(quality)}
                className={`py-3 rounded-2xl font-bold border ${color} transition-colors`}>{label}</button>
            ))}
          </motion.div>
        )}

        {!flipped && (
          <p className="text-center text-slate-400 text-sm">Click the card to reveal the answer</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Flashcards</h1>
          <p className="text-slate-500 mt-1">{cards.length} cards across {decks.length - 1} decks</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {filteredCards.length > 0 && (
            <button onClick={() => startStudy(filteredCards)}
              className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2.5 rounded-2xl font-bold text-sm border border-slate-200 hover:border-indigo-300 transition-all">
              <Brain className="w-4 h-4" /> Study Now
            </button>
          )}
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2.5 rounded-2xl font-bold text-sm border border-slate-200 hover:border-indigo-300 transition-all">
            <Plus className="w-4 h-4" /> Add Card
          </button>
          <button onClick={() => setShowGen(true)}
            className="flex items-center gap-2 gradient-purple text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-indigo-200 transition-all">
            <Sparkles className="w-4 h-4" /> Generate AI Cards
          </button>
        </div>
      </div>

      {/* Deck Filter */}
      <div className="flex gap-2 flex-wrap">
        {decks.map(deck => (
          <button key={deck} onClick={() => setFilterDeck(deck)}
            className={`px-4 py-2 rounded-2xl text-sm font-semibold capitalize transition-all ${filterDeck === deck ? 'gradient-purple text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'}`}>
            {deck === 'all' ? `All (${cards.length})` : `${deck} (${cards.filter(c => c.deck === deck).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
          <CreditCard className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No flashcards yet</p>
          <p className="text-slate-400 text-sm mt-1">Generate or create your first flashcard!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card, i) => (
            <motion.div key={card._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-slate-100 p-5 card-shadow hover:border-indigo-100 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${diffColor(card.difficulty)}`}>{card.difficulty}</span>
                <button onClick={() => deleteCard(card._id)} className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Q</div>
                <div className="font-bold text-slate-800 text-sm line-clamp-3">{card.front}</div>
              </div>
              <div className="border-t border-slate-100 mt-3 pt-3">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-1">A</div>
                <div className="text-slate-600 text-sm line-clamp-3">{card.back}</div>
              </div>
              {card.deck && (
                <div className="mt-3 text-xs text-slate-400">{card.deck}</div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Generate Modal */}
      <AnimatePresence>
        {showGen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800">Generate Flashcards</h2>
                <button onClick={() => setShowGen(false)} className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select File *</label>
                  <select value={genForm.fileId} onChange={e => setGenForm(p => ({ ...p, fileId: e.target.value }))}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Choose a file...</option>
                    {files.map(f => <option key={f._id} value={f._id}>{f.originalName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Number of Cards: {genForm.count}</label>
                  <input type="range" min={5} max={30} value={genForm.count} onChange={e => setGenForm(p => ({ ...p, count: +e.target.value }))}
                    className="w-full accent-indigo-600" />
                  <div className="flex justify-between text-xs text-slate-400 mt-1"><span>5</span><span>30</span></div>
                </div>
                <button onClick={generate} disabled={generating || !genForm.fileId}
                  className="w-full gradient-purple text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-60 hover:shadow-lg transition-all">
                  {generating ? <><Loader className="w-5 h-5 animate-spin" />Generating...</> : <><Sparkles className="w-5 h-5" />Generate</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800">Create Flashcard</h2>
                <button onClick={() => setShowCreate(false)} className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <textarea value={newCard.front} onChange={e => setNewCard(p => ({ ...p, front: e.target.value }))}
                  placeholder="Front (Question)..." rows={3}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                <textarea value={newCard.back} onChange={e => setNewCard(p => ({ ...p, back: e.target.value }))}
                  placeholder="Back (Answer)..." rows={3}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Deck</label>
                    <input value={newCard.deck} onChange={e => setNewCard(p => ({ ...p, deck: e.target.value }))}
                      placeholder="Deck name" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Difficulty</label>
                    <select value={newCard.difficulty} onChange={e => setNewCard(p => ({ ...p, difficulty: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>
                <button onClick={createCard} className="w-full gradient-purple text-white py-3 rounded-2xl font-bold hover:shadow-lg transition-all">
                  Create Card
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
