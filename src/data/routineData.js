// ============================================
// ROLE-BASED MODULE SYSTEM
// The entire app adapts based on the user's role
// ============================================

// All available modules in the system
export const ALL_MODULES = {
  // Universal (available to everyone)
  dashboard: { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'LayoutDashboard', group: 'core', universal: true },
  daily: { id: 'daily', label: 'Daily Tracker', path: '/daily', icon: 'CalendarCheck', group: 'core', universal: true },
  analytics: { id: 'analytics', label: 'Analytics', path: '/analytics', icon: 'BarChart3', group: 'core', universal: true },
  habits: { id: 'habits', label: 'Habits', path: '/habits', icon: 'CheckSquare', group: 'systems', universal: true },
  body: { id: 'body', label: 'Body & Health', path: '/body', icon: 'Heart', group: 'systems', universal: true },
  focus: { id: 'focus', label: 'Focus Timer', path: '/focus', icon: 'Timer', group: 'productivity', universal: true },
  dopamine: { id: 'dopamine', label: 'Dopamine Control', path: '/dopamine', icon: 'AlertTriangle', group: 'systems', universal: true },
  time: { id: 'time', label: 'Time Log', path: '/time', icon: 'Clock', group: 'productivity', universal: true },
  review: { id: 'review', label: 'Weekly Review', path: '/review', icon: 'BookOpen', group: 'review', universal: true },
  profile: { id: 'profile', label: 'Profile', path: '/profile', icon: 'User', group: 'settings', universal: true },
  settings: { id: 'settings', label: 'Settings', path: '/settings', icon: 'Settings', group: 'settings', universal: true },

  // Role-specific
  dsa: { id: 'dsa', label: 'DSA Tracker', path: '/dsa', icon: 'Code2', group: 'skill', universal: false },
  projects: { id: 'projects', label: 'Projects', path: '/projects', icon: 'FolderKanban', group: 'skill', universal: false },
  checklists: { id: 'checklists', label: 'Milestones', path: '/checklists', icon: 'ListChecks', group: 'review', universal: false },
  learning: { id: 'learning', label: 'Learning', path: '/learning', icon: 'GraduationCap', group: 'skill', universal: false },
  skills: { id: 'skills', label: 'Skill Tracker', path: '/skills', icon: 'Target', group: 'skill', universal: false },
};

