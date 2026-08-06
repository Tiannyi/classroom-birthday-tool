export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  month: number;
  day: number;
  year?: number;
  interests?: string;
  strengths?: string;
  favoriteColor?: string;
  greetingLang: 'zh' | 'en' | 'both';
  remindersEnabled: boolean;
  enabled: boolean;
  createdAt: string;
}

export interface GreetingTemplate {
  id: string;
  studentId: string;
  style: GreetingStyle;
  content: string;
  createdAt: string;
}

export type GreetingStyle = 'warm' | 'funny' | 'encouraging' | 'short' | 'classroom' | 'acrostic-zh' | 'acrostic-en' | 'bilingual';

export interface ReminderSettings {
  enabled: boolean;
  email: string;
  daysBefore7: boolean;
  daysBefore3: boolean;
  dayOf: boolean;
  customDays: number;
  customEnabled: boolean;
}

export interface ReminderLog {
  id: string;
  studentId: string;
  studentName: string;
  type: string;
  sentAt: string;
  status: 'sent' | 'simulated';
}

export interface ChecklistItem {
  id: string;
  label: string;
  labelEn: string;
  checked: boolean;
  custom: boolean;
}

export interface CelebrationChecklist {
  studentId: string;
  year: number;
  items: ChecklistItem[];
}

export interface RescheduledCelebration {
  studentId: string;
  originalDate: string;
  celebrationDate: string;
  reason: 'weekend' | 'holiday' | 'absent' | 'early' | 'late' | 'other';
  note?: string;
}

export interface AppSettings {
  classroomName: string;
  teacherName: string;
  teacherEmail: string;
  defaultGreetingLang: 'zh' | 'en' | 'both';
  defaultReminderDays: number;
  leapDayRule: 'before' | 'after' | 'skip';
  privacyMode: boolean;
  privacyShowInitials: boolean;
  reducedMotion: boolean;
  celebrationMusic: boolean;
  language: 'zh' | 'en';
}

export interface DemoStudent {
  firstName: string;
  lastName: string;
  displayName: string;
  month: number;
  day: number;
  year?: number;
  interests?: string;
  strengths?: string;
  favoriteColor?: string;
  greetingLang: 'zh' | 'en' | 'both';
}

export const MONTH_COLORS: Record<number, string> = {
  1: '#FF6B6B', 2: '#FF8E72', 3: '#FFD93D', 4: '#6BCB77',
  5: '#4D96FF', 6: '#9B59B6', 7: '#FF6B6B', 8: '#FF8E72',
  9: '#FFD93D', 10: '#6BCB77', 11: '#4D96FF', 12: '#9B59B6',
};

export const MONTH_COLORS_LIGHT: Record<number, string> = {
  1: '#FFE8E8', 2: '#FFE8E0', 3: '#FFF8D0', 4: '#E0F5E0',
  5: '#D0E4FF', 6: '#E8D0F5', 7: '#FFE8E8', 8: '#FFE8E0',
  9: '#FFF8D0', 10: '#E0F5E0', 11: '#D0E4FF', 12: '#E8D0F5',
};

export const GREETING_STYLES_ZH: Record<GreetingStyle, string> = {
  warm: '温暖', funny: '搞笑', encouraging: '鼓励', short: '简短',
  classroom: '班级寄语', 'acrostic-zh': '中文藏头诗', 'acrostic-en': '英文姓名诗', bilingual: '双语祝福',
};

export const GREETING_STYLES_EN: Record<GreetingStyle, string> = {
  warm: 'Warm', funny: 'Funny', encouraging: 'Encouraging', short: 'Short',
  classroom: 'Classroom', 'acrostic-zh': 'Chinese Acrostic', 'acrostic-en': 'English Name Poem', bilingual: 'Bilingual',
};
