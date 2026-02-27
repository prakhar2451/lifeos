import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import Header from '../components/Header';
import {
  Play, Pause, RotateCcw, Tag, Zap, Brain, Coffee, Clock, SkipForward,
  Volume2, VolumeX, Target, Flame, ChevronDown, ChevronUp, X, Settings2,
  CloudRain, Music, Wind, Waves, TreePine, Headphones
} from 'lucide-react';

// ============================================
// PRESETS & CONFIG
// ============================================
const TIMER_PRESETS = [
  { label: 'Pomodoro', work: 25, shortBreak: 5, longBreak: 15, rounds: 4, icon: Coffee },
  { label: 'Deep Work', work: 50, shortBreak: 10, longBreak: 20, rounds: 3, icon: Brain },
  { label: 'Ultra', work: 90, shortBreak: 15, longBreak: 30, rounds: 2, icon: Zap },
];

const PHASES = { IDLE: 'idle', WORK: 'work', SHORT_BREAK: 'short_break', LONG_BREAK: 'long_break' };

const CATEGORY_LABELS = {
  health: 'Health', dsa: 'DSA', project: 'Project', learning: 'Learning',
  cs: 'CS Fundamentals', interview: 'Interview Prep', reading: 'Reading',
  review: 'Review', work: 'Work', fitness: 'Fitness', mindset: 'Mindset',
  custom: 'Custom', practice: 'Practice', current_affairs: 'Current Affairs',
  writing: 'Writing', networking: 'Networking', marketing: 'Marketing',
};

// ============================================
// AMBIENT SOUND ENGINE (Web Audio API)
// ============================================
const AMBIENT_SOUNDS = [
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'whitenoise', label: 'White Noise', icon: Wind },
  { id: 'brown', label: 'Brown Noise', icon: Waves },
  { id: 'forest', label: 'Forest', icon: TreePine },
  { id: 'lofi', label: 'Lo-fi Hum', icon: Music },
  { id: 'binaural', label: 'Focus Tone', icon: Headphones },
];

function createNoiseNode(ctx, type = 'white') {
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'brown') {
      lastOut = (lastOut + (0.02 * white)) / 1.02;
      data[i] = lastOut * 3.5;
    } else if (type === 'pink') {
      // Simplified pink noise
      lastOut = 0.99886 * lastOut + white * 0.0555179;
      data[i] = lastOut * 0.11;
    } else {
      data[i] = white;
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function createAmbientSound(ctx, soundId) {
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);

  let source;
  if (soundId === 'rain') {
    source = createNoiseNode(ctx, 'pink');
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;
    source.connect(filter);
    filter.connect(gain);
  } else if (soundId === 'whitenoise') {
    source = createNoiseNode(ctx, 'white');
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 6000;
    source.connect(filter);
    filter.connect(gain);
  } else if (soundId === 'brown') {
    source = createNoiseNode(ctx, 'brown');
    source.connect(gain);
  } else if (soundId === 'forest') {
    source = createNoiseNode(ctx, 'pink');
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.3;
    source.connect(filter);
    filter.connect(gain);
  } else if (soundId === 'lofi') {
    source = ctx.createOscillator();
    source.type = 'sine';
    source.frequency.value = 60;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    source.connect(filter);
    filter.connect(gain);
  } else if (soundId === 'binaural') {
    // 40Hz binaural beat (base 200Hz)
    const osc1 = ctx.createOscillator();
    osc1.frequency.value = 200;
    osc1.type = 'sine';
    const osc2 = ctx.createOscillator();
    osc2.frequency.value = 240;
    osc2.type = 'sine';
    const merger = ctx.createChannelMerger(2);
    osc1.connect(merger, 0, 0);
    osc2.connect(merger, 0, 1);
    merger.connect(gain);
    osc1.start();
    osc2.start();
    return { gain, stop: () => { osc1.stop(); osc2.stop(); } };
  }

  source.start();
  return { gain, stop: () => source.stop() };
}

