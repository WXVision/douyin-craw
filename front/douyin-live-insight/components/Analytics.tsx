import React, { useState, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { LiveRoom, Language } from '../types';
import { ChevronDown, Filter, TrendingUp, Users, Target, DollarSign, ArrowDown } from 'lucide-react';

interface AnalyticsProps {
  activeRooms: LiveRoom[];
  historyRooms: LiveRoom[];
  onAnalyzeTopic: (topic: string) => void;
  lang: Language;
}

const COLORS = ['#FE2C55', '#25F4EE', '#FBBF24', '#34D399']; // Douyin Red, Cyan, Amber, Emerald

export const Analytics: React.FC<AnalyticsProps> = ({ activeRooms, historyRooms, onAnalyzeTopic, lang }) => {
  const [selectedScope, setSelectedScope] = useState<string>('all');

  // Combine rooms for easier lookup
  const allRooms = useMemo(() => [...activeRooms, ...historyRooms], [activeRooms, historyRooms]);
  const selectedRoom = allRooms.find(r => r.id === selectedScope);

  const t = {
    title: lang === 'zh' ? '数据分析中心' : 'Analytics Center',
    subtitle: lang === 'zh' ? '全方位流量、互动与转化数据分析。' : 'Deep dive into traffic, engagement, and conversion metrics.',
    scope: {
        all: lang === 'zh' ? '全部数据汇总' : 'Global Summary',
        active: lang === 'zh' ? '正在直播' : 'Active Live',
        history: lang === 'zh' ? '历史归档' : 'History',
    },
    gmv: lang === 'zh' ? '估算 GMV' : 'Est. GMV',
    views: lang === 'zh' ? '总观看人次' : 'Total Views',
    leads: lang === 'zh' ? '挖掘线索' : 'Leads Mined',
    engagement: lang === 'zh' ? '互动率' : 'Engagement Rate',
    trafficTrend: lang === 'zh' ? '流量与互动趋势' : 'Traffic & Interactions',
    funnel: lang === 'zh' ? '转化漏斗' : 'Conversion Funnel',
    funnelSteps: {
        exposure: lang === 'zh' ? '曝光' : 'Exposure',
        watch: lang === 'zh' ? '观看' : 'Watch',
        interact: lang === 'zh' ? '互动' : 'Interact',
        leads: lang === 'zh' ? '线索' : 'Leads',
        intent: lang === 'zh' ? '高意向' : 'High Intent',
    },
    demographics: {
        age: lang === 'zh' ? '用户画像 - 年龄' : 'Demographics - Age',
        gender: lang === 'zh' ? '用户画像 - 性别' : 'Demographics - Gender',
    },
    topics: lang === 'zh' ? '弹幕热词' : 'Hot Topics',
  };

  // Mock Data Generators based on selection to make it feel dynamic
  const getTrafficData = () => {
    const base = selectedScope === 'all' ? 2000 : 500;
    return Array.from({ length: 12 }, (_, i) => ({
      time: `${i * 5 + 10}:00`,
      viewers: Math.floor(base + Math.random() * base * 0.5),
      comments: Math.floor(base * 0.2 + Math.random() * base * 0.1),
    }));
  };

  const getFunnelData = () => {
    const multiplier = selectedScope === 'all' ? 5 : 1;
    return [
      { name: t.funnelSteps.exposure, value: 50000 * multiplier, fill: '#64748b' },
      { name: t.funnelSteps.watch, value: 12000 * multiplier, fill: '#3b82f6' },
      { name: t.funnelSteps.interact, value: 4500 * multiplier, fill: '#25F4EE' },
      { name: t.funnelSteps.leads, value: 800 * multiplier, fill: '#FBBF24' },
      { name: t.funnelSteps.intent, value: 150 * multiplier, fill: '#FE2C55' },
    ];
  };

  const demographicsData = [
    { name: '18-24', value: 30 },
    { name: '25-34', value: 45 },
    { name: '35-44', value: 15 },
    { name: '45+', value: 10 },
  ];

  const genderData = [
    { name: 'Female', value: 72 },
    { name: 'Male', value: 28 },
  ];

  const funnelData = getFunnelData();
  const maxFunnelValue = funnelData[0].value;

  return (
    <div className="h-full flex flex-col p-8 gap-8 overflow-y-auto animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">{t.title}</h2>
           <p className="text-slate-400">{t.subtitle}</p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-900 p-1 rounded-xl border border-slate-700">
           <div className="relative group">
              <select 
                value={selectedScope}
                onChange={(e) => setSelectedScope(e.target.value)}
                className="appearance-none bg-slate-800 text-white pl-4 pr-10 py-2.5 rounded-lg border border-slate-600 hover:border-douyin-accent focus:outline-none focus:ring-1 focus:ring-douyin-accent cursor-pointer min-w-[240px]"
              >
                <option value="all">📊 {t.scope.all}</option>
                <optgroup label={t.scope.active}>
                    {activeRooms.map(r => <option key={r.id} value={r.id}>🔴 {r.title}</option>)}
                </optgroup>
                <optgroup label={t.scope.history}>
                    {historyRooms.map(r => <option key={r.id} value={r.id}>📅 {r.title}</option>)}
                </optgroup>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
           </div>
           <button className="p-2.5 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
              <Filter size={20} />
           </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title={t.gmv}
            value={selectedScope === 'all' ? "¥ 1,245,000" : "¥ 328,000"} 
            change="+12.5%" 
            icon={DollarSign} 
            color="text-emerald-400" 
          />
          <KPICard 
            title={t.views} 
            value={selectedScope === 'all' ? "852.4k" : "124.5k"} 
            change="+5.2%" 
            icon={Users} 
            color="text-blue-400" 
          />
          <KPICard 
            title={t.leads}
            value={selectedScope === 'all' ? "1,216" : selectedRoom?.leadsFound || 142} 
            change="+28%" 
            icon={Target} 
            color="text-amber-400" 
          />
          <KPICard 
            title={t.engagement} 
            value="8.4%" 
            change="-1.2%" 
            icon={TrendingUp} 
            color="text-douyin-cyan" 
          />
      </div>

      {/* Main Charts Row 1: Trend & Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-auto lg:h-[420px]">
          {/* Traffic Trend */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col h-[400px] lg:h-full">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                 <TrendingUp size={18} className="text-douyin-accent"/>
                 {t.trafficTrend}
              </h3>
              <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getTrafficData()} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorViewers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#25F4EE" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#25F4EE" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorComments" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FE2C55" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#FE2C55" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="time" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                        <Legend />
                        <Area type="monotone" dataKey="viewers" stroke="#25F4EE" fillOpacity={1} fill="url(#colorViewers)" name={lang === 'zh' ? '在线人数' : 'Viewers'} />
                        <Area type="monotone" dataKey="comments" stroke="#FE2C55" fillOpacity={1} fill="url(#colorComments)" name={lang === 'zh' ? '互动评论' : 'Comments'} />
                    </AreaChart>
                </ResponsiveContainer>
              </div>
          </div>

          {/* Improved Conversion Funnel with Inter-level Stats */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col h-[400px] lg:h-full">
              <h3 className="text-lg font-bold text-white mb-6">{t.funnel}</h3>
              <div className="flex-1 w-full min-h-0 overflow-y-auto custom-scrollbar pr-2 flex flex-col justify-center">
                  <div className="flex flex-col gap-0.5">
                      {funnelData.map((item, index) => {
                          const prevValue = index > 0 ? funnelData[index - 1].value : 0;
                          const conversionRate = index > 0 ? (item.value / prevValue) * 100 : 0;
                          const isGoodConversion = conversionRate > 20;

                          return (
                              <div key={item.name} className="flex flex-col w-full">
                                  {/* Connector & Rate Badge */}
                                  {index > 0 && (
                                      <div className="flex items-center gap-3 relative py-2">
                                          <div className="w-24 shrink-0"></div> {/* Label Spacer */}
                                          <div className="flex-1 relative pl-6">
                                               {/* Vertical Connector Line */}
                                              <div className="absolute left-0 -top-1/2 bottom-0 w-px bg-slate-800 border-l border-dashed border-slate-600"></div>
                                              {/* Horizontal Connector Line */}
                                              <div className="absolute left-0 top-1/2 w-4 h-px border-t border-dashed border-slate-600"></div>
                                              
                                              {/* Conversion Badge */}
                                              <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono border ${isGoodConversion ? 'bg-emerald-950/30 text-emerald-400 border-emerald-900' : 'bg-amber-950/30 text-amber-400 border-amber-900'}`}>
                                                  <ArrowDown size={10} strokeWidth={3} />
                                                  <span className="font-bold">{conversionRate.toFixed(1)}%</span>
                                                  <span className="opacity-70 text-[10px] uppercase">Conversion</span>
                                              </div>
                                          </div>
                                      </div>
                                  )}
                                  
                                  {/* Bar Row */}
                                  <div className="flex items-center gap-3 group">
                                       <div className="w-24 text-xs text-slate-400 font-medium text-right shrink-0 truncate uppercase tracking-tight" title={item.name}>
                                          {item.name}
                                      </div>
                                      
                                      <div className="flex-1 h-11 bg-slate-800/50 rounded-lg relative overflow-hidden border border-slate-700/50 group-hover:border-slate-600 transition-colors">
                                          {/* Background Bar */}
                                          <div 
                                              className="absolute left-0 top-0 bottom-0 transition-all duration-1000 ease-out opacity-80 group-hover:opacity-100"
                                              style={{ width: `${(item.value / maxFunnelValue) * 100}%`, backgroundColor: item.fill }}
                                          ></div>
                                          
                                          {/* Content Overlay */}
                                          <div className="absolute inset-0 flex items-center justify-between px-3 z-10">
                                              <span className="text-white font-bold text-sm drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                                                  {item.value.toLocaleString()}
                                              </span>
                                              <span className="text-white/80 text-[10px] font-mono drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] bg-black/20 px-1.5 py-0.5 rounded">
                                                  {((item.value / maxFunnelValue) * 100).toFixed(1)}% Total
                                              </span>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          </div>
      </div>

      {/* Main Charts Row 2: Demographics & Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[350px]">
         {/* Age Distribution */}
         <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
             <h3 className="text-lg font-bold text-white mb-2">{t.demographics.age}</h3>
             <div className="h-full pb-8">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={demographicsData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {demographicsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                        <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
                    </PieChart>
                 </ResponsiveContainer>
             </div>
         </div>

         {/* Gender Distribution */}
         <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
             <h3 className="text-lg font-bold text-white mb-2">{t.demographics.gender}</h3>
             <div className="h-full pb-8">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={genderData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                             <Cell fill="#FE2C55" /> {/* Female - Red/Pink */}
                             <Cell fill="#3b82f6" /> {/* Male - Blue */}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                        <Legend verticalAlign="bottom" iconType="circle" />
                    </PieChart>
                 </ResponsiveContainer>
             </div>
         </div>

         {/* Word Cloud / Topics */}
         <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
             <h3 className="text-lg font-bold text-white mb-4">{t.topics}</h3>
             <div className="flex flex-wrap gap-2 content-start h-full pb-8 overflow-y-auto custom-scrollbar">
                {['多少钱', '怎么买', '优惠券', '质量', '发货', '好用', '回购', '颜色', '尺码', '主播', '链接', '显瘦', '掉色吗', '正品'].map((word, i) => (
                    <button 
                        key={word} 
                        onClick={() => onAnalyzeTopic(word)}
                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-sm border border-slate-700 hover:border-douyin-accent hover:text-white transition-all cursor-pointer select-none hover:scale-105 active:scale-95 shadow-sm hover:shadow-douyin-accent/20"
                        style={{ 
                            fontSize: Math.max(12, 12 + Math.random() * 10) + 'px', 
                            opacity: 0.6 + Math.random() * 0.4,
                            color: Math.random() > 0.7 ? '#FE2C55' : undefined
                        }}
                        title={`查看关于 "${word}" 的线索`}
                    >
                        {word}
                    </button>
                ))}
             </div>
         </div>
      </div>
    </div>
  );
};

const KPICard: React.FC<any> = ({ title, value, change, icon: Icon, color }) => (
    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between group hover:border-slate-700 transition-colors">
        <div>
            <div className="text-slate-400 text-sm font-medium mb-1">{title}</div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className={`text-xs font-medium ${change.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                {change} <span className="text-slate-500 ml-1">vs last session</span>
            </div>
        </div>
        <div className={`p-3 rounded-xl bg-slate-800/50 ${color} group-hover:scale-110 transition-transform`}>
            <Icon size={24} />
        </div>
    </div>
);