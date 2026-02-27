import { useMemo, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useConfig } from '../context/ConfigContext';
import { format, startOfWeek, addDays, parseISO, isAfter } from 'date-fns';

const INTENSITY_COLORS = [
  'bg-surface-800',
  'bg-emerald-900/60',
  'bg-emerald-700/70',
  'bg-emerald-500/80',
  'bg-emerald-400',
];

export default function ActivityHeatmap() {
  const { startDate, totalDays, dailyChecklist } = useConfig();
  const [dailyLogs] = useLocalStorage('daily-logs', {});
  const [tooltip, setTooltip] = useState(null);

  const { grid } = useMemo(() => {
    const start = parseISO(startDate);
    const end = addDays(start, totalDays - 1);
    const today = new Date();
    const effectiveEnd = isAfter(end, today) ? today : end;

    const firstSunday = startOfWeek(start, { weekStartsOn: 0 });
    const weeks = [];
    let currentWeek = [];
    let currentDate = firstSunday;

    while (currentDate <= effectiveEnd || currentWeek.length > 0) {
      const dayOfWeek = currentDate.getDay();
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      const isInRange = currentDate >= start && currentDate <= effectiveEnd;

      if (isInRange) {
        const log = dailyLogs[dateStr];
        const checkedCount = log ? Object.values(log.checklist || {}).filter(Boolean).length : 0;
        const totalItems = dailyChecklist.length;
        const ratio = totalItems > 0 ? checkedCount / totalItems : 0;
        const intensity = checkedCount === 0 ? 0 : ratio < 0.25 ? 1 : ratio < 0.5 ? 2 : ratio < 0.75 ? 3 : 4;

        const completedTasks = [];
        if (log && log.checklist) {
          dailyChecklist.forEach(item => {
            if (log.checklist[item.id]) completedTasks.push(item.label);
          });
        }

        currentWeek.push({
          date: dateStr,
          displayDate: format(currentDate, 'EEE, MMM d'),
          intensity,
          checkedCount,
          totalItems,
          completedTasks,
          energy: log?.energy || null,
          mockInterviews: log?.mockInterviews || 0,
          hasLog: !!log,
        });
      } else {
        currentWeek.push(null);
      }

      if (dayOfWeek === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
        if (currentDate > effectiveEnd) break;
      }
      currentDate = addDays(currentDate, 1);
    }
    if (currentWeek.length > 0) weeks.push(currentWeek);

    return { grid: weeks };
  }, [startDate, totalDays, dailyLogs, dailyChecklist]);

  const handleMouseEnter = useCallback((e, day) => {
    if (!day) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      ...day,
      left: rect.right + 10,
      top: rect.top + rect.height / 2,
    });
  }, []);

  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  const tooltipCard = tooltip ? createPortal(
    <div
      style={{
        position: 'fixed',
        left: tooltip.left,
        top: tooltip.top,
        transform: 'translateY(-50%)',
        zIndex: 99999,
        pointerEvents: 'none',
      }}
    >
      <div className="bg-surface-900 border border-surface-600 rounded-lg shadow-2xl shadow-surface-950/50 p-3 min-w-[190px] max-w-[250px]">
        {/* Arrow pointing left */}
        <div
          style={{
            position: 'absolute',
            left: -6,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 0,
            height: 0,
            borderTop: '6px solid transparent',
            borderBottom: '6px solid transparent',
            borderRight: '6px solid #475569',
          }}
        />

        <p className="text-xs font-semibold text-surface-50 mb-1.5">{tooltip.displayDate}</p>

        {!tooltip.hasLog ? (
          <p className="text-[11px] text-surface-500 italic">No activity logged</p>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[11px] font-medium ${tooltip.intensity >= 3 ? 'text-emerald-400' : tooltip.intensity >= 1 ? 'text-amber-400' : 'text-surface-500'}`}>
                {tooltip.checkedCount}/{tooltip.totalItems} tasks
              </span>
              {tooltip.energy && (
                <span className="text-[10px] text-surface-500">
                  Energy: {['', 'Low', 'Below Avg', 'Avg', 'Good', 'Amazing'][tooltip.energy]}
                </span>
              )}
            </div>

            {tooltip.completedTasks.length > 0 && (
              <div className="space-y-0.5 border-t border-surface-700 pt-1.5 mt-1">
                {tooltip.completedTasks.slice(0, 5).map((task, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-[10px] text-surface-300 truncate">{task}</span>
                  </div>
                ))}
                {tooltip.completedTasks.length > 5 && (
                  <p className="text-[10px] text-surface-500">+{tooltip.completedTasks.length - 5} more</p>
                )}
              </div>
            )}

            {tooltip.mockInterviews > 0 && (
              <p className="text-[10px] text-surface-500 mt-1.5">
                {tooltip.mockInterviews} mock interview{tooltip.mockInterviews > 1 ? 's' : ''}
              </p>
            )}
          </>
        )}
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div className="rounded-xl bg-surface-900/80 border border-surface-700/50 p-4 sm:p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">Activity</h3>
        <div className="flex items-center gap-1.5 text-[10px] text-surface-500">
          <span>Less</span>
          {INTENSITY_COLORS.map((color, i) => (
            <div key={i} className={`w-2.5 h-2.5 rounded-sm ${color}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-flex gap-[3px]">
          <div className="flex flex-col gap-[3px] mr-1">
            {dayLabels.map((label, i) => (
              <div key={i} className="h-[13px] flex items-center">
                <span className="text-[9px] text-surface-500 w-6 text-right">{label}</span>
              </div>
            ))}
          </div>

          {grid.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) => (
                <div
                  key={di}
                  className={`w-[13px] h-[13px] rounded-sm transition-colors duration-200 ${day ? `${INTENSITY_COLORS[day.intensity]} hover:ring-2 hover:ring-primary-400/60 cursor-pointer` : 'bg-transparent'
                    }`}
                  onMouseEnter={(e) => handleMouseEnter(e, day)}
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {tooltipCard}
    </div>
  );
}
