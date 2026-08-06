import { useNavigate, useParams } from 'react-router-dom';
import { useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { getMonthName, getStudentsByMonth, daysUntilBirthday, isToday } from '../utils/dateUtils.js';
import { MONTH_COLORS } from '../types/index.js';

export default function MonthView() {
  const navigate = useNavigate();
  const { month: monthParam } = useParams();
  const { students } = useStudents();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const month = parseInt(monthParam || '1');
  const ms = getStudentsByMonth(students, month);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="btn-secondary !px-3 !py-1.5">← {lang === 'zh' ? '返回' : 'Back'}</button>
        <h1 className="page-title mb-0" style={{ color: MONTH_COLORS[month] }}>{getMonthName(month, lang)} ({ms.length})</h1>
      </div>
      {ms.length === 0 ? (
        <div className="card text-center py-12"><div className="text-4xl mb-3">📅</div><p className="text-gray-500">{lang === 'zh' ? '本月没有生日' : 'No birthdays this month'}</p></div>
      ) : (
        <div className="grid gap-3">
          {ms.map(s => {
            const d = daysUntilBirthday(s.month, s.day, settings.leapDayRule);
            const today = isToday(s.month, s.day);
            return (
              <button key={s.id} onClick={() => navigate(`/student/${s.id}`)} className="card flex items-center gap-4 p-4 text-left" style={{ borderLeft: `4px solid ${MONTH_COLORS[month]}` }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: MONTH_COLORS[month] }}>{s.displayName.charAt(0)}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">{s.displayName}</div>
                  <div className="text-sm text-gray-500">{getMonthName(month, lang)} {s.day}{s.year && !settings.privacyMode ? ` · ${new Date().getFullYear() - s.year}${lang === 'zh' ? '岁' : 'yo'}` : ''}</div>
                </div>
                <div className={`text-sm font-semibold px-3 py-1 rounded-full ${today ? 'bg-pink-100 text-pink-700 animate-pulse-soft' : d <= 3 ? 'bg-orange-100 text-orange-700' : d <= 7 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                  {today ? (lang === 'zh' ? '🎉 今天！' : '🎉 Today!') : d === 0 ? (lang === 'zh' ? '已过' : 'Passed') : lang === 'zh' ? `${d} 天后` : `In ${d} days`}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
