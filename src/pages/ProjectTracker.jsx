import { useState } from 'react';
import Header from '../components/Header';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { getCurrentMonth } from '../lib/utils';
import { CheckCircle2, Circle, ExternalLink, Github, ChevronDown, ChevronUp, Plus } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'not-started', label: 'Not Started', color: 'bg-surface-500/20 text-surface-400' },
  { value: 'in-progress', label: 'In Progress', color: 'bg-blue-500/20 text-blue-400' },
  { value: 'done', label: 'Completed', color: 'bg-green-500/20 text-green-400' },
];

export default function ProjectTracker() {
  const { projects, startDate } = useConfig();
  const [projectData, setProjectData] = useLocalStorage('project-data', {});
  const [expanded, setExpanded] = useState(null);

  function getProjectState(projectId) {
    return projectData[projectId] || { status: 'not-started', hoursLogged: 0, githubUrl: '', deployedUrl: '', featuresCompleted: {}, notes: '' };
  }
  function updateProject(projectId, updates) {
    setProjectData(prev => ({ ...prev, [projectId]: { ...getProjectState(projectId), ...updates } }));
  }
  function toggleFeature(projectId, featureIndex) {
    const state = getProjectState(projectId);
    updateProject(projectId, { featuresCompleted: { ...state.featuresCompleted, [featureIndex]: !state.featuresCompleted[featureIndex] } });
  }

  const completed = projects.filter(p => getProjectState(p.id).status === 'done').length;
  const inProgress = projects.filter(p => getProjectState(p.id).status === 'in-progress').length;

  return (
    <div className="min-h-screen">
      <Header title="Project Tracker" />
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 animate-fade-in">
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 text-center"><p className="text-2xl font-bold text-surface-50">{completed}</p><p className="text-xs text-surface-500 mt-1">Completed</p></div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 text-center"><p className="text-2xl font-bold text-blue-400">{inProgress}</p><p className="text-xs text-surface-500 mt-1">In Progress</p></div>
          <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 text-center"><p className="text-2xl font-bold text-surface-400">{projects.length - completed - inProgress}</p><p className="text-xs text-surface-500 mt-1">Not Started</p></div>
        </div>

        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-surface-800/60 flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 text-surface-600" />
              </div>
              <h3 className="text-lg font-semibold text-surface-300">No projects yet</h3>
              <p className="text-sm text-surface-500 mt-2 max-w-sm mx-auto">
                Go to <strong className="text-primary-400">Settings</strong> to add projects with features, tech stack, and target hours.
              </p>
            </div>
          ) : (
            projects.map((project, idx) => {
              const state = getProjectState(project.id);
              const isExpanded = expanded === project.id;
              const completedFeatures = Object.values(state.featuresCompleted).filter(Boolean).length;
              const totalFeatures = project.features.length;
              const featurePct = totalFeatures > 0 ? Math.round((completedFeatures / totalFeatures) * 100) : 0;
              const statusInfo = STATUS_OPTIONS.find(s => s.value === state.status) || STATUS_OPTIONS[0];
              return (
                <div key={project.id} className="rounded-xl bg-surface-900/80 border border-surface-700/50 overflow-hidden hover:border-surface-600/50 transition-all duration-200">
                  <div className="flex items-center justify-between p-5 cursor-pointer" onClick={() => setExpanded(isExpanded ? null : project.id)}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${state.status === 'done' ? 'bg-green-500/20 text-green-400' : state.status === 'in-progress' ? 'bg-blue-500/20 text-blue-400' : 'bg-surface-700/50 text-surface-400'}`}>{project.name.charAt(0)}</div>
                      <div>
                        <h3 className="text-base font-semibold text-surface-50">{project.name}</h3>
                        <div className="flex items-center gap-2 mt-1"><span className="text-xs text-surface-500">Week {project.week} • Month {project.month}</span><span className={`text-xs px-2 py-0.5 rounded-full ${statusInfo.color}`}>{statusInfo.label}</span></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block"><p className="text-sm font-medium text-surface-300">{completedFeatures}/{totalFeatures} features</p><p className="text-xs text-surface-500">{state.hoursLogged || 0}/{project.targetHours}h logged</p></div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-surface-400" /> : <ChevronDown className="w-5 h-5 text-surface-400" />}
                    </div>
                  </div>
                  <div className="px-5 pb-2"><div className="w-full h-1.5 bg-surface-800 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500" style={{ width: `${featurePct}%` }} /></div></div>
                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 border-t border-surface-800/50 mt-2 pt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div><label className="text-xs text-surface-500 mb-1 block">Status</label><select value={state.status} onChange={e => updateProject(project.id, { status: e.target.value })} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-300 outline-none">{STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
                        <div><label className="text-xs text-surface-500 mb-1 block">Hours Logged</label><input type="number" value={state.hoursLogged || ''} onChange={e => updateProject(project.id, { hoursLogged: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 outline-none focus:border-primary-500/50" placeholder="0" /></div>
                        <div><label className="text-xs text-surface-500 mb-1 block">Tech Stack</label><div className="flex flex-wrap gap-1 mt-1">{project.stack.map(tech => (<span key={tech} className="text-xs px-2 py-0.5 rounded-full bg-primary-500/15 text-primary-300">{tech}</span>))}</div></div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><label className="text-xs text-surface-500 mb-1 block flex items-center gap-1"><Github className="w-3 h-3" /> GitHub URL</label><input type="url" value={state.githubUrl || ''} onChange={e => updateProject(project.id, { githubUrl: e.target.value })} placeholder="https://github.com/..." className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" /></div>
                        <div><label className="text-xs text-surface-500 mb-1 block flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Deployed URL</label><input type="url" value={state.deployedUrl || ''} onChange={e => updateProject(project.id, { deployedUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50" /></div>
                      </div>
                      <div>
                        <label className="text-xs text-surface-500 mb-2 block">Features</label>
                        <div className="space-y-1.5">
                          {project.features.map((feature, i) => {
                            const done = !!state.featuresCompleted[i];
                            return (<button key={i} onClick={() => toggleFeature(project.id, i)} className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg transition-colors ${done ? 'bg-surface-800/30' : 'bg-surface-800/60 hover:bg-surface-800/80'}`}>
                              {done ? <CheckCircle2 className="w-4 h-4 text-accent-400 shrink-0" /> : <Circle className="w-4 h-4 text-surface-500 shrink-0" />}
                              <span className={`text-sm ${done ? 'text-surface-500 line-through' : 'text-surface-200'}`}>{feature}</span>
                            </button>);
                          })}
                        </div>
                      </div>
                      <div><label className="text-xs text-surface-500 mb-1 block">Notes</label><textarea value={state.notes || ''} onChange={e => updateProject(project.id, { notes: e.target.value })} placeholder="Challenges, learnings, decisions..." rows={3} className="w-full px-3 py-2 text-sm bg-surface-800/60 border border-surface-700/50 rounded-lg text-surface-200 placeholder:text-surface-600 outline-none focus:border-primary-500/50 resize-none" /></div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
