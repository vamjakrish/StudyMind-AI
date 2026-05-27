import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, BookOpen, Brain, Target, Settings, Save, Lock, Bell, Globe, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    language: user?.language || 'en',
    studyGoal: user?.studyGoal || 60,
    notifications: user?.notifications !== false,
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { user: updated } = await authAPI.updateProfile(profile);
      updateUser(updated);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSaving(true);
    try {
      await authAPI.updatePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const statItems = [
    { icon: BookOpen, label: 'Notes Created', value: user?.notesCreated || 0, color: 'text-indigo-600 bg-indigo-50' },
    { icon: Brain, label: 'Flashcards Studied', value: user?.flashcardsStudied || 0, color: 'text-purple-600 bg-purple-50' },
    { icon: Target, label: 'Quizzes Taken', value: user?.quizzesTaken || 0, color: 'text-teal-600 bg-teal-50' },
  ];

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Profile</h1>
        <p className="text-slate-500 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-3xl p-8 text-white flex items-center gap-6">
        <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center text-4xl font-black flex-shrink-0">
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-black">{user?.name}</h2>
          <p className="text-indigo-200">{user?.email}</p>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <span className="bg-white/20 px-3 py-1 rounded-2xl text-sm font-bold">Level {user?.level}</span>
            <span className="bg-white/20 px-3 py-1 rounded-2xl text-sm font-bold">{user?.xp} XP</span>
            <span className="bg-white/20 px-3 py-1 rounded-2xl text-sm font-bold">🔥 {user?.streak} streak</span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {statItems.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl p-4 border border-slate-100 card-shadow text-center">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mx-auto mb-2`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-800">{value}</div>
            <div className="text-xs text-slate-500 font-medium">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl border border-slate-100 card-shadow overflow-hidden">
        <div className="flex border-b border-slate-100">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold transition-colors ${tab === id ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
                <input value={user?.email} disabled
                  className="w-full border border-slate-100 bg-slate-50 rounded-2xl px-4 py-3 text-sm text-slate-400 cursor-not-allowed" />
                <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Bio</label>
                <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell us about yourself..." rows={3}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
              <button onClick={saveProfile} disabled={saving}
                className="flex items-center gap-2 gradient-purple text-white px-6 py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-60">
                {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Profile
              </button>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-500" /> Language
                </label>
                <select value={profile.language} onChange={e => setProfile(p => ({ ...p, language: e.target.value }))}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="gu">Gujarati</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 flex items-center gap-2">
                  <Target className="w-4 h-4 text-indigo-500" /> Daily Study Goal: {profile.studyGoal} minutes
                </label>
                <input type="range" min={15} max={240} step={15} value={profile.studyGoal}
                  onChange={e => setProfile(p => ({ ...p, studyGoal: +e.target.value }))}
                  className="w-full accent-indigo-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-1"><span>15 min</span><span>4 hours</span></div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-indigo-500" />
                  <div>
                    <div className="font-bold text-slate-700 text-sm">Study Reminders</div>
                    <div className="text-xs text-slate-400">Get notified for daily goals</div>
                  </div>
                </div>
                <button onClick={() => setProfile(p => ({ ...p, notifications: !p.notifications }))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${profile.notifications ? 'bg-indigo-500' : 'bg-slate-200'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${profile.notifications ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
              <button onClick={saveProfile} disabled={saving}
                className="flex items-center gap-2 gradient-purple text-white px-6 py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-60">
                {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Current Password</label>
                <input type="password" value={passwords.currentPassword}
                  onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">New Password</label>
                <input type="password" value={passwords.newPassword}
                  onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                <input type="password" value={passwords.confirmPassword}
                  onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <button onClick={changePassword} disabled={saving}
                className="flex items-center gap-2 gradient-pink text-white px-6 py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-60">
                {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                Change Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
