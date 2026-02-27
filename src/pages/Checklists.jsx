import { useState } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { CATEGORY_COLORS } from '../data/routineData';
import { getCurrentMonth } from '../lib/utils';
import { CheckCircle2, Circle, Trophy, ListChecks } from 'lucide-react';

const MONTH_TABS = [1, 2, 3];

export default function Checklists() {
  const { monthlyChecklists, startDate } = useConfig();
  const [checklistData, setChecklistData] = useLocalStorage('checklist-data', {});
  const currentMonth = getCurrentMonth(startDate);
  const [activeMonth, setActiveMonth] = useState(currentMonth);

  const monthData = monthlyChecklists?.[activeMonth] || null;
  const items = monthData?.items || [];

  function toggleItem(id) {
    setChecklistData(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  const completedCount = items.filter(item => checklistData[item.id]).length;
  const totalCount = items.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Group by category
  const grouped = {};
  items.forEach(item => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });

  const categoryLabels = {
    dsa: 'DSA',
    project: 'Projects',
    cs: 'CS Fundamentals',
    interview: 'Interviews',
    selftest: 'Self Tests',
    job: 'Job Hunt',
    health: 'Health',
    learning: 'Learning',
    reading: 'Reading',
    review: 'Review',
    work: 'Work',
    fitness: 'Fitness',
    mindset: 'Mindset',
    custom: 'Custom',
    practice: 'Practice',
    current_affairs: 'Current Affairs',
    writing: 'Writing',
    networking: 'Networking',
    marketing: 'Marketing',
    break: 'Break',
    sleep: 'Sleep',
  };

  return (
    <div className="min-h-screen">
      <Header title="Monthly Checklists" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        {/* Month Tabs */}
        <div className="flex items-center gap-2">
          {MONTH_TABS.map(m => (
            <button
              key={m}
              onClick={() => setActiveMonth(m)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeMonth === m
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                : 'bg-surface-800/60 text-surface-400 hover:text-surface-200 hover:bg-surface-800'
                }`}
            >
              Month {m}
              {m === currentMonth && <span className="ml-1.5 text-xs opacity-75">(current)</span>}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-12 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-surface-800/60 flex items-center justify-center mb-4">
              <ListChecks className="w-8 h-8 text-surface-600" />
            </div>
            <h3 className="text-lg font-semibold text-surface-300">No milestones yet</h3>
            <p className="text-sm text-surface-500 mt-2 max-w-sm mx-auto">
              Monthly milestones will appear here once configured. Go to <strong className="text-primary-400">Settings</strong> to set up your monthly checklists.
            </p>
          </div>
        ) : (
          <>
            {/* Month Header & Progress */}
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-surface-50">{monthData?.title || `Month ${activeMonth}`}</h2>
                  <p className="text-sm text-surface-400 mt-1">{completedCount} of {totalCount} goals completed</p>
                </div>
                <div className="flex items-center gap-2">
                  {pct === 100 ? (
                    <Trophy className="w-8 h-8 text-amber-400" />
                  ) : (
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="5" className="text-surface-800" />
                        <circle
                          cx="32" cy="32" r="26" fill="none" strokeWidth="5"
                          strokeDasharray={`${2 * Math.PI * 26}`}
                          strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct / 100)}`}
                          strokeLinecap="round"
                          className="text-primary-500 transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-surface-50">{pct}%</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="w-full h-2 bg-surface-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-gradient-to-r from-primary-500 to-accent-500'
                    }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {/* Checklist by Category */}
            <div className="space-y-4">
              {Object.entries(grouped).map(([category, catItems]) => {
                const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.review;
                const catCompleted = catItems.filter(item => checklistData[item.id]).length;
                return (
                  <div key={category} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-surface-300 flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${colors.bg.replace('/20', '')}`} />
                        {categoryLabels[category] || category}
                      </h3>
                      <span className="text-xs text-surface-500">{catCompleted}/{catItems.length}</span>
                    </div>
                    <div className="space-y-1.5">
                      {catItems.map(item => {
                        const checked = !!checklistData[item.id];
                        return (
                          <button
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 ${checked ? 'bg-surface-800/30' : 'bg-surface-800/60 hover:bg-surface-800/80'
                              }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="w-5 h-5 text-accent-400 shrink-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-surface-500 shrink-0" />
                            )}
                            <span className={`text-sm ${checked ? 'text-surface-500 line-through' : 'text-surface-200'}`}>
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
