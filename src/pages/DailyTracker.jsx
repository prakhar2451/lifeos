import { useState } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getToday, formatDisplayDate } from '../lib/utils';
import { CATEGORY_COLORS } from '../data/routineData';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle, MessageSquare, Smile, Meh, Frown, Star, Zap } from 'lucide-react';
import { format, addDays, subDays, parseISO } from 'date-fns';

const ENERGY_LEVELS = [
  { value: 1, icon: Frown, label: 'Low', color: 'text-red-400' },
  { value: 2, icon: Meh, label: 'Below Avg', color: 'text-orange-400' },
  { value: 3, icon: Meh, label: 'Average', color: 'text-yellow-400' },
  { value: 4, icon: Smile, label: 'Good', color: 'text-green-400' },
  { value: 5, icon: Star, label: 'Amazing', color: 'text-emerald-400' },
];

export default function DailyTracker() {
  const { dailyChecklist } = useConfig();
  const [dailyLogs, setDailyLogs] = useLocalStorage('daily-logs', {});
  const [selectedDate, setSelectedDate] = useState(getToday());

  const log = dailyLogs[selectedDate] || {
    checklist: {}, notes: {}, learned: ['', '', ''], struggled: '', tomorrow: '', energy: 3, mockInterviews: 0,
  };

  function updateLog(updates) {
    setDailyLogs(prev => ({ ...prev, [selectedDate]: { ...log, ...updates } }));
  }
  function toggleChecklist(id) { updateLog({ checklist: { ...log.checklist, [id]: !log.checklist[id] } }); }
  function updateNote(id, value) { updateLog({ notes: { ...log.notes, [id]: value } }); }

  const checkedCount = Object.values(log.checklist).filter(Boolean).length;
  const totalItems = dailyChecklist.length;
  const completionPct = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0;

  return (
    <div className="min-h-screen">
      <Header title="Daily Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        {/* Date Navigator */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))} className="p-2 rounded-lg bg-surface-800/60 border border-surface-700/50 hover:bg-surface-700/60 transition-colors">
              <ChevronLeft className="w-4 h-4 text-surface-400" />
            </button>
            <div className="text-center">
              <h2 className="text-base sm:text-lg font-bold text-surface-50">{formatDisplayDate(selectedDate)}</h2>
              <p className="text-xs text-surface-500">{selectedDate === getToday() ? 'Today' : ''}</p>
            </div>
            <button onClick={() => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))} className="p-2 rounded-lg bg-surface-800/60 border border-surface-700/50 hover:bg-surface-700/60 transition-colors">
              <ChevronRight className="w-4 h-4 text-surface-400" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-2 sm:mr-3">
              <p className="text-sm font-semibold text-surface-50">{completionPct}%</p>
              <p className="text-xs text-surface-500">{checkedCount}/{totalItems} done</p>
            </div>
            {selectedDate !== getToday() && (
              <button onClick={() => setSelectedDate(getToday())} className="px-3 py-1.5 text-xs font-medium rounded-lg bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 transition-colors">Today</button>
            )}
          </div>
        </div>

        <div className="w-full h-2.5 bg-surface-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500" style={{ width: `${completionPct}%` }} />
        </div>

        {/* Daily Checklist */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" /> Daily Must-Do
          </h3>
          {dailyChecklist.length === 0 ? (
            <div className="text-center py-6 text-surface-500">
              <p className="text-sm">No daily tasks configured yet.</p>
              <p className="text-xs mt-1">Go to <strong className="text-primary-400">Settings</strong> or re-run onboarding to set up your checklist.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {dailyChecklist.map(item => {
                const checked = !!log.checklist[item.id];
                const colors = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.review;
                return (
                  <div key={item.id} className={`flex items-start gap-3 p-3 rounded-lg border transition-all duration-200 ${checked ? 'bg-surface-800/40 border-surface-700/30' : 'bg-surface-800/60 border-surface-700/50 hover:border-surface-600/50'}`}>
                    <button onClick={() => toggleChecklist(item.id)} className="mt-0.5 shrink-0">
                      {checked ? <CheckCircle2 className="w-5 h-5 text-accent-400" /> : <Circle className="w-5 h-5 text-surface-500 hover:text-surface-300" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-medium ${checked ? 'text-surface-500 line-through' : 'text-surface-200'}`}>{item.label}</span>
                      <input type="text" placeholder="Notes…" value={log.notes[item.id] || ''} onChange={e => updateNote(item.id, e.target.value)} className="mt-1 w-full text-xs bg-transparent text-surface-400 placeholder:text-surface-600 outline-none" />
                    </div>
                    <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} shrink-0 hidden sm:inline`}>{item.category}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Review */}
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" /> Daily Review
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-surface-500 mb-1.5 block">3 Things Learned</label>
                {[0, 1, 2].map(i => (
                  <input key={i} type="text" placeholder={`Thing ${i + 1}…`} value={(log.learned || ['', '', ''])[i]} onChange={e => { const n = [...(log.learned || ['', '', ''])]; n[i] = e.target.value; updateLog({ learned: n }); }} className="w-full mb-2 px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors" />
                ))}
              </div>
              <div>
                <label className="text-xs text-surface-500 mb-1.5 block">Struggled With</label>
                <textarea placeholder="What was hard today…" value={log.struggled || ''} onChange={e => updateLog({ struggled: e.target.value })} rows={2} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors resize-none" />
              </div>
              <div>
                <label className="text-xs text-surface-500 mb-1.5 block">Tomorrow's Goals</label>
                <textarea placeholder="Plan for tomorrow…" value={log.tomorrow || ''} onChange={e => updateLog({ tomorrow: e.target.value })} rows={2} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors resize-none" />
              </div>
            </div>
          </div>

          {/* Energy & Extras */}
          <div className="space-y-6">
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Energy Level</h3>
              <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                {ENERGY_LEVELS.map(({ value, icon: Icon, label, color }) => (
                  <button key={value} onClick={() => updateLog({ energy: value })} className={`flex flex-col items-center gap-1 p-2 sm:p-3 rounded-lg border transition-all duration-200 flex-1 ${log.energy === value ? 'bg-surface-800/80 border-primary-500/50' : 'border-surface-700/30 hover:border-surface-600/50'}`}>
                    <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${log.energy === value ? color : 'text-surface-500'}`} />
                    <span className={`text-[10px] sm:text-xs ${log.energy === value ? 'text-surface-300' : 'text-surface-600'}`}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-4">Mock Interviews Today</h3>
              <div className="flex items-center gap-4">
                <button onClick={() => updateLog({ mockInterviews: Math.max(0, (log.mockInterviews || 0) - 1) })} className="w-10 h-10 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-50 hover:bg-surface-700 transition-colors flex items-center justify-center text-lg font-bold">−</button>
                <span className="text-3xl font-bold text-surface-50 w-12 text-center">{log.mockInterviews || 0}</span>
                <button onClick={() => updateLog({ mockInterviews: (log.mockInterviews || 0) + 1 })} className="w-10 h-10 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-50 hover:bg-surface-700 transition-colors flex items-center justify-center text-lg font-bold">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
