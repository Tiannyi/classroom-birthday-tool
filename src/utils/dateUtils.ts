import { differenceInDays, isFuture } from 'date-fns';
import type { Student } from '../types/index.js';

export function daysUntilBirthday(month: number, day: number, leapDayRule: 'before' | 'after' | 'skip' = 'before'): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  let targetMonth = month, targetDay = day;
  if (month === 2 && day === 29 && !isLeapYear(currentYear)) {
    if (leapDayRule === 'before') targetDay = 28;
    else if (leapDayRule === 'after') { targetMonth = 3; targetDay = 1; }
    else return 365;
  }
  const thisYear = new Date(currentYear, targetMonth - 1, targetDay);
  if (isToday(month, day)) return 0;
  if (isFuture(thisYear)) return differenceInDays(thisYear, now);
  let nextMonth = month, nextDay = day;
  if (month === 2 && day === 29 && !isLeapYear(currentYear + 1)) {
    if (leapDayRule === 'before') nextDay = 28;
    else if (leapDayRule === 'after') { nextMonth = 3; nextDay = 1; }
    else return 365;
  }
  return differenceInDays(new Date(currentYear + 1, nextMonth - 1, nextDay), now);
}

export function isToday(month: number, day: number): boolean {
  const now = new Date();
  return now.getMonth() + 1 === month && now.getDate() === day;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getAge(year: number): number {
  return new Date().getFullYear() - year;
}

export function getMonthName(month: number, lang: 'zh' | 'en' = 'zh'): string {
  const names = lang === 'zh'
    ? ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月']
    : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return names[month - 1] || '';
}

export function getMonthNameFull(month: number, lang: 'zh' | 'en' = 'zh'): string {
  const names = lang === 'zh'
    ? ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月']
    : ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return names[month - 1] || '';
}

export function getStudentsByMonth(students: Student[], month: number): Student[] {
  return students.filter(s => s.month === month && s.enabled).sort((a, b) => a.day - b.day);
}

export function getUpcomingBirthdays(students: Student[], limit = 10, leapDayRule: 'before' | 'after' | 'skip' = 'before'): { student: Student; daysUntil: number }[] {
  return students.filter(s => s.enabled).map(s => ({ student: s, daysUntil: daysUntilBirthday(s.month, s.day, leapDayRule) }))
    .filter(x => x.daysUntil >= 0).sort((a, b) => a.daysUntil - b.daysUntil).slice(0, limit);
}

export function getMonthDays(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function getCalendarGrid(month: number, year: number): (number | null)[] {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = getMonthDays(month, year);
  const grid: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) grid.push(null);
  for (let d = 1; d <= daysInMonth; d++) grid.push(d);
  return grid;
}

export function getWeekdayName(index: number, lang: 'zh' | 'en' = 'zh'): string {
  return (lang === 'zh' ? ['日','一','二','三','四','五','六'] : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])[index] || '';
}

export function getDaySuffix(day: number): string {
  if (day >= 11 && day <= 13) return 'th';
  switch (day % 10) { case 1: return 'st'; case 2: return 'nd'; case 3: return 'rd'; default: return 'th'; }
}
