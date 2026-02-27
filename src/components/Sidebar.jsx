import { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, CalendarCheck, Code2, FolderKanban,
  Clock, ListChecks, BookOpen, Settings, Flame, X,
  Timer, CheckSquare, Heart, User, AlertTriangle, BarChart3,
  Target, GraduationCap
} from 'lucide-react';
import { useConfig } from '../context/ConfigContext';
import { getCurrentDay, getProgress } from '../lib/utils';
import { ALL_MODULES, ROLES } from '../data/routineData';
import { getSavedTrack, getTrackLabel } from '../data/decisionTree';

const ICON_MAP = {
  LayoutDashboard, CalendarCheck, Code2, FolderKanban,
  Clock, ListChecks, BookOpen, Settings, Timer,
  CheckSquare, Heart, User, AlertTriangle, BarChart3,
  Target, GraduationCap,
};

function getGroupLabel(group) {
  switch (group) {
    case 'core': return 'Core';
    case 'skill': return 'Skill';
    case 'productivity': return 'Productivity';
    case 'systems': return 'Systems';
    case 'review': return 'Review';
    case 'settings': return null;
    default: return null;
  }
}

export default function Sidebar({ isOpen, onClose }) {
  const { startDate, totalDays } = useConfig();
  const day = getCurrentDay(startDate);
  const progress = getProgress(startDate, totalDays);

  // Read role + enabled modules
  const userRole = localStorage.getItem('user-role') || 'general';
  const extraModules = JSON.parse(localStorage.getItem('enabled-modules') || '[]');
  const role = ROLES[userRole] || ROLES.general;

  // Track label from decision tree
  const savedTrack = getSavedTrack();
  const trackLabel = savedTrack ? getTrackLabel(savedTrack.roleId, savedTrack.subGoalId, savedTrack.trackId) : '';

  // Build dynamic nav
  const navModules = useMemo(() => {
    const universalIds = Object.values(ALL_MODULES).filter(m => m.universal).map(m => m.id);
    const roleIds = role.modules || [];
    const activeIds = [...new Set([...universalIds, ...roleIds, ...extraModules])];
    return activeIds.map(id => ALL_MODULES[id]).filter(Boolean);
  }, [userRole, extraModules]);

  // Group by section
  const sections = useMemo(() => {
    const groups = {};
    const ORDER = ['core', 'skill', 'productivity', 'systems', 'review', 'settings'];
    navModules.forEach(m => {
      const g = m.group || 'core';
      if (!groups[g]) groups[g] = [];
      groups[g].push(m);
    });
    return ORDER.map(g => ({ group: g, label: getGroupLabel(g), items: groups[g] || [] })).filter(s => s.items.length > 0);
  }, [navModules]);

  const profileData = JSON.parse(localStorage.getItem('user-profile') || '{}');
  const userName = profileData.name || 'User';

  return (
    <aside
      className={`
        fixed top-0 left-0 h-screen z-40 flex flex-col
        w-64 bg-surface-900/95 backdrop-blur-xl border-r border-surface-700/50
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}
    >
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-surface-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-surface-50" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-surface-50 tracking-tight">Recurse</h1>
            <p className="text-[10px] text-surface-400 font-mono">{trackLabel || role.label}</p>
          </div>
        </div>
        <button onClick={onClose} className="md:hidden p-1.5 rounded-lg text-surface-400 hover:text-surface-50 hover:bg-surface-800 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Day Progress */}
      <div className="px-4 py-2.5 border-b border-surface-700/50">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-surface-400">Day {Math.min(day, totalDays)} / {totalDays}</span>
          <span className="text-primary-400 font-semibold">{progress}%</span>
        </div>
        <div className="w-full h-1 bg-surface-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Dynamic Nav */}
      <nav className="flex-1 py-2 px-2 overflow-y-auto space-y-0.5">
        {sections.map((section, si) => (
          <div key={si}>
            {section.label && (
              <p className="text-[9px] text-surface-600 uppercase tracking-widest font-semibold px-3 pt-3 pb-1">{section.label}</p>
            )}
            {section.items.map(m => {
              const Icon = ICON_MAP[m.icon] || LayoutDashboard;
              return (
                <NavLink
                  key={m.path}
                  to={m.path}
                  end={m.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-200 group
                    ${isActive
                      ? 'bg-primary-500/15 text-primary-300 shadow-sm shadow-primary-500/10'
                      : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  <span>{m.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-surface-700/50 flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center text-[10px] font-bold text-primary-400">
          {userName.charAt(0).toUpperCase()}
        </div>
        <span className="text-[11px] text-surface-500 truncate">{userName}</span>
      </div>
    </aside>
  );
}
