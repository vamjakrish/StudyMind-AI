import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Bot, User, FileText, ChevronDown, Loader, Sparkles, X } from 'lucide-react';
import { filesAPI, aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const QUICK_PROMPTS = [
  { label: 'Summarize this', prompt: 'Give me a brief summary of this document' },
  { label: 'Explain simply', prompt: 'Explain this document like I am 10 years old' },
  { label: 'Key points', prompt: 'What are the most important key points in this document?' },
  { label: 'Exam answer', prompt: 'What important questions might be asked from this document in an exam?' },
  { label: 'Short notes', prompt: 'Create short revision notes from this document' },
  { label: 'Main formulas', prompt: 'List all important formulas or definitions in this document' },
];

export default function ChatPDFPage() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [showFileSelect, setShowFileSelect] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    filesAPI.getAll()
      .then(r => setFiles(r.files.filter(f => f.status === 'ready')))
      .catch(() => toast.error('Failed to load files'))
      .finally(() => setLoadingFiles(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectFile = (file) => {
    setSelectedFile(file);
    setShowFileSelect(false);
    setMessages([{
      role: 'assistant',
      content: `Hi! I've read **${file.originalName}**. Ask me anything about it! I can summarize it, explain concepts, answer questions, or create study notes.`,
      timestamp: new Date()
    }]);
  };

  const sendMessage = async (text = input) => {
    const question = text.trim();
    if (!question || !selectedFile || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: question, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const chatHistory = messages.slice(-6).map(m => ({ role: m.role, content: m.content }));
      const { response } = await aiAPI.chat({ fileId: selectedFile._id, question, chatHistory });
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date(), error: true }]);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatContent = (content) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl space-y-0 gap-0">
      <div className="mb-4">
        <h1 className="text-3xl font-black text-slate-900">Chat with PDF</h1>
        <p className="text-slate-500 mt-1">Ask any question from your uploaded documents</p>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-100 card-shadow flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 gradient-purple rounded-xl flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            {selectedFile ? (
              <div>
                <div className="font-bold text-slate-800 text-sm">{selectedFile.originalName}</div>
                <div className="text-xs text-green-600 font-medium">Ready · {selectedFile.pageCount || 0} pages</div>
              </div>
            ) : (
              <div className="text-slate-600 font-medium text-sm">No document selected</div>
            )}
          </div>
          <button onClick={() => setShowFileSelect(true)}
            className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-colors">
            <FileText className="w-3.5 h-3.5" />
            {selectedFile ? 'Change File' : 'Select File'}
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!selectedFile ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-16 h-16 gradient-purple rounded-3xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-slate-700 mb-2">Select a Document to Start</h3>
              <p className="text-slate-400 text-sm mb-6 max-w-sm">Choose a PDF or document you've uploaded, then ask me anything about it!</p>
              <button onClick={() => setShowFileSelect(true)}
                className="gradient-purple text-white px-6 py-3 rounded-2xl font-bold text-sm hover:shadow-lg transition-all">
                Choose Document
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full" />
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'gradient-purple' : 'bg-slate-100'}`}>
                    {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-slate-600" />}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'gradient-purple text-white rounded-tr-none'
                      : msg.error
                      ? 'bg-red-50 border border-red-100 text-red-700 rounded-tl-none'
                      : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none'
                  }`}>
                    <div className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }} />
                    <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex gap-1 items-center">
                      {[0, 0.2, 0.4].map(d => (
                        <motion.div key={d} className="w-2 h-2 bg-indigo-400 rounded-full"
                          animate={{ y: [-3, 0, -3] }} transition={{ repeat: Infinity, duration: 0.8, delay: d }} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Quick Prompts */}
        {selectedFile && messages.length > 0 && !loading && (
          <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map(({ label, prompt }) => (
              <button key={label} onClick={() => sendMessage(prompt)}
                className="flex-shrink-0 text-xs bg-indigo-50 text-indigo-700 font-semibold px-3 py-1.5 rounded-xl hover:bg-indigo-100 transition-colors flex items-center gap-1">
                <Sparkles className="w-3 h-3" />{label}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex gap-3">
            <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
              placeholder={selectedFile ? "Ask anything about this document..." : "Select a document first..."}
              disabled={!selectedFile || loading} rows={1}
              className="flex-1 border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none disabled:opacity-50 disabled:bg-slate-50"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || !selectedFile || loading}
              className="w-12 h-12 gradient-purple rounded-2xl flex items-center justify-center disabled:opacity-40 hover:shadow-lg hover:shadow-indigo-200 transition-all flex-shrink-0">
              {loading ? <Loader className="w-5 h-5 text-white animate-spin" /> : <Send className="w-5 h-5 text-white" />}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>

      {/* File Select Modal */}
      <AnimatePresence>
        {showFileSelect && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800">Select Document</h2>
                <button onClick={() => setShowFileSelect(false)} className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
              </div>
              {loadingFiles ? (
                <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
              ) : files.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No ready files found</p>
                  <p className="text-slate-400 text-sm">Upload files and wait for processing</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {files.map(file => (
                    <button key={file._id} onClick={() => selectFile(file)}
                      className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${selectedFile?._id === file._id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="w-10 h-10 gradient-purple rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 text-sm">{file.originalName}</div>
                        <div className="text-xs text-slate-500">{file.pageCount || 0} pages · {(file.size / 1024).toFixed(0)} KB</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
