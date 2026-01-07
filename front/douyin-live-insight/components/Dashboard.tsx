import React from 'react';
import { LiveRoom, Language } from '../types';
import { Users, Zap, Play, BarChart2, MoreHorizontal, FileText, Download, PauseCircle, Activity, AlertCircle, CheckCircle2, ShieldCheck, StopCircle, FileDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  onViewRoom: (id: string) => void;
  activeRooms: LiveRoom[];
  historyRooms: LiveRoom[];
  lang: Language;
}

// Mock data generator for sparklines
const generateSparklineData = (trend: 'up' | 'down' | 'stable') => {
  return Array.from({ length: 20 }, (_, i) => {
    let base = 50;
    if (trend === 'up') base += i * 2;
    if (trend === 'down') base -= i * 1.5;
    return { value: Math.max(10, Math.floor(base + Math.random() * 30 - 15)) };
  });
};

export const Dashboard: React.FC<DashboardProps> = ({ onViewRoom, activeRooms, historyRooms, lang }) => {
  // Merge and sort by startTime (newest first)
  const allRooms = [...activeRooms, ...historyRooms].sort((a, b) => b.startTime - a.startTime);

  const t = {
    title: lang === 'zh' ? '多维监控总控台' : 'Command Center',
    subtitle: lang === 'zh' ? '实时管理直播间爬虫任务，深挖高价值线索' : 'Manage crawler tasks and mine high-value leads in real-time.',
    newTask: lang === 'zh' ? '新建监控任务' : 'New Task',
    totalLeads: lang === 'zh' ? '今日累计挖掘线索' : 'Total Leads Today',
    activeTasks: lang === 'zh' ? '正在监控直播间' : 'Active Tasks',
    totalAudience: lang === 'zh' ? '全网覆盖观众' : 'Total Audience',
    avgIntent: lang === 'zh' ? '平均意向分' : 'Avg Intent Score',
    health: lang === 'zh' ? '节点健康度' : 'System Health',
    recordsTitle: lang === 'zh' ? '监控记录' : 'Monitoring Records',
    filterAll: lang === 'zh' ? '全部' : 'All',
    filterActive: lang === 'zh' ? '进行中' : 'Active',
    filterEnded: lang === 'zh' ? '已结束' : 'Ended',
    batchPause: lang === 'zh' ? '一键暂停所有' : 'Pause All',
    batchExport: lang === 'zh' ? '导出今日日报' : 'Export Report',
    th: {
        room: lang === 'zh' ? '直播间' : 'Room',
        status: lang === 'zh' ? '状态' : 'Status',
        start: lang === 'zh' ? '开始时间' : 'Start Time',
        duration: lang === 'zh' ? '运行时长' : 'Duration',
        leads: lang === 'zh' ? '线索' : 'Leads',
        score: lang === 'zh' ? '意向分' : 'Score',
        action: lang === 'zh' ? '操作' : 'Actions',
    },
    btn: {
        enter: lang === 'zh' ? '进入监控' : 'Enter',
        export: lang === 'zh' ? '数据导出' : 'Export'
    }
  };

  const formatDuration = (start: number) => {
    const diff = Date.now() - start;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'LIVE':
        return (
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {lang === 'zh' ? '正在监控' : 'LIVE'}
          </span>
        );
      case 'PAUSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-bold border border-amber-500/20">
            <PauseCircle size={12} />
            {lang === 'zh' ? '已暂停' : 'PAUSED'}
          </span>
        );
      case 'ENDED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-700/50 text-slate-400 text-xs font-bold border border-slate-600/50">
            <CheckCircle2 size={12} />
            {lang === 'zh' ? '已结束' : 'ENDED'}
          </span>
        );
      case 'ERROR':
        return (
           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-900/20 text-rose-500 text-xs font-bold border border-rose-800/50">
            <AlertCircle size={12} />
            {lang === 'zh' ? '异常中断' : 'ERROR'}
          </span>
        );
      default:
        return <span className="text-slate-500 text-xs">{status}</span>;
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto animate-fade-in custom-scrollbar">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{t.title}</h2>
          <p className="text-slate-400">{t.subtitle}</p>
        </div>
        <button className="bg-douyin-accent hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-lg shadow-douyin-accent/20">
            <Play size={18} />
            {t.newTask}
        </button>
      </div>

      {/* Global Aggregate Stats with Sparklines */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-10">
        <GlobalStatCard 
            label={t.totalLeads} 
            value="1,216" 
            subValue="+12.5%" 
            icon={Zap} 
            color="text-amber-400" 
            borderColor="border-amber-500/20"
            chartColor="#fbbf24"
            chartData={generateSparklineData('up')}
        />
        <GlobalStatCard 
            label={t.activeTasks} 
            value={activeRooms.length} 
            subValue="Running" 
            icon={Play} 
            color="text-douyin-cyan" 
            borderColor="border-douyin-cyan/20"
            chartColor="#25F4EE"
            chartData={generateSparklineData('stable')}
        />
        <GlobalStatCard 
            label={t.totalAudience} 
            value="45.2k" 
            subValue="+5%" 
            icon={Users} 
            color="text-blue-400" 
            borderColor="border-blue-500/20"
            chartColor="#60a5fa"
            chartData={generateSparklineData('up')}
        />
         <GlobalStatCard 
            label={t.avgIntent} 
            value="7.8" 
            subValue="/ 10.0" 
            icon={BarChart2} 
            color="text-emerald-400" 
            borderColor="border-emerald-500/20"
            chartColor="#34d399"
            chartData={generateSparklineData('stable')}
        />
        <GlobalStatCard 
            label={t.health} 
            value="99.8%" 
            subValue="OK" 
            icon={ShieldCheck} 
            color="text-indigo-400" 
            borderColor="border-indigo-500/20"
            chartColor="#818cf8"
            chartData={generateSparklineData('stable')}
        />
      </div>

      {/* Unified Monitoring Records Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-800/30">
            <div className="flex items-center gap-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Activity size={20} className="text-douyin-accent"/>
                    {t.recordsTitle}
                </h3>
                <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button className="px-3 py-1 text-xs font-medium bg-slate-700 text-white rounded shadow-sm">{t.filterAll}</button>
                    <button className="px-3 py-1 text-xs font-medium text-slate-400 hover:text-white transition-colors">{t.filterActive}</button>
                    <button className="px-3 py-1 text-xs font-medium text-slate-400 hover:text-white transition-colors">{t.filterEnded}</button>
                </div>
            </div>
            
            {/* Batch Operations */}
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 mr-1 hidden md:block">{lang === 'zh' ? '批量操作:' : 'Batch:'}</span>
                <button className="px-3 py-1.5 text-xs font-medium bg-rose-900/30 text-rose-400 border border-rose-800/50 rounded-lg hover:bg-rose-900/50 transition-colors flex items-center gap-1.5" title="立即暂停所有正在进行的任务">
                    <StopCircle size={14} />
                    {t.batchPause}
                </button>
                <button className="px-3 py-1.5 text-xs font-medium bg-indigo-900/30 text-indigo-400 border border-indigo-800/50 rounded-lg hover:bg-indigo-900/50 transition-colors flex items-center gap-1.5" title="导出今日所有任务的数据汇总">
                    <FileDown size={14} />
                    {t.batchExport}
                </button>
            </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
              <thead className="bg-slate-800/80 text-slate-400 text-sm backdrop-blur-sm sticky top-0 z-10">
                  <tr>
                      <th className="p-4 font-medium pl-6">{t.th.room}</th>
                      <th className="p-4 font-medium">{t.th.status}</th>
                      <th className="p-4 font-medium">{t.th.start}</th>
                      <th className="p-4 font-medium">{t.th.duration}</th>
                      <th className="p-4 font-medium">{t.th.leads}</th>
                      <th className="p-4 font-medium">{t.th.score}</th>
                      <th className="p-4 font-medium text-right pr-6">{t.th.action}</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                  {allRooms.map(room => (
                      <tr key={room.id} className="hover:bg-slate-800/40 transition-colors group">
                          <td className="p-4 pl-6 max-w-[280px]">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-slate-700 relative">
                                      <img src={room.coverUrl} alt="" className="w-full h-full object-cover" />
                                      {room.status === 'LIVE' && (
                                          <div className="absolute inset-0 border-2 border-emerald-500/50 rounded-lg animate-pulse"></div>
                                      )}
                                  </div>
                                  <div className="min-w-0">
                                      <div className="font-medium text-slate-200 truncate group-hover:text-white transition-colors">{room.title}</div>
                                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                                          <span>{room.streamerName}</span>
                                          {room.tags.slice(0, 1).map(tag => (
                                              <span key={tag} className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-400">{tag}</span>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                          </td>
                          <td className="p-4">
                              {getStatusBadge(room.status)}
                          </td>
                          <td className="p-4 text-slate-400 text-sm font-mono">
                              {new Date(room.startTime).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="p-4 text-slate-400 text-sm font-mono">
                              {room.status === 'LIVE' ? (
                                <span className="text-emerald-400 font-medium">{formatDuration(room.startTime)}</span>
                              ) : (
                                <span>{formatDuration(room.startTime)}</span>
                              )}
                          </td>
                          <td className="p-4">
                              <div className="flex flex-col">
                                  <span className="font-bold text-slate-200">{room.leadsFound}</span>
                                  {room.status === 'LIVE' && <span className="text-[10px] text-emerald-500 animate-pulse">+2 recently</span>}
                              </div>
                          </td>
                          <td className="p-4">
                              <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                      <div 
                                          className={`h-full rounded-full ${room.intentScore > 8 ? 'bg-emerald-500' : room.intentScore > 5 ? 'bg-amber-500' : 'bg-slate-500'}`} 
                                          style={{ width: `${room.intentScore * 10}%` }}
                                      ></div>
                                  </div>
                                  <span className="text-xs font-mono text-slate-400">{room.intentScore}</span>
                              </div>
                          </td>
                          <td className="p-4 pr-6">
                              <div className="flex items-center justify-end gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                  {room.status === 'LIVE' ? (
                                      <>
                                          <button 
                                            onClick={() => onViewRoom(room.id)}
                                            className="px-3 py-1.5 bg-douyin-accent text-white rounded-lg hover:bg-red-600 transition-colors text-xs font-medium flex items-center gap-1 shadow-lg shadow-douyin-accent/20"
                                            title="进入实时监控大屏"
                                          >
                                              <Play size={14} fill="currentColor" />
                                              {t.btn.enter}
                                          </button>
                                          <button 
                                            className="p-1.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 border border-slate-700 hover:text-white transition-colors"
                                            title="暂停抓取任务"
                                          >
                                              <PauseCircle size={16} />
                                          </button>
                                      </>
                                  ) : (
                                      <>
                                          <button 
                                            className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 border border-slate-700 hover:text-white transition-colors flex items-center gap-1.5"
                                            title="导出本次直播的详细数据报告"
                                          >
                                              <Download size={14} />
                                              <span className="text-xs font-medium">{t.btn.export}</span>
                                          </button>
                                          <button 
                                            className="p-1.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 border border-slate-700 hover:text-white transition-colors"
                                            title="查看简报"
                                          >
                                              <FileText size={16} />
                                          </button>
                                      </>
                                  )}
                                  <button 
                                    className="p-1.5 text-slate-500 hover:text-white transition-colors hover:bg-slate-800 rounded-lg"
                                    title="更多操作"
                                  >
                                      <MoreHorizontal size={16} />
                                  </button>
                              </div>
                          </td>
                      </tr>
                  ))}
                  {allRooms.length === 0 && (
                      <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-500">
                              {lang === 'zh' ? '暂无监控记录' : 'No records found'}
                          </td>
                      </tr>
                  )}
              </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const GlobalStatCard: React.FC<any> = ({ label, value, subValue, icon: Icon, color, borderColor, chartColor, chartData }) => (
    <div className={`bg-slate-900 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors h-40 flex flex-col`}>
        <div className={`absolute top-0 left-0 w-1 h-full ${color.replace('text-', 'bg-')}`}></div>
        
        {/* Content */}
        <div className="p-5 relative z-10 flex-1">
             <div className="flex justify-between items-start">
                <div>
                    <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">{label}</div>
                    <div className="text-2xl font-bold text-white flex items-baseline gap-2">
                        {value}
                    </div>
                     <div className={`text-xs font-medium ${color} mt-1`}>{subValue}</div>
                </div>
                <div className={`p-2.5 rounded-xl bg-slate-800/50 ${color} border ${borderColor} group-hover:scale-110 transition-transform`}>
                    <Icon size={20} />
                </div>
            </div>
        </div>

        {/* Sparkline Chart */}
        <div className="absolute bottom-0 left-0 right-0 h-16 w-full opacity-30 group-hover:opacity-50 transition-opacity pointer-events-none">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id={`gradient-${label.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColor} stopOpacity={0.4}/>
                      <stop offset="100%" stopColor={chartColor} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke={chartColor} 
                    strokeWidth={2}
                    fill={`url(#gradient-${label.replace(/\s+/g, '')})`} 
                  />
                </AreaChart>
             </ResponsiveContainer>
        </div>
    </div>
);