// ============================================
// ROLE DEFINITIONS
// Each role defines which modules are active,
// what stats to track, and default checklist items
// ============================================
export const ROLES = {
  developer: {
    id: 'developer',
    label: 'Developer',
    icon: 'Code2',
    description: 'Software engineer preparing for jobs, building projects, or leveling up',
    color: 'from-blue-500 to-indigo-600',
    modules: ['dsa', 'projects', 'checklists', 'learning'],
    defaultChecklist: [
      { id: 'code', label: 'Coding Practice', category: 'dsa' },
      { id: 'build', label: 'Build / Ship', category: 'project' },
      { id: 'learn', label: 'Learn CS / Tech', category: 'cs' },
      { id: 'interview', label: 'Interview Prep', category: 'interview' },
      { id: 'read', label: 'Technical Reading', category: 'reading' },
      { id: 'review', label: 'Daily Review', category: 'review' },
    ],
    defaultSchedule: [
      { time: '7:00 - 8:00', label: 'Morning Workout', category: 'health', duration: 60 },
      { time: '8:00 - 10:00', label: 'Coding Practice', category: 'dsa', duration: 120 },
      { time: '10:15 - 1:15', label: 'Build Project', category: 'project', duration: 180 },
      { time: '2:00 - 4:00', label: 'CS Fundamentals', category: 'cs', duration: 120 },
      { time: '4:00 - 6:00', label: 'Interview Prep', category: 'interview', duration: 120 },
      { time: '7:00 - 8:30', label: 'Technical Reading', category: 'reading', duration: 90 },
    ],
    statCards: [
      { key: 'dsa', label: 'Problems Solved', source: 'dsa-problems', countFn: 'solved' },
      { key: 'projects', label: 'Projects Done', source: 'project-data', countFn: 'projects' },
      { key: 'focus', label: 'Focus Hours', source: 'focus-sessions', countFn: 'focusHours' },
      { key: 'streak', label: 'Days Logged', source: 'daily-logs', countFn: 'daysLogged' },
    ],
  },

  student: {
    id: 'student',
    label: 'Student',
    icon: 'GraduationCap',
    description: 'College/school student optimizing study habits and academic performance',
    color: 'from-purple-500 to-violet-600',
    modules: ['learning', 'checklists'],
    defaultChecklist: [
      { id: 'study', label: 'Study / Lectures', category: 'learning' },
      { id: 'homework', label: 'Assignments', category: 'project' },
      { id: 'revision', label: 'Revision', category: 'learning' },
      { id: 'reading', label: 'Reading', category: 'reading' },
      { id: 'exercise', label: 'Exercise', category: 'health' },
      { id: 'review', label: 'Daily Review', category: 'review' },
    ],
    defaultSchedule: [
      { time: '6:30 - 7:30', label: 'Exercise', category: 'health', duration: 60 },
      { time: '8:00 - 12:00', label: 'Study / Lectures', category: 'learning', duration: 240 },
      { time: '13:00 - 15:00', label: 'Assignments', category: 'project', duration: 120 },
      { time: '16:00 - 18:00', label: 'Revision', category: 'learning', duration: 120 },
      { time: '20:00 - 21:00', label: 'Reading', category: 'reading', duration: 60 },
    ],
    statCards: [
      { key: 'study', label: 'Study Hours', source: 'focus-sessions', countFn: 'focusHours' },
      { key: 'habits', label: 'Habit Score', source: 'habit-completions', countFn: 'habitScore' },
      { key: 'focus', label: 'Focus Score', source: 'focus-sessions', countFn: 'avgFocus' },
      { key: 'streak', label: 'Days Logged', source: 'daily-logs', countFn: 'daysLogged' },
    ],
  },

  athlete: {
    id: 'athlete',
    label: 'Athlete / Fitness',
    icon: 'Dumbbell',
    description: 'Anyone focused on physical transformation, sports performance, or discipline',
    color: 'from-emerald-500 to-teal-600',
    modules: ['skills'],
    defaultChecklist: [
      { id: 'train', label: 'Training Session', category: 'fitness' },
      { id: 'nutrition', label: 'Hit Macro Targets', category: 'health' },
      { id: 'cardio', label: 'Cardio / Steps', category: 'fitness' },
      { id: 'water', label: 'Hydration Goal', category: 'health' },
      { id: 'sleep', label: '8 Hours Sleep', category: 'sleep' },
      { id: 'track', label: 'Log Body Metrics', category: 'health' },
    ],
    defaultSchedule: [
      { time: '6:00 - 7:30', label: 'Training', category: 'fitness', duration: 90 },
      { time: '7:30 - 8:00', label: 'Meal Prep', category: 'health', duration: 30 },
      { time: '12:00 - 12:30', label: 'Cardio', category: 'fitness', duration: 30 },
      { time: '17:00 - 17:30', label: 'Mobility / Stretching', category: 'fitness', duration: 30 },
      { time: '21:00 - 21:15', label: 'Daily Review', category: 'review', duration: 15 },
    ],
    statCards: [
      { key: 'body', label: 'Recovery Score', source: 'body-metrics', countFn: 'recovery' },
      { key: 'habits', label: 'Habit Score', source: 'habit-completions', countFn: 'habitScore' },
      { key: 'streak', label: 'Training Streak', source: 'daily-logs', countFn: 'daysLogged' },
      { key: 'dopamine', label: 'Clean Score', source: 'dopamine-logs', countFn: 'cleanScore' },
    ],
  },

  founder: {
    id: 'founder',
    label: 'Founder / Builder',
    icon: 'Rocket',
    description: 'Entrepreneur, indie hacker, or anyone building a business or product',
    color: 'from-amber-500 to-orange-600',
    modules: ['projects', 'skills'],
    defaultChecklist: [
      { id: 'build', label: 'Build Product', category: 'project' },
      { id: 'users', label: 'Talk to Users', category: 'work' },
      { id: 'marketing', label: 'Marketing / Content', category: 'work' },
      { id: 'learn', label: 'Learn Something', category: 'learning' },
      { id: 'health', label: 'Exercise', category: 'health' },
      { id: 'review', label: 'Daily Review', category: 'review' },
    ],
    defaultSchedule: [
      { time: '7:00 - 7:30', label: 'Exercise', category: 'health', duration: 30 },
      { time: '8:00 - 12:00', label: 'Deep Work — Build', category: 'project', duration: 240 },
      { time: '13:00 - 15:00', label: 'User Calls / Sales', category: 'work', duration: 120 },
      { time: '15:00 - 17:00', label: 'Marketing & Content', category: 'work', duration: 120 },
      { time: '17:00 - 18:00', label: 'Learning', category: 'learning', duration: 60 },
    ],
    statCards: [
      { key: 'projects', label: 'Ships', source: 'project-data', countFn: 'projects' },
      { key: 'focus', label: 'Deep Work Hrs', source: 'focus-sessions', countFn: 'focusHours' },
      { key: 'habits', label: 'Discipline', source: 'habit-completions', countFn: 'habitScore' },
      { key: 'streak', label: 'Days Logged', source: 'daily-logs', countFn: 'daysLogged' },
    ],
  },

  creative: {
    id: 'creative',
    label: 'Creative / Artist',
    icon: 'Palette',
    description: 'Designer, writer, musician, or any creative professional',
    color: 'from-pink-500 to-rose-600',
    modules: ['projects', 'skills'],
    defaultChecklist: [
      { id: 'create', label: 'Create / Practice', category: 'project' },
      { id: 'learn', label: 'Study Craft', category: 'learning' },
      { id: 'publish', label: 'Publish / Share', category: 'work' },
      { id: 'consume', label: 'Consume Inspiration', category: 'reading' },
      { id: 'health', label: 'Exercise', category: 'health' },
      { id: 'review', label: 'Daily Review', category: 'review' },
    ],
    defaultSchedule: [
      { time: '7:00 - 7:30', label: 'Morning Routine', category: 'health', duration: 30 },
      { time: '8:00 - 12:00', label: 'Create / Practice', category: 'project', duration: 240 },
      { time: '13:00 - 14:30', label: 'Study Craft', category: 'learning', duration: 90 },
      { time: '15:00 - 16:00', label: 'Publish / Share', category: 'work', duration: 60 },
      { time: '20:00 - 21:00', label: 'Inspiration', category: 'reading', duration: 60 },
    ],
    statCards: [
      { key: 'projects', label: 'Works Created', source: 'project-data', countFn: 'projects' },
      { key: 'focus', label: 'Creative Hours', source: 'focus-sessions', countFn: 'focusHours' },
      { key: 'habits', label: 'Consistency', source: 'habit-completions', countFn: 'habitScore' },
      { key: 'streak', label: 'Days Logged', source: 'daily-logs', countFn: 'daysLogged' },
    ],
  },

  general: {
    id: 'general',
    label: 'Life Optimizer',
    icon: 'Zap',
    description: 'Anyone who wants to live by a system — track habits, health, focus, and growth',
    color: 'from-surface-500 to-surface-600',
    modules: ['skills'],
    defaultChecklist: [
      { id: 'priority1', label: 'Priority #1', category: 'work' },
      { id: 'priority2', label: 'Priority #2', category: 'work' },
      { id: 'priority3', label: 'Priority #3', category: 'work' },
      { id: 'exercise', label: 'Exercise', category: 'health' },
      { id: 'learn', label: 'Learn Something', category: 'learning' },
      { id: 'review', label: 'Daily Review', category: 'review' },
    ],
    defaultSchedule: [],
    statCards: [
      { key: 'habits', label: 'Habit Score', source: 'habit-completions', countFn: 'habitScore' },
      { key: 'focus', label: 'Focus Hours', source: 'focus-sessions', countFn: 'focusHours' },
      { key: 'body', label: 'Recovery', source: 'body-metrics', countFn: 'recovery' },
      { key: 'streak', label: 'Days Logged', source: 'daily-logs', countFn: 'daysLogged' },
    ],
  },
};

