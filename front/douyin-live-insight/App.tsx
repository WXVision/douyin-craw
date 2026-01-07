import React, { useState } from 'react';
import { ViewState, LiveRoom, Language } from './types';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { LiveMonitor } from './components/LiveMonitor';
import { LeadManager } from './components/LeadManager';
import { Analytics } from './components/Analytics';
import { Settings } from './components/Settings';
import { Info } from 'lucide-react';

// Mock Data Defined Globally for Context Sharing
const ACTIVE_ROOMS: LiveRoom[] = [
  {
    id: 'room_01',
    title: '冬季羽绒服专场 - 限时半价',
    streamerName: 'Fashion_Kiki',
    coverUrl: 'https://picsum.photos/seed/room1/400/225',
    status: 'LIVE',
    startTime: Date.now() - 1000 * 60 * 45,
    viewerCount: 12450,
    leadsFound: 142,
    intentScore: 8.5,
    tags: ['女装', '高客单']
  },
  {
    id: 'room_02',
    title: '数码测评：新款手机首发',
    streamerName: 'Tech_Guru',
    coverUrl: 'https://picsum.photos/seed/room2/400/225',
    status: 'LIVE',
    startTime: Date.now() - 1000 * 60 * 12,
    viewerCount: 3200,
    leadsFound: 28,
    intentScore: 6.2,
    tags: ['数码', '男性用户']
  }
];

const HISTORY_ROOMS: LiveRoom[] = [
  {
    id: 'room_his_1',
    title: '美妆好物推荐',
    streamerName: 'Beauty_Lisa',
    coverUrl: 'https://picsum.photos/seed/room3/400/225',
    status: 'ENDED',
    startTime: Date.now() - 1000 * 60 * 60 * 24,
    viewerCount: 45000,
    leadsFound: 890,
    intentScore: 9.1,
    tags: ['美妆']
  },
  {
    id: 'room_his_2',
    title: '深夜食堂 - 零食专场',
    streamerName: 'Foodie_Joe',
    coverUrl: 'https://picsum.photos/seed/room4/400/225',
    status: 'ENDED',
    startTime: Date.now() - 1000 * 60 * 60 * 48,
    viewerCount: 12000,
    leadsFound: 156,
    intentScore: 5.5,
    tags: ['食品']
  }
];

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState<string>('general');
  const [showDesignModal, setShowDesignModal] = useState(true);
  const [leadSearchQuery, setLeadSearchQuery] = useState<string>('');
  const [language, setLanguage] = useState<Language>('zh');

  // Navigation Handlers
  const handleSelectRoom = (roomId: string) => {
    setSelectedRoomId(roomId);
    setView(ViewState.LIVE_MONITOR);
  };

  const handleSelectOverview = () => {
    setSelectedRoomId(null);
    setView(ViewState.DASHBOARD);
  };

  const handleTopicClick = (topic: string) => {
    setLeadSearchQuery(topic);
    setView(ViewState.LEADS);
  };

  const renderContent = () => {
    // Find selected room object for passing details
    const selectedRoom = [...ACTIVE_ROOMS, ...HISTORY_ROOMS].find(r => r.id === selectedRoomId);

    switch (currentView) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            activeRooms={ACTIVE_ROOMS} 
            historyRooms={HISTORY_ROOMS} 
            onViewRoom={handleSelectRoom} 
            lang={language}
          />
        );
      case ViewState.LIVE_MONITOR:
        return (
          <LiveMonitor 
            room={selectedRoom}
            onBack={handleSelectOverview} 
            lang={language}
          />
        );
      case ViewState.LEADS:
        return <LeadManager initialSearchTerm={leadSearchQuery} lang={language} />;
      case ViewState.ANALYTICS:
        return (
          <Analytics 
            activeRooms={ACTIVE_ROOMS}
            historyRooms={HISTORY_ROOMS}
            onAnalyzeTopic={handleTopicClick}
            lang={language}
          />
        );
      case ViewState.SETTINGS:
        return <Settings activeTab={settingsTab} lang={language} setLanguage={setLanguage} />;
      default:
        return <Dashboard activeRooms={ACTIVE_ROOMS} historyRooms={HISTORY_ROOMS} onViewRoom={handleSelectRoom} lang={language} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] text-slate-200 font-sans overflow-hidden">
      {/* Design Proposal Modal */}
      {showDesignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-8 shadow-2xl">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-douyin-accent/20 rounded-xl">
                <Info className="text-douyin-accent w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{language === 'zh' ? '架构升级通知' : 'Architecture Upgrade'}</h2>
                <p className="text-slate-400 text-sm">Sidebar Navigation & Active Room Management.</p>
              </div>
            </div>
            
            <div className="space-y-4 text-slate-300 text-sm mb-8 max-h-[60vh] overflow-y-auto pr-2">
              <p><strong className="text-white">1. Sidebar ({language === 'zh' ? '左侧导航' : 'Navigation'}):</strong></p>
              <ul className="list-disc pl-5 space-y-1">
                 <li>Renamed to <strong>"{language === 'zh' ? '直播监控' : 'Live Monitor'}"</strong>.</li>
                 <li><strong>Expandable List:</strong> Automatically lists all "Active" rooms.</li>
                 <li><strong>Context Switching:</strong> Clicking a room name directly jumps to its monitoring screen.</li>
              </ul>
              
              <p><strong className="text-white">2. Dashboard Integration:</strong></p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Clicking "Enter Monitor" on the dashboard card syncs with the sidebar selection.</li>
              </ul>
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowDesignModal(false)}
                className="px-6 py-2.5 bg-douyin-accent hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
              >
                {language === 'zh' ? '开始体验' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        activeRooms={ACTIVE_ROOMS}
        selectedRoomId={selectedRoomId}
        onSelectRoom={handleSelectRoom}
        settingsTab={settingsTab}
        onSelectSettingsTab={setSettingsTab}
        lang={language}
      />
      
      <main className="flex-1 h-full overflow-hidden bg-slate-950/50 relative">
        {/* Top decorative gradient line */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;