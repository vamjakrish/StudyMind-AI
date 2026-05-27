import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileQuestion, Sparkles, X, Loader, CheckCircle, XCircle, Clock, Trophy, RotateCcw, ChevronRight, Trash2 } from 'lucide-react';
import { quizAPI, filesAPI, aiAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGen, setShowGen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizState, setQuizState] = useState(null); // { answers, currentQ, submitted, result, startTime }
  const [genForm, setGenForm] = useState({ fileId: '', difficulty: 'medium', count: 10 });
  const timerRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    Promise.all([
      quizAPI.getAll().then(r => setQuizzes(r.quizzes)),
      filesAPI.getAll().then(r => setFiles(r.files.filter(f => f.status === 'ready'))),
    ]).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (quizState && !quizState.submitted) {
      timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [quizState?.submitted]);

  const generate = async () => {
    if (!genForm.fileId) return toast.error('Select a file');
    setGenerating(true);
    try {
      const { quiz } = await aiAPI.generateQuiz(genForm);
      setQuizzes(prev => [quiz, ...prev]);
      setShowGen(false);
      toast.success(`Quiz created with ${quiz.questions.length} questions! +20 XP`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setElapsed(0);
    setQuizState({ answers: new Array(quiz.questions.length).fill(''), currentQ: 0, submitted: false, result: null });
  };

  const selectAnswer = (answer) => {
    if (quizState.submitted) return;
    setQuizState(p => {
      const answers = [...p.answers];
      answers[p.currentQ] = answer;
      return { ...p, answers };
    });
  };

  const submitQuiz = async () => {
    clearInterval(timerRef.current);
    try {
      const result = await quizAPI.submit(activeQuiz._id, { answers: quizState.answers, timeTaken: elapsed });
      setQuizState(p => ({ ...p, submitted: true, result }));
      setQuizzes(prev => prev.map(q => q._id === activeQuiz._id ? { ...q, bestScore: Math.max(q.bestScore || 0, result.percentage) } : q));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteQuiz = async (id) => {
    if (!confirm('Delete quiz?')) return;
    try {
      await quizAPI.delete(id);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      toast.success('Quiz deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const diffColor = (d) => d === 'easy' ? 'text-green-600 bg-green-50' : d === 'hard' ? 'text-red-600 bg-red-50' : 'text-yellow-700 bg-yellow-50';

  // Quiz Taking View
  if (activeQuiz && quizState) {
    const q = activeQuiz.questions[quizState.currentQ];
    const isAnswered = quizState.answers[quizState.currentQ] !== '';

    if (quizState.submitted && quizState.result) {
      const { score, total, percentage, xpEarned, gradedAnswers } = quizState.result;
      return (
        <div className="max-w-2xl mx-auto space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 border border-slate-100 card-shadow text-center">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 ${percentage >= 80 ? 'gradient-teal' : percentage >= 60 ? 'gradient-orange' : 'gradient-pink'}`}>
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-1">{percentage}%</h2>
            <p className="text-slate-500">{score} / {total} correct</p>
            <p className="text-indigo-600 font-bold mt-2">+{xpEarned} XP earned!</p>
            <div className="grid grid-cols-3 gap-4 mt-6">
              {[['Score', `${score}/${total}`], ['Time', formatTime(elapsed)], ['XP', `+${xpEarned}`]].map(([l, v]) => (
                <div key={l} className="bg-slate-50 rounded-2xl p-3">
                  <div className="text-xs text-slate-500">{l}</div>
                  <div className="font-black text-slate-800">{v}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-700">Review Answers</h3>
            {activeQuiz.questions.map((question, i) => {
              const graded = gradedAnswers?.[i];
              return (
                <div key={i} className={`bg-white rounded-2xl p-4 border ${graded?.correct ? 'border-green-100' : 'border-red-100'}`}>
                  <div className="flex items-start gap-3">
                    {graded?.correct ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 mb-1">{question.question}</p>
                      <p className="text-xs text-slate-500">Your answer: <span className={graded?.correct ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{graded?.answer || 'No answer'}</span></p>
                      {!graded?.correct && <p className="text-xs text-green-600 font-bold mt-0.5">Correct: {question.answer}</p>}
                      {question.explanation && <p className="text-xs text-slate-500 mt-1 italic">{question.explanation}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button onClick={() => { setActiveQuiz(null); setQuizState(null); }}
            className="w-full gradient-purple text-white py-3 rounded-2xl font-bold hover:shadow-lg transition-all">
            Back to Quizzes
          </button>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => { setActiveQuiz(null); setQuizState(null); clearInterval(timerRef.current); }}
            className="text-slate-500 hover:text-slate-700 font-semibold text-sm flex items-center gap-1">
            <X className="w-4 h-4" /> Exit
          </button>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-100 rounded-2xl px-3 py-1.5 text-sm font-bold text-slate-700">
              <Clock className="w-4 h-4" />{formatTime(elapsed)}
            </div>
            <span className="text-sm text-slate-500 font-medium">{quizState.currentQ + 1}/{activeQuiz.questions.length}</span>
          </div>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-2">
          <div className="h-full gradient-purple rounded-full transition-all" style={{ width: `${((quizState.currentQ + 1) / activeQuiz.questions.length) * 100}%` }} />
        </div>

        <motion.div key={quizState.currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 border border-slate-100 card-shadow">
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${diffColor(q.difficulty)}`}>{q.difficulty}</span>
            <span className="text-xs text-slate-400 capitalize">{q.type}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-6">{q.question}</h3>

          {(q.type === 'mcq' || q.type === 'truefalse') && (
            <div className="space-y-3">
              {(q.type === 'truefalse' ? ['True', 'False'] : q.options || []).map((opt, i) => (
                <button key={i} onClick={() => selectAnswer(opt)}
                  className={`w-full text-left px-5 py-3.5 rounded-2xl border-2 font-medium text-sm transition-all ${
                    quizState.answers[quizState.currentQ] === opt
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}>
                  <span className="font-bold text-slate-400 mr-3">{String.fromCharCode(65 + i)}.</span>{opt}
                </button>
              ))}
            </div>
          )}

          {(q.type === 'fillblank' || q.type === 'oneword') && (
            <input value={quizState.answers[quizState.currentQ]} onChange={e => selectAnswer(e.target.value)}
              placeholder="Type your answer..." className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 font-medium" />
          )}
        </motion.div>

        <div className="flex gap-3">
          {quizState.currentQ > 0 && (
            <button onClick={() => setQuizState(p => ({ ...p, currentQ: p.currentQ - 1 }))}
              className="px-6 py-3 border border-slate-200 rounded-2xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
              Back
            </button>
          )}
          {quizState.currentQ < activeQuiz.questions.length - 1 ? (
            <button onClick={() => setQuizState(p => ({ ...p, currentQ: p.currentQ + 1 }))} disabled={!isAnswered}
              className="flex-1 gradient-purple text-white py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 hover:shadow-lg transition-all">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={submitQuiz}
              className="flex-1 gradient-teal text-white py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all">
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Quizzes</h1>
          <p className="text-slate-500 mt-1">{quizzes.length} quizzes available</p>
        </div>
        <button onClick={() => setShowGen(true)}
          className="flex items-center gap-2 gradient-purple text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-indigo-200 transition-all">
          <Sparkles className="w-4 h-4" /> Generate AI Quiz
        </button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 card-shadow">
          <FileQuestion className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No quizzes yet</p>
          <p className="text-slate-400 text-sm mt-1">Generate your first AI quiz!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz, i) => (
            <motion.div key={quiz._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-slate-100 p-5 card-shadow card-hover group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 gradient-purple rounded-2xl flex items-center justify-center">
                  <FileQuestion className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-2">
                  {quiz.bestScore > 0 && (
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${quiz.bestScore >= 80 ? 'bg-green-50 text-green-600' : quiz.bestScore >= 60 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-600'}`}>
                      Best: {quiz.bestScore}%
                    </span>
                  )}
                  <button onClick={() => deleteQuiz(quiz._id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-slate-800 text-sm mb-1 line-clamp-2">{quiz.title}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                <span>{quiz.questions?.length || 0} questions</span>
                <span>·</span>
                <span className={`font-semibold ${diffColor(quiz.difficulty)}`}>{quiz.difficulty}</span>
                <span>·</span>
                <span>{quiz.attempts?.length || 0} attempts</span>
              </div>
              <button onClick={() => startQuiz(quiz)}
                className="w-full gradient-purple text-white py-2.5 rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-indigo-100 transition-all">
                Start Quiz
              </button>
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
                <h2 className="text-xl font-black text-slate-800">Generate AI Quiz</h2>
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
                  <label className="block text-sm font-bold text-slate-700 mb-2">Difficulty</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['easy', 'medium', 'hard'].map(d => (
                      <button key={d} onClick={() => setGenForm(p => ({ ...p, difficulty: d }))}
                        className={`py-2.5 rounded-xl text-sm font-bold border capitalize transition-all ${genForm.difficulty === d ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600'}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Questions: {genForm.count}</label>
                  <input type="range" min={5} max={20} value={genForm.count} onChange={e => setGenForm(p => ({ ...p, count: +e.target.value }))}
                    className="w-full accent-indigo-600" />
                  <div className="flex justify-between text-xs text-slate-400 mt-1"><span>5</span><span>20</span></div>
                </div>
                <button onClick={generate} disabled={generating || !genForm.fileId}
                  className="w-full gradient-purple text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-60 hover:shadow-lg transition-all">
                  {generating ? <><Loader className="w-5 h-5 animate-spin" />Generating...</> : <><Sparkles className="w-5 h-5" />Generate Quiz</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
