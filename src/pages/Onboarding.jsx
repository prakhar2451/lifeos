import { useState, useMemo, useCallback } from 'react';
import { useConfig } from '../context/ConfigContext';
import { ROLES, ALL_MODULES } from '../data/routineData';
import { getSubGoals, getTracks, getTrackConfig, saveTrack } from '../data/decisionTree';
import { generatePersonalizedConfig, isAIAvailable } from '../lib/aiEngine';
import {
  Rocket, ArrowRight, ArrowLeft, Check, Sparkles, Sun, Moon,
  Plus, X, Flame, Code2, GraduationCap, Dumbbell, Palette, Zap,
  Target, BookOpen, Briefcase, Activity, Heart, Shield,
  TrendingUp, PenTool, Video, Scale, Globe, CheckSquare, Cpu
} from 'lucide-react';

const ROLE_ICONS = { Code2, GraduationCap, Dumbbell, Rocket, Palette, Zap };
const SUBGOAL_ICONS = {
  Briefcase, BookOpen, Target, Scale, Cpu, TrendingUp, Globe,
  Dumbbell, Activity, Heart, Rocket, PenTool, Video, Palette,
  CheckSquare, Shield, School: GraduationCap, DollarSign: Zap,
  TrendingDown: Activity,
};

const STEPS = ['welcome', 'role', 'subGoal', 'track', 'deepAssess', 'schedule', 'modules', 'generating', 'launch'];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedSubGoal, setSelectedSubGoal] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepTime, setSleepTime] = useState('23:00');
  const [workHours, setWorkHours] = useState(8);
  const [totalDays, setTotalDays] = useState(90);
  const [customChecklist, setCustomChecklist] = useState([]);
  const [extraModules, setExtraModules] = useState([]);
  const [discipline, setDiscipline] = useState(3);
  const [goal, setGoal] = useState('');
  const [cheatDays, setCheatDays] = useState(1);
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [aiConfig, setAiConfig] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(null);

  const config = useConfig();
  const role = selectedRole ? ROLES[selectedRole] : null;
  const currentStep = STEPS[step];

  const subGoals = useMemo(() => selectedRole ? getSubGoals(selectedRole) : [], [selectedRole]);
  const tracks = useMemo(() => (selectedRole && selectedSubGoal) ? getTracks(selectedRole, selectedSubGoal) : [], [selectedRole, selectedSubGoal]);
  const trackConfig = useMemo(() => (selectedRole && selectedSubGoal && selectedTrack) ? getTrackConfig(selectedRole, selectedSubGoal, selectedTrack) : null, [selectedRole, selectedSubGoal, selectedTrack]);

  const goNext = () => setStep(s => Math.min(STEPS.length - 1, s + 1));
  const goBack = () => setStep(s => Math.max(0, s - 1));

  // Skip subGoal/track steps if decision tree has no data for this role
  const smartNext = (fromStep) => {
    if (fromStep === 'role' && subGoals.length === 0) {
      setStep(STEPS.indexOf('deepAssess'));
    } else if (fromStep === 'subGoal' && tracks.length <= 1) {
      if (tracks.length === 1) setSelectedTrack(tracks[0].id);
      setStep(STEPS.indexOf('deepAssess'));
    } else {
      goNext();
    }
  };

  // Skip AI — use the static template config directly
  const skipAIGeneration = useCallback(() => {
    const r = ROLES[selectedRole] || ROLES.general;
    const baseConfig = trackConfig || {};
    setAiConfig({
      schedule: baseConfig.schedule || r.defaultSchedule || [],
      checklist: baseConfig.checklist || r.defaultChecklist || [],
      milestones: baseConfig.milestones || [],
      resources: baseConfig.resources || [],
      dailyTip: '',
      weeklyFocus: '',
      intensityLabel: '',
      fallback: true,
      errorType: 'skipped',
    });
    setStep(STEPS.indexOf('launch'));
  }, [selectedRole, trackConfig]);

  // AI generation — called when moving from modules → generating step
  const triggerAIGeneration = useCallback(async () => {
    setIsGenerating(true);
    setGenError(null);
    setStep(STEPS.indexOf('generating'));

    const r = ROLES[selectedRole] || ROLES.general;
    const baseConfig = trackConfig;
    const subGoalObj = subGoals.find(s => s.id === selectedSubGoal);
    const trackObj = tracks.find(t => t.id === selectedTrack);

    const params = {
      role: selectedRole,
      subGoal: selectedSubGoal,
      track: selectedTrack,
      roleLabel: r.label,
      subGoalLabel: subGoalObj?.label || selectedSubGoal,
      trackLabel: trackObj?.label || selectedTrack,
      discipline,
      experience: experienceLevel,
      goal,
      workHours,
      wakeTime,
      sleepTime,
      cheatDays,
      sprintDays: totalDays,
    };

    try {
      const result = await generatePersonalizedConfig(params, baseConfig);
      setAiConfig(result);
    } catch (err) {
      setGenError(err.message);
      setAiConfig({ ...(baseConfig || {}), fallback: true });
    } finally {
      setIsGenerating(false);
      setStep(STEPS.indexOf('launch'));
    }
  }, [selectedRole, selectedSubGoal, selectedTrack, trackConfig, subGoals, tracks, discipline, experienceLevel, goal, workHours, wakeTime, sleepTime, cheatDays, totalDays]);

  const applyAndLaunch = () => {
    const r = ROLES[selectedRole] || ROLES.general;
    // Use AI-generated config if available, otherwise fall back to static
    const finalConfig = aiConfig || trackConfig;

    const schedule = finalConfig?.schedule || r.defaultSchedule || [];
    const checklist = [...(finalConfig?.checklist || r.defaultChecklist || []), ...customChecklist];

    config.setTotalDays(totalDays);
    config.setWeeklyTarget(workHours * 5);
    config.setStartDate(new Date().toISOString().slice(0, 10));
    config.setDailyChecklist(checklist);
    config.setDailySchedule(schedule);

    // Save user profile + role
    localStorage.setItem('user-profile', JSON.stringify({
      name, role: selectedRole, goal, discipline,
      cheatDaysPerWeek: cheatDays, wakeTime, sleepTime,
      workHoursPerDay: workHours, experienceLevel,
      subGoal: selectedSubGoal, track: selectedTrack,
    }));

    // Save track selection
    saveTrack(selectedRole, selectedSubGoal, selectedTrack, {
      experienceLevel, goal, discipline,
    });

    // Save milestones
    const milestones = finalConfig?.milestones || [];
    localStorage.setItem('user-milestones', JSON.stringify(
      milestones.map(m => ({ ...m, done: false }))
    ));

    // Save resources
    localStorage.setItem('user-resources', JSON.stringify(finalConfig?.resources || []));

    // Save AI metadata (tip, focus, intensity)
    if (finalConfig?.aiGenerated) {
      localStorage.setItem('ai-daily-tip', finalConfig.dailyTip || '');
      localStorage.setItem('ai-weekly-focus', finalConfig.weeklyFocus || '');
      localStorage.setItem('ai-intensity-label', finalConfig.intensityLabel || '');
      localStorage.setItem('ai-generated', 'true');
    }

    const enabledModules = [...(r.modules || []), ...extraModules];
    localStorage.setItem('enabled-modules', JSON.stringify(enabledModules));
    localStorage.setItem('user-role', selectedRole);
    localStorage.setItem('onboarding-complete', 'true');
    onComplete();
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'role': return !!selectedRole;
      case 'subGoal': return !!selectedSubGoal;
      case 'track': return !!selectedTrack;
      default: return true;
    }
  };

  return (
    <div className="fixed inset-0 bg-surface-950 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl animate-fade-in">

        {/* Progress bar */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i <= step ? 'w-8 bg-primary-500' : 'w-4 bg-surface-800'}`} />
          ))}
        </div>

        {/* ======================== WELCOME ======================== */}
        {currentStep === 'welcome' && (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <Flame className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-surface-50">Welcome to Recurse</h1>
              <p className="text-surface-400 mt-2 text-sm sm:text-base max-w-md mx-auto">
                Your personal operating system. We'll deeply assess your goals and build a fully personalized system.
              </p>
            </div>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="What should we call you?"
              className="w-full max-w-sm mx-auto block bg-surface-900/80 border border-surface-700/50 rounded-xl px-4 py-3 text-sm text-surface-200 text-center focus:outline-none focus:border-primary-500/50 transition-colors" />
            <button onClick={goNext} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95">
              Let's Go <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ======================== ROLE ======================== */}
        {currentStep === 'role' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">Who are you{name ? `, ${name}` : ''}?</h2>
              <p className="text-surface-400 mt-1 text-sm">This shapes your entire experience.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(ROLES).map(r => {
                const isSelected = selectedRole === r.id;
                return (
                  <button key={r.id} onClick={() => { setSelectedRole(r.id); setSelectedSubGoal(null); setSelectedTrack(null); }}
                    className={`relative flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${isSelected
                      ? 'border-primary-500/60 bg-primary-500/10 shadow-lg shadow-primary-600/10'
                      : 'border-surface-700/50 bg-surface-900/80 hover:border-surface-600'}`}>
                    {isSelected && <Check className="absolute top-3 right-3 w-4 h-4 text-primary-400" />}
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${r.color} flex items-center justify-center shrink-0`}>
                      {(() => { const I = ROLE_ICONS[r.icon]; return I ? <I className="w-5 h-5 text-white" /> : null; })()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-surface-200">{r.label}</p>
                      <p className="text-[10px] text-surface-500 mt-0.5 leading-relaxed">{r.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={() => smartNext('role')} disabled={!selectedRole} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================== SUB-GOAL ======================== */}
        {currentStep === 'subGoal' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">What's your focus?</h2>
              <p className="text-surface-400 mt-1 text-sm">
                As a <span className="text-primary-400">{role?.label}</span>, what are you working towards?
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subGoals.map(sg => {
                const isSelected = selectedSubGoal === sg.id;
                const Icon = SUBGOAL_ICONS[sg.icon] || Target;
                return (
                  <button key={sg.id} onClick={() => { setSelectedSubGoal(sg.id); setSelectedTrack(null); }}
                    className={`relative flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${isSelected
                      ? 'border-primary-500/60 bg-primary-500/10 shadow-lg shadow-primary-600/10'
                      : 'border-surface-700/50 bg-surface-900/80 hover:border-surface-600'}`}>
                    {isSelected && <Check className="absolute top-3 right-3 w-4 h-4 text-primary-400" />}
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-surface-600 to-surface-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <p className="text-sm font-semibold text-surface-200">{sg.label}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={() => smartNext('subGoal')} disabled={!selectedSubGoal} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================== TRACK ======================== */}
        {currentStep === 'track' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">Choose your track</h2>
              <p className="text-surface-400 mt-1 text-sm">
                This determines your daily schedule, checklist & milestones.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {tracks.map(t => {
                const isSelected = selectedTrack === t.id;
                return (
                  <button key={t.id} onClick={() => setSelectedTrack(t.id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${isSelected
                      ? 'border-primary-500/60 bg-primary-500/10 shadow-lg shadow-primary-600/10'
                      : 'border-surface-700/50 bg-surface-900/80 hover:border-surface-600'}`}>
                    {isSelected && <Check className="w-5 h-5 text-primary-400 shrink-0" />}
                    {!isSelected && <div className="w-5 h-5 rounded-full border border-surface-600 shrink-0" />}
                    <p className="text-sm font-semibold text-surface-200">{t.label}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={goNext} disabled={!selectedTrack} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================== DEEP ASSESSMENT ======================== */}
        {currentStep === 'deepAssess' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">Deep Assessment</h2>
              <p className="text-surface-400 mt-1 text-sm">Help us calibrate your experience perfectly.</p>
            </div>
            <div className="space-y-5">
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">What's your #1 goal?</label>
                <input value={goal} onChange={e => setGoal(e.target.value)}
                  placeholder={trackConfig ? `e.g. ${trackConfig.milestones?.[trackConfig.milestones.length - 1]?.label || 'Master this track'}` : 'e.g. Get fit, Land a job, Pass exams...'}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">Experience Level</label>
                <div className="flex items-center gap-2 mt-1">
                  {['beginner', 'intermediate', 'advanced'].map(v => (
                    <button key={v} onClick={() => setExperienceLevel(v)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${experienceLevel === v ? 'bg-primary-500/20 border border-primary-500/40 text-primary-400' : 'bg-surface-800/40 border border-surface-700/40 text-surface-500 hover:border-surface-600'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">Discipline Level (1 = need help, 5 = iron will)</label>
                <div className="flex items-center gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button key={v} onClick={() => setDiscipline(v)}
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${discipline === v ? 'bg-primary-500/20 border border-primary-500/40 text-primary-400 scale-110' : 'bg-surface-800/40 border border-surface-700/40 text-surface-500 hover:border-surface-600'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">Cheat days per week?</label>
                <div className="flex items-center gap-2 mt-1">
                  {[0, 1, 2, 3].map(v => (
                    <button key={v} onClick={() => setCheatDays(v)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${cheatDays === v ? 'bg-primary-500/20 border border-primary-500/40 text-primary-400' : 'bg-surface-800/40 border border-surface-700/40 text-surface-500 hover:border-surface-600'}`}>
                      {v === 0 ? 'None' : v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={goNext} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================== SCHEDULE ======================== */}
        {currentStep === 'schedule' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">Your Rhythm</h2>
              <p className="text-surface-400 mt-1 text-sm">We'll build your ideal day around these.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2 flex items-center gap-2"><Sun className="w-4 h-4 text-amber-400" />Wake Time</label>
                <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2 flex items-center gap-2"><Moon className="w-4 h-4 text-indigo-400" />Sleep Time</label>
                <input type="time" value={sleepTime} onChange={e => setSleepTime(e.target.value)}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50" />
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">Productive hours / day</label>
                <div className="flex items-center gap-2">
                  {[4, 6, 8, 10, 12].map(v => (
                    <button key={v} onClick={() => setWorkHours(v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${workHours === v ? 'bg-primary-600 text-white' : 'bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200'}`}>
                      {v}h
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <label className="text-sm font-medium text-surface-300 block mb-2">Sprint Length</label>
                <div className="flex items-center gap-2">
                  {[30, 60, 90, 120, 365].map(v => (
                    <button key={v} onClick={() => setTotalDays(v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${totalDays === v ? 'bg-primary-600 text-white' : 'bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200'}`}>
                      {v === 365 ? '1yr' : `${v}d`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Track schedule preview */}
            {trackConfig?.schedule && (
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Your Suggested Schedule</h3>
                <div className="space-y-1">
                  {trackConfig.schedule.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-surface-800/40 transition-colors">
                      <span className="text-[10px] font-mono text-surface-500 w-24 shrink-0">{s.time}</span>
                      <span className="text-xs text-surface-200">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={goNext} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================== MODULES ======================== */}
        {currentStep === 'modules' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-surface-50">Customize Modules</h2>
              <p className="text-surface-400 mt-1 text-sm">
                Based on <span className="text-primary-400">{role?.label}</span>{trackConfig ? ` → ${trackConfig.label}` : ''}, we've activated relevant modules.
              </p>
            </div>

            {/* Checklist preview */}
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Your Daily Checklist</h3>
              <div className="space-y-2">
                {[...(trackConfig?.checklist || role?.defaultChecklist || []), ...customChecklist].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-surface-800/40">
                    <span className="text-sm text-surface-200">{item.label}</span>
                    {i >= (trackConfig?.checklist?.length || role?.defaultChecklist?.length || 0) && (
                      <button onClick={() => setCustomChecklist(c => c.filter((_, j) => j !== i - (trackConfig?.checklist?.length || role?.defaultChecklist?.length || 0)))} className="text-surface-600 hover:text-red-400 transition-colors"><X className="w-3 h-3" /></button>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={() => { const label = prompt('Add a daily task:'); if (label?.trim()) setCustomChecklist(c => [...c, { id: `custom-${Date.now()}`, label: label.trim(), category: 'custom' }]); }}
                className="mt-2 flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors">
                <Plus className="w-3 h-3" /> Add custom task
              </button>
            </div>

            {/* Milestones preview */}
            {trackConfig?.milestones && (
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
                <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Your Milestones</h3>
                <div className="space-y-2">
                  {trackConfig.milestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-3 py-1.5 px-3 rounded-lg bg-surface-800/40">
                      <span className="text-xs text-primary-400 font-mono w-12 shrink-0">Day {m.day}</span>
                      <span className="text-sm text-surface-200">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extra modules */}
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Extra Modules</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(ALL_MODULES)
                  .filter(m => !m.universal && !(role?.modules || []).includes(m.id))
                  .map(m => {
                    const isOn = extraModules.includes(m.id);
                    return (
                      <button key={m.id} onClick={() => setExtraModules(e => isOn ? e.filter(x => x !== m.id) : [...e, m.id])}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-left text-xs font-medium transition-all ${isOn ? 'border-primary-500/40 bg-primary-500/10 text-primary-300' : 'border-surface-700/40 bg-surface-800/30 text-surface-500 hover:border-surface-600'}`}>
                        {isOn ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        {m.label}
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <div className="flex items-center gap-2">
                <button onClick={skipAIGeneration} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-800/80 border border-surface-700/50 text-surface-300 font-medium text-sm hover:bg-surface-800 hover:text-surface-100 transition-all active:scale-95">
                  Skip AI — Use Template
                </button>
                <button onClick={triggerAIGeneration} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95">
                  <Sparkles className="w-4 h-4" /> Generate with AI
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================== GENERATING ======================== */}
        {currentStep === 'generating' && (
          <div className="text-center space-y-8 animate-fade-in py-16">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-white animate-spin" style={{ animationDuration: '3s' }} />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-surface-50">AI is crafting your plan</h2>
              <p className="text-surface-400 mt-2 text-sm max-w-md mx-auto">
                Analyzing your discipline level ({discipline}/5), experience ({experienceLevel}), and {workHours}h/day to generate a personalized routine...
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '200ms' }} />
              <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '400ms' }} />
            </div>
            <button onClick={skipAIGeneration} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-surface-800/60 border border-surface-700/50 text-surface-400 text-sm hover:text-surface-200 hover:border-surface-600 transition-all">
              Taking too long? Skip → Use Template
            </button>
          </div>
        )}

        {/* ======================== LAUNCH ======================== */}
        {currentStep === 'launch' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                <Rocket className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-surface-50 mt-4">Ready to launch{name ? `, ${name}` : ''}!</h2>
              <div className="mt-3 space-y-1">
                <p className="text-surface-400 text-sm">{role?.label} · {totalDays} day sprint · {workHours}h/day</p>
                {trackConfig && (
                  <p className="text-primary-400 text-sm font-medium">
                    {subGoals.find(s => s.id === selectedSubGoal)?.label} → {trackConfig.label}
                  </p>
                )}
                <p className="text-xs text-surface-500 capitalize">Level: {experienceLevel} · Discipline: {discipline}/5</p>
                {aiConfig?.aiGenerated && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-accent-500/20 text-accent-300 border border-accent-500/30 mt-1">
                    <Sparkles className="w-3 h-3" /> AI-Personalized
                    {aiConfig.intensityLabel && ` · ${aiConfig.intensityLabel}`}
                  </span>
                )}
                {aiConfig?.fallback && (
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      ⚡ Using Curated Template
                    </span>
                    {aiConfig.errorType === 'quota' && (
                      <p className="text-[10px] text-amber-400/60 mt-1">Gemini free tier limit reached. Your template is still fully personalized based on your selections!</p>
                    )}
                    {aiConfig.errorType === 'auth' && (
                      <p className="text-[10px] text-amber-400/60 mt-1">Invalid API key. You can update it in Settings later.</p>
                    )}
                    {aiConfig.errorType === 'skipped' && (
                      <p className="text-[10px] text-surface-500 mt-1">You can enable AI personalization later in Settings.</p>
                    )}
                    {aiConfig.error && aiConfig.errorType !== 'quota' && aiConfig.errorType !== 'auth' && aiConfig.errorType !== 'skipped' && (
                      <p className="text-[10px] text-amber-400/60 mt-1">{aiConfig.error}</p>
                    )}
                  </div>
                )}
              </div>
              {goal && <p className="text-primary-400 text-sm mt-2">Goal: {goal}</p>}
            </div>

            {/* AI-generated daily tip */}
            {aiConfig?.dailyTip && (
              <div className="rounded-xl bg-gradient-to-r from-primary-900/40 to-accent-900/20 border border-primary-500/20 p-4">
                <p className="text-xs text-primary-300 font-semibold uppercase tracking-wider mb-1">💡 AI Tip for You</p>
                <p className="text-sm text-surface-200">{aiConfig.dailyTip}</p>
              </div>
            )}

            {/* AI-generated schedule preview */}
            {(aiConfig?.schedule || trackConfig?.schedule) && (
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 max-h-48 overflow-y-auto">
                <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-2">Your AI Schedule</h3>
                <div className="space-y-1">
                  {(aiConfig?.schedule || trackConfig?.schedule || []).map((s, i) => (
                    <div key={i} className="flex items-center gap-3 py-1 px-2 rounded-lg hover:bg-surface-800/40 transition-colors">
                      <span className="text-[10px] font-mono text-surface-500 w-24 shrink-0">{s.time}</span>
                      <span className="text-xs text-surface-200 flex-1">{s.label}</span>
                      <span className="text-[10px] text-surface-600">{s.duration}m</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick summary cards */}
            <div className="grid grid-cols-3 gap-3 text-left">
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3">
                <p className="text-[10px] text-surface-500 uppercase">Checklist</p>
                <p className="text-lg font-bold text-surface-50">{(aiConfig?.checklist || trackConfig?.checklist || role?.defaultChecklist || []).length + customChecklist.length}</p>
                <p className="text-[10px] text-surface-400">daily tasks</p>
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3">
                <p className="text-[10px] text-surface-500 uppercase">Milestones</p>
                <p className="text-lg font-bold text-surface-50">{(aiConfig?.milestones || trackConfig?.milestones || []).length}</p>
                <p className="text-[10px] text-surface-400">goals set</p>
              </div>
              <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3">
                <p className="text-[10px] text-surface-500 uppercase">Resources</p>
                <p className="text-lg font-bold text-surface-50">{(aiConfig?.resources || trackConfig?.resources || []).length}</p>
                <p className="text-[10px] text-surface-400">recommended</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setStep(STEPS.indexOf('modules'))} className="flex items-center gap-1 text-sm text-surface-500 hover:text-surface-300 transition-colors"><ArrowLeft className="w-3 h-3" /> Back</button>
              <button onClick={applyAndLaunch}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-bold hover:shadow-lg hover:shadow-primary-600/30 transition-all active:scale-95">
                <Rocket className="w-4 h-4" /> Launch Recurse
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
