import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Download, Search, CheckCircle, Clock, Filter, Calendar, ChevronDown, Tag, X, SlidersHorizontal, User, MessageCircle, Heart, Star } from 'lucide-react';
import { Language } from '../types';

interface Lead {
  id: number;
  name: string;
  comment: string;
  status: 'Pending' | 'Contacted' | 'Converted' | 'Dismissed';
  time: string; // Keep simple for mock, or use timestamp
  timestamp: number; // For logic
  score: number;
  tags: string[];
  // Extended User Profile Stats
  userStats: {
    fanLevel: number;
    isSubscriber: boolean;
    totalInteractions: number;
    avgPurchaseValue?: string;
    lastActive: string;
    labels: string[];
  }
}

interface LeadManagerProps {
    initialSearchTerm?: string;
    lang: Language;
}

const MOCK_LEADS: Lead[] = [
  { 
    id: 1, name: 'Wang_001', comment: 'Where to buy this jacket? 链接在哪里', status: 'Pending', time: '10:45 AM', timestamp: Date.now() - 1000 * 60 * 15, score: 95, tags: ['链接', '询价'],
    userStats: { fanLevel: 3, isSubscriber: true, totalInteractions: 45, avgPurchaseValue: '¥500+', lastActive: 'Now', labels: ['高净值', '老粉'] }
  },
  { 
    id: 2, name: 'Lisa_Cool', comment: 'Is size M available? 165cm能穿吗', status: 'Contacted', time: '10:42 AM', timestamp: Date.now() - 1000 * 60 * 18, score: 80, tags: ['尺码'],
    userStats: { fanLevel: 0, isSubscriber: false, totalInteractions: 2, lastActive: '2m ago', labels: ['新客'] }
  },
  { 
    id: 3, name: 'TechGui', comment: 'Does it support 5G? 是5G手机吗', status: 'Converted', time: '10:30 AM', timestamp: Date.now() - 1000 * 60 * 30, score: 99, tags: ['产品参数'],
    userStats: { fanLevel: 5, isSubscriber: true, totalInteractions: 128, avgPurchaseValue: '¥2000+', lastActive: '15m ago', labels: ['科技控', '铁粉'] }
  },
  { 
    id: 4, name: 'MamaBear', comment: 'Safe for kids? 材质安全吗', status: 'Pending', time: '10:15 AM', timestamp: Date.now() - 1000 * 60 * 45, score: 75, tags: ['质量'],
    userStats: { fanLevel: 1, isSubscriber: true, totalInteractions: 12, lastActive: '30m ago', labels: ['宝妈'] }
  },
  { 
    id: 5, name: 'User_888', comment: '多少钱? How much?', status: 'Pending', time: '09:50 AM', timestamp: Date.now() - 1000 * 60 * 70, score: 92, tags: ['询价'],
    userStats: { fanLevel: 0, isSubscriber: false, totalInteractions: 1, lastActive: '1h ago', labels: ['路人'] }
  },
  { 
    id: 6, name: 'Fashion_007', comment: '有优惠券吗? Discount code?', status: 'Dismissed', time: 'Yesterday', timestamp: Date.now() - 1000 * 60 * 60 * 25, score: 60, tags: ['优惠'],
    userStats: { fanLevel: 2, isSubscriber: false, totalInteractions: 24, avgPurchaseValue: '¥150', lastActive: '1d ago', labels: ['价格敏感'] }
  },
  { 
    id: 7, name: 'Buyer_Pro', comment: '已拍，什么时候发货?', status: 'Contacted', time: 'Yesterday', timestamp: Date.now() - 1000 * 60 * 60 * 26, score: 88, tags: ['发货'],
    userStats: { fanLevel: 4, isSubscriber: true, totalInteractions: 89, avgPurchaseValue: '¥1200', lastActive: '1d ago', labels: ['高频回购'] }
  },
];

const FILTER_TAGS = ['询价', '链接', '尺码', '质量', '优惠', '发货'];

