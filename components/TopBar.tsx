import React from 'react';
import { EyeOff, Share2, Clock, Menu, Globe } from 'lucide-react';
import { Language } from '../types';

interface TopBarProps {
  dayNumber: number;
  dateString: string;
  isFocusMode: boolean;
  onToggleFocus: () => void;
  language: Language;
  onToggleLanguage: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ 
  dayNumber, 
  dateString, 
  isFocusMode, 
  onToggleFocus,
  language,
  onToggleLanguage
}) => {
  return (
    <header className="flex items-center justify-between px-8 py-6 w-full max-w-5xl mx-auto">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl md:text-2xl font-medium tracking-widest text-white/90 font-sans uppercase">
          {language === 'zh' ? '实习日记' : 'INTERNSHIP DAY'} <span className="text-accent font-bold">#{dayNumber}</span>
        </h1>
        <div className="flex items-center gap-2 text-xs md:text-sm text-gray-500 font-mono">
          <Clock size={14} />
          <span className="uppercase tracking-wide">{dateString}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onToggleLanguage}
          className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium bg-transparent border border-white/10 text-gray-400 hover:text-white hover:border-white/30 transition-all"
        >
          <Globe size={14} />
          <span>{language === 'zh' ? 'EN' : '中文'}</span>
        </button>

        <button 
          onClick={onToggleFocus}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
            isFocusMode 
                ? 'bg-white/10 border-white/20 text-white' 
                : 'bg-transparent border-white/10 text-gray-400 hover:text-white hover:border-white/30'
          }`}
        >
          {isFocusMode ? <Menu size={16} /> : <EyeOff size={16} />}
          <span className="hidden sm:inline">
            {language === 'zh' 
              ? (isFocusMode ? '退出专注' : '专注模式') 
              : (isFocusMode ? 'Exit Focus' : 'Focus Mode')}
          </span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-accent/30 text-accent hover:bg-accent hover:text-black transition-all duration-300 shadow-[0_0_10px_rgba(234,179,8,0.1)] hover:shadow-[0_0_20px_rgba(234,179,8,0.4)]">
          <Share2 size={16} />
          <span className="hidden sm:inline">{language === 'zh' ? '分享' : 'Share'}</span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;