function playNotificationSound(ctx, type = 'bell') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'bell') {
    osc.frequency.value = 830;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.5);
    // Add harmonics
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.frequency.value = 1660;
    osc2.type = 'sine';
    gain2.gain.setValueAtTime(0.15, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
    osc2.start(ctx.currentTime);
    osc2.stop(ctx.currentTime + 1.0);
  } else {
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.5);
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  }
}

// ============================================
// BREAK SUGGESTIONS
// ============================================
const BREAK_SUGGESTIONS = [
  { emoji: '🧘', title: 'Stretch Break', desc: 'Stand up and stretch your arms overhead, touch your toes.' },
  { emoji: '👀', title: 'Eye Rest', desc: 'Look at something 20 feet away for 20 seconds (20-20-20 rule).' },
  { emoji: '🚶', title: 'Walk', desc: 'Take a quick walk around the room or get some water.' },
  { emoji: '🌬️', title: 'Box Breathing', desc: 'Breathe in 4s, hold 4s, out 4s, hold 4s. Repeat 4x.' },
  { emoji: '💪', title: 'Micro Exercise', desc: '10 squats, 10 push-ups, or 30s plank.' },
  { emoji: '🧠', title: 'Mind Reset', desc: 'Close your eyes and count backwards from 10 slowly.' },
];

