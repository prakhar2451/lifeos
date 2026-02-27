import { useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import { Activity, Brain, Heart, Shield, TrendingUp, Target, Zap, Award } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Analytics() {
  const [bodyMetrics] = useLocalStorage('body-metrics', []);
  const [focusSessions] = useLocalStorage('focus-sessions', []);
  const [habitCompletions] = useLocalStorage('habit-completions', {});
  const [habits] = useLocalStorage('habits', []);
  const [dopamineLogs] = useLocalStorage('dopamine-logs', []);
  const [dailyLogs] = useLocalStorage('daily-logs', {});
  const [dsaProblems] = useLocalStorage('dsa-problems', []);

  const today = new Date().toISOString().slice(0, 10);

  // Body Score (0-100)
  const bodyScore = useMemo(() => {
    const todayBody = bodyMetrics.find(e => e.date === today);
    if (!todayBody) return 0;
    let score = 30;
    if (todayBody.sleepHours >= 7) score += 25; else if (todayBody.sleepHours >= 6) score += 15;
    if (todayBody.waterMl >= 2000) score += 15; else if (todayBody.waterMl >= 1000) score += 8;
    if (todayBody.steps >= 8000) score += 15; else if (todayBody.steps >= 5000) score += 8;
    if (todayBody.soreness <= 2) score += 10;
    if (todayBody.calories > 0) score += 5;
    return Math.min(100, score);
  }, [bodyMetrics, today]);

  // Mind Score (0-100) based on focus + DSA
  const mindScore = useMemo(() => {
    const todayFocus = focusSessions.filter(s => s.date === today);
    const totalFocusMin = todayFocus.reduce((s, f) => s + f.duration, 0);
    const avgFocusScore = todayFocus.length > 0 ? todayFocus.reduce((s, f) => s + f.focusScore, 0) / todayFocus.length : 0;
    let score = 0;
    if (totalFocusMin >= 180) score += 40; else score += Math.round((totalFocusMin / 180) * 40);
    score += Math.round(avgFocusScore * 0.3);
    const todayDsa = dsaProblems.filter(p => p.date === today && p.solved);
    score += Math.min(30, todayDsa.length * 15);
    return Math.min(100, score);
  }, [focusSessions, dsaProblems, today]);

  // Discipline Score (0-100) based on habits
  const disciplineScore = useMemo(() => {
    const activeHabits = habits.filter(h => h.active !== false);
    if (activeHabits.length === 0) return 0;
    const totalWeight = activeHabits.reduce((s, h) => s + (h.weight || 1), 0);
    const completed = activeHabits.reduce((s, h) => {
      const key = `${h.id}-${today}`;
      return s + (habitCompletions[key]?.completed ? (h.weight || 1) : 0);
    }, 0);
    return Math.round((completed / totalWeight) * 100);
  }, [habits, habitCompletions, today]);

  // Dopamine Risk Score (0-100, inverted — 100 = clean)
  const dopamineScore = useMemo(() => {
    const todayDopa = dopamineLogs.filter(l => l.date === today);
    if (todayDopa.length === 0) return 100;
    let risk = 0;
    todayDopa.forEach(l => {
      const amount = Number(l.amount) || 0;
      if (l.type === 'screen') risk += Math.min(30, amount * 5);
      else if (l.type === 'social_media') risk += Math.min(25, amount * 0.5);
      else if (l.type === 'alcohol') risk += Math.min(30, amount * 15);
      else if (l.type === 'substance') risk += Math.min(40, amount * 20);
      else if (l.type === 'gaming') risk += Math.min(20, amount * 7);
    });
    return Math.max(0, 100 - Math.min(100, risk));
  }, [dopamineLogs, today]);

  // Life Score
  const lifeScore = Math.round((bodyScore + mindScore + disciplineScore + dopamineScore) / 4);

  // Radar chart data
  const radarData = [
    { subject: 'Body', value: bodyScore },
    { subject: 'Mind', value: mindScore },
    { subject: 'Discipline', value: disciplineScore },
    { subject: 'Dopamine', value: dopamineScore },
  ];

  // Weekly momentum (last 7 days life scores)
  const weeklyMomentum = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);

      // Simplified per-day score
      const dayBody = bodyMetrics.find(e => e.date === dateStr);
      const dayFocus = focusSessions.filter(s => s.date === dateStr);
      const dayDsa = dsaProblems.filter(p => p.date === dateStr && p.solved);
      const dayDopa = dopamineLogs.filter(l => l.date === dateStr);

      let bScore = dayBody ? 50 : 0;
      if (dayBody?.sleepHours >= 7) bScore += 30;
      if (dayBody?.waterMl >= 2000) bScore += 20;

      let mScore = Math.min(100, dayFocus.reduce((s, f) => s + f.duration, 0) / 2 + dayDsa.length * 20);

      const activeH = habits.filter(h => h.active !== false);
      let dScore = 0;
      if (activeH.length > 0) {
        const done = activeH.filter(h => habitCompletions[`${h.id}-${dateStr}`]?.completed).length;
        dScore = Math.round((done / activeH.length) * 100);
      }

      let dopaScore = 100;
      dayDopa.forEach(l => { dopaScore -= Math.min(25, Number(l.amount) * 5); });
      dopaScore = Math.max(0, dopaScore);

      days.push({
        date: dateStr.slice(5),
        score: Math.round((bScore + mScore + dScore + dopaScore) / 4),
      });
    }
    return days;
  }, [bodyMetrics, focusSessions, dsaProblems, habits, habitCompletions, dopamineLogs]);

  const scoreColor = (score) =>
    score >= 70 ? 'text-emerald-400' : score >= 40 ? 'text-amber-400' : 'text-red-400';

  const scoreBg = (score) =>
    score >= 70 ? 'from-emerald-600/20 to-emerald-600/5 border-emerald-500/30' :
      score >= 40 ? 'from-amber-600/20 to-amber-600/5 border-amber-500/30' :
        'from-red-600/20 to-red-600/5 border-red-500/30';

  return (
    <div className="min-h-screen">
      <Header title="Analytics" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* Life Score Hero */}
        <div className={`rounded-xl bg-gradient-to-br ${scoreBg(lifeScore)} border p-5 sm:p-6 text-center animate-slide-up`}>
          <p className="text-[10px] text-surface-400 uppercase tracking-widest mb-1">Life Score</p>
          <p className={`text-5xl sm:text-6xl font-black ${scoreColor(lifeScore)}`}>{lifeScore}</p>
          <p className="text-xs text-surface-500 mt-1">out of 100</p>
        </div>

        {/* Sub-scores */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 stagger">
          {[
            { label: 'Body', value: bodyScore, icon: Heart, color: 'text-pink-400' },
            { label: 'Mind', value: mindScore, icon: Brain, color: 'text-indigo-400' },
            { label: 'Discipline', value: disciplineScore, icon: Shield, color: 'text-amber-400' },
            { label: 'Dopamine', value: dopamineScore, icon: Zap, color: 'text-emerald-400' },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <div key={i} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${color}`} />
                <p className="text-[10px] text-surface-500 uppercase tracking-wider">{label}</p>
              </div>
              <p className={`text-2xl font-bold ${scoreColor(value)}`}>{value}</p>
              <div className="mt-2 h-1.5 bg-surface-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${value >= 70 ? 'bg-emerald-500' : value >= 40 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Radar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Balance Radar</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Weekly Momentum */}
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Weekly Momentum</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyMomentum}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Predictive */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-2 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-400" />
            If you continue at this rate…
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
            {[
              { label: '30 Days', projection: Math.min(100, lifeScore + Math.round(lifeScore * 0.15)) },
              { label: '60 Days', projection: Math.min(100, lifeScore + Math.round(lifeScore * 0.3)) },
              { label: '90 Days', projection: Math.min(100, lifeScore + Math.round(lifeScore * 0.45)) },
            ].map(({ label, projection }) => (
              <div key={label} className="text-center py-3 rounded-lg bg-surface-800/40 border border-surface-700/30">
                <p className="text-xs text-surface-500">{label}</p>
                <p className={`text-xl font-bold ${scoreColor(projection)}`}>{projection}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
