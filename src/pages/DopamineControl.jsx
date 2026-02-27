import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import { AlertTriangle, Smartphone, Wine, Cigarette, Gamepad2, Plus, TrendingDown, Shield, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const RISK_TYPES = [
  { id: 'screen', label: 'Screen Time', icon: Smartphone, unit: 'hours' },
  { id: 'social_media', label: 'Social Media', icon: Smartphone, unit: 'min' },
  { id: 'alcohol', label: 'Alcohol', icon: Wine, unit: 'drinks' },
  { id: 'substance', label: 'Substance', icon: Cigarette, unit: 'times' },
  { id: 'gaming', label: 'Gaming', icon: Gamepad2, unit: 'hours' },
];

export default function DopamineControl() {
  const [logs, setLogs] = useLocalStorage('dopamine-logs', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'screen',
    amount: '',
    urgeIntensity: 3,
    notes: '',
  });

  const today = new Date().toISOString().slice(0, 10);
  const todayLogs = logs.filter(l => l.date === today);

  // Risk score (0-100, lower = better)
  const riskScore = useMemo(() => {
    if (todayLogs.length === 0) return 0;
    let score = 0;
    todayLogs.forEach(l => {
      const amount = Number(l.amount) || 0;
      if (l.type === 'screen') score += Math.min(30, amount * 5);
      else if (l.type === 'social_media') score += Math.min(25, amount * 0.5);
      else if (l.type === 'alcohol') score += Math.min(30, amount * 15);
      else if (l.type === 'substance') score += Math.min(40, amount * 20);
      else if (l.type === 'gaming') score += Math.min(20, amount * 7);
    });
    return Math.min(100, Math.round(score));
  }, [todayLogs]);

  // 7-day trend
  const trendData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayLogs = logs.filter(l => l.date === dateStr);
      let score = 0;
      dayLogs.forEach(l => {
        const amount = Number(l.amount) || 0;
        if (l.type === 'screen') score += Math.min(30, amount * 5);
        else if (l.type === 'social_media') score += Math.min(25, amount * 0.5);
        else if (l.type === 'alcohol') score += Math.min(30, amount * 15);
        else if (l.type === 'substance') score += Math.min(40, amount * 20);
        else if (l.type === 'gaming') score += Math.min(20, amount * 7);
      });
      days.push({ date: dateStr.slice(5), risk: Math.min(100, score) });
    }
    return days;
  }, [logs]);

  // Clean days streak
  const cleanStreak = useMemo(() => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      const dayLogs = logs.filter(l => l.date === dateStr);
      const hasRisk = dayLogs.some(l => ['alcohol', 'substance'].includes(l.type) && Number(l.amount) > 0);
      if (!hasRisk && dayLogs.length > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (dayLogs.length === 0 && dateStr !== today) {
        break;
      } else {
        break;
      }
    }
    return streak;
  }, [logs, today]);

  const addLog = () => {
    if (!form.amount) return;
    setLogs(prev => [...prev, { ...form, id: Date.now(), amount: Number(form.amount) }]);
    setForm({ ...form, amount: '', notes: '', urgeIntensity: 3 });
    setShowForm(false);
  };

  const riskColor = riskScore > 60 ? 'text-red-400' : riskScore > 30 ? 'text-amber-400' : 'text-emerald-400';
  const riskLabel = riskScore > 60 ? 'High Risk' : riskScore > 30 ? 'Moderate' : 'Clean';

  return (
    <div className="min-h-screen">
      <Header title="Dopamine Control" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 stagger">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className={`w-4 h-4 ${riskColor}`} />
              <p className="text-[10px] text-surface-500 uppercase tracking-wider">Risk Score</p>
            </div>
            <p className={`text-2xl font-bold ${riskColor}`}>{riskScore}</p>
            <p className="text-[10px] text-surface-500">{riskLabel}</p>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-emerald-400" />
              <p className="text-[10px] text-surface-500 uppercase tracking-wider">Clean Streak</p>
            </div>
            <p className="text-2xl font-bold text-emerald-400">{cleanStreak}</p>
            <p className="text-[10px] text-surface-500">days</p>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="w-4 h-4 text-primary-400" />
              <p className="text-[10px] text-surface-500 uppercase tracking-wider">Today Logs</p>
            </div>
            <p className="text-2xl font-bold text-surface-50">{todayLogs.length}</p>
            <p className="text-[10px] text-surface-500">entries</p>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-amber-400" />
              <p className="text-[10px] text-surface-500 uppercase tracking-wider">Avg Urge</p>
            </div>
            <p className="text-2xl font-bold text-surface-50">
              {todayLogs.length > 0 ? (todayLogs.reduce((s, l) => s + (l.urgeIntensity || 0), 0) / todayLogs.length).toFixed(1) : '—'}
            </p>
            <p className="text-[10px] text-surface-500">/ 10</p>
          </div>
        </div>

        {/* Risk Trend */}
        {trendData.some(d => d.risk > 0) && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">7-Day Risk Trend</h3>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Log Button */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Log Entry</h3>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" /> Log
          </button>
        </div>

        {showForm && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-300 focus:outline-none focus:border-primary-500/50">
                  {RISK_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">
                  Amount ({RISK_TYPES.find(t => t.id === form.type)?.unit})
                </label>
                <input type="number" step="0.5" placeholder="0" value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Urge Intensity (1-10)</label>
                <input type="range" min="1" max="10" value={form.urgeIntensity}
                  onChange={e => setForm({ ...form, urgeIntensity: Number(e.target.value) })}
                  className="w-full mt-2 accent-primary-500" />
                <p className="text-xs text-center text-surface-400">{form.urgeIntensity}/10</p>
              </div>
              <div className="flex items-end">
                <button onClick={addLog} className="w-full px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Today's Logs */}
        {todayLogs.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Today's Entries</h3>
            <div className="space-y-2">
              {todayLogs.map(l => {
                const typeInfo = RISK_TYPES.find(t => t.id === l.type);
                return (
                  <div key={l.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-surface-800/40 border border-surface-700/30">
                    <div className="flex items-center gap-3">
                      {typeInfo && <typeInfo.icon className="w-4 h-4 text-surface-400" />}
                      <span className="text-sm text-surface-200">{typeInfo?.label}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-surface-500">
                      <span>{l.amount} {typeInfo?.unit}</span>
                      <span>Urge: {l.urgeIntensity}/10</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
