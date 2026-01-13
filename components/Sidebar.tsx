import React from 'react';
import { PenSquare, Clock, BarChart2, Calendar, Settings } from 'lucide-react';
import { Language } from '../types';

interface SidebarProps {
  isVisible: boolean;
  activeTab: 'editor' | 'history';
  onTabChange: (tab: 'editor' | 'history') => void;
  language: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ isVisible, activeTab, onTabChange, language }) => {
  if (!isVisible) return null;

  const t = {
    write: language === 'zh' ? '写作' : 'Write',
    history: language === 'zh' ? '历史' : 'History',
    stats: language === 'zh' ? '统计' : 'Stats',
    calendar: language === 'zh' ? '日历' : 'Calendar',
    settings: language === 'zh' ? '设置' : 'Settings'
  };

  return (
    <div className="w-20 h-screen flex flex-col items-center py-6 bg-surface border-r border-white/5 transition-all duration-300 z-40 relative">
      {/* Brand / Profile Icon */}
      <div className="mb-10">
        <div className="w-10 h-10 bg-[#e8e6e1] rounded-lg flex items-center justify-center relative shadow-lg cursor-pointer hover:scale-105 transition-transform">
            <div className="w-6 h-6 border-2 border-gray-800 rounded-sm" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#1c1c1c] rounded-full"></div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 flex flex-col gap-8 w-full items-center">
        <NavItem 
          icon={<PenSquare size={20} />} 
          active={activeTab === 'editor'} 
          onClick={() => onTabChange('editor')}
          label={t.write}
        />
        <NavItem 
          icon={<Clock size={20} />} 
          active={activeTab === 'history'} 
          onClick={() => onTabChange('history')}
          label={t.history}
        />
        <NavItem icon={<BarChart2 size={20} />} label={t.stats} />
        <NavItem icon={<Calendar size={20} />} label={t.calendar} />
      </nav>

      {/* Bottom Actions */}
      <div className="mt-auto flex flex-col gap-6">
        <button className="text-gray-500 hover:text-white transition-colors" title={t.settings}>
          <Settings size={22} />
        </button>
      </div>
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  label?: string;
}

const NavItem: React.FC<NavItemProps> = ({ icon, active, onClick, label }) => (
  <button
    onClick={onClick}
    title={label}
    className={`p-3 rounded-xl transition-all duration-200 group relative ${
      active 
        ? 'bg-accent text-black shadow-[0_0_15px_rgba(234,179,8,0.3)]' 
        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
    }`}
  >
    {icon}
    {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full w-1 h-8 bg-accent rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity" />
    )}
  </button>
);

export default Sidebar;