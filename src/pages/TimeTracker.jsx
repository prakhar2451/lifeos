import { useState, useMemo } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getCurrentWeek } from '../lib/utils';
import { CATEGORY_COLORS } from '../data/routineData';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { Plus, Trash2, TrendingUp, Target, Clock } from 'lucide-react';

// Color palette for dynamic categories
const DYNAMIC_COLORS = [
  '#818cf8', '#a78bfa', '#22d3ee', '#f472b6', '#34d399',
  '#fbbf24', '#fb923c', '#4ade80', '#f87171', '#38bdf8',
  '#c084fc', '#facc15', '#2dd4bf', '#e879f9', '#a3e635',
];

// Pretty labels for category keys
const CATEGORY_LABELS = {
  health: 'Health', dsa: 'DSA', project: 'Project', learning: 'Learning',
  cs: 'CS Fund.', interview: 'Interview', reading: 'Reading', review: 'Review',
  break: 'Break', work: 'Work', fitness: 'Fitness', mindset: 'Mindset',
  custom: 'Custom', practice: 'Practice', current_affairs: 'Current Affairs',
  writing: 'Writing', networking: 'Networking', marketing: 'Marketing',
  sleep: 'Sleep',
};

export default function TimeTracker() {
  const { weeklyTarget, startDate, dailySchedule } = useConfig();
  const WEEKLY_TARGET = weeklyTarget;
  const [rawTimeData, setTimeData] = useLocalStorage('time-data', []);
  const timeData = Array.isArray(rawTimeData) ? rawTimeData : [];
  const currentWeek = getCurrentWeek(startDate);

  // Derive categories from the user's actual schedule (no hardcoding!)
  const CATEGORIES = useMemo(() => {
    const seen = new Set();
    const cats = [];
    (dailySchedule || []).forEach(block => {
      const key = block.category;
      if (key && !seen.has(key) && key !== 'break' && key !== 'sleep') {
        seen.add(key);
        const colorObj = CATEGORY_COLORS[key];
        // Extract a hex-ish color from tailwind class or use palette
        const color = DYNAMIC_COLORS[cats.length % DYNAMIC_COLORS.length];
        cats.push({
          key,
          label: CATEGORY_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
          color,
        });
      }
    });
    // If no schedule categories, provide a minimal fallback
    if (cats.length === 0) {
      return [
        { key: 'work', label: 'Work', color: DYNAMIC_COLORS[0] },
        { key: 'learning', label: 'Learning', color: DYNAMIC_COLORS[1] },
        { key: 'health', label: 'Health', color: DYNAMIC_COLORS[2] },
        { key: 'review', label: 'Review', color: DYNAMIC_COLORS[3] },
      ];
    }
    return cats;
  }, [dailySchedule]);

  function emptyWeek(weekNum) {
    const base = { week: weekNum, notes: '' };
    CATEGORIES.forEach(c => { base[c.key] = 0; });
    return base;
  }

  function addWeek() {
    const nextWeek = timeData.length > 0 ? Math.max(...timeData.map(w => w.week)) + 1 : currentWeek;
    setTimeData(prev => [...prev, emptyWeek(nextWeek)]);
  }

  function updateWeek(index, field, value) {
    setTimeData(prev => prev.map((w, i) => i === index ? { ...w, [field]: field === 'notes' ? value : (parseFloat(value) || 0) } : w));
  }

  function removeWeek(index) {
    setTimeData(prev => prev.filter((_, i) => i !== index));
  }

  // Chart data
  const chartData = timeData.map(w => ({
    name: `W${w.week}`,
    total: CATEGORIES.reduce((s, c) => s + (w[c.key] || 0), 0),
    ...CATEGORIES.reduce((acc, c) => ({ ...acc, [c.key]: w[c.key] || 0 }), {}),
  }));

  // Summary
  const totalHours = timeData.reduce((s, w) => s + CATEGORIES.reduce((ws, c) => ws + (w[c.key] || 0), 0), 0);
  const avgPerWeek = timeData.length > 0 ? Math.round(totalHours / timeData.length * 10) / 10 : 0;
  const currentWeekData = timeData.find(w => w.week === currentWeek);
  const currentWeekTotal = currentWeekData ? CATEGORIES.reduce((s, c) => s + (currentWeekData[c.key] || 0), 0) : 0;

  return (
    <div className="min-h-screen">
      <Header title="Time Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-surface-500">Total Hours</span>
            </div>
            <p className="text-2xl font-bold text-surface-50">{totalHours}h</p>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-xs text-surface-500">Avg/Week</span>
            </div>
            <p className="text-2xl font-bold text-surface-50">{avgPerWeek}h</p>
            <p className="text-xs text-surface-500 mt-0.5">Target: {WEEKLY_TARGET}h</p>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-surface-500">This Week</span>
            </div>
            <p className="text-2xl font-bold text-surface-50">{currentWeekTotal}h</p>
            <div className="mt-1.5 w-full h-1.5 bg-surface-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, (currentWeekTotal / WEEKLY_TARGET) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-5">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Weekly Trend</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                />
                {CATEGORIES.map(c => (
                  <Line key={c.key} type="monotone" dataKey={c.key} stroke={c.color} strokeWidth={2} dot={{ r: 3 }} name={c.label} />
                ))}
                <Line type="monotone" dataKey="total" stroke="#f8fafc" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Total" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-surface-500 text-sm">
              Add your first week to see trends
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-4 mt-3">
            {CATEGORIES.map(c => (
              <div key={c.key} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                <span className="text-xs text-surface-400">{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Add Week Button */}
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Weekly Logs</h3>
          <button
            onClick={addWeek}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Week
          </button>
        </div>

        {/* Weekly Table */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Week</th>
                  {CATEGORIES.map(c => (
                    <th key={c.key} className="text-center px-3 py-3 text-xs font-semibold text-surface-500 uppercase">{c.label}</th>
                  ))}
                  <th className="text-center px-3 py-3 text-xs font-semibold text-surface-500 uppercase">Total</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-surface-500 uppercase">Notes</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {timeData.length === 0 ? (
                  <tr>
                    <td colSpan={CATEGORIES.length + 4} className="px-4 py-12 text-center text-surface-500">
                      No weeks logged yet. Click "Add Week" to start tracking.
                    </td>
                  </tr>
                ) : (
                  timeData.map((week, index) => {
                    const total = CATEGORIES.reduce((s, c) => s + (week[c.key] || 0), 0);
                    const onTarget = total >= WEEKLY_TARGET;
                    return (
                      <tr key={index} className="border-b border-surface-800/50 hover:bg-surface-800/30">
                        <td className="px-4 py-3 font-semibold text-surface-300 text-xs">Week {week.week}</td>
                        {CATEGORIES.map(c => (
                          <td key={c.key} className="px-2 py-2 text-center">
                            <input
                              type="number"
                              value={week[c.key] || ''}
                              onChange={e => updateWeek(index, c.key, e.target.value)}
                              className="w-16 px-2 py-1.5 text-sm text-center bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                              placeholder="0"
                              step="0.5"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-3 text-center">
                          <span className={`text-sm font-bold ${onTarget ? 'text-green-400' : 'text-amber-400'}`}>{total}h</span>
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={week.notes || ''}
                            onChange={e => updateWeek(index, 'notes', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none focus:border-primary-500/50"
                            placeholder="Notes…"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <button onClick={() => removeWeek(index)} className="p-1 text-surface-600 hover:text-red-400 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
