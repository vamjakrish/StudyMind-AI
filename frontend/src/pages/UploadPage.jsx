import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Trash2, CheckCircle, AlertCircle, Clock, Eye, RefreshCw, Tag } from 'lucide-react';
import { filesAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function UploadPage() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);

  const fetchFiles = () => {
    filesAPI.getAll()
      .then(({ files }) => setFileList(files))
      .catch(() => toast.error('Failed to load files'))
      .finally(() => setLoadingFiles(false));
  };

  useEffect(() => { fetchFiles(); }, []);

  const handleUpload = useCallback(async (selectedFiles) => {
    for (const file of selectedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      setUploading(true);
      setUploadProgress(0);
      try {
        await filesAPI.upload(formData, setUploadProgress);
        toast.success(`${file.name} uploaded successfully!`);
        fetchFiles();
      } catch (err) {
        toast.error(err.message);
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    handleUpload(dropped);
  }, [handleUpload]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await filesAPI.delete(id);
      setFileList(prev => prev.filter(f => f._id !== id));
      toast.success('File deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const statusIcon = (status) => {
    if (status === 'ready') return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === 'error') return <AlertCircle className="w-4 h-4 text-red-500" />;
    return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Upload Files</h1>
        <p className="text-slate-500 mt-1">Upload your documents to generate AI-powered study materials</p>
      </div>

      {/* Drop Zone */}
      <motion.div
        className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all ${dragging ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' : 'border-slate-200 hover:border-indigo-300 bg-white'}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        whileHover={{ boxShadow: '0 20px 60px rgba(99,102,241,0.1)' }}
      >
        <input type="file" id="fileInput" multiple accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
          className="absolute inset-0 opacity-0 cursor-pointer"
          onChange={(e) => handleUpload(Array.from(e.target.files))} />
        
        <motion.div animate={dragging ? { scale: 1.2 } : { scale: 1 }}>
          <div className="w-20 h-20 gradient-purple rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Upload className="w-10 h-10 text-white" />
          </div>
        </motion.div>
        
        <h3 className="text-xl font-black text-slate-800 mb-2">
          {dragging ? 'Drop it here!' : 'Drag & drop your files'}
        </h3>
        <p className="text-slate-500 mb-4">or click to browse your files</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['PDF', 'DOCX', 'TXT', 'PNG', 'JPG'].map(type => (
            <span key={type} className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">{type}</span>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-2">Max file size: 20MB</p>
      </motion.div>

      {/* Upload Progress */}
      <AnimatePresence>
        {uploading && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-indigo-700">Uploading and processing...</span>
              <span className="text-sm font-bold text-indigo-700">{uploadProgress}%</span>
            </div>
            <div className="h-2 bg-indigo-100 rounded-full overflow-hidden">
              <motion.div className="h-full gradient-purple rounded-full" animate={{ width: `${uploadProgress}%` }} transition={{ ease: 'easeOut' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-slate-800">Uploaded Files ({fileList.length})</h2>
          <button onClick={fetchFiles} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors">
            <RefreshCw className="w-4 h-4" />Refresh
          </button>
        </div>

        {loadingFiles ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
          </div>
        ) : fileList.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
            <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-700 mb-1">No files uploaded yet</h3>
            <p className="text-slate-400 text-sm">Upload your first document to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fileList.map((file) => (
              <motion.div key={file._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-4 border border-slate-100 flex items-center gap-4 card-shadow hover:border-indigo-100 transition-all">
                <div className="w-12 h-12 gradient-purple rounded-2xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 text-sm truncate">{file.originalName}</div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-400">{formatSize(file.size)}</span>
                    {file.pageCount > 0 && <span className="text-xs text-slate-400">{file.pageCount} pages</span>}
                    <div className="flex items-center gap-1">
                      {statusIcon(file.status)}
                      <span className={`text-xs font-medium capitalize ${file.status === 'ready' ? 'text-green-600' : file.status === 'error' ? 'text-red-600' : 'text-blue-600'}`}>
                        {file.status}
                      </span>
                    </div>
                  </div>
                  {file.detectedTopics?.length > 0 && (
                    <div className="flex items-center gap-1 mt-2 flex-wrap">
                      <Tag className="w-3 h-3 text-slate-400" />
                      {file.detectedTopics.slice(0, 3).map(topic => (
                        <span key={topic} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{topic}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-slate-400">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </span>
                  <button onClick={() => handleDelete(file._id, file.originalName)}
                    className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
