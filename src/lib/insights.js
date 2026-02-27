/**
 * Behavior Analysis Engine
 * Reads all user data and generates personalized insights, suggestions, and alerts.
 * No external API — pure client-side pattern recognition.
 */

// Insight severity levels
const SEVERITY = { info: 'info', success: 'success', warning: 'warning', critical: 'critical' };

/**
 * Analyze all user data and return a list of insights
 */
export function generateInsights(stores) {
  const insights = [];
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();

  // ============================================
  // 1. STREAK ANALYSIS
  // ============================================
  const dailyLogs = stores['daily-logs'] || {};
  const logDates = Object.keys(dailyLogs).sort();
  const totalDaysLogged = logDates.length;

  // Current streak
  let currentStreak = 0;
  const d = new Date();
  while (true) {
    const dateStr = d.toISOString().slice(0, 10);
    if (dailyLogs[dateStr]) {
      currentStreak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  if (currentStreak >= 7) {
    insights.push({
      type: 'streak',
      severity: SEVERITY.success,
      title: `${currentStreak}-day streak`,
      message: `You've logged ${currentStreak} days in a row. Consistency compounds.`,
      action: 'Keep it going — your discipline is building momentum.',
    });
  } else if (currentStreak === 0 && totalDaysLogged > 0) {
    insights.push({
      type: 'streak',
      severity: SEVERITY.warning,
      title: 'Streak broken',
      message: "You haven't logged today yet. Even a partial log counts.",
      action: 'Go to Daily Tracker and check off what you can.',
    });
  }

  // ============================================
  // 2. HABIT CONSISTENCY
  // ============================================
  const habits = (stores['habits'] || []).filter(h => h.active !== false);
  const habitCompletions = stores['habit-completions'] || {};

  if (habits.length > 0) {
    // Find weakest habit (lowest 7-day consistency)
    const habitStats = habits.map(h => {
      let done = 0;
      for (let i = 0; i < 7; i++) {
        const dd = new Date();
        dd.setDate(dd.getDate() - i);
        const key = `${h.id}-${dd.toISOString().slice(0, 10)}`;
        if (habitCompletions[key]?.completed) done++;
      }
      return { habit: h, consistency: Math.round((done / 7) * 100) };
    });

    const weakest = habitStats.sort((a, b) => a.consistency - b.consistency)[0];
    if (weakest && weakest.consistency < 50) {
      insights.push({
        type: 'habit',
        severity: SEVERITY.warning,
        title: `Struggling with "${weakest.habit.name}"`,
        message: `Only ${weakest.consistency}% consistency this week. Consider making it easier or changing the trigger.`,
        action: 'Try reducing the difficulty or pairing it with an existing habit.',
      });
    }

    const strongest = habitStats.sort((a, b) => b.consistency - a.consistency)[0];
    if (strongest && strongest.consistency >= 85) {
      insights.push({
        type: 'habit',
        severity: SEVERITY.success,
        title: `"${strongest.habit.name}" is locked in`,
        message: `${strongest.consistency}% consistency — this habit is becoming automatic.`,
        action: 'Consider leveling it up or adding a new challenge.',
      });
    }
  }

  // ============================================
  // 3. FOCUS PATTERNS
  // ============================================
  const focusSessions = stores['focus-sessions'] || [];
  const todayFocus = focusSessions.filter(s => s.date === today);
  const todayFocusMin = todayFocus.reduce((s, f) => s + (f.duration || 0), 0);

  // 7-day focus average
  const last7Focus = [];
  for (let i = 0; i < 7; i++) {
    const dd = new Date();
    dd.setDate(dd.getDate() - i);
    const dateStr = dd.toISOString().slice(0, 10);
    const dayMin = focusSessions.filter(s => s.date === dateStr).reduce((s, f) => s + (f.duration || 0), 0);
    last7Focus.push(dayMin);
  }
  const avgFocusMin = last7Focus.length > 0 ? Math.round(last7Focus.reduce((a, b) => a + b, 0) / 7) : 0;

  if (avgFocusMin > 0 && todayFocusMin < avgFocusMin * 0.5) {
    insights.push({
      type: 'focus',
      severity: SEVERITY.info,
      title: 'Below your focus average',
      message: `You average ${Math.round(avgFocusMin / 60 * 10) / 10}h of focus daily. Today: ${Math.round(todayFocusMin / 60 * 10) / 10}h.`,
      action: 'Start a focus session to get back on track.',
    });
  }

  // Peak productive hour
  const hourBuckets = {};
  focusSessions.forEach(s => {
    if (s.startHour !== undefined) {
      hourBuckets[s.startHour] = (hourBuckets[s.startHour] || 0) + (s.duration || 0);
    }
  });
  const peakEntry = Object.entries(hourBuckets).sort((a, b) => b[1] - a[1])[0];
  if (peakEntry) {
    insights.push({
      type: 'focus',
      severity: SEVERITY.info,
      title: `Peak hour: ${peakEntry[0]}:00`,
      message: `You're most productive around ${peakEntry[0]}:00. Schedule deep work here.`,
      action: 'Block this time for your most important tasks.',
    });
  }

  // Distraction trend
  const recentDistractions = focusSessions.slice(-10).map(s => s.distractions || 0);
  const avgDistractions = recentDistractions.length > 0 ? recentDistractions.reduce((a, b) => a + b, 0) / recentDistractions.length : 0;
  if (avgDistractions > 3) {
    insights.push({
      type: 'focus',
      severity: SEVERITY.warning,
      title: 'High distraction rate',
      message: `Averaging ${avgDistractions.toFixed(1)} distractions per session.`,
      action: 'Try phone-free sessions, website blockers, or shorter focus blocks.',
    });
  }

  // ============================================
  // 4. BODY & RECOVERY
  // ============================================
  const bodyMetrics = stores['body-metrics'] || [];
  const todayBody = bodyMetrics.find(e => e.date === today);
  const recentBody = bodyMetrics.slice(-7);

  if (todayBody) {
    if (todayBody.sleepHours && todayBody.sleepHours < 6) {
      insights.push({
        type: 'body',
        severity: SEVERITY.critical,
        title: 'Sleep deficit detected',
        message: `Only ${todayBody.sleepHours}h of sleep. This impacts focus, recovery, and discipline.`,
        action: 'Prioritize sleep tonight. Consider a shorter work day.',
      });
    }
    if (todayBody.waterMl && todayBody.waterMl < 1500) {
      insights.push({
        type: 'body',
        severity: SEVERITY.info,
        title: 'Drink more water',
        message: `Only ${todayBody.waterMl}ml so far. Dehydration hurts cognitive performance.`,
        action: 'Aim for 2500ml+ today.',
      });
    }
  } else if (bodyMetrics.length > 0) {
    insights.push({
      type: 'body',
      severity: SEVERITY.info,
      title: "Log today's body metrics",
      message: 'Tracking body data helps correlate health with productivity.',
      action: 'Go to Body Tracker to log weight, sleep, and nutrition.',
    });
  }

  // Weight trend
  const weights = recentBody.filter(e => e.weight).map(e => Number(e.weight));
  if (weights.length >= 3) {
    const trend = weights[weights.length - 1] - weights[0];
    if (Math.abs(trend) > 1) {
      insights.push({
        type: 'body',
        severity: SEVERITY.info,
        title: `Weight ${trend > 0 ? 'up' : 'down'} ${Math.abs(trend).toFixed(1)}kg`,
        message: `Over the last ${weights.length} entries. ${trend > 0 ? 'Check if this aligns with your goals.' : 'Good progress if cutting.'}`,
        action: null,
      });
    }
  }

  // ============================================
  // 5. DOPAMINE RISK
  // ============================================
  const dopamineLogs = stores['dopamine-logs'] || [];
  const todayDopa = dopamineLogs.filter(l => l.date === today);
  const totalRisk = todayDopa.reduce((s, l) => {
    const amount = Number(l.amount) || 0;
    if (l.type === 'screen') return s + Math.min(30, amount * 5);
    if (l.type === 'social_media') return s + Math.min(25, amount * 0.5);
    if (l.type === 'alcohol') return s + Math.min(30, amount * 15);
    if (l.type === 'gaming') return s + Math.min(20, amount * 7);
    return s;
  }, 0);

  if (totalRisk > 40) {
    insights.push({
      type: 'dopamine',
      severity: SEVERITY.warning,
      title: 'Dopamine risk elevated',
      message: 'High stimulation today. This can tank tomorrow\'s motivation.',
      action: 'Do something boring for 20 minutes — walk, breathe, sit quietly.',
    });
  }

  // ============================================
  // 6. DSA PATTERNS (if user tracks DSA)
  // ============================================
  const dsaProblems = stores['dsa-problems'] || [];
  if (dsaProblems.length > 0) {
    // Weak topics
    const topicStats = {};
    dsaProblems.forEach(p => {
      if (!topicStats[p.topic]) topicStats[p.topic] = { total: 0, solved: 0, totalTime: 0 };
      topicStats[p.topic].total++;
      if (p.solved) topicStats[p.topic].solved++;
      topicStats[p.topic].totalTime += p.time_minutes || p.timeMinutes || 0;
    });

    const weakTopic = Object.entries(topicStats)
      .filter(([_, s]) => s.total >= 3)
      .sort((a, b) => (a[1].solved / a[1].total) - (b[1].solved / b[1].total))[0];

    if (weakTopic && (weakTopic[1].solved / weakTopic[1].total) < 0.6) {
      const [topic, stats] = weakTopic;
      insights.push({
        type: 'skill',
        severity: SEVERITY.warning,
        title: `Weak area: ${topic}`,
        message: `${stats.solved}/${stats.total} solved (${Math.round(stats.solved / stats.total * 100)}%). Average time: ${Math.round(stats.totalTime / stats.total)}min.`,
        action: `Focus on ${topic} fundamentals before attempting harder problems.`,
      });
    }

    // Speed analysis
    const recentSolved = dsaProblems.filter(p => p.solved).slice(-20);
    if (recentSolved.length >= 5) {
      const avgTime = recentSolved.reduce((s, p) => s + (p.time_minutes || p.timeMinutes || 0), 0) / recentSolved.length;
      if (avgTime > 50) {
        insights.push({
          type: 'skill',
          severity: SEVERITY.info,
          title: 'Speed improvement needed',
          message: `Averaging ${Math.round(avgTime)} min/problem. Target: <45 min for mediums.`,
          action: 'Practice time-boxing: set a 40min hard limit per problem.',
        });
      }
    }

    // Difficulty progression
    const last20 = dsaProblems.slice(-20);
    const easyCount = last20.filter(p => p.difficulty === 'Easy').length;
    const mediumCount = last20.filter(p => p.difficulty === 'Medium').length;
    const hardCount = last20.filter(p => p.difficulty === 'Hard').length;

    if (easyCount > mediumCount * 2 && dsaProblems.length > 20) {
      insights.push({
        type: 'skill',
        severity: SEVERITY.info,
        title: 'Ready to level up',
        message: `${easyCount} easy vs ${mediumCount} medium in recent problems. You might be in the comfort zone.`,
        action: 'Try more medium-difficulty problems to grow.',
      });
    }
  }

  // ============================================
  // 7. TIME-OF-DAY NUDGES
  // ============================================
  const hour = now.getHours();
  if (hour >= 22 && !todayBody) {
    insights.push({
      type: 'nudge',
      severity: SEVERITY.info,
      title: 'End-of-day check',
      message: "Before you sleep, log today's metrics and review your progress.",
      action: 'Quick: Daily Tracker + Body Tracker.',
    });
  }

  if (hour >= 6 && hour <= 9 && !dailyLogs[today]) {
    insights.push({
      type: 'nudge',
      severity: SEVERITY.info,
      title: 'Morning check-in',
      message: 'Start your day by reviewing your schedule and setting intentions.',
      action: 'Check your Daily Tracker to see today\'s tasks.',
    });
  }

  // ============================================
  // 8. CHEAT DAY DETECTION
  // ============================================
  const profile = JSON.parse(localStorage.getItem('user-profile') || '{}');
  const cheatDaysPerWeek = profile.cheatDaysPerWeek || 1;

  // Count recent low-activity days
  let lowDays = 0;
  for (let i = 0; i < 7; i++) {
    const dd = new Date();
    dd.setDate(dd.getDate() - i);
    const dateStr = dd.toISOString().slice(0, 10);
    const log = dailyLogs[dateStr];
    if (!log) {
      lowDays++;
    } else {
      const checked = Object.values(log.checklist || {}).filter(Boolean).length;
      if (checked <= 1) lowDays++;
    }
  }

  if (lowDays > cheatDaysPerWeek + 1) {
    insights.push({
      type: 'discipline',
      severity: SEVERITY.critical,
      title: 'Off-track alert',
      message: `${lowDays} low/no-activity days this week (target cheat days: ${cheatDaysPerWeek}).`,
      action: 'Even a 50% day is better than 0%. Do the minimum today.',
    });
  }

  return insights;
}

/**
 * Get a motivational message based on current state
 */
export function getMotivation(stores) {
  const dailyLogs = stores['daily-logs'] || {};
  const today = new Date().toISOString().slice(0, 10);
  const todayLog = dailyLogs[today];
  const totalDays = Object.keys(dailyLogs).length;

  if (!todayLog) {
    return "Start today's entry. Showing up is 90% of the battle.";
  }

  const checked = Object.values(todayLog?.checklist || {}).filter(Boolean).length;
  if (checked === 0) return 'Check off your first task. Momentum starts with one action.';
  if (checked <= 2) return 'Good start. Keep pushing through the resistance.';
  if (checked <= 4) return 'Solid progress. You are in the top 5% just by being consistent.';
  return 'Outstanding day. This is what discipline looks like.';
}
