import React, { useState } from 'react';
import { Save, Bell, Shield, Database, Key, User, Plus, X, Globe } from 'lucide-react';
import { Language } from '../types';

interface SettingsProps {
  activeTab: string;
  lang: Language;
  setLanguage: (lang: Language) => void;
}

export const Settings: React.FC<SettingsProps> = ({ activeTab, lang, setLanguage }) => {
  const [keywords, setKeywords] = useState(['多少钱', '怎么买', '优惠', '链接', '发货', '质量', '有现货吗', '求推荐']);
  const [newKeyword, setNewKeyword] = useState('');

  const t = {
    header: lang === 'zh' ? '系统设置' : 'System Settings',
    desc: lang === 'zh' ? '管理爬虫参数、关键词库与账户偏好。' : 'Manage crawler parameters, keyword libraries, and account preferences.',
    save: lang === 'zh' ? '保存更改' : 'Save Changes',
    intentKeywords: lang === 'zh' ? '高意向关键词库' : 'Intent Keywords',
    intentDesc: lang === 'zh' ? '当弹幕中包含以下关键词时，系统会自动将该用户标记为"高意向"线索。' : 'When comments contain these keywords, the user is automatically flagged as a "High Intent" lead.',
    inputPlaceholder: lang === 'zh' ? '输入新关键词...' : 'New keyword...',
    add: lang === 'zh' ? '添加' : 'Add',
  };

  const handleAddKeyword = () => {
    if (newKeyword && !keywords.includes(newKeyword)) {
      setKeywords([...keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (kw: string) => {
    setKeywords(keywords.filter(k => k !== kw));
  };

  return (
    <div className="h-full flex flex-col p-6 animate-fade-in">
       {/* Header */}
       <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{t.header}</h2>
          <p className="text-slate-400">{t.desc}</p>
        </div>
        <button className="bg-douyin-accent hover:bg-red-600 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-lg shadow-douyin-accent/20">
            <Save size={18} />
            {t.save}
        </button>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-8 overflow-y-auto custom-scrollbar">
            {activeTab === 'general' && <GeneralSettings lang={lang} setLanguage={setLanguage} />}
            {activeTab === 'crawler' && <CrawlerSettings lang={lang} />}
            {activeTab === 'keywords' && (
                <div className="max-w-3xl">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Shield className="text-douyin-cyan" />
                        {t.intentKeywords}
                    </h3>
                    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 mb-6">
                        <p className="text-slate-400 text-sm mb-4">
                            {t.intentDesc}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {keywords.map(kw => (
                                <span key={kw} className="px-3 py-1.5 bg-slate-700 text-white rounded-lg text-sm flex items-center gap-2 group border border-slate-600 hover:border-slate-500 transition-colors">
                                    {kw}
                                    <button onClick={() => removeKeyword(kw)} className="text-slate-400 hover:text-white"><X size={14} /></button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={newKeyword}
                                onChange={(e) => setNewKeyword(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
                                placeholder={t.inputPlaceholder}
                                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-douyin-accent flex-1 max-w-xs transition-colors"
                            />
                            <button onClick={handleAddKeyword} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1">
                                <Plus size={16} /> {t.add}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'notifications' && <NotificationSettings lang={lang} />}
            {activeTab === 'api' && <ApiSettings lang={lang} />}
        </div>
    </div>
  );
};

const GeneralSettings = ({ lang, setLanguage }: { lang: Language, setLanguage: (l: Language) => void }) => {
    const t = {
        account: lang === 'zh' ? '账号信息' : 'Account Info',
        username: lang === 'zh' ? '用户名' : 'Username',
        enterpriseId: lang === 'zh' ? '企业ID' : 'Enterprise ID',
        langRegion: lang === 'zh' ? '语言与区域' : 'Language & Region',
        sysLang: lang === 'zh' ? '系统语言 (System Language)' : 'System Language',
        interfacePref: lang === 'zh' ? '界面偏好' : 'Interface Preferences',
        darkMode: lang === 'zh' ? '深色模式' : 'Dark Mode',
        compact: lang === 'zh' ? '紧凑视图' : 'Compact View',
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <User className="text-douyin-cyan" /> {t.account}
                </h3>
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-slate-400">{t.username}</label>
                        <input type="text" value="Enterprise_Admin" readOnly className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-500 focus:outline-none" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-slate-400">{t.enterpriseId}</label>
                        <input type="text" value="DY-882719" readOnly className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-500 focus:outline-none" />
                    </div>
                </div>
            </div>

            <div className="pt-6 border-t border-slate-800">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Globe className="text-douyin-cyan" /> {t.langRegion}
                </h3>
                <div className="flex items-center justify-between py-3">
                    <span className="text-slate-300">{t.sysLang}</span>
                    <div className="relative">
                        <select 
                            value={lang}
                            onChange={(e) => setLanguage(e.target.value as Language)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-300 focus:outline-none focus:border-douyin-accent appearance-none pr-8 cursor-pointer"
                        >
                            <option value="zh">简体中文 (Chinese)</option>
                            <option value="en">English</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="pt-6 border-t border-slate-800">
                <h3 className="text-lg font-bold text-white mb-4">{t.interfacePref}</h3>
                <div className="flex items-center justify-between py-3">
                    <span className="text-slate-300">{t.darkMode}</span>
                    <div className="w-12 h-6 bg-douyin-accent rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                </div>
                <div className="flex items-center justify-between py-3">
                    <span className="text-slate-300">{t.compact}</span>
                    <div className="w-12 h-6 bg-slate-700 rounded-full relative cursor-pointer hover:bg-slate-600 transition-colors">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CrawlerSettings = ({ lang }: { lang: Language }) => {
    const t = {
        title: lang === 'zh' ? '爬虫参数配置' : 'Crawler Configuration',
        freq: lang === 'zh' ? '抓取频率' : 'Fetch Frequency',
        freqDesc: lang === 'zh' ? '频率越高，弹幕延迟越低，但可能增加封控风险。' : 'Higher frequency means lower latency but higher risk of blocking.',
        dedup: lang === 'zh' ? '自动去重' : 'Auto De-duplication',
        dedupDesc: lang === 'zh' ? '过滤掉重复发送的弹幕内容' : 'Filter out duplicate comments automatically',
        proxy: lang === 'zh' ? '使用代理池' : 'Use Proxy Pool',
        proxyDesc: lang === 'zh' ? '启用企业级代理IP防止封禁' : 'Enable enterprise proxy IPs to prevent bans'
    };
    return (
        <div className="max-w-2xl space-y-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Database className="text-douyin-cyan" /> {t.title}
            </h3>
            
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-slate-300 font-medium">{t.freq}</label>
                        <span className="text-douyin-accent font-mono">0.5s</span>
                    </div>
                    <input type="range" className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-douyin-accent" />
                    <p className="text-xs text-slate-500 mt-2">{t.freqDesc}</p>
                </div>

                <div className="flex items-center justify-between py-4 border-b border-slate-800">
                    <div>
                        <div className="text-slate-200 font-medium">{t.dedup}</div>
                        <div className="text-slate-500 text-sm">{t.dedupDesc}</div>
                    </div>
                    <div className="w-12 h-6 bg-douyin-accent rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                </div>

                <div className="flex items-center justify-between py-4 border-b border-slate-800">
                    <div>
                        <div className="text-slate-200 font-medium">{t.proxy}</div>
                        <div className="text-slate-500 text-sm">{t.proxyDesc}</div>
                    </div>
                    <div className="w-12 h-6 bg-douyin-accent rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const NotificationSettings = ({ lang }: { lang: Language }) => {
    const items = lang === 'zh' 
        ? ['高意向线索提醒', '直播间异常中断报警', '每日数据报表推送']
        : ['High Intent Lead Alert', 'Stream Interruption Alert', 'Daily Data Report'];

    return (
        <div className="max-w-2xl space-y-6">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Bell className="text-douyin-cyan" /> {lang === 'zh' ? '通知设置' : 'Notification Settings'}
            </h3>
            {items.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-4 border-b border-slate-800 last:border-0">
                    <span className="text-slate-300 font-medium">{item}</span>
                    <div className={`w-12 h-6 ${i === 0 ? 'bg-douyin-accent' : 'bg-slate-700'} rounded-full relative cursor-pointer transition-colors hover:opacity-90`}>
                        <div className={`absolute ${i === 0 ? 'right-1' : 'left-1'} top-1 w-4 h-4 bg-white rounded-full shadow-sm`}></div>
                    </div>
                </div>
            ))}
        </div>
    );
};

const ApiSettings = ({ lang }: { lang: Language }) => {
    const t = {
        title: lang === 'zh' ? 'API 配置' : 'API Configuration',
        keyDesc: lang === 'zh' ? '用于实时的弹幕情感分析和意向判断。' : 'Used for real-time sentiment analysis and intent detection.',
        webhookDesc: lang === 'zh' ? '当捕获到新线索时，自动推送到该地址。' : 'Automatically push new leads to this URL.'
    };

    return (
        <div className="max-w-2xl space-y-6">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Key className="text-douyin-cyan" /> {t.title}
            </h3>
            
            <div className="space-y-2">
                <label className="text-slate-300 font-medium">Google Gemini API Key</label>
                <div className="flex gap-2">
                    <input type="password" value="AIzaSy...hidden...key" readOnly className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-500 font-mono focus:outline-none" />
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700">Update</button>
                </div>
                <p className="text-xs text-slate-500">{t.keyDesc}</p>
            </div>

            <div className="space-y-2 pt-4">
                <label className="text-slate-300 font-medium">Webhook URL</label>
                <input type="text" placeholder="https://your-crm.com/api/leads" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-douyin-accent transition-colors" />
                <p className="text-xs text-slate-500">{t.webhookDesc}</p>
            </div>
        </div>
    );
};