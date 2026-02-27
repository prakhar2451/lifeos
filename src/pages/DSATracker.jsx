import { useState } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getToday } from '../lib/utils';
import { DSA_DIFFICULTY_OPTIONS } from '../data/routineData';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis
} from 'recharts';
import { Plus, X, Search, CheckCircle2, XCircle, Clock, Target, Trash2, Code2 } from 'lucide-react';

const DIFF_COLORS = { Easy: '#34d399', Medium: '#fbbf24', Hard: '#f87171' };
const PIE_COLORS = ['#818cf8', '#34d399', '#f472b6', '#fbbf24', '#22d3ee', '#a78bfa', '#fb923c', '#4ade80'];

export default function DSATracker() {
  const { dsaTopicOptions, weeklyDSATopics } = useConfig();
  const [problems, setProblems] = useLocalStorage('dsa-problems', []);
  const [showForm, setShowForm] = useState(false);
  const [filterTopic, setFilterTopic] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({
    date: getToday(), name: '', difficulty: 'Medium', topic: dsaTopicOptions[0] || 'Arrays', time: '', solved: true, pattern: '', reviewDate: '',
  });

  function addProblem(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setProblems(prev => [...prev, { ...form, id: Date.now(), time: parseInt(form.time) || 0 }]);
    setForm({ date: getToday(), name: '', difficulty: 'Medium', topic: dsaTopicOptions[0] || 'Arrays', time: '', solved: true, pattern: '', reviewDate: '' });
    setShowForm(false);
  }
  function deleteProblem(id) { setProblems(prev => prev.filter(p => p.id !== id)); }

  const filtered = problems.filter(p => {
    if (filterTopic && p.topic !== filterTopic) return false;
    if (filterDiff && p.difficulty !== filterDiff) return false;
    if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const total = problems.length;
  const solved = problems.filter(p => p.solved).length;
  const avgTime = total > 0 ? Math.round(problems.reduce((s, p) => s + (p.time || 0), 0) / total) : 0;
  const byDifficulty = DSA_DIFFICULTY_OPTIONS.map(d => ({ name: d, value: problems.filter(p => p.difficulty === d).length })).filter(d => d.value > 0);
  const byTopic = dsaTopicOptions.map(t => ({ name: t, value: problems.filter(p => p.topic === t).length })).filter(t => t.value > 0);

  return (
    <div className="min-h-screen">
      <Header title="DSA Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 stagger">
          {[
            { label: 'Total Problems', value: total, icon: Code2, color: 'text-blue-400' },
            { label: 'Solved', value: solved, icon: CheckCircle2, color: 'text-green-400' },
            { label: 'Unsolved', value: total - solved, icon: XCircle, color: 'text-red-400' },
            { label: 'Avg Time', value: `${avgTime}m`, icon: Clock, color: 'text-yellow-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
              <div className="flex items-center gap-2 mb-1"><Icon className={`w-4 h-4 ${color}`} /><span className="text-xs text-surface-500">{label}</span></div>
              <p className="text-xl sm:text-2xl font-bold text-surface-50">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">By Difficulty</h3>
            {byDifficulty.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart><Pie data={byDifficulty} cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3} dataKey="value">
                  {byDifficulty.map((entry, i) => (<Cell key={i} fill={DIFF_COLORS[entry.name] || PIE_COLORS[i]} />))}
                </Pie><Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} /></PieChart>
              </ResponsiveContainer>
            ) : (<div className="h-[200px] flex items-center justify-center text-surface-500 text-sm">No data yet</div>)}
            <div className="flex justify-center gap-4 mt-2">
              {DSA_DIFFICULTY_OPTIONS.map(d => (<div key={d} className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full" style={{ background: DIFF_COLORS[d] }} /><span className="text-xs text-surface-400">{d}</span></div>))}
            </div>
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">By Topic</h3>
            {byTopic.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={byTopic} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>{byTopic.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (<div className="h-[200px] flex items-center justify-center text-surface-500 text-sm">No data yet</div>)}
          </div>
        </div>

        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2"><Target className="w-4 h-4 text-primary-400" /> Weekly Topic Plan</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
            {weeklyDSATopics.map(({ weeks, topic, problems: count }) => (
              <div key={weeks} className="p-3 rounded-lg bg-surface-800/60 border border-surface-700/30">
                <p className="text-xs text-primary-400 font-semibold">Week {weeks}</p>
                <p className="text-sm text-surface-200 mt-1">{topic}</p>
                <p className="text-xs text-surface-500 mt-1">{count} problems</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3">
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? 'Cancel' : 'Add Problem'}
          </button>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:flex-1">
            <div className="relative flex-1 min-w-[160px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
              <input type="text" placeholder="Search…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" />
            </div>
            <select value={filterTopic} onChange={e => setFilterTopic(e.target.value)} className="px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none">
              <option value="">All Topics</option>
              {dsaTopicOptions.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={filterDiff} onChange={e => setFilterDiff(e.target.value)} className="px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none">
              <option value="">All Difficulties</option>
              {DSA_DIFFICULTY_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {showForm && (
          <form onSubmit={addProblem} className="rounded-xl bg-surface-900/80 border border-primary-500/30 p-4 sm:p-5 space-y-4 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div><label className="text-xs text-surface-500 mb-1 block">Problem Name *</label><input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Two Sum" className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" required /></div>
              <div><label className="text-xs text-surface-500 mb-1 block">Topic</label><select value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none">{dsaTopicOptions.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="text-xs text-surface-500 mb-1 block">Difficulty</label><select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none">{DSA_DIFFICULTY_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              <div><label className="text-xs text-surface-500 mb-1 block">Time (minutes)</label><input type="number" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="45" className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div><label className="text-xs text-surface-500 mb-1 block">Date</label><input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none" /></div>
              <div><label className="text-xs text-surface-500 mb-1 block">Pattern Learned</label><input type="text" value={form.pattern} onChange={e => setForm(f => ({ ...f, pattern: e.target.value }))} placeholder="e.g. Hash for O(1)" className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" /></div>
              <div className="flex items-end gap-4"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.solved} onChange={e => setForm(f => ({ ...f, solved: e.target.checked }))} className="w-4 h-4 rounded accent-accent-500" /><span className="text-sm text-surface-300">Solved</span></label></div>
              <div className="flex items-end"><button type="submit" className="w-full px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">Add Problem</button></div>
            </div>
          </form>
        )}

        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-surface-700/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Problem</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Topic</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Difficulty</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Time</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase">Pattern</th>
                <th className="px-4 py-3"></th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-surface-500">{problems.length === 0 ? 'No problems logged yet. Click "Add Problem" to start!' : 'No problems match your filters.'}</td></tr>
                ) : filtered.map(p => (
                  <tr key={p.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                    <td className="px-4 py-3 text-surface-400 text-xs font-mono">{p.date}</td>
                    <td className="px-4 py-3 text-surface-200 font-medium">{p.name}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300">{p.topic}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-semibold" style={{ color: DIFF_COLORS[p.difficulty] }}>{p.difficulty}</span></td>
                    <td className="px-4 py-3 text-surface-400">{p.time ? `${p.time}m` : '—'}</td>
                    <td className="px-4 py-3">{p.solved ? <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">Solved</span> : <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">Unsolved</span>}</td>
                    <td className="px-4 py-3 text-xs text-surface-500 max-w-[150px] truncate">{p.pattern || '—'}</td>
                    <td className="px-4 py-3"><button onClick={() => deleteProblem(p.id)} className="p-1 text-surface-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
