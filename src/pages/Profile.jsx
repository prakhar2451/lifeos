import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Header from '../components/Header';
import { ROLES as ROLE_DATA } from '../data/routineData';
import { getSavedTrack, getTrackConfig, getTrackLabel, getSubGoals, getTracks } from '../data/decisionTree';
import { User, Target, Flame, Zap, Shield, Mountain, Brain, Moon, Sunrise, Pencil, Flag, BookOpen, ExternalLink, RefreshCw, CheckCircle2 } from 'lucide-react';

const MODES = [
  { id: 'sprint', label: 'Sprint', desc: 'Maximum output, time-limited push', icon: Zap, color: 'text-red-400 bg-red-500/10 border-red-500/30' },
  { id: 'sustain', label: 'Sustain', desc: 'Steady pace, balanced growth', icon: Flame, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { id: 'monk', label: 'Monk', desc: 'Zero distractions, ultra-discipline', icon: Shield, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  { id: 'recovery', label: 'Recovery', desc: 'Rest, reflect, recharge', icon: Moon, color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { id: 'deep_work', label: 'Deep Work', desc: 'Extended focus sessions', icon: Brain, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
];

const ROLES = Object.values(ROLE_DATA).map(r => r.label);

export default function Profile() {
  const [profile, setProfile] = useLocalStorage('user-profile', {
    name: '', identity: '', futureIdentity: '', principles: [''],
    role: 'Student', mode: 'sustain', phase: 'Exam Prep', visionNotes: '',
  });
  const [milestones, setMilestones] = useLocalStorage('user-milestones', []);

  const savedTrack = useMemo(() => getSavedTrack(), []);
  const trackConfig = useMemo(() => savedTrack ? getTrackConfig(savedTrack.roleId, savedTrack.subGoalId, savedTrack.trackId) : null, [savedTrack]);
  const trackLabel = useMemo(() => savedTrack ? getTrackLabel(savedTrack.roleId, savedTrack.subGoalId, savedTrack.trackId) : '', [savedTrack]);
  const userResources = useMemo(() => { try { return JSON.parse(localStorage.getItem('user-resources') || '[]'); } catch { return []; } }, []);

  const principles = Array.isArray(profile.principles) ? profile.principles : [''];

  const updateField = (field, value) => setProfile(prev => ({ ...prev, [field]: value }));
  const updatePrinciple = (index, value) => setProfile(prev => { const p = [...(prev.principles || [''])]; p[index] = value; return { ...prev, principles: p }; });
  const addPrinciple = () => setProfile(prev => ({ ...prev, principles: [...(prev.principles || []), ''] }));
  const removePrinciple = (index) => setProfile(prev => ({ ...prev, principles: (prev.principles || []).filter((_, i) => i !== index) }));

  const handleReassess = () => {
    localStorage.removeItem('onboarding-complete');
    localStorage.removeItem('user-track');
    localStorage.removeItem('user-milestones');
    localStorage.removeItem('user-resources');
    window.location.reload();
  };

  // Derive phases from track milestones if available
  const PHASES = trackConfig?.milestones?.map(m => m.label.slice(0, 25)) || ['Exam Prep', 'Career Push', 'Deep Work Mode', 'Bulk', 'Cut', 'Reset'];

  return (
    <div className="min-h-screen">
      <Header title="Profile & Identity" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">

        {/* Identity Card */}
        <div className="rounded-xl bg-gradient-to-br from-primary-900/40 to-surface-900/80 border border-primary-500/20 p-5 sm:p-6 animate-slide-up">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <input value={profile.name || ''} onChange={e => updateField('name', e.target.value)} placeholder="Your name..."
                className="bg-transparent text-xl sm:text-2xl font-bold text-surface-50 w-full focus:outline-none border-b border-transparent focus:border-primary-500/50 transition-colors pb-1" />
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${MODES.find(m => m.id === profile.mode)?.color || 'text-surface-400 bg-surface-800 border-surface-700'}`}>
                  {MODES.find(m => m.id === profile.mode)?.label || 'Sustain'} Mode
                </span>
                <span className="text-xs text-surface-500">Role: {profile.role}</span>
                {trackLabel && <span className="text-xs text-primary-400 font-medium">{trackLabel}</span>}
                {profile.experienceLevel && <span className="text-xs text-surface-500 capitalize">Level: {profile.experienceLevel}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Track Assessment Path */}
        {savedTrack && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-primary-400" /> Your Assessment Path
              </h3>
              <button onClick={handleReassess} className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors">
                <RefreshCw className="w-3 h-3" /> Re-assess
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs px-2.5 py-1 rounded-lg bg-primary-500/10 border border-primary-500/30 text-primary-300 font-medium">
                {ROLE_DATA[savedTrack.roleId]?.label || savedTrack.roleId}
              </span>
              <span className="text-surface-600">→</span>
              {savedTrack.subGoalId && (
                <>
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium">
                    {getSubGoals(savedTrack.roleId).find(s => s.id === savedTrack.subGoalId)?.label || savedTrack.subGoalId}
                  </span>
                  <span className="text-surface-600">→</span>
                </>
              )}
              {savedTrack.trackId && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-medium">
                  {trackConfig?.label || savedTrack.trackId}
                </span>
              )}
            </div>
            {savedTrack.experienceLevel && (
              <p className="text-[10px] text-surface-500 mt-2 capitalize">Experience: {savedTrack.experienceLevel} · Discipline: {savedTrack.discipline}/5</p>
            )}
          </div>
        )}

        {/* Milestones */}
        {milestones.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Flag className="w-4 h-4 text-primary-400" /> Milestones Progress
            </h3>
            <div className="space-y-2">
              {milestones.map((m, i) => (
                <div key={i} className={`flex items-center gap-3 py-2 px-3 rounded-lg ${m.done ? 'bg-emerald-500/10' : 'bg-surface-800/40'}`}>
                  <button onClick={() => setMilestones(prev => prev.map((x, j) => j === i ? { ...x, done: !x.done } : x))}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${m.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-surface-600 hover:border-primary-500'}`}>
                    {m.done && <CheckCircle2 className="w-3 h-3" />}
                  </button>
                  <span className="text-xs text-primary-400 font-mono w-12 shrink-0">Day {m.day}</span>
                  <span className={`text-sm ${m.done ? 'text-surface-500 line-through' : 'text-surface-200'}`}>{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resources */}
        {userResources.length > 0 && (
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" /> Recommended Resources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {userResources.map((r, i) => (
                <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-surface-800/40 hover:bg-surface-800/60 transition-colors">
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${r.type === 'book' ? 'bg-indigo-500/20 text-indigo-400' :
                      r.type === 'youtube' ? 'bg-red-500/20 text-red-400' :
                        'bg-blue-500/20 text-blue-400'}`}>{r.type}</span>
                  <span className="text-sm text-surface-200 flex-1 truncate">{r.title}</span>
                  {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-surface-500 hover:text-primary-400 transition-colors"><ExternalLink className="w-3 h-3" /></a>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Identity Statements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary-400" /> Current Identity
            </h3>
            <textarea value={profile.identity || ''} onChange={e => updateField('identity', e.target.value)}
              placeholder="I am a disciplined person who shows up every day..." rows={3}
              className="w-full bg-surface-800/40 border border-surface-700/40 rounded-lg p-3 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50 resize-none transition-colors" />
          </div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sunrise className="w-4 h-4 text-amber-400" /> Future Identity
            </h3>
            <textarea value={profile.futureIdentity || ''} onChange={e => updateField('futureIdentity', e.target.value)}
              placeholder="In 90 days, I will have achieved my goals..." rows={3}
              className="w-full bg-surface-800/40 border border-surface-700/40 rounded-lg p-3 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50 resize-none transition-colors" />
          </div>
        </div>

        {/* Mode Selector */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Operating Mode</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {MODES.map(({ id, label, desc, icon: Icon, color }) => (
              <button key={id} onClick={() => updateField('mode', id)}
                className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${profile.mode === id ? color + ' shadow-lg' : 'border-surface-700/40 bg-surface-800/30 text-surface-400 hover:border-surface-600'}`}>
                <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-[10px] opacity-70 mt-0.5">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Principles */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Mountain className="w-4 h-4 text-emerald-400" /> Personal Principles
          </h3>
          <div className="space-y-2">
            {principles.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-surface-600 w-5 text-right shrink-0">{i + 1}.</span>
                <input value={p} onChange={e => updatePrinciple(i, e.target.value)}
                  placeholder="e.g. I show up even when I don't feel like it"
                  className="flex-1 bg-surface-800/40 border border-surface-700/40 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50 transition-colors" />
                {principles.length > 1 && (
                  <button onClick={() => removePrinciple(i)} className="text-surface-600 hover:text-red-400 text-xs transition-colors">×</button>
                )}
              </div>
            ))}
            <button onClick={addPrinciple} className="text-xs text-primary-400 hover:text-primary-300 transition-colors">+ Add principle</button>
          </div>
        </div>

        {/* Vision Notes */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Pencil className="w-4 h-4 text-primary-400" /> Vision & Philosophy
          </h3>
          <textarea value={profile.visionNotes || ''} onChange={e => updateField('visionNotes', e.target.value)}
            placeholder="Write about your long-term vision, life philosophy, and why you're on this journey..." rows={5}
            className="w-full bg-surface-800/40 border border-surface-700/40 rounded-lg p-3 text-sm text-surface-200 focus:outline-none focus:border-primary-500/50 resize-none transition-colors" />
        </div>
      </div>
    </div>
  );
}
