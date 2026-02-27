import { useMemo } from 'react';
import Header from '../components/Header';
import ActivityHeatmap from '../components/ActivityHeatmap';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getCurrentDay, getCurrentWeek, getProgress, getToday } from '../lib/utils';
import { ROLES, CATEGORY_COLORS } from '../data/routineData';
import { generateInsights, getMotivation } from '../lib/insights';
import { getSavedTrack, getTrackConfig, getTrackLabel } from '../data/decisionTree';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Zap, TrendingUp, Flame, Heart, Brain, Shield, Target, Lightbulb, CheckCircle2, AlertTriangle, Info, BookOpen, ExternalLink, Flag, Sparkles } from 'lucide-react';

const SEVERITY_STYLES = {
  info: { border: 'border-blue-500/30', bg: 'bg-blue-500/5', icon: Info, color: 'text-blue-400' },
  success: { border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', icon: CheckCircle2, color: 'text-emerald-400' },
  warning: { border: 'border-amber-500/30', bg: 'bg-amber-500/5', icon: AlertTriangle, color: 'text-amber-400' },
  critical: { border: 'border-red-500/30', bg: 'bg-red-500/5', icon: AlertTriangle, color: 'text-red-400' },
};

const CHART_COLORS = ['#818cf8', '#34d399', '#f472b6', '#fbbf24', '#22d3ee', '#a78bfa'];

// ============================================
// STAT COUNTER FUNCTIONS
// ============================================
function countStat(source, countFn, stores) {
  switch (countFn) {
    case 'solved': return (stores['dsa-problems'] || []).filter(p => p.solved).length;
    case 'projects': return Object.values(stores['project-data'] || {}).filter(p => p.status === 'done').length;
    case 'focusHours': return Math.round((stores['focus-sessions'] || []).reduce((s, f) => s + (f.duration || 0), 0) / 60);
    case 'daysLogged': return Object.keys(stores['daily-logs'] || {}).length;
    case 'habitScore': {
      const habits = (stores['habits'] || []).filter(h => h.active !== false);
      const completions = stores['habit-completions'] || {};
      const today = new Date().toISOString().slice(0, 10);
      if (habits.length === 0) return 0;
      const done = habits.filter(h => completions[`${h.id}-${today}`]?.completed).length;
      return Math.round((done / habits.length) * 100);
    }
    case 'avgFocus': {
      const sessions = stores['focus-sessions'] || [];
      if (sessions.length === 0) return 0;
      return Math.round(sessions.reduce((s, f) => s + (f.focusScore || 0), 0) / sessions.length);
    }
    case 'recovery': {
      const metrics = stores['body-metrics'] || [];
      const today = new Date().toISOString().slice(0, 10);
      const todayData = metrics.find(e => e.date === today);
      if (!todayData) return 0;
      let score = 50;
      if (todayData.sleepHours >= 7) score += 25;
      if (todayData.waterMl >= 2000) score += 15;
      if (todayData.soreness <= 2) score += 10;
      return Math.min(100, score);
    }
    case 'cleanScore': {
      const logs = stores['dopamine-logs'] || [];
      const today = new Date().toISOString().slice(0, 10);
      const todayLogs = logs.filter(l => l.date === today);
      if (todayLogs.length === 0) return 100;
      let risk = 0;
      todayLogs.forEach(l => { risk += Math.min(25, (Number(l.amount) || 0) * 5); });
      return Math.max(0, 100 - risk);
    }
    default: return 0;
  }
}

const STAT_ICONS = {
  dsa: Target, projects: Target, focus: Brain, streak: Flame,
  habits: Shield, body: Heart, dopamine: Shield,
  study: Brain,
};
const STAT_COLORS = {
  dsa: 'from-blue-500 to-blue-700',
  projects: 'from-purple-500 to-purple-700',
  focus: 'from-indigo-500 to-indigo-700',
  streak: 'from-emerald-500 to-emerald-700',
  habits: 'from-amber-500 to-amber-700',
  body: 'from-pink-500 to-pink-700',
  dopamine: 'from-teal-500 to-teal-700',
  study: 'from-blue-500 to-blue-700',
};

export default function Dashboard() {
  const config = useConfig();
  const userRole = localStorage.getItem('user-role') || 'general';
  const role = ROLES[userRole] || ROLES.general;
  const profileData = JSON.parse(localStorage.getItem('user-profile') || '{}');

  // Decision tree track info
  const savedTrack = useMemo(() => getSavedTrack(), []);
  const trackConfig = useMemo(() => savedTrack ? getTrackConfig(savedTrack.roleId, savedTrack.subGoalId, savedTrack.trackId) : null, [savedTrack]);
  const trackLabel = useMemo(() => savedTrack ? getTrackLabel(savedTrack.roleId, savedTrack.subGoalId, savedTrack.trackId) : '', [savedTrack]);
  const [milestones, setMilestones] = useLocalStorage('user-milestones', []);
  const userResources = useMemo(() => { try { return JSON.parse(localStorage.getItem('user-resources') || '[]'); } catch { return []; } }, []);
  const aiDailyTip = useMemo(() => localStorage.getItem('ai-daily-tip') || '', []);
  const aiWeeklyFocus = useMemo(() => localStorage.getItem('ai-weekly-focus') || '', []);
  const aiIntensityLabel = useMemo(() => localStorage.getItem('ai-intensity-label') || '', []);
  const isAIGenerated = useMemo(() => localStorage.getItem('ai-generated') === 'true', []);

  // Load all data stores the dashboard might need
  const [dsaProblems] = useLocalStorage('dsa-problems', []);
  const [dailyLogs] = useLocalStorage('daily-logs', {});
  const [projectData] = useLocalStorage('project-data', {});
  const [focusSessions] = useLocalStorage('focus-sessions', []);
  const [habits] = useLocalStorage('habits', []);
  const [habitCompletions] = useLocalStorage('habit-completions', {});
  const [bodyMetrics] = useLocalStorage('body-metrics', []);
  const [dopamineLogs] = useLocalStorage('dopamine-logs', []);

  const stores = {
    'dsa-problems': dsaProblems,
    'daily-logs': dailyLogs,
    'project-data': projectData,
    'focus-sessions': focusSessions,
    'habits': habits,
    'habit-completions': habitCompletions,
    'body-metrics': bodyMetrics,
    'dopamine-logs': dopamineLogs,
  };

  const day = getCurrentDay(config.startDate);
  const week = getCurrentWeek(config.startDate);
  const progress = getProgress(config.startDate, config.totalDays);
  const today = getToday();
  const todayLog = dailyLogs[today];
  const todayChecked = todayLog ? Object.values(todayLog.checklist || {}).filter(Boolean).length : 0;
  const totalChecklistItems = config.dailyChecklist.length;

  // Dynamic stat cards from role
  const statCards = useMemo(() => {
    return (role.statCards || []).map(card => ({
      label: card.label,
      value: countStat(card.source, card.countFn, stores),
      icon: STAT_ICONS[card.key] || TrendingUp,
      color: STAT_COLORS[card.key] || 'from-surface-500 to-surface-700',
    }));
  }, [role, stores]);

  // Time distribution for chart
  const timeByCat = useMemo(() => {
    const cats = {};
    focusSessions.forEach(s => {
      const tag = s.tag || 'Other';
      cats[tag] = (cats[tag] || 0) + (s.duration || 0);
    });
    return Object.entries(cats).map(([name, value]) => ({
      name: name.length > 12 ? name.slice(0, 12) + '…' : name,
      value: Math.round(value / 60 * 10) / 10,
    }));
  }, [focusSessions]);

  return (
    <div className="min-h-screen">
      <Header title="Dashboard" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600/20 via-surface-900 to-accent-600/20 border border-surface-700/50 p-5 sm:p-8 animate-fade-in">
          <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 sm:w-48 h-32 sm:h-48 bg-accent-500/10 rounded-full blur-3xl" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-surface-400 text-xs sm:text-sm font-medium mb-1">
                {profileData.name ? `Welcome back, ${profileData.name}` : 'YOUR JOURNEY'}
              </p>
              <h2 className="text-3xl sm:text-5xl font-black text-surface-50">
                Day <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">{Math.min(day, config.totalDays)}</span>
              </h2>
              <p className="text-surface-400 mt-2 text-sm">of {config.totalDays} days • Week {week}</p>
              {trackLabel && (
                <div className="flex items-center gap-2 mt-2">
                  <Target className="w-4 h-4 text-primary-400" />
                  <span className="text-sm text-primary-300 font-medium">{trackLabel}</span>
                </div>
              )}
              {profileData.goal && (
                <div className="flex items-center gap-2 mt-1">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-sm text-surface-300">{profileData.goal}</span>
                </div>
              )}
            </div>
            <div className="hidden md:block shrink-0">
              <div className="relative w-32 h-32 lg:w-36 lg:h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-surface-800" />
                  <circle cx="60" cy="60" r="52" fill="none" strokeWidth="8" strokeDasharray={`${2 * Math.PI * 52}`} strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`} strokeLinecap="round" className="text-primary-500 transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-surface-50">{progress}%</span>
                  <span className="text-xs text-surface-400">complete</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 sm:mt-6">
            <div className="w-full h-2 bg-surface-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary-500 via-primary-400 to-accent-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        {/* AI Insights */}
        {(aiDailyTip || aiWeeklyFocus) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-slide-up">
            {aiDailyTip && (
              <div className="rounded-xl bg-gradient-to-r from-primary-900/40 to-accent-900/20 border border-primary-500/20 p-4">
                <p className="text-xs text-primary-300 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Daily Tip</p>
                <p className="text-sm text-surface-200">{aiDailyTip}</p>
              </div>
            )}
            {aiWeeklyFocus && (
              <div className="rounded-xl bg-gradient-to-r from-accent-900/30 to-surface-900/80 border border-accent-500/20 p-4">
                <p className="text-xs text-accent-300 font-semibold uppercase tracking-wider mb-1">📌 Weekly Focus</p>
                <p className="text-sm text-surface-200">{aiWeeklyFocus}</p>
              </div>
            )}
          </div>
        )}

        {/* Activity Heatmap */}
        <ActivityHeatmap />

        {/* Dynamic Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 stagger">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 hover:border-surface-600/50 hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-300 animate-slide-up">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-surface-50" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-surface-50">{value}</p>
              <p className="text-xs sm:text-sm text-surface-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Today's Schedule */}
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Today's Schedule</h3>
            {config.dailySchedule.length > 0 ? (
              <div className="space-y-1">
                {config.dailySchedule.filter(s => s.category !== 'break' && s.category !== 'sleep').map((slot, i) => {
                  const colors = CATEGORY_COLORS[slot.category] || CATEGORY_COLORS.custom;
                  return (
                    <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-surface-800/60 transition-colors duration-200">
                      <span className="text-[10px] sm:text-xs font-mono text-surface-500 w-20 sm:w-24 shrink-0">{slot.time}</span>
                      <div className={`w-1.5 h-1.5 rounded-full ${colors.bg.replace('/20', '')} shrink-0`} />
                      <span className="text-xs sm:text-sm text-surface-200 truncate">{slot.label}</span>
                      <span className="text-[10px] sm:text-xs text-surface-500 ml-auto shrink-0">{slot.duration}m</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-surface-500 text-sm">
                <p>No schedule set yet</p>
                <p className="text-xs mt-1">Go to Settings to build your ideal day</p>
              </div>
            )}
          </div>

          {/* Focus time by tag */}
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Focus Time by Category</h3>
            {timeByCat.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={timeByCat} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} label={{ value: 'hours', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#64748b' } }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {timeByCat.map((_, index) => (<Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-surface-500 text-sm">
                <div className="text-center">
                  <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No focus sessions yet</p>
                  <p className="text-xs mt-1">Start a Focus Timer session to see data</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Milestones Card */}
        {milestones.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Flag className="w-4 h-4 text-primary-400" /> Milestones
            </h3>
            <div className="space-y-2">
              {milestones.map((m, i) => {
                const isReached = day >= m.day;
                return (
                  <div key={i} className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${m.done ? 'bg-emerald-500/10 border border-emerald-500/20' :
                    isReached ? 'bg-amber-500/10 border border-amber-500/20' :
                      'bg-surface-800/40'}`}>
                    <button onClick={() => setMilestones(prev => prev.map((x, j) => j === i ? { ...x, done: !x.done } : x))}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${m.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-surface-600 hover:border-primary-500'}`}>
                      {m.done && <CheckCircle2 className="w-3 h-3" />}
                    </button>
                    <span className="text-xs text-primary-400 font-mono w-12 shrink-0">Day {m.day}</span>
                    <span className={`text-sm ${m.done ? 'text-surface-500 line-through' : 'text-surface-200'}`}>{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommended Resources */}
        {userResources.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" /> Recommended Resources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {userResources.map((r, i) => (
                <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-surface-800/40 hover:bg-surface-800/60 transition-colors">
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${r.type === 'book' ? 'bg-indigo-500/20 text-indigo-400' :
                    r.type === 'youtube' ? 'bg-red-500/20 text-red-400' :
                      'bg-blue-500/20 text-blue-400'}`}>{r.type}</span>
                  <span className="text-sm text-surface-200 flex-1 truncate">{r.title}</span>
                  {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-surface-500 hover:text-primary-400 transition-colors"><ExternalLink className="w-3 h-3" /></a>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Checklist Quick View */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Today's Progress</h3>
            <span className="text-xs text-surface-500">{todayChecked}/{totalChecklistItems} tasks</span>
          </div>
          <div className="w-full h-2 bg-surface-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent-500 to-accent-400 rounded-full transition-all duration-700" style={{ width: `${totalChecklistItems > 0 ? (todayChecked / totalChecklistItems) * 100 : 0}%` }} />
          </div>
          <p className="text-xs text-surface-500 mt-2">
            {todayChecked === 0 ? 'Head to Daily Tracker to check off your tasks' : `${todayChecked} of ${totalChecklistItems} daily tasks completed`}
          </p>
        </div>

        {/* Smart Insights */}
        {(() => {
          const insights = generateInsights(stores);
          const motivation = getMotivation(stores);
          if (insights.length === 0 && !motivation) return null;
          return (
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" /> Smart Insights
              </h3>
              {motivation && (
                <p className="text-xs text-primary-400 mb-3 italic">{motivation}</p>
              )}
              <div className="space-y-2">
                {insights.slice(0, 5).map((insight, i) => {
                  const style = SEVERITY_STYLES[insight.severity] || SEVERITY_STYLES.info;
                  const SeverityIcon = style.icon;
                  return (
                    <div key={i} className={`rounded-lg border ${style.border} ${style.bg} p-3`}>
                      <div className="flex items-start gap-2">
                        <SeverityIcon className={`w-4 h-4 shrink-0 mt-0.5 ${style.color}`} />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-surface-200">{insight.title}</p>
                          <p className="text-[10px] text-surface-400 mt-0.5 leading-relaxed">{insight.message}</p>
                          {insight.action && (
                            <p className="text-[10px] text-primary-400 mt-1 font-medium">{insight.action}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
