import React, { useState } from 'react';
import { Plus, Search, Trash2, FileText, ChevronRight } from 'lucide-react';
import { JournalEntry, Language } from '../types';

interface HistoryPanelProps {
  isOpen: boolean;
  entries: JournalEntry[];
  currentId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  language: Language;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ 
  isOpen, 
  entries, 
  currentId, 
  onSelect, 
  onNew,
  onDelete,
  language
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEntries = entries
    .filter(e => e.title.toLowerCase().includes(searchTerm.toLowerCase()) || e.content.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.timestamp - a.timestamp); // Newest first

  if (!isOpen) return null;

  const t = {
    title: language === 'zh' ? '历史记录' : 'Journal History',
    search: language === 'zh' ? '搜索日记...' : 'Search entries...',
    noEntries: language === 'zh' ? '没有找到日记。' : 'No entries found.',
    entriesStored: language === 'zh' ? '篇已存储' : 'entries stored',
    untitled: language === 'zh' ? '无标题' : 'Untitled Entry',
    empty: language === 'zh' ? '无内容...' : 'No content...',
    new: language === 'zh' ? '新建' : 'New Entry',
    delete: language === 'zh' ? '删除' : 'Delete'
  };

  return (
    <div className="w-80 h-screen bg-[#0a0a0a] border-r border-white/5 flex flex-col animate-in slide-in-from-left duration-300 z-30 flex-shrink-0">
      {/* Header */}
      <div className="p-6 pb-2">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white tracking-wide">{t.title}</h2>
          <button 
            onClick={onNew}
            className="p-2 bg-white/5 hover:bg-accent hover:text-black rounded-lg transition-colors"
            title={t.new}
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder={t.search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-accent/50 transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 space-y-1 pb-6">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-10 text-gray-600 text-sm">
            <p>{t.noEntries}</p>
          </div>
        ) : (
          filteredEntries.map(entry => (
            <div 
              key={entry.id}
              onClick={() => onSelect(entry.id)}
              className={`group relative p-4 rounded-xl cursor-pointer transition-all border border-transparent ${
                entry.id === currentId 
                  ? 'bg-white/10 border-white/5 shadow-md' 
                  : 'hover:bg-white/5 border-transparent hover:border-white/5'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className={`font-medium truncate pr-4 ${entry.id === currentId ? 'text-accent' : 'text-gray-300'}`}>
                  {entry.title || t.untitled}
                </h3>
                <button 
                    onClick={(e) => onDelete(entry.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-opacity"
                    title={t.delete}
                >
                    <Trash2 size={14} />
                </button>
              </div>
              
              <p className="text-xs text-gray-500 mb-2 font-mono">{entry.dateString}</p>
              
              <p className="text-xs text-gray-400 line-clamp-2 h-8 leading-relaxed">
                {entry.content || <span className="italic opacity-50">{t.empty}</span>}
              </p>
              
              {entry.id === currentId && (
                 <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-accent rounded-r-full" />
              )}
            </div>
          ))
        )}
      </div>
      
      {/* Footer Info */}
      <div className="p-4 border-t border-white/5 text-xs text-gray-600 text-center font-mono">
        {entries.length} {t.entriesStored}
      </div>
    </div>
  );
};

export default HistoryPanel;