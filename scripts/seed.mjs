/**
 * Seed Script — Populates a test user + all app data for visualization.
 *
 * Run from project root:
 *   node scripts/seed.mjs
 *
 * Creates:
 * - Test user in Supabase (testuser@recurse.app / Test@12345)
 * - All localStorage-equivalent data printed as JSON to paste in browser console
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qjuelvcalfihpqkchhht.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqdWVsdmNhbGZpaHBxa2NoaGh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjE2OTk2NCwiZXhwIjoyMDg3NzQ1OTY0fQ.-M1p5pDB1of042bB7qHeg3v8SbZgxazpb7auB6OOs_8';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── Date helpers ───
function daysAgo(n) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
const TODAY = daysAgo(0);

// ─── 1. Create Test User ───
async function createTestUser() {
  const email = 'testuser@recurse.app';
  const password = 'Test@12345';

  // Check if already exists
  const { data: existing } = await supabase.auth.admin.listUsers();
  const found = existing?.users?.find(u => u.email === email);
  if (found) {
    console.log(`✅ Test user already exists: ${email} (ID: ${found.id})`);
    return found;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: 'TestUser' },
  });

  if (error) {
    console.error('❌ Failed to create test user:', error.message);
    return null;
  }

  console.log(`✅ Test user created: ${email} / ${password} (ID: ${data.user.id})`);
  return data.user;
}

// ─── 2. Generate Seed Data ───
function generateSeedData() {
  const data = {};

  // --- User Profile ---
  data['user-profile'] = {
    name: 'TestUser',
    role: 'student',
    goal: 'Clear UPSC Prelims in first attempt',
    discipline: 4,
    experience: 'intermediate',
  };

  // --- Onboarding / Role ---
  data['onboarding-complete'] = 'true';
  data['auth-skipped'] = 'true';
  data['user-role'] = 'student';
  data['enabled-modules'] = JSON.stringify(['dashboard', 'daily', 'focus', 'habits', 'checklist', 'time', 'projects', 'body', 'analytics', 'review', 'dopamine', 'profile', 'settings']);
  data['saved-track'] = JSON.stringify({ roleId: 'student', subGoalId: 'civil_services', trackId: 'prelims_focus' });

  // --- Config: Daily Schedule (student/UPSC style) ---
  data['config-daily-schedule'] = [
    { time: '05:00-06:00', label: 'Current Affairs & News', category: 'current_affairs', duration: 60 },
    { time: '06:00-06:30', label: 'Exercise & Yoga', category: 'health', duration: 30 },
    { time: '07:00-09:00', label: 'History & Polity', category: 'learning', duration: 120 },
    { time: '09:30-11:30', label: 'Geography & Economy', category: 'learning', duration: 120 },
    { time: '12:00-13:00', label: 'Practice MCQs', category: 'practice', duration: 60 },
    { time: '14:00-16:00', label: 'Science & Tech + Environment', category: 'learning', duration: 120 },
    { time: '16:30-17:30', label: 'Answer Writing Practice', category: 'writing', duration: 60 },
    { time: '18:00-19:00', label: 'Revision & Notes', category: 'review', duration: 60 },
    { time: '20:00-21:00', label: 'CSAT / Reading', category: 'reading', duration: 60 },
  ];

  // --- Config: Daily Checklist ---
  data['config-daily-checklist'] = [
    { id: 'current_affairs', label: 'Read newspaper & make notes', category: 'current_affairs' },
    { id: 'polity_study', label: 'Study Polity (Laxmikanth)', category: 'learning' },
    { id: 'history_study', label: 'History revision', category: 'learning' },
    { id: 'mcq_practice', label: 'Solve 50 MCQs', category: 'practice' },
    { id: 'answer_writing', label: 'Write 2 answers (200 words)', category: 'writing' },
    { id: 'revision', label: 'Review yesterday\'s notes', category: 'review' },
    { id: 'exercise', label: 'Morning exercise', category: 'health' },
  ];

  // --- Config: Other ---
  data['config-start-date'] = daysAgo(30);
  data['config-total-days'] = 90;
  data['config-weekly-target'] = 50;
  data['config-weekly-dsa-topics'] = [];
  data['config-dsa-topic-options'] = [];
  data['config-projects'] = [
    { id: 'proj-1', name: 'UPSC Notes App', week: '3-4', month: 1, stack: ['React', 'Supabase'], targetHours: 15, features: ['Note taking', 'Topic tagging', 'Revision reminders'] },
  ];
  data['config-monthly-checklists'] = {
    1: {
      title: 'Month 1: Foundation Building',
      items: [
        { id: 'm1-polity', label: 'Complete Indian Polity (Laxmikanth)', category: 'learning' },
        { id: 'm1-history', label: 'Complete Ancient & Medieval History', category: 'learning' },
        { id: 'm1-geography', label: 'Physical Geography done', category: 'learning' },
        { id: 'm1-mcq', label: '1000 MCQs solved', category: 'practice' },
        { id: 'm1-writing', label: '20 answer writing practice', category: 'writing' },
        { id: 'm1-current', label: 'Daily CA notes for 30 days', category: 'current_affairs' },
      ]
    },
    2: {
      title: 'Month 2: Deep Dive',
      items: [
        { id: 'm2-economy', label: 'Indian Economy (Ramesh Singh)', category: 'learning' },
        { id: 'm2-modern', label: 'Modern History complete', category: 'learning' },
        { id: 'm2-env', label: 'Environment & Ecology done', category: 'learning' },
        { id: 'm2-test', label: '5 full-length mock tests', category: 'practice' },
        { id: 'm2-csat', label: 'CSAT practice daily', category: 'practice' },
      ]
    },
    3: {
      title: 'Month 3: Revision & Mocks',
      items: [
        { id: 'm3-revision', label: 'Full syllabus revision', category: 'review' },
        { id: 'm3-mocks', label: '10 mock tests with analysis', category: 'practice' },
        { id: 'm3-weak', label: 'Weak area strengthening', category: 'learning' },
        { id: 'm3-current', label: '3-month CA consolidation', category: 'current_affairs' },
      ]
    }
  };
  data['config-cs-focus'] = { 1: 'Indian Polity & Constitution', 2: 'Economy & Geography', 3: 'Full Revision' };
  data['config-reading'] = { 1: 'Indian Polity - Laxmikanth', 2: 'Indian Economy - Ramesh Singh', 3: 'Previous Year Papers' };

  // --- Daily Logs (last 14 days) ---
  const dailyLogs = {};
  for (let i = 0; i < 14; i++) {
    const date = daysAgo(i);
    const mood = [3, 4, 5, 4, 3, 5, 4, 3, 4, 5, 4, 3, 5, 4][i];
    const checklist = {};
    const items = ['current_affairs', 'polity_study', 'history_study', 'mcq_practice', 'answer_writing', 'revision', 'exercise'];
    items.forEach(id => {
      checklist[id] = Math.random() > (i < 3 ? 0.15 : 0.3); // Recent days more complete
    });
    dailyLogs[date] = {
      mood,
      checklist,
      notes: { current_affairs: i === 0 ? 'Good focus on budget analysis today' : '' },
      reflection: i % 3 === 0 ? 'Productive day, need to improve answer writing speed' : '',
    };
  }
  data['daily-logs'] = dailyLogs;

  // --- Focus Sessions (last 10 days, 2-4 sessions per day) ---
  const focusSessions = [];
  for (let i = 0; i < 10; i++) {
    const date = daysAgo(i);
    const sessionsPerDay = 2 + Math.floor(Math.random() * 3);
    const tags = ['Learning', 'Current Affairs', 'Practice', 'Writing', 'Reading'];
    for (let s = 0; s < sessionsPerDay; s++) {
      focusSessions.push({
        id: Date.now() - i * 100000 - s * 1000,
        date,
        tag: tags[s % tags.length],
        duration: [25, 50, 50, 90, 25][s % 5],
        distractions: Math.floor(Math.random() * 3),
        flowState: Math.random() > 0.6,
        focusScore: 60 + Math.floor(Math.random() * 35),
        startHour: [6, 8, 10, 14, 16][s % 5],
      });
    }
  }
  data['focus-sessions'] = focusSessions;

  // --- Habits ---
  data['habits'] = [
    { id: 'wake-5am', label: 'Wake up at 5 AM', weight: 2, active: true, category: 'health' },
    { id: 'newspaper', label: 'Read newspaper', weight: 2, active: true, category: 'current_affairs' },
    { id: 'exercise-30', label: '30 min exercise', weight: 1, active: true, category: 'health' },
    { id: 'no-social', label: 'No social media before 8 PM', weight: 2, active: true, category: 'mindset' },
    { id: 'water-3l', label: 'Drink 3L water', weight: 1, active: true, category: 'health' },
    { id: 'revision-night', label: 'Night revision (30 min)', weight: 1, active: true, category: 'review' },
    { id: 'mcq-50', label: 'Solve 50 MCQs daily', weight: 2, active: true, category: 'practice' },
  ];

  // --- Habit Completions (last 14 days) ---
  const habitCompletions = {};
  const habitIds = ['wake-5am', 'newspaper', 'exercise-30', 'no-social', 'water-3l', 'revision-night', 'mcq-50'];
  for (let i = 0; i < 14; i++) {
    const date = daysAgo(i);
    habitIds.forEach(hid => {
      const key = `${hid}-${date}`;
      habitCompletions[key] = { completed: Math.random() > (i < 3 ? 0.2 : 0.35), time: `${8 + Math.floor(Math.random() * 10)}:00` };
    });
  }
  data['habit-completions'] = habitCompletions;

  // --- Body Metrics (last 10 days) ---
  const bodyMetrics = [];
  for (let i = 0; i < 10; i++) {
    bodyMetrics.push({
      date: daysAgo(i),
      weight: 72 - i * 0.1,
      sleepHours: 6.5 + Math.random() * 1.5,
      waterMl: 1800 + Math.floor(Math.random() * 800),
      steps: 3000 + Math.floor(Math.random() * 7000),
      calories: 1800 + Math.floor(Math.random() * 400),
      soreness: Math.floor(Math.random() * 3),
      energy: 3 + Math.floor(Math.random() * 3),
    });
  }
  data['body-metrics'] = bodyMetrics;

  // --- Dopamine Logs (last 7 days) ---
  const dopamineLogs = [];
  for (let i = 0; i < 7; i++) {
    const date = daysAgo(i);
    if (Math.random() > 0.3) {
      dopamineLogs.push({ id: Date.now() - i * 10000, date, type: 'screen', amount: 1 + Math.floor(Math.random() * 3), note: 'Phone usage' });
    }
    if (Math.random() > 0.5) {
      dopamineLogs.push({ id: Date.now() - i * 10000 - 1, date, type: 'social_media', amount: 10 + Math.floor(Math.random() * 30), note: 'Instagram scroll' });
    }
  }
  data['dopamine-logs'] = dopamineLogs;

  // --- Time Data (4 weeks) ---
  const timeData = [];
  for (let w = 1; w <= 4; w++) {
    timeData.push({
      week: w,
      current_affairs: 5 + Math.floor(Math.random() * 4),
      learning: 18 + Math.floor(Math.random() * 8),
      practice: 6 + Math.floor(Math.random() * 4),
      writing: 4 + Math.floor(Math.random() * 3),
      reading: 4 + Math.floor(Math.random() * 3),
      review: 3 + Math.floor(Math.random() * 3),
      health: 3 + Math.floor(Math.random() * 2),
      notes: [`Great week, polity done`, `Struggled with economy`, `Best week so far!`, `Need more mock tests`][w - 1],
    });
  }
  data['time-data'] = timeData;

  // --- Weekly Reviews ---
  data['weekly-reviews'] = [
    {
      week: 1, keyMetric1: 42, keyMetric2: 2, totalHours: 48,
      topAchievement: 'Finished Laxmikanth Part 1',
      wentWell: 'Consistent wake-up at 5 AM. Good focus during morning sessions. CA notes are solid.',
      toImprove: 'Answer writing speed needs work. Getting distracted in afternoon sessions.',
      nextWeekPlan: 'Complete Ancient History. Start mock tests. Improve writing to 3 answers/day.',
    },
    {
      week: 2, keyMetric1: 55, keyMetric2: 3, totalHours: 52,
      topAchievement: 'First full mock test — scored 78/200',
      wentWell: 'Better time management. Economy concepts clicking. Social media reduced.',
      toImprove: 'Mock test score is low. Need to revise polity more. CSAT math weak.',
      nextWeekPlan: 'Focus on Geography. Take 2 more mocks. Start CSAT practice.',
    },
    {
      week: 3, keyMetric1: 61, keyMetric2: 4, totalHours: 55,
      topAchievement: 'Mock test score improved to 102/200',
      wentWell: 'Geography done. Revision system working well. Habit streak going strong.',
      toImprove: 'Environment section still weak. Night revision inconsistent.',
      nextWeekPlan: 'Complete Environment. Consolidate 3-week CA notes. 3 more mocks.',
    },
  ];

  // --- DSA Problems (empty for student, but a few for completeness) ---
  data['dsa-problems'] = [];

  // --- Project Data ---
  data['project-data'] = {
    'proj-1': {
      status: 'in-progress',
      hoursSpent: 8,
      features: [true, false, false],
      notes: 'Basic note-taking working. Need to add topic tagging.',
    },
  };

  // --- Checklist Data (month 1 partial completion) ---
  data['checklist-data'] = {
    'm1-polity': true,
    'm1-history': true,
    'm1-geography': false,
    'm1-mcq': true,
    'm1-writing': false,
    'm1-current': true,
  };

  // --- User Milestones ---
  data['user-milestones'] = [
    { day: 7, label: 'Complete Indian Polity basics', completed: true },
    { day: 14, label: 'First mock test taken', completed: true },
    { day: 21, label: 'Geography foundation done', completed: true },
    { day: 30, label: 'Month 1 revision complete', completed: false },
    { day: 45, label: 'Half syllabus covered', completed: false },
    { day: 60, label: '5 mock tests done', completed: false },
    { day: 90, label: 'Full syllabus + 10 mocks', completed: false },
  ];

  // --- AI metadata ---
  data['ai-daily-tip'] = 'Focus on answer writing today — practice structuring your answers with introduction, body, and conclusion. Limit each answer to 150 words in 7 minutes.';
  data['ai-weekly-focus'] = 'Indian Geography & Environment — focus on map-based questions and linking current affairs to geography concepts.';
  data['ai-intensity-label'] = 'Disciplined Warrior';
  data['ai-generated'] = 'true';

  return data;
}

// ─── Main ───
async function main() {
  console.log('\n🌱 RECURSE SEED SCRIPT\n');

  // Step 1: Create test user
  const user = await createTestUser();
  if (!user) {
    console.log('⚠️  Test user creation failed, but continuing with data generation...\n');
  }

  // Step 2: Generate data
  const seedData = generateSeedData();

  // Step 3: Output as pasteable browser console commands
  console.log('\n📋 PASTE THIS IN YOUR BROWSER CONSOLE (F12 → Console):\n');
  console.log('// ═══════ RECURSE SEED DATA ═══════');

  for (const [key, value] of Object.entries(seedData)) {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    console.log(`localStorage.setItem('${key}', ${JSON.stringify(serialized)});`);
  }

  console.log(`\n// Reload the page to see all data`);
  console.log(`window.location.reload();`);
  console.log('\n// ═══════════════════════════════════\n');

  console.log('✅ Done! Copy the output above and paste it in your browser console.');
  console.log('   Test user: testuser@recurse.app / Test@12345\n');
}

main().catch(console.error);
