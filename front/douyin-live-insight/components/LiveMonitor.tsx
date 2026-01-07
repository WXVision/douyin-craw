import React, { useState, useEffect, useRef } from 'react';
import { Comment, IntentLevel, Lead, LiveRoom, Language } from '../types';
import { analyzeCommentsBatch } from '../services/geminiService';
import { MessageSquare, Zap, Filter, Play, Pause, AlertCircle, Bot, ChevronLeft, Target, Lock, ArrowDownCircle } from 'lucide-react';

interface LiveMonitorProps {
  room?: LiveRoom;
  onBack?: () => void;
  lang: Language;
}

// Simulated names and comments for demo
const NAMES = ['User887', 'HappyLife', 'TokyoDream', 'Buyer_01', 'Chen_Video', 'LiLi'];
const COMMENTS = [
    { text: 'How much is this?', intent: IntentLevel.HIGH },
    { text: 'Is shipping free?', intent: IntentLevel.HIGH },
    { text: 'Quality looks good', intent: IntentLevel.MEDIUM },
    { text: 'Host is funny', intent: IntentLevel.LOW },
    { text: 'Where to buy?', intent: IntentLevel.HIGH },
    { text: 'Hello', intent: IntentLevel.LOW },
    { text: 'Is there a discount?', intent: IntentLevel.HIGH },
    { text: 'Show the back details please', intent: IntentLevel.MEDIUM },
];

