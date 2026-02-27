import { useState, useRef } from 'react';
import Header from '../components/Header';
import { useConfig } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_COLORS } from '../data/routineData';
import {
  Save, RotateCcw, Download, Upload, Plus, Trash2, GripVertical,
  Calendar, Clock, Target, BookOpen, Code2, FolderKanban, ListChecks,
  Settings as SettingsIcon, ChevronDown, ChevronUp, AlertTriangle, LogOut, RefreshCw, Sparkles, Key, Trash
} from 'lucide-react';
import { setOpenAIKey, getOpenAIKeyMasked, isAIAvailable, clearAICache } from '../lib/aiEngine';

function Section({ title, icon: Icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-surface-800/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center">
            <Icon className="w-4.5 h-4.5 text-primary-400" />
          </div>
          <h3 className="text-sm font-semibold text-surface-50">{title}</h3>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-surface-400" /> : <ChevronDown className="w-4 h-4 text-surface-400" />}
      </button>
      {open && <div className="px-4 sm:px-5 pb-4 sm:pb-5 border-t border-surface-800/50 pt-4">{children}</div>}
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="text-xs text-surface-500 mb-1 block">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors"
      />
    </div>
  );
}

export default function Settings() {
  const config = useConfig();
  const fileInputRef = useRef(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [aiKeyMasked, setAiKeyMasked] = useState(getOpenAIKeyMasked());
  const [aiActive, setAiActive] = useState(isAIAvailable());

  // --- General ---
  function handleStartDateChange(val) { config.setStartDate(val); }
  function handleTotalDaysChange(val) { config.setTotalDays(parseInt(val) || 90); }
  function handleWeeklyTargetChange(val) { config.setWeeklyTarget(parseFloat(val) || 57.5); }

  // --- Daily Schedule ---
  function addScheduleItem() {
    config.setDailySchedule(prev => [...prev, {
      time: '00:00 - 00:00', label: 'New Block', icon: 'clock', category: 'review', duration: 60, details: ''
    }]);
  }
  function updateScheduleItem(index, field, value) {
    config.setDailySchedule(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: field === 'duration' ? parseInt(value) || 0 : value } : item
    ));
  }
  function removeScheduleItem(index) {
    config.setDailySchedule(prev => prev.filter((_, i) => i !== index));
  }

  // --- Daily Checklist ---
  function addChecklistItem() {
    config.setDailyChecklist(prev => [...prev, {
      id: `custom-${Date.now()}`, label: 'New Task', category: 'review'
    }]);
  }
  function updateChecklistItem(index, field, value) {
    config.setDailyChecklist(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ));
  }
  function removeChecklistItem(index) {
    config.setDailyChecklist(prev => prev.filter((_, i) => i !== index));
  }

  // --- DSA Topics ---
  function addDSATopic() {
    config.setWeeklyDSATopics(prev => [...prev, { weeks: '?', topic: 'New Topic', problems: 14 }]);
  }
  function updateDSATopic(index, field, value) {
    config.setWeeklyDSATopics(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: field === 'problems' ? parseInt(value) || 0 : value } : item
    ));
  }
  function removeDSATopic(index) {
    config.setWeeklyDSATopics(prev => prev.filter((_, i) => i !== index));
  }

  // --- DSA Topic Options (for dropdown) ---
  const [newTopicOption, setNewTopicOption] = useState('');
  function addTopicOption() {
    if (!newTopicOption.trim()) return;
    config.setDsaTopicOptions(prev => [...prev, newTopicOption.trim()]);
    setNewTopicOption('');
  }
  function removeTopicOption(index) {
    config.setDsaTopicOptions(prev => prev.filter((_, i) => i !== index));
  }

  // --- Projects ---
  function addProject() {
    config.setProjects(prev => [...prev, {
      id: `proj-${Date.now()}`, name: 'New Project', week: '?', month: 1,
      stack: ['React'], targetHours: 20, features: ['Feature 1']
    }]);
  }
  function updateProject(index, field, value) {
    config.setProjects(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  }
  function removeProject(index) {
    config.setProjects(prev => prev.filter((_, i) => i !== index));
  }
  function addProjectFeature(projIndex) {
    config.setProjects(prev => prev.map((p, i) =>
      i === projIndex ? { ...p, features: [...p.features, 'New Feature'] } : p
    ));
  }
  function updateProjectFeature(projIndex, featIndex, value) {
    config.setProjects(prev => prev.map((p, i) =>
      i === projIndex ? { ...p, features: p.features.map((f, fi) => fi === featIndex ? value : f) } : p
    ));
  }
  function removeProjectFeature(projIndex, featIndex) {
    config.setProjects(prev => prev.map((p, i) =>
      i === projIndex ? { ...p, features: p.features.filter((_, fi) => fi !== featIndex) } : p
    ));
  }
  function updateProjectStack(projIndex, value) {
    config.setProjects(prev => prev.map((p, i) =>
      i === projIndex ? { ...p, stack: value.split(',').map(s => s.trim()).filter(Boolean) } : p
    ));
  }

  // --- Monthly Checklists ---
  function addMonthlyItem(month) {
    config.setMonthlyChecklists(prev => ({
      ...prev,
      [month]: {
        ...prev[month],
        items: [...prev[month].items, { id: `m${month}-custom-${Date.now()}`, label: 'New Goal', category: 'review' }]
      }
    }));
  }
  function updateMonthlyItem(month, index, field, value) {
    config.setMonthlyChecklists(prev => ({
      ...prev,
      [month]: {
        ...prev[month],
        items: prev[month].items.map((item, i) => i === index ? { ...item, [field]: value } : item)
      }
    }));
  }
  function removeMonthlyItem(month, index) {
    config.setMonthlyChecklists(prev => ({
      ...prev,
      [month]: {
        ...prev[month],
        items: prev[month].items.filter((_, i) => i !== index)
      }
    }));
  }
  function updateMonthlyTitle(month, title) {
    config.setMonthlyChecklists(prev => ({
      ...prev,
      [month]: { ...prev[month], title }
    }));
  }

  // --- CS Focus & Reading ---
  function updateCSFocus(month, val) {
    config.setCsFocus(prev => ({ ...prev, [month]: val }));
  }
  function updateReading(month, val) {
    config.setReading(prev => ({ ...prev, [month]: val }));
  }

  // --- Import ---
  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => config.importData(ev.target.result);
    reader.readAsText(file);
  }

  const categoryOptions = Object.keys(CATEGORY_COLORS);

  return (
    <div className="min-h-screen">
      <Header title="Settings" />
      <div className="p-4 sm:p-6 space-y-4 animate-fade-in">
        {/* Top Actions */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <button
            onClick={config.exportData}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-300 hover:text-surface-50 hover:bg-surface-700 text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" /> Export All Data
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-300 hover:text-surface-50 hover:bg-surface-700 text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" /> Import Data
          </button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <button
            onClick={() => { if (confirm('Reset ALL settings to defaults? Your tracking data (DSA problems, daily logs, etc.) will be kept.')) config.resetAll(); }}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-sm font-medium transition-colors sm:ml-auto"
          >
            <RotateCcw className="w-4 h-4" /> Reset to Defaults
          </button>
        </div>

        {/* General */}
        <Section title="General Settings" icon={SettingsIcon} defaultOpen={true}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Start Date" type="date" value={config.startDate} onChange={handleStartDateChange} />
            <InputField label="Total Days" type="number" value={config.totalDays} onChange={handleTotalDaysChange} placeholder="90" />
            <InputField label="Weekly Hour Target" type="number" value={config.weeklyTarget} onChange={handleWeeklyTargetChange} placeholder="57.5" />
          </div>
        </Section>

        {/* AI Engine */}
        <Section title="AI Engine" icon={Sparkles}>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-surface-500 mb-1 block">Gemini API Key (free at aistudio.google.com/apikey)</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-500" />
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={e => setApiKeyInput(e.target.value)}
                    placeholder={aiKeyMasked || 'sk-proj-...'}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 transition-colors"
                  />
                </div>
                <button
                  onClick={() => {
                    if (apiKeyInput.trim()) {
                      setOpenAIKey(apiKeyInput.trim());
                      setAiKeyMasked(getOpenAIKeyMasked());
                      setAiActive(true);
                      setApiKeyInput('');
                    }
                  }}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-primary-600 hover:bg-primary-500 text-white transition-colors"
                >
                  Save
                </button>
              </div>
              {aiKeyMasked && (
                <p className="text-xs text-surface-500 mt-1">Current key: {aiKeyMasked}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${aiActive ? 'bg-emerald-400' : 'bg-surface-600'}`} />
              <span className="text-xs text-surface-400">
                {aiActive ? 'AI Engine active — schedules personalized by Gemini (free)' : 'No API key set — using curated templates. Get free key at aistudio.google.com/apikey'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { clearAICache(); alert('AI cache cleared. Next generation will call OpenAI fresh.'); }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-300 hover:text-surface-100 transition-colors"
              >
                <Trash className="w-3 h-3" /> Clear AI Cache
              </button>
              {aiKeyMasked && (
                <button
                  onClick={() => {
                    setOpenAIKey('');
                    setAiKeyMasked('');
                    setAiActive(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Remove Key
                </button>
              )}
            </div>
          </div>
        </Section>

        {/* Daily Schedule */}
        <Section title="Daily Schedule" icon={Clock}>
          <div className="space-y-2 mb-3">
            {config.dailySchedule.map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-surface-800/40 border border-surface-700/30">
                <input value={item.time} onChange={e => updateScheduleItem(i, 'time', e.target.value)} className="w-32 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" placeholder="7:00 - 8:00" />
                <input value={item.label} onChange={e => updateScheduleItem(i, 'label', e.target.value)} className="flex-1 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" placeholder="Label" />
                <select value={item.category} onChange={e => updateScheduleItem(i, 'category', e.target.value)} className="w-24 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none">
                  {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" value={item.duration} onChange={e => updateScheduleItem(i, 'duration', e.target.value)} className="w-16 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none text-center" placeholder="min" />
                <button onClick={() => removeScheduleItem(i)} className="p-1 text-surface-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
          <button onClick={addScheduleItem} className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Schedule Block
          </button>
        </Section>

        {/* Daily Checklist */}
        <Section title="Daily Checklist Items" icon={ListChecks}>
          <div className="space-y-2 mb-3">
            {config.dailyChecklist.map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-surface-800/40 border border-surface-700/30">
                <input value={item.label} onChange={e => updateChecklistItem(i, 'label', e.target.value)} className="flex-1 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
                <select value={item.category} onChange={e => updateChecklistItem(i, 'category', e.target.value)} className="w-24 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none">
                  {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button onClick={() => removeChecklistItem(i)} className="p-1 text-surface-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
          <button onClick={addChecklistItem} className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Checklist Item
          </button>
        </Section>

        {/* DSA Weekly Topics */}
        <Section title="Weekly DSA Topic Plan" icon={Code2}>
          <div className="space-y-2 mb-3">
            {config.weeklyDSATopics.map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-surface-800/40 border border-surface-700/30">
                <input value={item.weeks} onChange={e => updateDSATopic(i, 'weeks', e.target.value)} className="w-20 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none text-center" placeholder="1-4" />
                <input value={item.topic} onChange={e => updateDSATopic(i, 'topic', e.target.value)} className="flex-1 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" placeholder="Topic" />
                <input type="number" value={item.problems} onChange={e => updateDSATopic(i, 'problems', e.target.value)} className="w-16 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none text-center" placeholder="14" />
                <button onClick={() => removeDSATopic(i)} className="p-1 text-surface-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
          <button onClick={addDSATopic} className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Topic Plan
          </button>

          {/* Topic options for dropdown */}
          <div className="mt-4 pt-4 border-t border-surface-800/50">
            <label className="text-xs text-surface-500 mb-2 block">DSA Topic Dropdown Options</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {config.dsaTopicOptions.map((t, i) => (
                <span key={i} className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary-500/15 text-primary-300">
                  {t}
                  <button onClick={() => removeTopicOption(i)} className="hover:text-red-400"><Trash2 className="w-2.5 h-2.5" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newTopicOption} onChange={e => setNewTopicOption(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTopicOption()} placeholder="New topic…" className="flex-1 px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
              <button onClick={addTopicOption} className="px-3 py-1.5 text-xs bg-primary-600 hover:bg-primary-500 text-white rounded transition-colors">Add</button>
            </div>
          </div>
        </Section>

        {/* Projects */}
        <Section title="Projects" icon={FolderKanban}>
          <div className="space-y-3 mb-3">
            {config.projects.map((project, pi) => (
              <div key={pi} className="p-3 rounded-lg bg-surface-800/40 border border-surface-700/30 space-y-2">
                <div className="flex items-center gap-2">
                  <input value={project.name} onChange={e => updateProject(pi, 'name', e.target.value)} className="flex-1 px-2 py-1.5 text-sm font-medium bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
                  <button onClick={() => removeProject(pi)} className="p-1 text-surface-600 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs text-surface-600 mb-0.5 block">Week</label>
                    <input value={project.week} onChange={e => updateProject(pi, 'week', e.target.value)} className="w-full px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-surface-600 mb-0.5 block">Month</label>
                    <input type="number" value={project.month} onChange={e => updateProject(pi, 'month', parseInt(e.target.value) || 1)} className="w-full px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-surface-600 mb-0.5 block">Target Hours</label>
                    <input type="number" value={project.targetHours} onChange={e => updateProject(pi, 'targetHours', parseInt(e.target.value) || 0)} className="w-full px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-surface-600 mb-0.5 block">Stack (comma-separated)</label>
                  <input value={project.stack.join(', ')} onChange={e => updateProjectStack(pi, e.target.value)} className="w-full px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" />
                </div>
                <div>
                  <label className="text-xs text-surface-600 mb-1 block">Features</label>
                  <div className="space-y-1">
                    {project.features.map((feat, fi) => (
                      <div key={fi} className="flex items-center gap-1.5">
                        <input value={feat} onChange={e => updateProjectFeature(pi, fi, e.target.value)} className="flex-1 px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none" />
                        <button onClick={() => removeProjectFeature(pi, fi)} className="p-0.5 text-surface-600 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => addProjectFeature(pi)} className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 mt-1 transition-colors">
                    <Plus className="w-3 h-3" /> Feature
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={addProject} className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Project
          </button>
        </Section>

        {/* Monthly Checklists */}
        <Section title="Monthly Success Criteria" icon={Target}>
          {[1, 2, 3].map(month => (
            <div key={month} className="mb-4 last:mb-0">
              <input
                value={config.monthlyChecklists[month]?.title || `Month ${month}`}
                onChange={e => updateMonthlyTitle(month, e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-semibold bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none mb-2"
              />
              <div className="space-y-1.5 mb-2">
                {(config.monthlyChecklists[month]?.items || []).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-1.5 rounded bg-surface-800/40 border border-surface-700/30">
                    <input value={item.label} onChange={e => updateMonthlyItem(month, i, 'label', e.target.value)} className="flex-1 px-2 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
                    <select value={item.category} onChange={e => updateMonthlyItem(month, i, 'category', e.target.value)} className="w-20 px-1 py-1 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-300 outline-none">
                      {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={() => removeMonthlyItem(month, i)} className="p-0.5 text-surface-600 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
              <button onClick={() => addMonthlyItem(month)} className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors">
                <Plus className="w-3 h-3" /> Add Goal
              </button>
            </div>
          ))}
        </Section>

        {/* CS Focus & Reading */}
        <Section title="Monthly Focus & Reading" icon={BookOpen}>
          {[1, 2, 3].map(month => (
            <div key={month} className="grid grid-cols-2 gap-3 mb-3 last:mb-0">
              <div>
                <label className="text-xs text-surface-500 mb-1 block">Month {month} CS Focus</label>
                <input value={config.csFocus[month] || ''} onChange={e => updateCSFocus(month, e.target.value)} className="w-full px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
              </div>
              <div>
                <label className="text-xs text-surface-500 mb-1 block">Month {month} Reading</label>
                <input value={config.reading[month] || ''} onChange={e => updateReading(month, e.target.value)} className="w-full px-2 py-1.5 text-xs bg-surface-800/60 border border-surface-700/50 rounded text-surface-200 outline-none" />
              </div>
            </div>
          ))}
        </Section>

        {/* Account */}
        <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Account</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (confirm('Re-run onboarding? Your data stays, but you can change your role and settings.')) {
                  localStorage.removeItem('onboarding-complete');
                  window.location.reload();
                }
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-300 hover:text-surface-100 hover:border-surface-600 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-run Onboarding
            </button>
            <button
              onClick={async () => {
                localStorage.removeItem('auth-skipped');
                localStorage.removeItem('onboarding-complete');
                localStorage.removeItem('user-role');
                localStorage.removeItem('enabled-modules');
                localStorage.removeItem('user-profile');
                try {
                  const { supabase } = await import('../lib/supabase');
                  await supabase.auth.signOut();
                } catch { }
                window.location.reload();
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-red-400 flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4" /> Danger Zone
          </h3>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm text-surface-300">Clear All Tracking Data</p>
              <p className="text-xs text-surface-500">Remove all tracking data. Config stays.</p>
            </div>
            <button
              onClick={() => {
                if (confirm('Delete ALL tracking data? This cannot be undone!')) {
                  ['dsa-problems', 'daily-logs', 'project-data', 'time-data', 'weekly-reviews', 'checklist-data', 'focus-sessions', 'habits', 'habit-completions', 'body-metrics', 'dopamine-logs'].forEach(k => localStorage.removeItem(k));
                  window.location.reload();
                }
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
            >
              Clear Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