export const LeadManager: React.FC<LeadManagerProps> = ({ initialSearchTerm = '', lang }) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'week'>('all');
  const [scoreFilter, setScoreFilter] = useState<'all' | 'high' | 'medium'>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // State for hover card
  const [hoveredUser, setHoveredUser] = useState<{ id: number, x: number, y: number } | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  const t = {
    title: lang === 'zh' ? '线索库' : 'Lead Database',
    subtitle: lang === 'zh' ? '管理与导出高价值潜客，实时转化商机。' : 'Manage and export high-value leads for conversion.',
    export: lang === 'zh' ? '导出 CSV' : 'Export CSV',
    advFilter: lang === 'zh' ? '高级筛选' : 'Advanced Filters',
    searchPlaceholder: lang === 'zh' ? '搜索用户名或评论内容...' : 'Search username or content...',
    time: {
        all: lang === 'zh' ? '所有时间' : 'All Time',
        today: lang === 'zh' ? '最近 24 小时' : 'Last 24h',
        week: lang === 'zh' ? '最近 7 天' : 'Last 7 Days',
    },
    score: {
        all: lang === 'zh' ? '所有意向分' : 'All Scores',
        high: lang === 'zh' ? '高意向 (>90)' : 'High Intent (>90)',
        medium: lang === 'zh' ? '中等意向 (>70)' : 'Medium Intent (>70)',
    },
    quickFilter: lang === 'zh' ? '快速筛选:' : 'Quick Filter:',
    clearTags: lang === 'zh' ? '清除标签' : 'Clear Tags',
    clearAll: lang === 'zh' ? '清除筛选条件' : 'Clear Filters',
    noLeads: lang === 'zh' ? '未找到符合条件的线索' : 'No leads found matching criteria',
    th: {
        user: lang === 'zh' ? '用户信息' : 'User Info',
        intent: lang === 'zh' ? '意向内容' : 'Detected Intent',
        score: lang === 'zh' ? '意向分' : 'Score',
        time: lang === 'zh' ? '时间' : 'Time',
        status: lang === 'zh' ? '状态' : 'Status',
        action: lang === 'zh' ? '操作' : 'Action',
    },
    viewDetail: lang === 'zh' ? '查看详情' : 'View Details',
    showing: lang === 'zh' ? '显示' : 'Showing',
    leads: lang === 'zh' ? '条线索' : 'leads',
  };

  // Sync initialSearchTerm when prop changes (from parent navigation)
  useEffect(() => {
    if (initialSearchTerm) {
        setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const filteredLeads = useMemo(() => {
    return MOCK_LEADS.filter(lead => {
      // Search
      const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            lead.comment.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Time
      let matchesTime = true;
      const now = Date.now();
      if (timeFilter === 'today') {
        matchesTime = (now - lead.timestamp) < 24 * 60 * 60 * 1000;
      } else if (timeFilter === 'week') {
        matchesTime = (now - lead.timestamp) < 7 * 24 * 60 * 60 * 1000;
      }

      // Score
      let matchesScore = true;
      if (scoreFilter === 'high') matchesScore = lead.score >= 90;
      if (scoreFilter === 'medium') matchesScore = lead.score >= 70;

      // Tags
      let matchesTags = true;
      if (selectedTags.length > 0) {
        matchesTags = selectedTags.some(tag => lead.tags.includes(tag) || lead.comment.includes(tag));
      }

      return matchesSearch && matchesTime && matchesScore && matchesTags;
    });
  }, [searchTerm, timeFilter, scoreFilter, selectedTags]);

  const handleMouseEnter = (e: React.MouseEvent, leadId: number) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      // Clear any pending close actions
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      
      setHoveredUser({
          id: leadId,
          x: rect.left + 20, // Offset slightly
          y: rect.bottom + 5
      });
  };

  const handleMouseLeave = () => {
      // Add a small delay to allow moving mouse to the card itself if needed, 
      // though we are just closing it for now.
      hoverTimeoutRef.current = window.setTimeout(() => {
          setHoveredUser(null);
      }, 100);
  };

  return (
    <div className="p-8 h-full flex flex-col animate-fade-in relative">
       {/* Header */}
       <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{t.title}</h2>
          <p className="text-slate-400">{t.subtitle}</p>
        </div>
        <div className="flex gap-3">
            <button className="flex items-center gap-2 bg-slate-800 text-slate-300 border border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-700 hover:text-white transition-colors">
                <Filter size={18} />
                {t.advFilter}
            </button>
            <button className="flex items-center gap-2 bg-douyin-accent text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors shadow-lg shadow-douyin-accent/20">
                <Download size={18} />
                {t.export}
            </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl flex-1 overflow-hidden flex flex-col shadow-xl">
        
        {/* Advanced Filters Toolbar */}
        <div className="p-5 border-b border-slate-800 bg-slate-800/20 space-y-4">
            {/* Top Row: Search & Dropdowns */}
            <div className="flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-[280px] max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-slate-950/50 text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-douyin-accent focus:ring-1 focus:ring-douyin-accent transition-all"
                    />
                </div>
                
                <div className="h-8 w-px bg-slate-700 mx-2 hidden md:block"></div>

                <div className="flex items-center gap-2 bg-slate-950/50 rounded-xl border border-slate-700 px-3 py-1.5">
                    <Calendar size={16} className="text-slate-400"/>
                    <select 
                        value={timeFilter}
                        onChange={(e) => setTimeFilter(e.target.value as any)}
                        className="bg-transparent text-slate-200 text-sm focus:outline-none appearance-none pr-6 cursor-pointer"
                        style={{ backgroundImage: 'none' }}
                    >
                        <option value="all">{t.time.all}</option>
                        <option value="today">{t.time.today}</option>
                        <option value="week">{t.time.week}</option>
                    </select>
                    <ChevronDown size={14} className="text-slate-500 ml-auto pointer-events-none"/>
                </div>

                <div className="flex items-center gap-2 bg-slate-950/50 rounded-xl border border-slate-700 px-3 py-1.5">
                    <SlidersHorizontal size={16} className="text-slate-400"/>
                    <select 
                        value={scoreFilter}
                        onChange={(e) => setScoreFilter(e.target.value as any)}
                        className="bg-transparent text-slate-200 text-sm focus:outline-none appearance-none pr-6 cursor-pointer"
                    >
                        <option value="all">{t.score.all}</option>
                        <option value="high">{t.score.high}</option>
                        <option value="medium">{t.score.medium}</option>
                    </select>
                    <ChevronDown size={14} className="text-slate-500 ml-auto pointer-events-none"/>
                </div>
            </div>

            {/* Bottom Row: Tags */}
            <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Tag size={12} /> {t.quickFilter}
                </span>
                {FILTER_TAGS.map(tag => {
                    const isActive = selectedTags.includes(tag);
                    return (
                        <button
                            key={tag}
                            onClick={() => toggleTag(tag)}
                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 flex items-center gap-1.5 ${
                                isActive 
                                ? 'bg-douyin-accent text-white border-douyin-accent shadow-md shadow-douyin-accent/20' 
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-slate-200'
                            }`}
                        >
                            {tag}
                            {isActive && <X size={10} />}
                        </button>
                    );
                })}
                {selectedTags.length > 0 && (
                    <button onClick={() => setSelectedTags([])} className="text-xs text-slate-500 hover:text-white underline ml-2">
                        {t.clearTags}
                    </button>
                )}
            </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-slate-800/90 backdrop-blur sticky top-0 z-10">
              <tr>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{t.th.user}</th>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{t.th.intent}</th>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{t.th.score}</th>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{t.th.time}</th>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{t.th.status}</th>
                <th className="p-5 text-slate-400 font-medium text-xs uppercase tracking-wider text-right">{t.th.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-800/40 transition-colors group">
                  <td className="p-5">
                    <div 
                        className="flex items-center gap-3 cursor-pointer relative"
                        onMouseEnter={(e) => handleMouseEnter(e, lead.id)}
                        onMouseLeave={handleMouseLeave}
                    >
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 border border-slate-600 group-hover:border-slate-400 transition-colors">
                            {lead.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="font-medium text-white text-sm group-hover:text-douyin-cyan transition-colors group-hover:underline decoration-douyin-cyan/50 underline-offset-4">{lead.name}</div>
                    </div>
                  </td>
                  <td className="p-5">
                      <div className="max-w-md">
                          <div className="text-slate-300 text-sm mb-1.5">"{lead.comment}"</div>
                          <div className="flex gap-1.5">
                              {lead.tags.map(tag => (
                                  <span key={tag} className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-500">
                                      #{tag}
                                  </span>
                              ))}
                          </div>
                      </div>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-2">
                         <div className={`text-sm font-bold ${lead.score > 90 ? 'text-emerald-400' : lead.score > 70 ? 'text-amber-400' : 'text-slate-400'}`}>
                            {lead.score}
                         </div>
                         <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                             <div 
                                className={`h-full rounded-full ${lead.score > 90 ? 'bg-emerald-500' : lead.score > 70 ? 'bg-amber-500' : 'bg-slate-500'}`} 
                                style={{ width: `${lead.score}%` }}
                             />
                         </div>
                    </div>
                  </td>
                  <td className="p-5 text-slate-400 text-sm whitespace-nowrap">{lead.time}</td>
                  <td className="p-5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                      lead.status === 'Converted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      lead.status === 'Contacted' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                      lead.status === 'Dismissed' ? 'bg-slate-700/50 text-slate-500 border-slate-600' : 
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {lead.status === 'Converted' ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <button className="text-sm font-medium text-slate-500 hover:text-douyin-accent transition-colors">
                        {t.viewDetail}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                  <tr>
                      <td colSpan={6} className="p-10 text-center text-slate-500">
                          <Search size={32} className="mx-auto mb-3 opacity-20" />
                          <p>{t.noLeads}</p>
                          <button 
                            onClick={() => {setSearchTerm(''); setTimeFilter('all'); setScoreFilter('all'); setSelectedTags([]);}}
                            className="text-douyin-accent text-sm mt-2 hover:underline"
                          >
                              {t.clearAll}
                          </button>
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-800 bg-slate-800/30 text-xs text-slate-500 flex justify-between items-center">
            <span>{t.showing} {filteredLeads.length} {t.leads}</span>
            <div className="flex gap-2">
                <button className="px-2 py-1 rounded hover:bg-slate-700 disabled:opacity-50" disabled>Previous</button>
                <button className="px-2 py-1 rounded hover:bg-slate-700">Next</button>
            </div>
        </div>
      </div>

      {/* User Profile Hover Card - Rendered Fixed to escape overflow */}
      {hoveredUser && (() => {
          const lead = MOCK_LEADS.find(l => l.id === hoveredUser.id);
          if (!lead) return null;
          
          return (
              <div 
                className="fixed z-50 bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl rounded-xl p-4 w-72 animate-in fade-in zoom-in-95 duration-200"
                style={{ top: hoveredUser.y, left: hoveredUser.x }}
              >
                  <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-lg font-bold text-slate-300 border-2 border-slate-700 shrink-0">
                          {lead.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                          <div className="font-bold text-white text-base">{lead.name}</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                              {lead.userStats.labels.map(label => (
                                  <span key={label} className="text-[10px] px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded">
                                      {label}
                                  </span>
                              ))}
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                       <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800">
                           <div className="text-slate-500 text-xs flex items-center gap-1 mb-0.5">
                               <Heart size={10} /> 粉丝等级
                           </div>
                           <div className="font-medium text-slate-200">
                               {lead.userStats.fanLevel > 0 ? `Lv.${lead.userStats.fanLevel} 铁粉` : '新观众'}
                           </div>
                       </div>
                       <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800">
                           <div className="text-slate-500 text-xs flex items-center gap-1 mb-0.5">
                               <MessageCircle size={10} /> 历史互动
                           </div>
                           <div className="font-medium text-slate-200">{lead.userStats.totalInteractions} 次</div>
                       </div>
                       {lead.userStats.avgPurchaseValue && (
                           <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800 col-span-2">
                               <div className="text-slate-500 text-xs flex items-center gap-1 mb-0.5">
                                   <Star size={10} /> 预估价值 (Avg Value)
                               </div>
                               <div className="font-medium text-emerald-400">{lead.userStats.avgPurchaseValue}</div>
                           </div>
                       )}
                  </div>
                  
                  <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                       <div className="text-xs text-slate-500">
                           Active {lead.userStats.lastActive}
                       </div>
                       <button className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-2 py-1 rounded transition-colors border border-slate-700">
                           查看完整画像
                       </button>
                  </div>
              </div>
          );
      })()}
    </div>
  );
};