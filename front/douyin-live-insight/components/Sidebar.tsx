import React, { useState, useEffect } from 'react';
import { ViewState, LiveRoom, Language } from '../types';
import { LayoutDashboard, Radio, BarChart3, Users, Settings, Activity, ChevronDown, ChevronRight, Play, Bell, Shield, Database, Key, User } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  activeRooms: LiveRoom[];
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  settingsTab: string;
  onSelectSettingsTab: (tab: string) => void;
  lang: Language;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  activeRooms, 
  selectedRoomId, 
  onSelectRoom,
  settingsTab,
  onSelectSettingsTab,
  lang
}) => {
  const [isMonitorExpanded, setIsMonitorExpanded] = useState(true);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);

  // Localization Dictionary
  const t = {
    title: lang === 'zh' ? '直播智投' : 'Douyin Insight',
    dashboard: lang === 'zh' ? '驾驶舱' : 'Dashboard',
    monitor: lang === 'zh' ? '直播监控' : 'Live Monitor',
    noMonitor: lang === 'zh' ? '暂无直播监控' : 'No active streams',
    leads: lang === 'zh' ? '线索库' : 'Lead Database',
    analytics: lang === 'zh' ? '数据分析' : 'Analytics',
    settings: lang === 'zh' ? '系统设置' : 'Settings',
    brandName: lang === 'zh' ? '品牌自播大号' : 'Brand Account',
    status: lang === 'zh' ? '爬虫运行正常' : 'Crawler Active',
    subSettings: {
        general: lang === 'zh' ? '通用设置' : 'General',
        crawler: lang === 'zh' ? '爬虫配置' : 'Crawler',
        keywords: lang === 'zh' ? '关键词管理' : 'Keywords',
        notifications: lang === 'zh' ? '消息通知' : 'Notifications',
        api: lang === 'zh' ? 'API 与集成' : 'API & Integrations',
    }
  };

  // Auto-expand logic based on current view
  useEffect(() => {
    if (currentView === ViewState.LIVE_MONITOR) {
      setIsMonitorExpanded(true);
      setIsSettingsExpanded(false);
    } else if (currentView === ViewState.SETTINGS) {
      setIsSettingsExpanded(true);
      setIsMonitorExpanded(false);
    }
  }, [currentView]);

  const handleSettingsClick = (tab: string) => {
    onSelectSettingsTab(tab);
    setView(ViewState.SETTINGS);
  };

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-douyin-accent to-douyin-cyan flex items-center justify-center shadow-lg shadow-douyin-accent/20">
          <Activity className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">{t.title}</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {/* Dashboard */}
        <button
          onClick={() => setView(ViewState.DASHBOARD)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
            currentView === ViewState.DASHBOARD 
              ? 'bg-douyin-accent text-white shadow-lg shadow-douyin-accent/20' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">{t.dashboard}</span>
        </button>

        {/* Expandable Monitor Section */}
        <div className="space-y-1">
          <button
            onClick={() => setIsMonitorExpanded(!isMonitorExpanded)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === ViewState.LIVE_MONITOR && !selectedRoomId
                ? 'bg-slate-800 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Radio className={`w-5 h-5 ${currentView === ViewState.LIVE_MONITOR ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span className="font-medium">{t.monitor}</span>
            </div>
            {isMonitorExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>

          {/* Active Rooms Sub-menu */}
          {isMonitorExpanded && (
            <div className="pl-4 space-y-1 animate-fade-in">
              {activeRooms.length === 0 && (
                <div className="text-xs text-slate-500 py-2 pl-9">{t.noMonitor}</div>
              )}
              {activeRooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => onSelectRoom(room.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm ${
                    currentView === ViewState.LIVE_MONITOR && selectedRoomId === room.id
                      ? 'bg-slate-800/80 text-white border-r-2 border-douyin-accent' 
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${currentView === ViewState.LIVE_MONITOR && selectedRoomId === room.id ? 'bg-red-500 animate-pulse' : 'bg-slate-600'}`} />
                  <span className="truncate flex-1 text-left">{room.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Other Menus */}
        <button
          onClick={() => setView(ViewState.LEADS)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
            currentView === ViewState.LEADS 
              ? 'bg-slate-800 text-white border border-slate-700' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="font-medium">{t.leads}</span>
        </button>

        <button
          onClick={() => setView(ViewState.ANALYTICS)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
            currentView === ViewState.ANALYTICS
              ? 'bg-slate-800 text-white border border-slate-700' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="font-medium">{t.analytics}</span>
        </button>
        
        {/* Expandable Settings Section */}
        <div className="space-y-1">
          <button
            onClick={() => setIsSettingsExpanded(!isSettingsExpanded)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === ViewState.SETTINGS 
                ? 'bg-slate-800 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className={`w-5 h-5 ${currentView === ViewState.SETTINGS ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span className="font-medium">{t.settings}</span>
            </div>
            {isSettingsExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>

          {isSettingsExpanded && (
            <div className="pl-4 space-y-1 animate-fade-in">
               <SettingsSubItem 
                  label={t.subSettings.general} 
                  icon={User} 
                  isActive={currentView === ViewState.SETTINGS && settingsTab === 'general'} 
                  onClick={() => handleSettingsClick('general')} 
               />
               <SettingsSubItem 
                  label={t.subSettings.crawler} 
                  icon={Database} 
                  isActive={currentView === ViewState.SETTINGS && settingsTab === 'crawler'} 
                  onClick={() => handleSettingsClick('crawler')} 
               />
               <SettingsSubItem 
                  label={t.subSettings.keywords} 
                  icon={Shield} 
                  isActive={currentView === ViewState.SETTINGS && settingsTab === 'keywords'} 
                  onClick={() => handleSettingsClick('keywords')} 
               />
               <SettingsSubItem 
                  label={t.subSettings.notifications} 
                  icon={Bell} 
                  isActive={currentView === ViewState.SETTINGS && settingsTab === 'notifications'} 
                  onClick={() => handleSettingsClick('notifications')} 
               />
               <SettingsSubItem 
                  label={t.subSettings.api} 
                  icon={Key} 
                  isActive={currentView === ViewState.SETTINGS && settingsTab === 'api'} 
                  onClick={() => handleSettingsClick('api')} 
               />
            </div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-3 flex flex-col gap-3">
            {/* User Profile Section */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 overflow-hidden shrink-0">
                    <img 
                        src="https://picsum.photos/seed/enterprise_user_2/200/200" 
                        alt="User Avatar" 
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">{t.brandName}</div>
                    <div className="text-xs text-slate-400 truncate">ID: DY-882719</div>
                </div>
            </div>

            {/* Status Section */}
            <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg px-2 py-1.5 border border-slate-700/50">
                <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-emerald-400 font-medium">{t.status}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

const SettingsSubItem = ({ label, icon: Icon, isActive, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm ${
      isActive
        ? 'bg-slate-800/80 text-white border-r-2 border-douyin-accent' 
        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
    }`}
  >
    <Icon size={16} />
    <span className="truncate flex-1 text-left">{label}</span>
  </button>
);