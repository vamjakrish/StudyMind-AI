import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BookOpen, CreditCard, FileQuestion, Upload, Flame, Star, TrendingUp, ArrowRight, Zap, Brain } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Skeleton = ({ className }) => <div className={`skeleton rounded-2xl ${className}`} />;

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then(({ stats }) => setStats(stats))
      .catch(() => setStats({ totalNotes: 0, totalQuizzes: 0, totalFlashcards: 0, totalFiles: 0, avgQuizScore: 0, last7Days: [], recentQuizzes: [] }))
      .finally(() => setLoading(false));
  }, []);

  const chartData = stats?.last7Days?.map(d => ({
    day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
    studyTime: d.studyTime,
    notes: d.notesGenerated,
  })) || [];

  const levelProgress = ((user?.xp || 0) % 500) / 5;

  const StatCard = ({ icon: Icon, label, value, change, color, delay }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-white rounded-3xl p-5 border border-slate-100 card-shadow card-hover transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 ${color} rounded-2xl flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {change && <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">{change}</span>}
      </div>
      <div className="text-2xl font-black text-slate-800 mb-1">{value}</div>
      <div className="text-sm text-slate-500 font-medium">{label}</div>
    </motion.div>
  );

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Welcome Banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        </div>
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black mb-1">Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-indigo-200">Ready to learn something amazing today?</p>
            <div className="flex items-center gap-3 mt-4 flex-wrap">
              <div className="flex items-center gap-2 bg-white/20 rounded-2xl px-4 py-2">
                <Flame className="w-4 h-4 text-orange-300" />
                <span className="font-bold text-sm">{user?.streak || 0} day streak</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-2xl px-4 py-2">
                <Star className="w-4 h-4 text-yellow-300" />
                <span className="font-bold text-sm">Level {user?.level || 1}</span>
              </div>
            </div>
          </div>
          <div className="text-center md:text-right">
            <div className="text-4xl font-black">{user?.xp || 0}</div>
            <div className="text-indigo-200 text-sm mb-2">Total XP</div>
            <div className="w-48 bg-white/20 rounded-full h-3">
              <motion.div className="h-full bg-white rounded-full" initial={{ width: 0 }} animate={{ width: `${levelProgress}%` }} transition={{ duration: 1, delay: 0.5 }} />
            </div>
            <div className="text-xs text-indigo-200 mt-1">{Math.round(levelProgress)}% to Level {(user?.level || 1) + 1}</div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={BookOpen} label="Notes Created" value={stats?.totalNotes || 0} color="gradient-purple" delay={0} />
          <StatCard icon={CreditCard} label="Flashcards" value={stats?.totalFlashcards || 0} color="gradient-pink" delay={0.1} />
          <StatCard icon={FileQuestion} label="Quizzes" value={stats?.totalQuizzes || 0} change={`${stats?.avgQuizScore || 0}% avg`} color="gradient-teal" delay={0.2} />
          <StatCard icon={Upload} label="Files" value={stats?.totalFiles || 0} color="gradient-orange" delay={0.3} />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-black text-slate-800 text-lg">Study Activity</h3>
              <p className="text-slate-500 text-sm">Last 7 days</p>
            </div>
            <TrendingUp className="w-5 h-5 text-indigo-500" />
          </div>
          {loading ? <Skeleton className="h-48" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="cgStudy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontFamily: 'Poppins', fontSize: '13px' }} />
                <Area type="monotone" dataKey="studyTime" name="Study Time (min)" stroke="#6366f1" strokeWidth={3} fill="url(#cgStudy)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-6 border border-slate-100 card-shadow">
          <h3 className="font-black text-slate-800 text-lg mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { to: '/upload', icon: Upload, label: 'Upload Document', bg: 'bg-indigo-50 hover:bg-indigo-100', ic: 'gradient-purple' },
              { to: '/notes', icon: BookOpen, label: 'Generate Notes', bg: 'bg-pink-50 hover:bg-pink-100', ic: 'gradient-pink' },
              { to: '/flashcards', icon: CreditCard, label: 'Study Flashcards', bg: 'bg-teal-50 hover:bg-teal-100', ic: 'gradient-teal' },
              { to: '/quiz', icon: FileQuestion, label: 'Take a Quiz', bg: 'bg-orange-50 hover:bg-orange-100', ic: 'gradient-orange' },
              { to: '/chat', icon: Brain, label: 'Chat with PDF', bg: 'bg-purple-50 hover:bg-purple-100', ic: 'gradient-purple' },
            ].map(({ to, icon: Icon, label, bg, ic }) => (
              <Link key={to} to={to}>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className={`${bg} rounded-2xl p-3 flex items-center gap-3 cursor-pointer border border-slate-100 transition-colors`}>
                  <div className={`w-8 h-8 ${ic} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-slate-700 text-sm">{label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 ml-auto" />
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* AI Tip */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl p-6 border border-amber-100">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-amber-400 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-amber-900 mb-1">AI Study Tip of the Day</h3>
            <p className="text-amber-800 text-sm">Use "Exam Mode" when generating notes to get concise, exam-focused summaries. This highlights only the most important concepts and likely exam questions, saving you hours of study time!</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
