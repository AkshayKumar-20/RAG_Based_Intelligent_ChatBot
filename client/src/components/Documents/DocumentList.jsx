import React, { useState } from 'react';
import { Search, Plus, FolderOpen } from 'lucide-react';
import DocumentCard from './DocumentCard';
import { useTranslation } from '../../i18n';

const CATEGORIES = [
  "All", "Admissions", "Courses", "Departments", "Fees", "Exams",
  "Academic Calendar", "Hostel", "Library", "Placements",
  "Scholarships", "Policies", "Notices", "FAQs", "General"
];

export default function DocumentList({ documents, onOpenUpload, onReprocess, onDelete }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const filtered = documents.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || d.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || d.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('documents.searchPlaceholder')}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category & Status Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? t('documents.allCategories') : c}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="All">{t('documents.allStatuses')}</option>
            <option value="PROCESSED">{t('common.ready')}</option>
            <option value="PROCESSING">{t('common.processing')}</option>
            <option value="FAILED">{t('common.failed')}</option>
          </select>

          <button
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('documents.uploadDocument')}</span>
          </button>
        </div>

      </div>

      {/* Documents Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3 shadow-sm">
          <FolderOpen className="w-10 h-10 text-slate-400 stroke-[1.5]" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('documents.noDocsFound')}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm font-normal">
            {search || selectedCategory !== 'All'
              ? t('documents.noDocsDesc')
              : t('documents.noDocsDesc')}
          </p>
          <button
            onClick={onOpenUpload}
            className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>{t('documents.uploadDocument')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              onReprocess={onReprocess}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

    </div>
  );
}
