import { createContext, useContext, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  DAILY_SCHEDULE as DEFAULT_SCHEDULE,
  DAILY_CHECKLIST_ITEMS as DEFAULT_CHECKLIST,
  WEEKLY_DSA_TOPICS as DEFAULT_DSA_TOPICS,
  DSA_TOPIC_OPTIONS as DEFAULT_TOPIC_OPTIONS,
  PROJECTS as DEFAULT_PROJECTS,
  MONTHLY_CHECKLISTS as DEFAULT_MONTHLY,
  CS_FOCUS_BY_MONTH as DEFAULT_CS_FOCUS,
  READING_BY_MONTH as DEFAULT_READING,
  START_DATE as DEFAULT_START_DATE,
} from '../data/routineData';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [startDate, setStartDate] = useLocalStorage('config-start-date', DEFAULT_START_DATE);
  const [dailySchedule, setDailySchedule] = useLocalStorage('config-daily-schedule', DEFAULT_SCHEDULE);
  const [dailyChecklist, setDailyChecklist] = useLocalStorage('config-daily-checklist', DEFAULT_CHECKLIST);
  const [weeklyDSATopics, setWeeklyDSATopics] = useLocalStorage('config-weekly-dsa-topics', DEFAULT_DSA_TOPICS);
  const [dsaTopicOptions, setDsaTopicOptions] = useLocalStorage('config-dsa-topic-options', DEFAULT_TOPIC_OPTIONS);
  const [projects, setProjects] = useLocalStorage('config-projects', DEFAULT_PROJECTS);
  const [monthlyChecklists, setMonthlyChecklists] = useLocalStorage('config-monthly-checklists', DEFAULT_MONTHLY);
  const [csFocus, setCsFocus] = useLocalStorage('config-cs-focus', DEFAULT_CS_FOCUS);
  const [reading, setReading] = useLocalStorage('config-reading', DEFAULT_READING);
  const [weeklyTarget, setWeeklyTarget] = useLocalStorage('config-weekly-target', 57.5);
  const [totalDays, setTotalDays] = useLocalStorage('config-total-days', 90);

  const resetAll = useCallback(() => {
    setStartDate(DEFAULT_START_DATE);
    setDailySchedule(DEFAULT_SCHEDULE);
    setDailyChecklist(DEFAULT_CHECKLIST);
    setWeeklyDSATopics(DEFAULT_DSA_TOPICS);
    setDsaTopicOptions(DEFAULT_TOPIC_OPTIONS);
    setProjects(DEFAULT_PROJECTS);
    setMonthlyChecklists(DEFAULT_MONTHLY);
    setCsFocus(DEFAULT_CS_FOCUS);
    setReading(DEFAULT_READING);
    setWeeklyTarget(57.5);
    setTotalDays(90);
  }, []);

  const exportData = useCallback(() => {
    const allData = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      try { allData[key] = JSON.parse(localStorage.getItem(key)); }
      catch { allData[key] = localStorage.getItem(key); }
    }
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `routine-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const importData = useCallback((jsonStr) => {
    try {
      const data = JSON.parse(jsonStr);
      Object.entries(data).forEach(([key, value]) => {
        localStorage.setItem(key, JSON.stringify(value));
      });
      window.location.reload();
    } catch (e) {
      alert('Invalid JSON file');
    }
  }, []);

  const value = {
    startDate, setStartDate,
    dailySchedule, setDailySchedule,
    dailyChecklist, setDailyChecklist,
    weeklyDSATopics, setWeeklyDSATopics,
    dsaTopicOptions, setDsaTopicOptions,
    projects, setProjects,
    monthlyChecklists, setMonthlyChecklists,
    csFocus, setCsFocus,
    reading, setReading,
    weeklyTarget, setWeeklyTarget,
    totalDays, setTotalDays,
    resetAll,
    exportData,
    importData,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig must be used within ConfigProvider');
  return ctx;
}
