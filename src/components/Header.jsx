import { useConfig } from '../context/ConfigContext';
import { useTheme } from '../context/ThemeContext';
import { useOutletContext } from 'react-router-dom';
import { getCurrentDay, getCurrentWeek, getCurrentMonth } from '../lib/utils';
import { Calendar, Target, BookOpen, Menu, Sun, Moon } from 'lucide-react';
import { format } from 'date-fns';

export default function Header({ title }) {
  const { startDate, reading } = useConfig();
  const { theme, toggleTheme } = useTheme();
  const { onMenuClick } = useOutletContext();
  const day = getCurrentDay(startDate);
  const week = getCurrentWeek(startDate);
  const month = getCurrentMonth(startDate);
  const today = format(new Date(), 'EEEE, MMMM d');

  return (
    <header className="sticky top-0 z-20 bg-surface-950/80 backdrop-blur-xl border-b border-surface-700/50 px-4 sm:px-6 py-3 sm:py-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        {/* Left: hamburger + title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-1 rounded-lg text-surface-400 hover:text-surface-50 hover:bg-surface-800/60 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-surface-50 truncate">{title}</h1>
            <p className="text-xs sm:text-sm text-surface-400 mt-0.5 hidden sm:block">{today}</p>
          </div>
        </div>

        {/* Right: badges + theme toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-800/60 border border-surface-700/50">
            <Calendar className="w-3.5 h-3.5 text-primary-400" />
            <span className="text-xs font-medium text-surface-300">W{week}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-800/60 border border-surface-700/50">
            <Target className="w-3.5 h-3.5 text-accent-400" />
            <span className="text-xs font-medium text-surface-300">M{month}</span>
          </div>
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-800/60 border border-surface-700/50">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-medium text-surface-300 max-w-[180px] truncate">{reading[month]}</span>
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-400 hover:text-surface-50 hover:border-primary-500/50 transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
