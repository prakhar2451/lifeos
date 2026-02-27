import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import { Plus, Flame, Trophy, TrendingUp, X, Check, SkipForward } from 'lucide-react';

const CATEGORIES = ['Health', 'Productivity', 'Learning', 'Fitness', 'Mindset', 'Other'];

export default function HabitTracker() {
  const [habits, setHabits] = useLocalStorage('habits', []);
  const [completions, setCompletions] = useLocalStorage('habit-completions', {});
  const [showForm, setShowForm] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: '', category: 'Health', weight: 1, frequency: 'daily' });
  const [skipReason, setSkipReason] = useState({ habitId: null, reason: '' });

  const today = new Date().toISOString().slice(0, 10);

  // Last 7 days
  const last7 = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0, 10));
    }
    return days;
  }, []);

  const activeHabits = habits.filter(h => h.active !== false);

  // Streaks
  const getStreak = (habitId) => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      const key = `${habitId}-${dateStr}`;
      if (completions[key]?.completed) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  // Consistency
  const getConsistency = (habitId) => {
    let done = 0;
    for (const day of last7) {
      if (completions[`${habitId}-${day}`]?.completed) done++;
    }
    return Math.round((done / 7) * 100);
  };

  // Weighted score
  const todayScore = useMemo(() => {
    if (activeHabits.length === 0) return 0;
    const totalWeight = activeHabits.reduce((s, h) => s + (h.weight || 1), 0);
    const completedWeight = activeHabits.reduce((s, h) => {
      const key = `${h.id}-${today}`;
      return s + (completions[key]?.completed ? (h.weight || 1) : 0);
    }, 0);
    return Math.round((completedWeight / totalWeight) * 100);
  }, [activeHabits, completions, today]);

  const longestStreak = useMemo(() => {
    return Math.max(0, ...activeHabits.map(h => getStreak(h.id)));
  }, [activeHabits, completions]);

  const addHabit = () => {
    if (!newHabit.name.trim()) return;
    setHabits(prev => [...prev, { ...newHabit, id: Date.now(), active: true }]);
    setNewHabit({ name: '', category: 'Health', weight: 1, frequency: 'daily' });
    setShowForm(false);
  };

  const toggleCompletion = (habitId, date) => {
    const key = `${habitId}-${date}`;
    setCompletions(prev => ({
      ...prev,
      [key]: { completed: !prev[key]?.completed, date },
    }));
  };

  const skipHabit = (habitId) => {
    const key = `${habitId}-${today}`;
    setCompletions(prev => ({
      ...prev,
      [key]: { completed: false, skipped: true, skipReason: skipReason.reason, date: today },
    }));
    setSkipReason({ habitId: null, reason: '' });
  };

  const deleteHabit = (id) => setHabits(prev => prev.filter(h => h.id !== id));

  return (
    <div className="min-h-screen">
      <Header title="Habit Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 stagger">
          {[
            { label: 'Today', value: `${todayScore}%`, icon: TrendingUp, color: 'text-primary-400' },
            { label: 'Active Habits', value: activeHabits.length, icon: Check, color: 'text-emerald-400' },
            { label: 'Current Best', value: longestStreak, icon: Flame, color: 'text-orange-400' },
            { label: 'All Time', value: Object.values(completions).filter(c => c.completed).length, icon: Trophy, color: 'text-amber-400' },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <div key={i} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${color}`} />
                <p className="text-[10px] text-surface-500 uppercase tracking-wider">{label}</p>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-surface-50 mt-1">{value}</p>
            </div>
          ))}
        </div>

        {/* Add Habit */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Habits</h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Habit
          </button>
        </div>

        {showForm && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                placeholder="Habit name..."
                value={newHabit.name}
                onChange={e => setNewHabit({ ...newHabit, name: e.target.value })}
                className="bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50"
              />
              <select
                value={newHabit.category}
                onChange={e => setNewHabit({ ...newHabit, category: e.target.value })}
                className="bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-300 focus:outline-none focus:border-primary-500/50"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={newHabit.weight}
                onChange={e => setNewHabit({ ...newHabit, weight: Number(e.target.value) })}
                className="bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-300 focus:outline-none focus:border-primary-500/50"
              >
                <option value={1}>Weight: Normal</option>
                <option value={2}>Weight: Important</option>
                <option value={3}>Weight: Critical</option>
              </select>
              <button onClick={addHabit} className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors">
                Save
              </button>
            </div>
          </div>
        )}

        {/* Habit Grid */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden animate-slide-up">
          {/* Header row with days */}
          <div className="grid items-center px-4 py-3 border-b border-surface-700/50 text-[10px] text-surface-500 uppercase tracking-wider"
            style={{ gridTemplateColumns: '1fr repeat(7, 36px) 60px 40px' }}
          >
            <span>Habit</span>
            {last7.map(d => (
              <span key={d} className="text-center">
                {new Date(d + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' }).slice(0, 2)}
              </span>
            ))}
            <span className="text-center">Streak</span>
            <span></span>
          </div>

          {/* Habit rows */}
          {activeHabits.length === 0 ? (
            <div className="p-8 text-center text-surface-500 text-sm">No habits yet. Add one above!</div>
          ) : (
            activeHabits.map(habit => {
              const streak = getStreak(habit.id);
              const consistency = getConsistency(habit.id);
              return (
                <div
                  key={habit.id}
                  className="grid items-center px-4 py-3 border-b border-surface-700/30 hover:bg-surface-800/30 transition-colors"
                  style={{ gridTemplateColumns: '1fr repeat(7, 36px) 60px 40px' }}
                >
                  <div>
                    <p className="text-sm font-medium text-surface-200">{habit.name}</p>
                    <p className="text-[10px] text-surface-500">{habit.category} · {consistency}%</p>
                  </div>
                  {last7.map(day => {
                    const key = `${habit.id}-${day}`;
                    const done = completions[key]?.completed;
                    const skipped = completions[key]?.skipped;
                    return (
                      <button
                        key={day}
                        onClick={() => toggleCompletion(habit.id, day)}
                        className={`w-7 h-7 mx-auto rounded-lg border text-xs font-bold transition-all ${done
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                            : skipped
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                              : 'bg-surface-800/40 border-surface-700/40 text-surface-600 hover:border-surface-600'
                          }`}
                      >
                        {done ? '✓' : skipped ? '−' : ''}
                      </button>
                    );
                  })}
                  <div className="text-center">
                    {streak > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
                        <Flame className="w-3 h-3" />{streak}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-surface-600 hover:text-red-400 transition-colors mx-auto"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
