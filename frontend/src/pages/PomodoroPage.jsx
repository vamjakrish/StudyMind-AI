import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Brain, Target, Plus, Trash2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const MODES = [
  { id: 'focus', label: 'Focus', duration: 25 * 60, color: 'from-indigo-600 to-purple-700', emoji: '🧠' },
  { id: 'short', label: 'Short Break', duration: 5 * 60, color: 'from-teal-500 to-cyan-600', emoji: '☕' },
  { id: 'long', label: 'Long Break', duration: 15 * 60, color: 'from-pink-500 to-rose-600', emoji: '🌿' },
];

export default function PomodoroPage() {
  const [mode, setMode] = useState(MODES[0]);
  const [timeLeft, setTimeLeft] = useState(MODES[0].duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [todos, setTodos] = useState([
    { id: 1, text: 'Review Chapter 3', done: false },
    { id: 2, text: 'Complete flashcards', done: false },
    { id: 3, text: 'Practice MCQs', done: false },
  ]);
  const [newTodo, setNewTodo] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            const isWork = mode.id === 'focus';
            if (isWork) setSessions(s => s + 1);
            toast.success(isWork ? '🎉 Focus session complete! Take a break.' : '⚡ Break over! Time to focus.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const switchMode = (m) => {
    setMode(m);
    setTimeLeft(m.duration);
    setRunning(false);
    clearInterval(intervalRef.current);
  };

  const reset = () => {
    setTimeLeft(mode.duration);
    setRunning(false);
    clearInterval(intervalRef.current);
  };

  const addTodo = (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    setTodos(prev => [...prev, { id: Date.now(), text: newTodo.trim(), done: false }]);
    setNewTodo('');
  };

  const toggleTodo = (id) => setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTodo = (id) => setTodos(prev => prev.filter(t => t.id !== id));

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const progress = ((mode.duration - timeLeft) / mode.duration) * 100;
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Pomodoro Timer</h1>
        <p className="text-slate-500 mt-1">Stay focused, study smarter</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Timer */}
        <div className={`bg-gradient-to-br ${mode.color} rounded-3xl p-8 text-white text-center`}>
          <div className="flex gap-2 justify-center mb-8">
            {MODES.map(m => (
              <button key={m.id} onClick={() => switchMode(m)}
                className={`px-4 py-2 rounded-2xl text-sm font-bold transition-all ${mode.id === m.id ? 'bg-white text-slate-800' : 'bg-white/20 text-white hover:bg-white/30'}`}>
                {m.emoji} {m.label}
              </button>
            ))}
          </div>

          <div className="relative w-52 h-52 mx-auto mb-8">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
              <motion.circle cx="100" cy="100" r="90" fill="none" stroke="white" strokeWidth="8"
                strokeLinecap="round" strokeDasharray={circumference}
                strokeDashoffset={circumference - (circumference * progress) / 100}
                transition={{ duration: 0.5 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-black tabular-nums">{mins}:{secs}</div>
              <div className="text-white/70 text-sm font-medium mt-1">{mode.label}</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button onClick={reset} className="w-12 h-12 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
              <RotateCcw className="w-5 h-5" />
            </button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setRunning(r => !r)}
              className="w-20 h-14 rounded-2xl bg-white text-slate-800 flex items-center justify-center font-bold shadow-lg">
              {running ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
            </motion.button>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-white/80 text-sm">
            <Brain className="w-4 h-4" />
            <span>{sessions} sessions completed today</span>
          </div>
        </div>

        {/* To-Do List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 card-shadow">
          <h2 className="font-black text-slate-800 text-lg mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" /> Study Tasks
          </h2>

          <form onSubmit={addTodo} className="flex gap-2 mb-4">
            <input value={newTodo} onChange={e => setNewTodo(e.target.value)}
              placeholder="Add a task..." className="flex-1 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button type="submit" className="w-10 h-10 gradient-purple rounded-2xl flex items-center justify-center flex-shrink-0 hover:shadow-lg transition-all">
              <Plus className="w-4 h-4 text-white" />
            </button>
          </form>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            <AnimatePresence>
              {todos.map(todo => (
                <motion.div key={todo.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${todo.done ? 'border-green-100 bg-green-50' : 'border-slate-100 hover:border-slate-200'}`}>
                  <button onClick={() => toggleTodo(todo.id)}
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${todo.done ? 'bg-green-500 border-green-500' : 'border-slate-300 hover:border-indigo-400'}`}>
                    {todo.done && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                  <span className={`flex-1 text-sm font-medium ${todo.done ? 'text-green-700 line-through' : 'text-slate-700'}`}>{todo.text}</span>
                  <button onClick={() => deleteTodo(todo.id)} className="p-1 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {todos.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">
                <Target className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                <p>No tasks yet. Add something to work on!</p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
            <span>{todos.filter(t => t.done).length}/{todos.length} completed</span>
            {todos.some(t => t.done) && (
              <button onClick={() => setTodos(prev => prev.filter(t => !t.done))}
                className="text-red-400 hover:text-red-600 font-medium transition-colors">
                Clear done
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6">
        <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
          <Coffee className="w-5 h-5" /> Pomodoro Tips
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { tip: 'Work in 25-min focused sprints', icon: '⏱️' },
            { tip: 'Take 5-min breaks between sessions', icon: '☕' },
            { tip: 'After 4 sessions, take a 15-min break', icon: '🌿' },
          ].map(({ tip, icon }) => (
            <div key={tip} className="flex items-start gap-2">
              <span className="text-xl">{icon}</span>
              <p className="text-amber-800 text-sm">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
