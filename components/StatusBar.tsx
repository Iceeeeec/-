import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Loader2, Eye, EyeOff, FileText, Briefcase, Coffee } from 'lucide-react';
import { EditorStats, AIActionType, Language } from '../types';

interface StatusBarProps {
  stats: EditorStats;
  isSaving: boolean;
  onAIAction: (type: AIActionType) => void;
  isAILoading: boolean;
  onInsertImage: () => void;
  isPreviewMode: boolean;
  onTogglePreview: () => void;
  language: Language;
}

const StatusBar: React.FC<StatusBarProps> = ({ 
  stats, 
  isSaving, 
  onAIAction, 
  isAILoading, 
  onInsertImage,
  isPreviewMode,
  onTogglePreview,
  language
}) => {
  const [showAIMenu, setShowAIMenu] = useState(false);

  const handleAIAction = (type: AIActionType) => {
    onAIAction(type);
    setShowAIMenu(false);
  };

  const t = {
    words: language === 'zh' ? '词' : 'words',
    chars: language === 'zh' ? '字符' : 'characters',
    saving: language === 'zh' ? '保存中...' : 'Saving...',
    write: language === 'zh' ? '写作' : 'Write',
    edit: language === 'zh' ? '编辑' : 'Edit',
    continue: language === 'zh' ? '继续写作' : 'Continue Writing',
    fix: language === 'zh' ? '修复语法' : 'Fix Grammar',
    pro: language === 'zh' ? '更专业' : 'Make Professional',
    casual: language === 'zh' ? '更随和' : 'Make Casual',
    summary: language === 'zh' ? '总结' : 'Summarize',
    thinking: language === 'zh' ? '思考中...' : 'Thinking...',
    preview: language === 'zh' ? '预览模式' : 'Preview Mode',
    editMode: language === 'zh' ? '编辑模式' : 'Back to Edit'
  };

  return (
    <div className="border-t border-white/5 py-4 px-8 flex items-center justify-between text-xs text-gray-500 font-mono select-none bg-surface/50 backdrop-blur-sm z-30">
      <div className="flex items-center gap-6">
        <span>{stats.words} {t.words}</span>
        <span>{stats.chars.toLocaleString()} {t.chars}</span>
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
          <span className={isSaving ? 'text-yellow-500' : 'text-gray-500'}>
            {isSaving ? t.saving : stats.lastSaved}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 relative">
        {/* AI Menu */}
        {showAIMenu && (
          <div className="absolute bottom-full right-0 mb-3 w-56 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 z-50">
            <div className="p-1 space-y-0.5">
                <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-gray-500 font-bold">{t.write}</div>
                <button onClick={() => handleAIAction(AIActionType.CONTINUE)} className="w-full text-left px-3 py-2 text-gray-300 hover:bg-white/5 hover:text-accent rounded-md flex items-center gap-2 transition-colors">
                    <Sparkles size={14} /> {t.continue}
                </button>
                <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-gray-500 font-bold mt-2">{t.edit}</div>
                <button onClick={() => handleAIAction(AIActionType.FIX_GRAMMAR)} className="w-full text-left px-3 py-2 text-gray-300 hover:bg-white/5 hover:text-accent rounded-md flex items-center gap-2 transition-colors">
                    <span className="text-sm font-serif">Aa</span> {t.fix}
                </button>
                <button onClick={() => handleAIAction(AIActionType.MAKE_PROFESSIONAL)} className="w-full text-left px-3 py-2 text-gray-300 hover:bg-white/5 hover:text-accent rounded-md flex items-center gap-2 transition-colors">
                    <Briefcase size={14} /> {t.pro}
                </button>
                <button onClick={() => handleAIAction(AIActionType.MAKE_CASUAL)} className="w-full text-left px-3 py-2 text-gray-300 hover:bg-white/5 hover:text-accent rounded-md flex items-center gap-2 transition-colors">
                    <Coffee size={14} /> {t.casual}
                </button>
                <button onClick={() => handleAIAction(AIActionType.SUMMARIZE)} className="w-full text-left px-3 py-2 text-gray-300 hover:bg-white/5 hover:text-accent rounded-md flex items-center gap-2 transition-colors">
                   <FileText size={14} /> {t.summary}
                </button>
            </div>
          </div>
        )}

        {/* AI Trigger */}
        <button 
            onClick={() => setShowAIMenu(!showAIMenu)}
            className={`transition-colors relative flex items-center gap-2 ${isAILoading ? 'text-accent' : 'hover:text-accent text-gray-400'}`}
            disabled={isAILoading}
            title="AI Assistant"
        >
          {isAILoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          {isAILoading && <span className="text-[10px] uppercase tracking-wider animate-pulse">{t.thinking}</span>}
        </button>
        
        <div className="w-px h-4 bg-white/10" />

        {/* Action Buttons */}
        <button 
          onClick={onInsertImage} 
          className="hover:text-white transition-colors text-gray-400"
          title={language === 'zh' ? "插入图片" : "Insert Image URL"}
        >
          <ImageIcon size={18} />
        </button>
        
        <button 
          onClick={onTogglePreview} 
          className={`transition-colors ${isPreviewMode ? 'text-accent' : 'hover:text-white text-gray-400'}`}
          title={isPreviewMode ? t.editMode : t.preview}
        >
          {isPreviewMode ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
    </div>
  );
};

export default StatusBar;