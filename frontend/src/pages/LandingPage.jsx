import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Upload, BookOpen, Zap, Star, Check, ChevronDown, MessageSquare, Trophy, Clock, Target, ArrowRight, Sparkles, FileText, BarChart3, Menu, X } from 'lucide-react';

const TYPING_TEXTS = [
  'Generate AI Study Notes instantly',
  'Create Smart Flashcards with one click',
  'Take AI-powered Quizzes',
  'Chat with your PDF documents',
  'Track your learning progress',
];

const FEATURES = [
  { icon: Upload, title: 'Smart File Upload', desc: 'Upload PDFs, docs, and images. AI extracts and understands every word.', color: 'from-indigo-500 to-purple-600' },
  { icon: BookOpen, title: 'AI Study Notes', desc: 'Generate exam-ready notes, summaries, definitions, and cheat sheets.', color: 'from-purple-500 to-pink-600' },
  { icon: Brain, title: 'AI Flashcards', desc: 'Flip-card system with spaced repetition for maximum retention.', color: 'from-pink-500 to-red-500' },
  { icon: Zap, title: 'Quiz Generator', desc: 'MCQs, True/False, fill-in-blanks with instant scoring and explanations.', color: 'from-orange-500 to-amber-500' },
  { icon: MessageSquare, title: 'Chat with PDF', desc: 'Ask any question from your documents. Get page-wise explanations.', color: 'from-teal-500 to-cyan-500' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Track study streaks, quiz scores, and learning progress visually.', color: 'from-blue-500 to-indigo-500' },
];

const TESTIMONIALS = [
  { name: 'Aryan Sharma', role: 'IIT Aspirant', text: 'StudyMind AI saved me 3 hours per day. The AI notes are incredibly accurate!', avatar: 'AS', stars: 5 },
  { name: 'Priya Patel', role: 'Medical Student', text: 'Chat with PDF feature is a game-changer. I can ask questions from my 500-page textbook!', avatar: 'PP', stars: 5 },
  { name: 'Rohit Kumar', role: 'CA Student', text: 'The quiz generator helped me score 95% in my finals. Highly recommended!', avatar: 'RK', stars: 5 },
];

const PLANS = [
  { name: 'Free', price: '₹0', period: '/month', features: ['5 file uploads', '10 AI notes/month', '20 flashcards', 'Basic quizzes', 'Community support'], cta: 'Get Started Free', popular: false },
  { name: 'Pro', price: '₹299', period: '/month', features: ['Unlimited uploads', 'Unlimited AI notes', 'Unlimited flashcards', 'Advanced quizzes', 'Chat with PDF', 'Priority support', 'Export to PDF'], cta: 'Start Pro Trial', popular: true },
  { name: 'Team', price: '₹999', period: '/month', features: ['Everything in Pro', '5 team members', 'Shared notes library', 'Team leaderboard', 'Admin dashboard', 'API access', '24/7 Support'], cta: 'Contact Sales', popular: false },
];

const FAQS = [
  { q: 'What file types does StudyMind AI support?', a: 'PDF, DOCX, TXT, PNG, JPG. We extract text intelligently from all formats.' },
  { q: 'How accurate are the AI-generated notes?', a: 'Our AI achieves 95%+ accuracy on structured academic content, with multiple summarization modes.' },
  { q: 'Is my data secure?', a: 'Absolutely. All files are encrypted and stored securely. We never share your data.' },
  { q: 'Can I use it for competitive exams?', a: 'Yes! StudyMind AI is designed for JEE, NEET, CA, UPSC, and all major competitive exams.' },
];

export default function LandingPage() {
  const [typingIndex, setTypingIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const currentText = TYPING_TEXTS[typingIndex];
    let timeout;
    if (isTyping) {
      if (displayText.length < currentText.length) {
        timeout = setTimeout(() => setDisplayText(currentText.slice(0, displayText.length + 1)), 60);
      } else {
        timeout = setTimeout(() => setIsTyping(false), 2000);
      }
    } else {
      if (displayText.length > 0) {
        timeout = setTimeout(() => setDisplayText(displayText.slice(0, -1)), 30);
      } else {
        setTypingIndex((i) => (i + 1) % TYPING_TEXTS.length);
        setIsTyping(true);
      }
    }
    return () => clearTimeout(timeout);
  }, [displayText, isTyping, typingIndex]);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl glass rounded-2xl px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl gradient-purple flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-slate-800">StudyMind <span className="gradient-text">AI</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'How it Works', 'Pricing', 'FAQ'].map(item => (
            <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-slate-600 hover:text-indigo-600 font-medium text-sm transition-colors">{item}</a>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <Link to="/login" className="text-slate-700 font-medium text-sm hover:text-indigo-600 transition-colors">Sign In</Link>
          <Link to="/register" className="gradient-purple text-white px-5 py-2 rounded-xl text-sm font-semibold hover:shadow-lg hover:scale-105 transition-all">
            Get Started Free
          </Link>
        </div>
        <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-6 h-6 text-slate-700" /> : <Menu className="w-6 h-6 text-slate-700" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-4 right-4 z-40 glass rounded-2xl p-6 shadow-xl">
            {['Features', 'How it Works', 'Pricing', 'FAQ'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="block py-3 text-slate-700 font-medium border-b border-slate-100 last:border-0" onClick={() => setMobileMenuOpen(false)}>{item}</a>
            ))}
            <div className="mt-4 flex flex-col gap-3">
              <Link to="/login" className="text-center py-2 border border-slate-200 rounded-xl text-slate-700 font-medium">Sign In</Link>
              <Link to="/register" className="text-center py-2 gradient-purple text-white rounded-xl font-semibold">Get Started Free</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-100 rounded-full blur-3xl opacity-60" />
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-40" />
          <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-pink-100 rounded-full blur-3xl opacity-50" />
        </div>
        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-indigo-100">
              <Sparkles className="w-4 h-4" />
              AI-Powered Study Platform
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-tight">
            Study Smarter with<br />
            <span className="gradient-text">AI That Learns</span><br />
            <span className="text-slate-700">With You</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-slate-500 mb-4 h-10 font-medium">
            <span className="typing-cursor">{displayText}</span>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto">
            Upload any document. Get AI-generated notes, flashcards, quizzes, and chat with your PDFs. The complete AI study toolkit for students.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="group flex items-center gap-2 gradient-purple text-white px-8 py-4 rounded-2xl text-lg font-bold hover:shadow-2xl hover:shadow-indigo-200 transition-all hover:scale-105">
              Start Learning Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="flex items-center gap-2 bg-white text-slate-700 px-8 py-4 rounded-2xl text-lg font-semibold border-2 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-all">
              Sign In
            </Link>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="flex items-center justify-center gap-6 mt-10 text-slate-500 text-sm">
            {['Free forever plan', 'No credit card required', '10,000+ students'].map((t, i) => (
              <span key={i} className="flex items-center gap-1"><Check className="w-4 h-4 text-indigo-500" />{t}</span>
            ))}
          </motion.div>
        </div>

        {/* Hero Dashboard Mockup */}
        <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
          className="max-w-5xl mx-auto mt-16 relative">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 px-6 py-3 flex items-center gap-2 border-b border-slate-100">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-4 text-slate-400 text-sm">StudyMind AI Dashboard</span>
            </div>
            <div className="p-6 grid grid-cols-4 gap-4">
              {[
                { label: 'Study Streak', value: '14 days 🔥', color: 'bg-orange-50 text-orange-600' },
                { label: 'Notes Created', value: '47', color: 'bg-indigo-50 text-indigo-600' },
                { label: 'Quiz Score', value: '92%', color: 'bg-green-50 text-green-600' },
                { label: 'XP Points', value: '2,840', color: 'bg-purple-50 text-purple-600' }
              ].map((s, i) => (
                <div key={i} className={`${s.color} rounded-2xl p-4`}>
                  <div className="text-xs font-medium opacity-70">{s.label}</div>
                  <div className="text-2xl font-bold mt-1">{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Everything You Need to <span className="gradient-text">Ace Your Exams</span></h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">Powered by cutting-edge AI. Built for serious students.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 card-hover cursor-default card-shadow">
                <div className={`w-12 h-12 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center mb-4`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Study Smarter in <span className="gradient-text">3 Simple Steps</span></h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: Upload, title: 'Upload Your Files', desc: 'Drop any PDF, DOCX, or image. Our AI reads and understands the content instantly.' },
              { step: '02', icon: Brain, title: 'AI Does The Work', desc: 'Get notes, flashcards, quizzes, cheat sheets, and more — generated in seconds.' },
              { step: '03', icon: Trophy, title: 'Ace Your Exams', desc: 'Study with AI assistance, track progress, and hit your academic goals.' },
            ].map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.2 }} className="text-center relative">
                <div className="text-6xl font-black text-slate-100 mb-4">{step.step}</div>
                <div className="w-16 h-16 gradient-purple rounded-3xl flex items-center justify-center mx-auto mb-4 -mt-8 relative z-10">
                  <step.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-slate-500">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-purple-700 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-white text-center">
          {[['10K+', 'Students'], ['1M+', 'Notes Generated'], ['95%', 'Accuracy Rate'], ['4.9★', 'Average Rating']].map(([val, label], i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="text-4xl font-black">{val}</div>
              <div className="text-indigo-200 mt-1 font-medium">{label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Loved by <span className="gradient-text">Students</span></h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 card-shadow">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.stars)].map((_, j) => <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-slate-600 mb-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 gradient-purple rounded-full flex items-center justify-center text-white font-bold text-sm">{t.avatar}</div>
                  <div>
                    <div className="font-bold text-slate-800 text-sm">{t.name}</div>
                    <div className="text-slate-400 text-xs">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Simple, <span className="gradient-text">Transparent Pricing</span></h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`rounded-3xl p-8 relative ${plan.popular ? 'gradient-purple text-white shadow-2xl shadow-indigo-200 scale-105' : 'bg-white border border-slate-100 card-shadow'}`}>
                {plan.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-pink-500 text-white text-xs font-bold px-4 py-1 rounded-full">MOST POPULAR</span>}
                <div className={`text-lg font-bold mb-1 ${plan.popular ? 'text-indigo-100' : 'text-slate-500'}`}>{plan.name}</div>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className={`text-sm mb-1 ${plan.popular ? 'text-indigo-200' : 'text-slate-400'}`}>{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <Check className={`w-4 h-4 flex-shrink-0 ${plan.popular ? 'text-indigo-200' : 'text-indigo-500'}`} />
                      <span className={plan.popular ? 'text-indigo-100' : 'text-slate-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/register"
                  className={`block text-center py-3 rounded-2xl font-bold text-sm transition-all hover:scale-105 ${plan.popular ? 'bg-white text-indigo-600 hover:shadow-lg' : 'gradient-purple text-white hover:shadow-lg'}`}>
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-4 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Frequently Asked <span className="gradient-text">Questions</span></h2>
          </motion.div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-shadow">
                <button className="w-full flex items-center justify-between p-6 text-left hover:bg-slate-50 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span className="font-bold text-slate-800">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <p className="px-6 pb-6 text-slate-500 leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="gradient-purple rounded-3xl p-12 text-white">
            <h2 className="text-4xl md:text-5xl font-black mb-4">Start Your AI Study Journey Today</h2>
            <p className="text-xl text-indigo-200 mb-8">Join 10,000+ students who study smarter with StudyMind AI</p>
            <Link to="/register"
              className="inline-flex items-center gap-2 bg-white text-indigo-600 px-8 py-4 rounded-2xl text-lg font-bold hover:shadow-2xl transition-all hover:scale-105">
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl gradient-purple flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white">StudyMind AI</span>
              </div>
              <p className="text-sm max-w-xs">The AI-powered study platform for modern students.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
              {[
                { title: 'Product', links: ['Features', 'Pricing', 'Changelog'] },
                { title: 'Company', links: ['About', 'Blog', 'Careers'] },
                { title: 'Legal', links: ['Privacy', 'Terms', 'Security'] }
              ].map(col => (
                <div key={col.title}>
                  <div className="text-white font-semibold mb-3">{col.title}</div>
                  {col.links.map(link => <div key={link} className="hover:text-white cursor-pointer mb-2 transition-colors">{link}</div>)}
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            © 2025 StudyMind AI. Built with ❤️ for students everywhere.
          </div>
        </div>
      </footer>
    </div>
  );
}
