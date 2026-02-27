import { useState, useMemo } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getCurrentWeek } from '../lib/utils';
import { Plus, ChevronDown, ChevronUp, Calendar, Trash2, Target, Zap, ClipboardList, Trophy, CheckCircle2 } from 'lucide-react';

function emptyReview(weekNum) {
  return {
    week: weekNum,
    keyMetric1: 0,
    keyMetric2: 0,
    totalHours: 0,
    topAchievement: '',
    wentWell: '',
    toImprove: '',
    nextWeekPlan: '',
  };
}

// Get appropriate metric labels based on user's role/schedule
function getMetricLabels(dailySchedule, profileData) {
  const categories = new Set((dailySchedule || []).map(b => b.category).filter(Boolean));
  const role = profileData?.role || '';

  // Adaptive metric labels based on what's in the user's schedule
  if (categories.has('dsa') || role === 'developer') {
    return {
      metric1: { label: 'Problems Solved', placeholder: '0' },
      metric2: { label: 'Mock Interviews', placeholder: '0' },
      achievement: { label: 'Key Milestone', placeholder: 'e.g. Completed graph problems' },
    };
  }
  if (categories.has('current_affairs') || role === 'student') {
    return {
      metric1: { label: 'Topics Covered', placeholder: '0' },
      metric2: { label: 'Practice Tests', placeholder: '0' },
      achievement: { label: 'Key Milestone', placeholder: 'e.g. Finished History syllabus' },
    };
  }
  if (categories.has('fitness') || role === 'athlete') {
    return {
      metric1: { label: 'Workouts Done', placeholder: '0' },
      metric2: { label: 'Recovery Score', placeholder: '0' },
      achievement: { label: 'Key Milestone', placeholder: 'e.g. New squat PR 100kg' },
    };
  }
  if (role === 'founder') {
    return {
      metric1: { label: 'Tasks Shipped', placeholder: '0' },
      metric2: { label: 'Users/Revenue', placeholder: '0' },
      achievement: { label: 'Key Milestone', placeholder: 'e.g. Launched beta to 50 users' },
    };
  }
  if (role === 'creative') {
    return {
      metric1: { label: 'Pieces Created', placeholder: '0' },
      metric2: { label: 'Published/Shared', placeholder: '0' },
      achievement: { label: 'Key Milestone', placeholder: 'e.g. Finished 3 illustrations' },
    };
  }
  // Universal fallback
  return {
    metric1: { label: 'Tasks Completed', placeholder: '0' },
    metric2: { label: 'Sessions Done', placeholder: '0' },
    achievement: { label: 'Key Achievement', placeholder: 'e.g. Major win this week' },
  };
}

export default function WeeklyReview() {
  const { startDate, dailySchedule } = useConfig();
  const [reviews, setReviews] = useLocalStorage('weekly-reviews', []);
  const currentWeek = getCurrentWeek(startDate);
  const [expanded, setExpanded] = useState(null);

  // Get user profile for role-aware labels
  const profileData = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user-profile') || '{}'); } catch { return {}; }
  }, []);

  const metrics = useMemo(() => getMetricLabels(dailySchedule, profileData), [dailySchedule, profileData]);

  function addReview() {
    const nextWeek = reviews.length > 0 ? Math.max(...reviews.map(r => r.week)) + 1 : currentWeek;
    setReviews(prev => [...prev, emptyReview(nextWeek)]);
    setExpanded(reviews.length);
  }

  function updateReview(index, updates) {
    setReviews(prev => prev.map((r, i) => i === index ? { ...r, ...updates } : r));
  }

  function removeReview(index) {
    setReviews(prev => prev.filter((_, i) => i !== index));
    if (expanded === index) setExpanded(null);
  }

  return (
    <div className="min-h-screen">
      <Header title="Weekly Review" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        {/* Add Review */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-surface-400">Document your weekly progress, reflect, and plan ahead.</p>
          </div>
          <button
            onClick={addReview}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> New Review
          </button>
        </div>

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-12 text-center">
            <Calendar className="w-12 h-12 text-surface-600 mx-auto mb-3" />
            <p className="text-surface-400 text-sm mb-1">No weekly reviews yet</p>
            <p className="text-surface-600 text-xs">Click "New Review" to reflect on your week</p>
          </div>
        ) : (
          <div className="space-y-4">
            {[...reviews].reverse().map((review, revIndex) => {
              const actualIndex = reviews.length - 1 - revIndex;
              const isExpanded = expanded === actualIndex;
              return (
                <div key={actualIndex} className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden hover:border-surface-600/50 transition-all duration-200">
                  {/* Header */}
                  <div
                    className="flex items-center justify-between p-5 cursor-pointer"
                    onClick={() => setExpanded(isExpanded ? null : actualIndex)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-500/15 flex items-center justify-center">
                        <span className="text-primary-300 font-bold text-sm">W{review.week}</span>
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-surface-50">Week {review.week} Review</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-surface-500">
                          <span>{review.keyMetric1 || review.dsaCount || 0} {metrics.metric1.label.toLowerCase()}</span>
                          <span>•</span>
                          <span>{review.totalHours || 0}h total</span>
                          {(review.topAchievement || review.projectMilestone) && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> milestone</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); removeReview(actualIndex); }}
                        className="p-1.5 text-surface-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-surface-400" /> : <ChevronDown className="w-5 h-5 text-surface-400" />}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 border-t border-surface-800/50 pt-4">
                      {/* Summary Stats */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="text-xs text-surface-500 mb-1 block">{metrics.metric1.label}</label>
                          <input
                            type="number"
                            value={review.keyMetric1 || review.dsaCount || ''}
                            onChange={e => updateReview(actualIndex, { keyMetric1: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                            placeholder={metrics.metric1.placeholder}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-surface-500 mb-1 block">{metrics.metric2.label}</label>
                          <input
                            type="number"
                            value={review.keyMetric2 || review.mockInterviews || ''}
                            onChange={e => updateReview(actualIndex, { keyMetric2: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                            placeholder={metrics.metric2.placeholder}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-surface-500 mb-1 block">Total Hours</label>
                          <input
                            type="number"
                            value={review.totalHours || ''}
                            onChange={e => updateReview(actualIndex, { totalHours: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                            placeholder="0"
                            step="0.5"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-surface-500 mb-1 block">{metrics.achievement.label}</label>
                          <input
                            type="text"
                            value={review.topAchievement || review.projectMilestone || ''}
                            onChange={e => updateReview(actualIndex, { topAchievement: e.target.value })}
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50"
                            placeholder={metrics.achievement.placeholder}
                          />
                        </div>
                      </div>

                      {/* Reflections */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs text-surface-500 mb-1.5 flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-green-400" /> What went well?</label>
                          <textarea
                            value={review.wentWell || ''}
                            onChange={e => updateReview(actualIndex, { wentWell: e.target.value })}
                            rows={3}
                            placeholder="Wins, breakthroughs, things you're proud of…"
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-surface-500 mb-1.5 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-amber-400" /> What to improve?</label>
                          <textarea
                            value={review.toImprove || ''}
                            onChange={e => updateReview(actualIndex, { toImprove: e.target.value })}
                            rows={3}
                            placeholder="Struggles, time sinks, things to fix…"
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-surface-500 mb-1.5 flex items-center gap-1.5"><ClipboardList className="w-3.5 h-3.5 text-blue-400" /> Next week's plan</label>
                          <textarea
                            value={review.nextWeekPlan || ''}
                            onChange={e => updateReview(actualIndex, { nextWeekPlan: e.target.value })}
                            rows={3}
                            placeholder="Goals, focus areas, specific targets…"
                            className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