// ============================================
// HELPER: Get active modules for a role
// ============================================
export function getActiveModules(roleId, customModules = []) {
  const role = ROLES[roleId] || ROLES.general;
  const universalModules = Object.values(ALL_MODULES).filter(m => m.universal).map(m => m.id);
  const roleModules = role.modules || [];
  const all = [...new Set([...universalModules, ...roleModules, ...customModules])];
  return all.map(id => ALL_MODULES[id]).filter(Boolean);
}

// ============================================
// DEFAULTS (empty — user configures everything)
// ============================================
export const START_DATE = new Date().toISOString().slice(0, 10);
export const DAILY_SCHEDULE = [];
export const DAILY_CHECKLIST_ITEMS = [];
export const WEEKLY_DSA_TOPICS = [];
export const DSA_DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];
export const DSA_TOPIC_OPTIONS = [
  'Arrays', 'Strings', 'Hash Maps', 'Two Pointers', 'Sliding Window',
  'Stacks', 'Queues', 'Linked Lists', 'Trees', 'Binary Search',
  'Graphs', 'Dynamic Programming', 'Backtracking', 'Greedy',
  'Sorting', 'Heap', 'Trie', 'Bit Manipulation', 'Math', 'Other',
];
export const PROJECTS = [];
export const MONTHLY_CHECKLISTS = {};
export const CS_FOCUS_BY_MONTH = {};
export const READING_BY_MONTH = {};

export const CATEGORY_COLORS = {
  health: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
  dsa: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
  project: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
  learning: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  cs: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  interview: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
  reading: { bg: 'bg-indigo-500/20', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  review: { bg: 'bg-teal-500/20', text: 'text-teal-400', border: 'border-teal-500/30' },
  break: { bg: 'bg-surface-500/20', text: 'text-surface-400', border: 'border-surface-500/30' },
  sleep: { bg: 'bg-surface-500/20', text: 'text-surface-400', border: 'border-surface-500/30' },
  work: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
  fitness: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  mindset: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
  custom: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
  practice: { bg: 'bg-sky-500/20', text: 'text-sky-400', border: 'border-sky-500/30' },
  current_affairs: { bg: 'bg-lime-500/20', text: 'text-lime-400', border: 'border-lime-500/30' },
  writing: { bg: 'bg-fuchsia-500/20', text: 'text-fuchsia-400', border: 'border-fuchsia-500/30' },
  networking: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
  marketing: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
};
