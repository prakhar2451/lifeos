import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import { Scale, Droplets, Moon, Activity, TrendingDown, Heart, Plus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function BodyTracker() {
  const [entries, setEntries] = useLocalStorage('body-metrics', []);
  const [showForm, setShowForm] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    date: today, weight: '', bodyFat: '', steps: '',
    sleepHours: '', sleepQuality: 3, waterMl: '',
    calories: '', proteinG: '', soreness: 1,
  });

  const todayEntry = entries.find(e => e.date === today);

  // 7-day avg weight
  const last7Entries = useMemo(() => {
    const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
    return sorted.slice(0, 7);
  }, [entries]);

  const avgWeight = useMemo(() => {
    const weights = last7Entries.filter(e => e.weight).map(e => Number(e.weight));
    return weights.length > 0 ? (weights.reduce((s, w) => s + w, 0) / weights.length).toFixed(1) : '—';
  }, [last7Entries]);

  // Chart data (last 30 entries)
  const chartData = useMemo(() => {
    return [...entries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
      .map(e => ({
        date: e.date.slice(5),
        weight: e.weight ? Number(e.weight) : null,
        sleep: e.sleepHours ? Number(e.sleepHours) : null,
      }));
  }, [entries]);

  // Recovery score (simple formula)
  const recoveryScore = useMemo(() => {
    if (!todayEntry) return null;
    let score = 50;
    if (todayEntry.sleepHours >= 7) score += 20;
    else if (todayEntry.sleepHours >= 6) score += 10;
    if (todayEntry.sleepQuality >= 4) score += 15;
    else if (todayEntry.sleepQuality >= 3) score += 5;
    if (todayEntry.waterMl >= 2000) score += 10;
    if (todayEntry.soreness <= 2) score += 5;
    else if (todayEntry.soreness >= 4) score -= 10;
    return Math.min(100, Math.max(0, score));
  }, [todayEntry]);

  const addEntry = () => {
    const entry = {
      ...form,
      weight: form.weight || null,
      bodyFat: form.bodyFat || null,
      steps: form.steps ? Number(form.steps) : null,
      sleepHours: form.sleepHours ? Number(form.sleepHours) : null,
      waterMl: form.waterMl ? Number(form.waterMl) : null,
      calories: form.calories ? Number(form.calories) : null,
      proteinG: form.proteinG ? Number(form.proteinG) : null,
    };
    setEntries(prev => {
      const filtered = prev.filter(e => e.date !== form.date);
      return [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date));
    });
    setShowForm(false);
  };

  const statCards = [
    { label: '7-Day Avg', value: avgWeight !== '—' ? `${avgWeight} kg` : '—', icon: Scale, color: 'text-blue-400' },
    { label: 'Sleep', value: todayEntry?.sleepHours ? `${todayEntry.sleepHours}h` : '—', icon: Moon, color: 'text-indigo-400' },
    { label: 'Water', value: todayEntry?.waterMl ? `${todayEntry.waterMl}ml` : '—', icon: Droplets, color: 'text-cyan-400' },
    { label: 'Recovery', value: recoveryScore !== null ? `${recoveryScore}%` : '—', icon: Heart, color: recoveryScore >= 70 ? 'text-emerald-400' : recoveryScore >= 40 ? 'text-amber-400' : 'text-red-400' },
    { label: 'Calories', value: todayEntry?.calories || '—', icon: Activity, color: 'text-orange-400' },
    { label: 'Protein', value: todayEntry?.proteinG ? `${todayEntry.proteinG}g` : '—', icon: TrendingDown, color: 'text-pink-400' },
  ];

  return (
    <div className="min-h-screen">
      <Header title="Body Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 stagger">
          {statCards.map(({ label, value, icon: Icon, color }, i) => (
            <div key={i} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${color}`} />
                <p className="text-[10px] text-surface-500 uppercase tracking-wider">{label}</p>
              </div>
              <p className="text-lg sm:text-xl font-bold text-surface-50">{value}</p>
            </div>
          ))}
        </div>

        {/* Log Button */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Daily Log</h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            {todayEntry ? 'Update Today' : 'Log Today'}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Weight (kg)</label>
                <input type="number" step="0.1" placeholder="70.5" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Body Fat %</label>
                <input type="number" step="0.1" placeholder="15" value={form.bodyFat} onChange={e => setForm({ ...form, bodyFat: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Steps</label>
                <input type="number" placeholder="10000" value={form.steps} onChange={e => setForm({ ...form, steps: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Sleep (hours)</label>
                <input type="number" step="0.5" placeholder="7.5" value={form.sleepHours} onChange={e => setForm({ ...form, sleepHours: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Sleep Quality (1-5)</label>
                <div className="flex items-center gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button key={v} onClick={() => setForm({ ...form, sleepQuality: v })}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${form.sleepQuality === v ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-400' : 'bg-surface-800/40 border border-surface-700/40 text-surface-500'}`}
                    >{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Water (ml)</label>
                <input type="number" placeholder="2500" value={form.waterMl} onChange={e => setForm({ ...form, waterMl: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Calories</label>
                <input type="number" placeholder="2200" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Protein (g)</label>
                <input type="number" placeholder="150" value={form.proteinG} onChange={e => setForm({ ...form, proteinG: e.target.value })}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label className="text-[10px] text-surface-500 uppercase block mb-1">Soreness (1-5)</label>
                <div className="flex items-center gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button key={v} onClick={() => setForm({ ...form, soreness: v })}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${form.soreness === v ? 'bg-red-500/20 border border-red-500/40 text-red-400' : 'bg-surface-800/40 border border-surface-700/40 text-surface-500'}`}
                    >{v}</button>
                  ))}
                </div>
              </div>
              <div className="flex items-end col-span-2">
                <button onClick={addEntry} className="w-full px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">
                  Save Entry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Weight Chart */}
        {chartData.length > 1 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Weight Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Line type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Entries */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Recent Entries</h3>
          {entries.length === 0 ? (
            <p className="text-sm text-surface-500 text-center py-4">No entries yet. Log your first day!</p>
          ) : (
            <div className="space-y-2">
              {[...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7).map((entry, i) => (
                <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-surface-800/40 border border-surface-700/30">
                  <span className="text-sm font-medium text-surface-200">{entry.date}</span>
                  <div className="flex items-center gap-4 text-xs text-surface-500">
                    {entry.weight && <span>{entry.weight}kg</span>}
                    {entry.sleepHours && <span>{entry.sleepHours}h sleep</span>}
                    {entry.calories && <span>{entry.calories}cal</span>}
                    {entry.waterMl && <span>{entry.waterMl}ml</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
