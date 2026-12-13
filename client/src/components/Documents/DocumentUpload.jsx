import React, { useState } from 'react';
import { UploadCloud, File, AlertCircle, CheckCircle, Loader2, X } from 'lucide-react';
import { documentService } from '../../services/documentService';
import { useTranslation } from '../../i18n';

const CATEGORIES = [
  "Admissions", "Courses", "Departments", "Fees", "Exams",
  "Academic Calendar", "Hostel", "Library", "Placements",
  "Scholarships", "Policies", "Events", "Notices", "FAQs", "General"
];

export default function DocumentUpload({ onUploadSuccess, onClose }) {
  const { t } = useTranslation();
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (!name) {
        setName(selected.name.replace(/\.[^/.]+$/, ""));
      }
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      if (!name) {
        setName(selected.name.replace(/\.[^/.]+$/, ""));
      }
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError(t('documents.selectFileError'));
      return;
    }

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('category', category);

    try {
      const doc = await documentService.uploadDocument(formData);
      setSuccessMsg(`Document "${doc.name}" uploaded and indexed successfully!`);
      setTimeout(() => {
        onUploadSuccess?.(doc);
        if (onClose) onClose();
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.detail || t('documents.failedBanner'));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl relative text-slate-800 dark:text-slate-200 transition-colors">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="flex items-center gap-3 mb-5">
        <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/25">
          <UploadCloud className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('documents.uploadModalTitle')}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">{t('documents.uploadModalSubtitle')}</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        
        {/* Drop Area */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer bg-slate-50 dark:bg-slate-950/50 transition-colors"
          onClick={() => document.getElementById('file-upload-input').click()}
        >
          <input
            id="file-upload-input"
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            className="hidden"
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <File className="w-5 h-5" />
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{file.name}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{(file.size / 1024).toFixed(1)} KB</span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1">{t('documents.replaceFile')}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <UploadCloud className="w-8 h-8 text-slate-400 dark:text-slate-500" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">{t('documents.dropzoneIdle')}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">{t('documents.dropzoneFileTypes')}</p>
            </div>
          )}
        </div>

        {/* Name & Category Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">{t('documents.docTitleLabel')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder={t('documents.docTitlePlaceholder')}
              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">{t('documents.categoryLabel')}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">{t('documents.descriptionLabel')}</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('documents.descriptionPlaceholder')}
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-2 pt-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium"
            >
              {t('common.cancel')}
            </button>
          )}
          <button
            type="submit"
            disabled={isUploading || !file}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.01]"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('documents.processingButton')}</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>{t('documents.ingestButton')}</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
