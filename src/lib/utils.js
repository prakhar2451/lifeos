import { differenceInDays, format, parseISO, startOfDay } from 'date-fns';

export function getCurrentDay(startDate) {
  const start = startOfDay(parseISO(startDate));
  const today = startOfDay(new Date());
  return Math.max(1, differenceInDays(today, start) + 1);
}

export function getCurrentWeek(startDate) {
  return Math.ceil(getCurrentDay(startDate) / 7);
}

export function getCurrentMonth(startDate) {
  const day = getCurrentDay(startDate);
  if (day <= 30) return 1;
  if (day <= 60) return 2;
  return 3;
}

export function getProgress(startDate, totalDays = 90) {
  const day = getCurrentDay(startDate);
  return Math.min(100, Math.round((day / totalDays) * 100));
}

export function formatDate(date) {
  return format(new Date(date), 'yyyy-MM-dd');
}

export function formatDisplayDate(date) {
  return format(new Date(date), 'MMM d, yyyy');
}

export function getToday() {
  return formatDate(new Date());
}