export const LiveMonitor: React.FC<LiveMonitorProps> = ({ room, onBack, lang }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [isPaused, setIsPaused] = useState(false); // Global simulator pause
    const [isAutoScroll, setIsAutoScroll] = useState(true); // Local scroll lock
    const [aiAnalysis, setAiAnalysis] = useState<any>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const t = {
        title: lang === 'zh' ? '直播监控' : 'Live Monitor',
        replay: lang === 'zh' ? '回放' : 'REPLAY',
        subtitle: lang === 'zh' ? `主播: ${room?.streamerName || '未知'} | 策略: 线索挖掘` : `Streamer: ${room?.streamerName || 'Unknown'} | Strategy: Lead Mining`,
        aiBtn: lang === 'zh' ? 'AI 实时诊断' : 'AI Diagnostics',
        analyzing: lang === 'zh' ? '分析中...' : 'Analyzing...',
        pause: lang === 'zh' ? '停止模拟' : 'Stop Sim',
        resume: lang === 'zh' ? '继续模拟' : 'Resume Sim',
        chatTitle: lang === 'zh' ? '实时弹幕' : 'Live Chat',
        leadTitle: lang === 'zh' ? '高意向线索' : 'High Intent Leads',
        emptyLeads: lang === 'zh' ? '正在监听线索...' : 'Listening for leads...',
        followUp: lang === 'zh' ? '跟进' : 'Follow Up',
        captured: lang === 'zh' ? '已捕获' : 'captured',
        autoScroll: lang === 'zh' ? '自动滚动' : 'Auto-scroll',
        scrollLocked: lang === 'zh' ? '滚动已锁定' : 'Scroll Locked',
    };

    // Simulator: Add new comments
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            const randomUser = NAMES[Math.floor(Math.random() * NAMES.length)];
            const randomContent = COMMENTS[Math.floor(Math.random() * COMMENTS.length)];
            
            const newComment: Comment = {
                id: Math.random().toString(36).substr(2, 9),
                username: randomUser,
                avatarUrl: `https://picsum.photos/32/32?random=${Math.random()}`,
                content: randomContent.text,
                timestamp: Date.now(),
                intentLevel: randomContent.intent,
                keywords: []
            };

            setComments(prev => {
                const next = [...prev, newComment];
                if (next.length > 50) next.shift(); // Keep buffer small
                return next;
            });

            // Capture Lead if High Intent
            if (randomContent.intent === IntentLevel.HIGH) {
                const newLead: Lead = {
                    id: newComment.id,
                    username: newComment.username,
                    lastComment: newComment.content,
                    score: 90,
                    status: 'NEW',
                    detectedAt: Date.now()
                };
                setLeads(prev => [newLead, ...prev]);
            }

        }, 800);

        return () => clearInterval(interval);
    }, [isPaused]);

    // Auto scroll logic: Only scroll if autoScroll is enabled AND simulation isn't hard paused
    useEffect(() => {
        if (scrollRef.current && !isPaused && isAutoScroll) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [comments, isPaused, isAutoScroll]);

    const handleAIAnalyze = async () => {
        setAnalyzing(true);
        const recentTexts = comments.slice(-10).map(c => c.content);
        try {
            const result = await analyzeCommentsBatch(recentTexts);
            setAiAnalysis(result);
        } catch (e) {
            console.error(e);
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="h-full flex flex-col p-6 gap-6 overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <button 
                            onClick={onBack}
                            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                        >
                            <ChevronLeft size={24} />
                        </button>
                    )}
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-white">{room?.title || t.title}</h2>
                            {room?.status === 'LIVE' ? (
                                <span className="flex items-center gap-2 px-3 py-1 bg-red-500/20 text-red-500 text-xs font-bold rounded-full animate-pulse border border-red-500/30">
                                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                    LIVE
                                </span>
                            ) : (
                                <span className="px-3 py-1 bg-slate-700 text-slate-400 text-xs font-bold rounded-full border border-slate-600">
                                    {t.replay}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{t.subtitle}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleAIAnalyze}
                        disabled={analyzing}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Bot size={16} />
                        {analyzing ? t.analyzing : t.aiBtn}
                    </button>
                    <button 
                        onClick={() => setIsPaused(!isPaused)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                            isPaused 
                            ? 'bg-rose-900/30 border-rose-800 text-rose-400 hover:bg-rose-900/50' 
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                        title="Start/Stop Data Simulation"
                    >
                        {isPaused ? <Play size={16} /> : <Pause size={16} />}
                        {isPaused ? t.resume : t.pause}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
                
                {/* 1. Video Mockup (Left) */}
                <div className="col-span-12 lg:col-span-3 bg-black rounded-2xl border border-slate-800 relative overflow-hidden group">
                    <div className="absolute inset-0 flex items-center justify-center text-slate-600 flex-col">
                        <Play size={48} className="mb-4 opacity-50" />
                        <p className="text-sm">Live Stream Feed</p>
                        <p className="text-xs text-slate-500">(Integrate FLV/HLS here)</p>
                    </div>
                    {/* Overlay Stats */}
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs text-white">
                        👀 {room?.viewerCount.toLocaleString() || '0'} Watching
                    </div>
                </div>

                {/* 2. Danmu Stream (Center) */}
                <div className="col-span-12 lg:col-span-5 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
                        <div className="flex items-center gap-2 text-slate-300">
                            <MessageSquare size={16} />
                            <span className="font-medium">{t.chatTitle}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                             {/* Auto-scroll Toggle */}
                             <button 
                                onClick={() => setIsAutoScroll(!isAutoScroll)}
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                                    isAutoScroll
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                }`}
                                title={isAutoScroll ? "Click to lock scroll" : "Click to enable auto-scroll"}
                             >
                                {isAutoScroll ? <ArrowDownCircle size={14} /> : <Lock size={14} />}
                                {isAutoScroll ? t.autoScroll : t.scrollLocked}
                             </button>

                             <div className="w-px h-4 bg-slate-700 mx-1"></div>
                             
                             <button className="text-slate-500 cursor-pointer hover:text-white transition-colors">
                                <Filter size={16} />
                             </button>
                        </div>
                    </div>
                    
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth relative">
                        {comments.map((c) => (
                            <div key={c.id} className={`flex gap-3 animate-fade-in ${c.intentLevel === IntentLevel.HIGH ? 'bg-emerald-900/10 p-2 rounded-lg -mx-2 border border-emerald-500/10' : ''}`}>
                                <img src={c.avatarUrl} alt="avatar" className="w-8 h-8 rounded-full bg-slate-700 shrink-0" />
                                <div className="flex-1">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-slate-300 font-medium text-sm">{c.username}</span>
                                        {c.intentLevel === IntentLevel.HIGH && (
                                            <span className="text-[10px] bg-emerald-500 text-white px-1.5 rounded">High Intent</span>
                                        )}
                                    </div>
                                    <p className="text-slate-400 text-sm mt-0.5">{c.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {aiAnalysis && (
                        <div className="p-4 bg-indigo-900/20 border-t border-indigo-500/30">
                            <h4 className="text-indigo-400 text-xs font-bold uppercase mb-1 flex items-center gap-2">
                                <Zap size={12} /> AI Live Insight
                            </h4>
                            <p className="text-sm text-slate-300">{aiAnalysis.summary}</p>
                            <div className="mt-2 flex gap-4 text-xs">
                                <span className="text-slate-400">Intent Score: <span className="text-white">{aiAnalysis.buyingSignal}/100</span></span>
                                <span className="text-slate-400">Topic: <span className="text-white">{aiAnalysis.trendingTopic}</span></span>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Lead Mining (Right) */}
                <div className="col-span-12 lg:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
                     <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
                        <div className="flex items-center gap-2 text-amber-400">
                            <Target size={16} />
                            <span className="font-medium">{t.leadTitle}</span>
                        </div>
                        <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">{leads.length} {t.captured}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {leads.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500">
                                <AlertCircle size={32} className="mb-2 opacity-50" />
                                <p className="text-sm">{t.emptyLeads}</p>
                            </div>
                        )}
                        {leads.map((lead) => (
                            <div key={lead.id} className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 hover:border-amber-500/50 transition-colors group relative">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="font-medium text-white">{lead.username}</div>
                                    <span className="text-xs text-slate-500">{new Date(lead.detectedAt).toLocaleTimeString()}</span>
                                </div>
                                <div className="text-sm text-slate-300 mb-2">"{lead.lastComment}"</div>
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white text-xs py-1.5 rounded transition-colors font-medium">
                                        {t.followUp}
                                    </button>
                                    <button className="px-2 bg-slate-700 text-slate-400 hover:text-white rounded transition-colors">
                                        ...
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};