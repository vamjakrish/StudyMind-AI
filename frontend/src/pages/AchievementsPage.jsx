import { motion } from 'framer-motion';
import { Trophy, Star, Flame, BookOpen, Brain, Zap, Target, Award, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ALL_ACHIEVEMENTS = [
  { id: 'first_upload', icon: '📄', name: 'First Upload', desc: 'Upload your first document', xp: 50, color: 'from-blue-400 to-indigo-500' },
  { id: 'first_note', icon: '📝', name: 'Note Taker', desc: 'Generate your first AI note', xp: 50, color: 'from-purple-400 to-pink-500' },
  { id: 'first_quiz', icon: '🎯', name: 'Quiz Starter', desc: 'Take your first quiz', xp: 50, color: 'from-green-400 to-teal-500' },
  { id: 'first_flashcard', icon: '🃏', name: 'Card Creator', desc: 'Create your first flashcard', xp: 50, color: 'from-orange-400 to-amber-500' },
  { id: 'streak_3', icon: '🔥', name: '3-Day Streak', desc: 'Study for 3 days in a row', xp: 100, color: 'from-red-400 to-orange-500' },
  { id: 'streak_7', icon: '⚡', name: 'Week Warrior', desc: 'Study for 7 days in a row', xp: 200, color: 'from-yellow-400 to-orange-500' },
  { id: 'quiz_100', icon: '💯', name: 'Perfect Score', desc: 'Score 100% on a quiz', xp: 150, color: 'from-emerald-400 to-green-500' },
  { id: 'notes_10', icon: '📚', name: 'Study Scholar', desc: 'Create 10 notes', xp: 100, color: 'from-indigo-400 to-purple-500' },
  { id: 'flashcards_50', icon: '🧠', name: 'Memory Master', desc: 'Study 50 flashcards', xp: 150, color: 'from-pink-400 to-rose-500' },
  { id: 'level_5', icon: '🏆', name: 'Level 5', desc: 'Reach Level 5', xp: 250, color: 'from-amber-400 to-yellow-500' },
  { id: 'level_10', icon: '👑', name: 'Study Legend', desc: 'Reach Level 10', xp: 500, color: 'from-violet-400 to-purple-600' },
  { id: 'chat_10', icon: '💬', name: 'PDF Whisperer', desc: 'Send 10 messages in Chat', xp: 100, color: 'from-cyan-400 to-blue-500' },
];

const LEVELS = [
  { level: 1, title: 'Beginner', minXp: 0, maxXp: 500, color: 'text-slate-500' },
  { level: 2, title: 'Learner', minXp: 500, maxXp: 1000, color: 'text-green-600' },
  { level: 3, title: 'Student', minXp: 1000, maxXp: 2000, color: 'text-blue-600' },
  { level: 4, title: 'Scholar', minXp: 2000, maxXp: 3500, color: 'text-purple-600' },
  { level: 5, title: 'Expert', minXp: 3500, maxXp: 5500, color: 'text-orange-600' },
  { level: 6, title: 'Master', minXp: 5500, maxXp: 8000, color: 'text-red-600' },
  { level: 7, title: 'Grandmaster', minXp: 8000, maxXp: 11000, color: 'text-amber-600' },
  { level: 8, title: 'Legend', minXp: 11000, maxXp: 15000, color: 'text-indigo-600' },
];

export default function AchievementsPage() {
  const { user } = useAuth();
  const unlockedIds = (user?.achievements || []).map(a => a.id);
  const currentLevel = LEVELS.find(l => l.level === (user?.level || 1)) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.level === (user?.level || 1) + 1);
  const progressToNext = nextLevel
    ? Math.min(100, Math.round(((user?.xp || 0) - currentLevel.minXp) / (nextLevel.minXp - currentLevel.minXp) * 100))
    : 100;

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Achievements</h1>
        <p className="text-slate-500 mt-1">Your learning journey milestones</p>
      </div>

      {/* XP & Level Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center text-4xl">
              {currentLevel.level >= 8 ? '👑' : currentLevel.level >= 6 ? '🏆' : currentLevel.level >= 4 ? '⭐' : '📚'}
            </div>
            <div>
              <div className="text-indigo-200 text-sm font-medium">Current Level</div>
              <div className="text-4xl font-black">Level {user?.level || 1}</div>
              <div className={`text-xl font-bold text-indigo-200`}>{currentLevel.title}</div>
            </div>
          </div>
          <div className="flex-1 max-w-md">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-bold">{user?.xp || 0} XP</span>
              {nextLevel && <span className="text-indigo-200">{nextLevel.minXp} XP needed</span>}
            </div>
            <div className="h-4 bg-white/20 rounded-full overflow-hidden">
              <motion.div className="h-full bg-white rounded-full" initial={{ width: 0 }} animate={{ width: `${progressToNext}%` }} transition={{ duration: 1, delay: 0.3 }} />
            </div>
            <div className="text-xs text-indigo-200 mt-1">{progressToNext}% to {nextLevel ? `Level ${nextLevel.level}` : 'Max Level'}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-4 gap-3 mt-6">
          {[
            { icon: '🔥', label: 'Day Streak', value: user?.streak || 0 },
            { icon: '📝', label: 'Notes', value: user?.notesCreated || 0 },
            { icon: '🃏', label: 'Flashcards', value: user?.flashcardsStudied || 0 },
            { icon: '🎯', label: 'Quizzes', value: user?.quizzesTaken || 0 },
          ].map(({ icon, label, value }) => (
            <div key={label} className="bg-white/20 rounded-2xl p-3 text-center">
              <div className="text-2xl mb-1">{icon}</div>
              <div className="font-black text-xl">{value}</div>
              <div className="text-xs text-indigo-200">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Achievements Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-slate-800">All Achievements</h2>
          <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full font-semibold">
            {unlockedIds.length}/{ALL_ACHIEVEMENTS.length} unlocked
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_ACHIEVEMENTS.map((ach, i) => {
            const unlocked = unlockedIds.includes(ach.id);
            return (
              <motion.div key={ach.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`rounded-2xl p-5 border transition-all ${unlocked ? 'bg-white border-slate-100 card-shadow' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${unlocked ? `bg-gradient-to-br ${ach.color}` : 'bg-slate-200'}`}>
                    {unlocked ? ach.icon : <Lock className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-800 text-sm">{ach.name}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{ach.desc}</div>
                    <div className={`text-xs font-bold mt-2 flex items-center gap-1 ${unlocked ? 'text-amber-600' : 'text-slate-400'}`}>
                      <Star className="w-3 h-3" />+{ach.xp} XP
                    </div>
                  </div>
                  {unlocked && (
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <Trophy className="w-3.5 h-3.5 text-green-600" />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Level Roadmap */}
      <div className="bg-white rounded-3xl border border-slate-100 card-shadow p-6">
        <h2 className="text-xl font-black text-slate-800 mb-6">Level Roadmap</h2>
        <div className="space-y-3">
          {LEVELS.map((lvl) => {
            const isCurrentLevel = lvl.level === (user?.level || 1);
            const isPast = lvl.level < (user?.level || 1);
            return (
              <div key={lvl.level} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${isCurrentLevel ? 'border-indigo-200 bg-indigo-50' : isPast ? 'border-slate-100 bg-slate-50' : 'border-slate-100'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${isCurrentLevel ? 'gradient-purple text-white' : isPast ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400'}`}>
                  {isPast ? '✓' : lvl.level}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-slate-800 text-sm">{lvl.title}</div>
                  <div className="text-xs text-slate-400">{lvl.minXp} – {lvl.maxXp} XP</div>
                </div>
                {isCurrentLevel && <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full">Current</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