// ============================================
// MAIN COMPONENT
// ============================================
export default function FocusTimer() {
  const { dailySchedule } = useConfig();
  const [sessions, setSessions] = useLocalStorage('focus-sessions', []);
  const [focusSettings, setFocusSettings] = useLocalStorage('focus-settings', {
    workMin: 25, shortBreakMin: 5, longBreakMin: 15, rounds: 4,
    dailyGoalMin: 240, soundEnabled: true, autoStartBreaks: true, autoStartWork: false,
  });

  // Derive tags from schedule
  const TAGS = useMemo(() => {
    const seen = new Set();
    const tags = [];
    (dailySchedule || []).forEach(block => {
      const key = block.category;
      if (key && !seen.has(key) && key !== 'break' && key !== 'sleep') {
        seen.add(key);
        tags.push(CATEGORY_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '));
      }
    });
    if (tags.length === 0) return ['Work', 'Learning', 'Health', 'Review', 'Other'];
    tags.push('Other');
    return tags;
  }, [dailySchedule]);

  // Core timer state
  const [phase, setPhase] = useState(PHASES.IDLE);
  const [timeLeft, setTimeLeft] = useState(focusSettings.workMin * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);
  const [currentTag, setCurrentTag] = useState(TAGS[0]);
  const [intent, setIntent] = useState('');
  const [distractions, setDistractions] = useState(0);
  const [flowState, setFlowState] = useState(false);

  // UI state
  const [showSettings, setShowSettings] = useState(false);
  const [showBreakOverlay, setShowBreakOverlay] = useState(false);
  const breakSuggestion = useMemo(() => BREAK_SUGGESTIONS[Math.floor(Math.random() * BREAK_SUGGESTIONS.length)], [showBreakOverlay]);

  // Audio
  const audioCtxRef = useRef(null);
  const ambientRef = useRef(null);
  const [activeSound, setActiveSound] = useState(null);
  const [soundVolume, setSoundVolume] = useState(0.3);

  // Refs
  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const today = new Date().toISOString().slice(0, 10);
  const todaySessions = sessions.filter(s => s.date === today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);
  const todayFocusScore = todaySessions.length > 0
    ? Math.round(todaySessions.reduce((sum, s) => sum + s.focusScore, 0) / todaySessions.length)
    : 0;
  const dailyGoalPct = focusSettings.dailyGoalMin > 0
    ? Math.min(100, Math.round((todayMinutes / focusSettings.dailyGoalMin) * 100))
    : 0;

  // Streak
  const focusStreak = useMemo(() => {
    let streak = 0;
    const d = new Date();
    d.setDate(d.getDate() - 1); // start from yesterday
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      const dayMin = sessions.filter(s => s.date === dateStr).reduce((s, x) => s + x.duration, 0);
      if (dayMin >= focusSettings.dailyGoalMin) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    // Include today if goal hit
    if (todayMinutes >= focusSettings.dailyGoalMin) streak++;
    return streak;
  }, [sessions, todayMinutes, focusSettings.dailyGoalMin]);

  // Peak hour
  const peakHour = useMemo(() => {
    const hourCounts = {};
    sessions.forEach(s => {
      if (s.startHour !== undefined) {
        hourCounts[s.startHour] = (hourCounts[s.startHour] || 0) + s.duration;
      }
    });
    const peak = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
    return peak ? `${peak[0]}:00` : '—';
  }, [sessions]);

  // ================================
  // AUDIO CONTEXT
  // ================================
  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const startAmbient = useCallback((soundId) => {
    try {
      // Stop existing
      if (ambientRef.current) {
        try { ambientRef.current.stop(); } catch { }
        ambientRef.current = null;
      }

      if (!soundId) {
        setActiveSound(null);
        return;
      }

      const ctx = getAudioCtx();
      const ambient = createAmbientSound(ctx, soundId);
      ambient.gain.gain.setValueAtTime(soundVolume * 0.5, ctx.currentTime);
      ambientRef.current = ambient;
      setActiveSound(soundId);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }, [getAudioCtx, soundVolume]);

  // Update volume
  useEffect(() => {
    if (ambientRef.current) {
      const ctx = getAudioCtx();
      ambientRef.current.gain.gain.setValueAtTime(soundVolume * 0.5, ctx.currentTime);
    }
  }, [soundVolume, getAudioCtx]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (ambientRef.current) {
        try { ambientRef.current.stop(); } catch { }
      }
    };
  }, []);

  // ================================
  // TIMER LOGIC
  // ================================
  const getPhaseMinutes = useCallback((p) => {
    switch (p) {
      case PHASES.WORK: return focusSettings.workMin;
      case PHASES.SHORT_BREAK: return focusSettings.shortBreakMin;
      case PHASES.LONG_BREAK: return focusSettings.longBreakMin;
      default: return focusSettings.workMin;
    }
  }, [focusSettings]);

  const completeSession = useCallback(() => {
    if (phaseRef.current !== PHASES.WORK) return;

    const elapsed = focusSettings.workMin;
    if (elapsed < 1) return;

    const focusScore = Math.max(0, Math.min(100,
      Math.round((1 - distractions * 0.1) * (flowState ? 110 : 100))
    ));

    const session = {
      id: Date.now(),
      date: today,
      tag: currentTag,
      intent: intent || '',
      duration: elapsed,
      distractions,
      flowState,
      focusScore,
      startHour: startTimeRef.current ? new Date(startTimeRef.current).getHours() : new Date().getHours(),
    };
    setSessions(prev => [...prev, session]);
  }, [focusSettings.workMin, distractions, flowState, currentTag, intent, today, setSessions]);

  const transitionToNextPhase = useCallback(() => {
    // Play notification sound
    if (focusSettings.soundEnabled) {
      try {
        const ctx = getAudioCtx();
        playNotificationSound(ctx, phaseRef.current === PHASES.WORK ? 'bell' : 'chime');
      } catch { }
    }

    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      const isWork = phaseRef.current === PHASES.WORK;
      new Notification(isWork ? '🧘 Break Time!' : '🔥 Back to Work!', {
        body: isWork ? 'Great focus session! Take a break.' : 'Ready for another round?',
        silent: true,
      });
    }

    if (phaseRef.current === PHASES.WORK) {
      // Save session
      completeSession();

      // Determine next break
      if (currentRound >= focusSettings.rounds) {
        // Long break after completing all rounds
        setPhase(PHASES.LONG_BREAK);
        setTimeLeft(focusSettings.longBreakMin * 60);
        setCurrentRound(1);
      } else {
        // Short break
        setPhase(PHASES.SHORT_BREAK);
        setTimeLeft(focusSettings.shortBreakMin * 60);
      }

      setShowBreakOverlay(true);
      setDistractions(0);
      setFlowState(false);

      if (focusSettings.autoStartBreaks) {
        setIsRunning(true);
      } else {
        setIsRunning(false);
      }
    } else {
      // Break → Work
      setShowBreakOverlay(false);
      if (phaseRef.current === PHASES.SHORT_BREAK) {
        setCurrentRound(r => r + 1);
      }
      setPhase(PHASES.WORK);
      setTimeLeft(focusSettings.workMin * 60);
      startTimeRef.current = Date.now();

      if (focusSettings.autoStartWork) {
        setIsRunning(true);
      } else {
        setIsRunning(false);
      }
    }
  }, [completeSession, currentRound, focusSettings, getAudioCtx]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            transitionToNextPhase();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, transitionToNextPhase]);

  // ================================
  // CONTROLS
  // ================================
  const startSession = () => {
    if (phase === PHASES.IDLE) {
      setPhase(PHASES.WORK);
      setTimeLeft(focusSettings.workMin * 60);
      setCurrentRound(1);
      setDistractions(0);
      setFlowState(false);
      startTimeRef.current = Date.now();

      // Request notification permission
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
    setIsRunning(true);
  };

  const pauseTimer = () => setIsRunning(false);

  const resetTimer = () => {
    setIsRunning(false);
    setPhase(PHASES.IDLE);
    setTimeLeft(focusSettings.workMin * 60);
    setCurrentRound(1);
    setDistractions(0);
    setFlowState(false);
    setShowBreakOverlay(false);
  };

  const skipBreak = () => {
    setShowBreakOverlay(false);
    setIsRunning(false);
    clearInterval(intervalRef.current);
    if (phase === PHASES.SHORT_BREAK) {
      setCurrentRound(r => r + 1);
    }
    setPhase(PHASES.WORK);
    setTimeLeft(focusSettings.workMin * 60);
    startTimeRef.current = Date.now();
  };

  const selectPreset = (preset) => {
    if (isRunning) return;
    setFocusSettings(s => ({
      ...s,
      workMin: preset.work,
      shortBreakMin: preset.shortBreak,
      longBreakMin: preset.longBreak,
      rounds: preset.rounds,
    }));
    setTimeLeft(preset.work * 60);
    setPhase(PHASES.IDLE);
    setCurrentRound(1);
  };

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const totalPhaseTime = getPhaseMinutes(phase === PHASES.IDLE ? PHASES.WORK : phase) * 60;
  const progressPct = totalPhaseTime > 0 ? ((totalPhaseTime - timeLeft) / totalPhaseTime) * 100 : 0;

  const isBreak = phase === PHASES.SHORT_BREAK || phase === PHASES.LONG_BREAK;
  const phaseLabel = phase === PHASES.WORK ? 'FOCUS' : phase === PHASES.SHORT_BREAK ? 'SHORT BREAK' : phase === PHASES.LONG_BREAK ? 'LONG BREAK' : 'READY';
  const phaseColor = phase === PHASES.WORK ? 'text-primary-400' : isBreak ? 'text-emerald-400' : 'text-surface-400';

  return (
    <div className="min-h-screen">
      <Header title="Focus Timer" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* ====== STATS ROW ====== */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 stagger">
          {/* Daily Goal Progress */}
          <div className="col-span-2 sm:col-span-1 rounded-xl bg-gradient-to-br from-primary-900/30 to-surface-900/80 border border-primary-500/20 p-4 animate-slide-up">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] text-surface-500 uppercase tracking-wider">Daily Goal</p>
              <Target className="w-4 h-4 text-primary-400" />
            </div>
            <div className="relative w-14 h-14 mx-auto">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="3" className="text-surface-800" />
                <circle cx="28" cy="28" r="24" fill="none" strokeWidth="3.5"
                  strokeDasharray={`${2 * Math.PI * 24}`}
                  strokeDashoffset={`${2 * Math.PI * 24 * (1 - dailyGoalPct / 100)}`}
                  strokeLinecap="round"
                  className={`${dailyGoalPct >= 100 ? 'text-emerald-400' : 'text-primary-500'} transition-all duration-700`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-surface-50">{dailyGoalPct}%</span>
              </div>
            </div>
            <p className="text-center text-[10px] text-surface-500 mt-1">{todayMinutes}m / {focusSettings.dailyGoalMin}m</p>
          </div>

          {[
            { label: 'Today', value: `${todayMinutes}m`, sub: `${todaySessions.length} sessions`, icon: Clock },
            { label: 'Focus Score', value: todayFocusScore || '—', sub: 'avg today', icon: Brain },
            { label: 'Streak', value: focusStreak, sub: 'days on goal', icon: Flame },
            { label: 'Peak Hour', value: peakHour, sub: 'most productive', icon: Zap },
          ].map((stat, i) => (
            <div key={i} className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-3 sm:p-4 animate-slide-up">
              <div className="flex items-center gap-2 mb-1">
                <stat.icon className="w-3.5 h-3.5 text-surface-500" />
                <p className="text-[10px] text-surface-500 uppercase tracking-wider">{stat.label}</p>
              </div>
              <p className="text-xl font-bold text-surface-50">{stat.value}</p>
              <p className="text-[10px] text-surface-500 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* ====== MAIN TIMER ====== */}
        <div className={`relative rounded-2xl border p-6 sm:p-8 animate-slide-up overflow-hidden transition-all duration-500 ${isBreak
            ? 'bg-gradient-to-br from-emerald-900/20 via-surface-900/90 to-emerald-900/10 border-emerald-500/20'
            : phase === PHASES.WORK
              ? 'bg-gradient-to-br from-primary-900/20 via-surface-900/90 to-accent-900/10 border-primary-500/20'
              : 'bg-surface-900/80 border-surface-700/50'
          }`}>
          {/* Ambient glow */}
          {isRunning && (
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-30 ${isBreak ? 'bg-emerald-500/20' : 'bg-primary-500/20'
              }`} />
          )}

          <div className="relative flex flex-col items-center">
            {/* Phase & Round indicator */}
            <div className="flex items-center gap-3 mb-4">
              <span className={`text-xs font-bold uppercase tracking-widest ${phaseColor}`}>{phaseLabel}</span>
              {phase !== PHASES.IDLE && (
                <span className="text-xs text-surface-600">Round {currentRound} of {focusSettings.rounds}</span>
              )}
            </div>

            {/* Round dots */}
            {phase !== PHASES.IDLE && (
              <div className="flex items-center gap-1.5 mb-5">
                {Array.from({ length: focusSettings.rounds }).map((_, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i < currentRound - 1
                      ? 'bg-primary-400'
                      : i === currentRound - 1 && phase === PHASES.WORK
                        ? 'bg-primary-400 animate-pulse'
                        : 'bg-surface-700'
                    }`} />
                ))}
              </div>
            )}

            {/* Circular timer */}
            <div className="relative w-52 h-52 sm:w-64 sm:h-64 mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="3" className="text-surface-800" />
                <circle
                  cx="100" cy="100" r="90" fill="none"
                  stroke={isBreak ? '#34d399' : 'url(#timerGrad)'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={`${2 * Math.PI * 90 * (1 - progressPct / 100)}`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl sm:text-6xl font-mono font-bold text-surface-50 tabular-nums">
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
                {intent && phase === PHASES.WORK && (
                  <span className="text-xs text-surface-400 mt-2 max-w-[160px] text-center truncate">{intent}</span>
                )}
                {!intent && phase !== PHASES.IDLE && (
                  <span className="text-xs text-surface-500 mt-1">{currentTag}</span>
                )}
              </div>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2 mb-5">
              {TIMER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => selectPreset(preset)}
                  disabled={isRunning}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${focusSettings.workMin === preset.work
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                      : 'bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200 disabled:opacity-50'
                    }`}
                >
                  <preset.icon className="w-3.5 h-3.5" />
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={isRunning ? pauseTimer : startSession}
                className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-all active:scale-95 ${isBreak
                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-600/30 hover:shadow-emerald-600/50'
                    : 'bg-gradient-to-br from-primary-500 to-primary-700 shadow-primary-600/30 hover:shadow-primary-600/50'
                  }`}
              >
                {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
              <button
                onClick={resetTimer}
                className="w-10 h-10 rounded-full bg-surface-800/60 border border-surface-700/50 flex items-center justify-center text-surface-400 hover:text-surface-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              {isBreak && (
                <button
                  onClick={skipBreak}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200 text-xs font-medium transition-colors"
                >
                  <SkipForward className="w-3.5 h-3.5" /> Skip Break
                </button>
              )}
            </div>
          </div>

          {/* Session options bar */}
          <div className="mt-6 pt-5 border-t border-surface-700/30">
            <div className="flex flex-wrap items-center gap-3">
              {/* Intent input */}
              {(phase === PHASES.IDLE || (!isRunning && phase === PHASES.WORK)) && (
                <div className="flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={intent}
                    onChange={e => setIntent(e.target.value)}
                    placeholder="What will you focus on?"
                    className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors"
                  />
                </div>
              )}

              {/* Tag */}
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-surface-500" />
                <select
                  value={currentTag}
                  onChange={e => setCurrentTag(e.target.value)}
                  className="bg-surface-800/60 border border-surface-700/50 rounded-lg px-2 py-1.5 text-xs text-surface-300 focus:outline-none focus:border-primary-500/50"
                >
                  {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Distraction counter */}
              {phase === PHASES.WORK && isRunning && (
                <button
                  onClick={() => setDistractions(d => d + 1)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors"
                >
                  Distraction ({distractions})
                </button>
              )}

              {/* Flow state */}
              {phase === PHASES.WORK && isRunning && (
                <button
                  onClick={() => setFlowState(f => !f)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${flowState
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                    : 'bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200'
                    }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {flowState ? 'In Flow' : 'Flow State'}
                </button>
              )}

              {/* Settings toggle */}
              <button
                onClick={() => setShowSettings(s => !s)}
                className="ml-auto p-2 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-200 transition-colors"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expanded settings */}
          {showSettings && (
            <div className="mt-4 p-4 rounded-xl bg-surface-800/40 border border-surface-700/30 animate-slide-up">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Work (min)', key: 'workMin', value: focusSettings.workMin },
                  { label: 'Short Break', key: 'shortBreakMin', value: focusSettings.shortBreakMin },
                  { label: 'Long Break', key: 'longBreakMin', value: focusSettings.longBreakMin },
                  { label: 'Rounds', key: 'rounds', value: focusSettings.rounds },
                ].map(({ label, key, value }) => (
                  <div key={key}>
                    <label className="text-[10px] text-surface-500 uppercase block mb-1">{label}</label>
                    <input
                      type="number"
                      value={value}
                      onChange={e => setFocusSettings(s => ({ ...s, [key]: Number(e.target.value) || 1 }))}
                      className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                      min="1"
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div>
                  <label className="text-[10px] text-surface-500 uppercase block mb-1">Daily Goal (min)</label>
                  <input
                    type="number"
                    value={focusSettings.dailyGoalMin}
                    onChange={e => setFocusSettings(s => ({ ...s, dailyGoalMin: Number(e.target.value) || 60 }))}
                    className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50"
                    min="1"
                    step="30"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={focusSettings.soundEnabled} onChange={e => setFocusSettings(s => ({ ...s, soundEnabled: e.target.checked }))} className="w-4 h-4 rounded accent-primary-500" />
                    <span className="text-xs text-surface-300">Sound alerts</span>
                  </label>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={focusSettings.autoStartBreaks} onChange={e => setFocusSettings(s => ({ ...s, autoStartBreaks: e.target.checked }))} className="w-4 h-4 rounded accent-primary-500" />
                    <span className="text-xs text-surface-300">Auto-start breaks</span>
                  </label>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={focusSettings.autoStartWork} onChange={e => setFocusSettings(s => ({ ...s, autoStartWork: e.target.checked }))} className="w-4 h-4 rounded accent-primary-500" />
                    <span className="text-xs text-surface-300">Auto-start work</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ====== AMBIENT SOUNDS ====== */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider flex items-center gap-2">
              <Headphones className="w-4 h-4 text-primary-400" /> Ambient Sounds
            </h3>
            {activeSound && (
              <div className="flex items-center gap-2">
                <VolumeX className="w-3 h-3 text-surface-600" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={soundVolume * 100}
                  onChange={e => setSoundVolume(Number(e.target.value) / 100)}
                  className="w-20 accent-primary-500"
                />
                <Volume2 className="w-3 h-3 text-surface-400" />
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {AMBIENT_SOUNDS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => startAmbient(activeSound === id ? null : id)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all duration-200 ${activeSound === id
                    ? 'bg-primary-500/10 border-primary-500/30 text-primary-300 shadow-lg shadow-primary-500/10'
                    : 'bg-surface-800/40 border-surface-700/30 text-surface-500 hover:text-surface-300 hover:border-surface-600'
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
                {activeSound === id && (
                  <div className="flex items-center gap-0.5">
                    <div className="w-1 h-2 bg-primary-400 rounded-full animate-pulse" />
                    <div className="w-1 h-3 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <div className="w-1 h-2 bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ====== TODAY'S SESSIONS ====== */}
        {todaySessions.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Today's Sessions</h3>
            <div className="space-y-2">
              {todaySessions.map(s => (
                <div key={s.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-surface-800/40 border border-surface-700/30">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${s.focusScore >= 80 ? 'bg-emerald-400' : s.focusScore >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} />
                    <div>
                      <span className="text-sm text-surface-200">{s.tag}</span>
                      {s.intent && <span className="text-xs text-surface-500 ml-2">— {s.intent}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-surface-500">
                    <span>{s.duration}m</span>
                    <span>Score: {s.focusScore}</span>
                    {s.distractions > 0 && <span className="text-red-400">{s.distractions} distr.</span>}
                    {s.flowState && <span className="text-emerald-400">⚡ Flow</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ====== BREAK OVERLAY ====== */}
      {showBreakOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-md w-full mx-4 text-center space-y-6">
            <div className="text-6xl">{breakSuggestion.emoji}</div>
            <div>
              <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2">
                {phase === PHASES.LONG_BREAK ? 'LONG BREAK' : 'SHORT BREAK'}
              </p>
              <h2 className="text-3xl font-bold text-surface-50">{breakSuggestion.title}</h2>
              <p className="text-surface-400 mt-2 text-sm">{breakSuggestion.desc}</p>
            </div>
            <div className="text-4xl font-mono font-bold text-emerald-400 tabular-nums">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={skipBreak}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-800/60 border border-surface-700/50 text-surface-300 text-sm font-medium hover:text-surface-100 transition-colors"
              >
                <SkipForward className="w-4 h-4" /> Skip Break
              </button>
              <button
                onClick={() => setShowBreakOverlay(false)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-sm font-medium hover:bg-emerald-600/30 transition-colors"
              >
                <X className="w-4 h-4" /> Minimize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
