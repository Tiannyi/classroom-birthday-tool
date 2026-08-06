import type { Student, GreetingTemplate, ReminderSettings, ReminderLog, CelebrationChecklist, RescheduledCelebration, AppSettings, ChecklistItem } from '../types/index.js';
import { useLocalStorage } from './useLocalStorage.js';
import { DEMO_STUDENTS } from '../data/demoStudents.js';

let idCounter = 0;
function genId(p = 's'): string { idCounter++; return `${p}${Date.now()}-${idCounter}`; }

export function useStudents() {
  const [students, setStudents] = useLocalStorage<Student[]>('cbt_students', []);
  const addStudent = (data: Omit<Student, 'id' | 'createdAt'>) => {
    const s: Student = { ...data, id: genId(), createdAt: new Date().toISOString() };
    setStudents(p => [...p, s]); return s;
  };
  const updateStudent = (id: string, data: Partial<Student>) => setStudents(p => p.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteStudent = (id: string) => setStudents(p => p.filter(s => s.id !== id));
  const toggleStudent = (id: string) => setStudents(p => p.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  const getStudent = (id: string) => students.find(s => s.id === id);
  const loadDemoData = () => setStudents(DEMO_STUDENTS.map((d, i) => ({ ...d, id: `demo-${i + 1}`, remindersEnabled: true, enabled: true, createdAt: new Date().toISOString() })));
  const importCSV = (csvText: string): { success: number; errors: string[] } => {
    const lines = csvText.trim().split('\n'); const errors: string[] = []; let success = 0;
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim(); if (!line) continue;
      const p = line.split(',').map(s => s.trim());
      if (p.length < 5) { errors.push(`Line ${i + 1}: insufficient fields`); continue; }
      const fn = p[0] || '', ln = p[1] || '', dn = p[2] || fn, m = parseInt(p[3]), d = parseInt(p[4]);
      if (!dn || isNaN(m) || isNaN(d) || m < 1 || m > 12 || d < 1 || d > 31) { errors.push(`Line ${i + 1}: invalid data`); continue; }
      addStudent({ firstName: fn, lastName: ln, displayName: dn, month: m, day: d, year: p[5] ? parseInt(p[5]) : undefined, interests: p[6] || undefined, strengths: p[7] || undefined, favoriteColor: p[8] || undefined, greetingLang: p[9] === 'en' ? 'en' as const : p[9] === 'both' ? 'both' as const : 'zh' as const, remindersEnabled: true, enabled: true });
      success++;
    }
    return { success, errors };
  };
  const exportCSV = (): string => {
    const h = 'firstName,lastName,displayName,birthMonth,birthDay,birthYear,interests,strengths,favoriteColor,greetingLanguage';
    return [h, ...students.filter(s => s.enabled).map(s => `${s.firstName},${s.lastName},${s.displayName},${s.month},${s.day},${s.year || ''},${s.interests || ''},${s.strengths || ''},${s.favoriteColor || ''},${s.greetingLang}`)].join('\n');
  };
  return { students, setStudents, addStudent, updateStudent, deleteStudent, toggleStudent, getStudent, loadDemoData, importCSV, exportCSV };
}

export function useGreetings() {
  const [greetings, setGreetings] = useLocalStorage<GreetingTemplate[]>('cbt_greetings', []);
  const addGreeting = (g: Omit<GreetingTemplate, 'id' | 'createdAt'>) => {
    const ng: GreetingTemplate = { ...g, id: genId('g'), createdAt: new Date().toISOString() };
    setGreetings(p => [...p, ng]); return ng;
  };
  const getGreetingsForStudent = (studentId: string) => greetings.filter(g => g.studentId === studentId);
  const deleteGreeting = (id: string) => setGreetings(p => p.filter(g => g.id !== id));
  return { greetings, addGreeting, getGreetingsForStudent, deleteGreeting };
}

export function useReminders() {
  const [settings, setSettings] = useLocalStorage<ReminderSettings>('cbt_reminder_settings', { enabled: false, email: '', daysBefore7: true, daysBefore3: true, dayOf: true, customDays: 5, customEnabled: false });
  const [logs, setLogs] = useLocalStorage<ReminderLog[]>('cbt_reminder_logs', []);
  const addLog = (log: Omit<ReminderLog, 'id'>) => setLogs(p => [...p, { ...log, id: genId('r') }]);
  const clearLogs = () => setLogs([]);
  const hasBeenSent = (studentId: string, type: string) => logs.some(l => l.studentId === studentId && l.type === type);
  return { settings, setSettings, logs, addLog, clearLogs, hasBeenSent };
}

export function useChecklist() {
  const [checklist, setChecklist] = useLocalStorage<CelebrationChecklist[]>('cbt_checklist', []);
  const defaults = (): ChecklistItem[] => [
    { id: genId('ci'), label: '生日贺卡', labelEn: 'Birthday card', checked: false, custom: false },
    { id: genId('ci'), label: '生日帽', labelEn: 'Crown', checked: false, custom: false },
    { id: genId('ci'), label: '班级通知', labelEn: 'Classroom message', checked: false, custom: false },
    { id: genId('ci'), label: '祝福准备', labelEn: 'Poem or greeting', checked: false, custom: false },
    { id: genId('ci'), label: '零食政策', labelEn: 'Treat policy', checked: false, custom: false },
    { id: genId('ci'), label: '联系家长', labelEn: 'Family contacted', checked: false, custom: false },
    { id: genId('ci'), label: '确认庆祝日期', labelEn: 'Celebration date confirmed', checked: false, custom: false },
    { id: genId('ci'), label: '庆祝完成', labelEn: 'Celebration completed', checked: false, custom: false },
  ];
  const getChecklist = (studentId: string, year: number): CelebrationChecklist => {
    const existing = checklist.find(c => c.studentId === studentId && c.year === year);
    if (existing) return existing;
    const n: CelebrationChecklist = { studentId, year, items: defaults() };
    setChecklist(p => [...p, n]); return n;
  };
  const updateChecklist = (studentId: string, year: number, items: ChecklistItem[]) => setChecklist(p => p.map(c => c.studentId === studentId && c.year === year ? { ...c, items } : c));
  const addCustomItem = (studentId: string, year: number, label: string, labelEn: string) => setChecklist(p => p.map(c => c.studentId === studentId && c.year === year ? { ...c, items: [...c.items, { id: genId('ci'), label, labelEn, checked: false, custom: true }] } : c));
  const removeCustomItem = (studentId: string, year: number, itemId: string) => setChecklist(p => p.map(c => c.studentId === studentId && c.year === year ? { ...c, items: c.items.filter(i => i.id !== itemId) } : c));
  const resetChecklist = (studentId: string, year: number) => setChecklist(p => p.map(c => c.studentId === studentId && c.year === year ? { ...c, items: c.items.map(i => ({ ...i, checked: false })) } : c));
  return { checklist, getChecklist, updateChecklist, addCustomItem, removeCustomItem, resetChecklist };
}

export function useRescheduled() {
  const [rescheduled, setRescheduled] = useLocalStorage<RescheduledCelebration[]>('cbt_rescheduled', []);
  const addRescheduled = (r: RescheduledCelebration) => setRescheduled(p => [...p, r]);
  const getRescheduled = (studentId: string) => rescheduled.find(r => r.studentId === studentId);
  const removeRescheduled = (studentId: string) => setRescheduled(p => p.filter(r => r.studentId !== studentId));
  return { rescheduled, addRescheduled, getRescheduled, removeRescheduled };
}

export function useAppSettings() {
  const [settings, setSettings] = useLocalStorage<AppSettings>('cbt_settings', {
    classroomName: '', teacherName: '', teacherEmail: '', defaultGreetingLang: 'zh', defaultReminderDays: 3,
    leapDayRule: 'before', privacyMode: false, privacyShowInitials: false, reducedMotion: false, celebrationMusic: true, language: 'zh',
  });
  return { settings, setSettings };
}
