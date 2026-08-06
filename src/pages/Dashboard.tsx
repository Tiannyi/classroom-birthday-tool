import { useNavigate } from 'react-router-dom';
import { useStudents, useAppSettings, useRescheduled } from '../hooks/useAppStore.js';
import { getUpcomingBirthdays, getMonthName, getStudentsByMonth, isToday } from '../utils/dateUtils.js';
import { MONTH_COLORS, MONTH_COLORS_LIGHT } from '../types/index.js';
import { Plus, PartyPopper, CalendarDays, Gift, Download } from 'lucide-react';

export default function Dashboard() {
  const { students } = useStudents();
  const { settings } = useAppSettings();
  const { getRescheduled } = useRescheduled();
  const lang = settings.language;
  const navigate = useNavigate();
  const upcoming = getUpcomingBirthdays(students, 10, settings.leapDayRule);
  const todayStudents = students.filter(s => s.enabled && isToday(s.month, s.day));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">{lang === 'zh' ? '🎂 班级生日工具' : '🎂 Classroom Birthday Tool'}</h1>
        <p className="text-white/80 mt-1">{new Date().toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p className="text-white/70 mt-1 text-sm">{lang === 'zh' ? `共有 ${students.filter(s => s.enabled).length} 位学生` : `${students.filter(s => s.enabled).length} students enrolled`}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={() => navigate('/students')} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition flex items-center gap-2"><Plus size={16} />{lang === 'zh' ? '添加学生' : 'Add Student'}</button>
          {todayStudents.length > 0 && <button onClick={() => navigate(`/celebration/${todayStudents[0].id}`)} className="bg-yellow-400 text-purple-800 px-4 py-2 rounded-xl text-sm font-bold hover:bg-yellow-300 transition flex items-center gap-2"><PartyPopper size={16} />{lang === 'zh' ? '开始庆祝' : 'Celebrate!'}</button>}
        </div>
      </div>

      {todayStudents.length > 0 && (
        <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4">
          <h2 className="font-bold text-pink-700 flex items-center gap-2"><PartyPopper size={18} />{lang === 'zh' ? '今天生日！' : 'Birthday Today!'}</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {todayStudents.map(s => (
              <button key={s.id} onClick={() => navigate(`/celebration/${s.id}`)} className="bg-pink-100 text-pink-700 px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-pink-200 transition">{s.displayName} 🎉</button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="section-title flex items-center gap-2"><CalendarDays size={18} />{lang === 'zh' ? '即将到来的生日' : 'Upcoming Birthdays'}</h2>
        {upcoming.length === 0 ? <p className="text-gray-400 text-sm">{lang === 'zh' ? '暂无即将到来的生日' : 'No upcoming birthdays'}</p> : (
          <div className="space-y-2">
            {upcoming.map(({ student: s, daysUntil: d }) => {
              const rescheduled = getRescheduled(s.id);
              return (
                <button key={s.id} onClick={() => navigate(`/student/${s.id}`)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition text-left ${d === 0 ? 'bg-pink-50 border border-pink-200' : d <= 3 ? 'bg-orange-50 border border-orange-200' : d <= 7 ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: MONTH_COLORS[s.month] }}>{s.displayName.charAt(0)}</div>
                    <div>
                      <div className="font-medium text-gray-800">{s.displayName}</div>
                      <div className="text-xs text-gray-500">
                        {getMonthName(s.month, lang)} {s.day}
                        {rescheduled && <span className="text-amber-600 ml-1">🎯 {rescheduled.celebrationDate}</span>}
                      </div>
                    </div>
                  </div>
                  <div className={`text-sm font-semibold px-3 py-1 rounded-full ${d === 0 ? 'bg-pink-100 text-pink-700' : d <= 3 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                    {d === 0 ? (lang === 'zh' ? '今天！' : 'Today!') : d === 1 ? (lang === 'zh' ? '明天' : 'Tomorrow') : lang === 'zh' ? `${d} 天后` : `In ${d} days`}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button onClick={() => navigate('/students')} className="card flex flex-col items-center gap-2 py-4 hover:shadow-md"><Plus size={24} className="text-blue-500" /><span className="text-sm font-medium">{lang === 'zh' ? '添加学生' : 'Add Student'}</span></button>
        <button onClick={() => navigate('/greeting')} className="card flex flex-col items-center gap-2 py-4 hover:shadow-md"><Gift size={24} className="text-pink-500" /><span className="text-sm font-medium">{lang === 'zh' ? '生成祝福' : 'Greeting'}</span></button>
        <button onClick={() => navigate('/calendar')} className="card flex flex-col items-center gap-2 py-4 hover:shadow-md"><CalendarDays size={24} className="text-green-500" /><span className="text-sm font-medium">{lang === 'zh' ? '查看日历' : 'Calendar'}</span></button>
        <button onClick={() => navigate('/import')} className="card flex flex-col items-center gap-2 py-4 hover:shadow-md"><Download size={24} className="text-purple-500" /><span className="text-sm font-medium">{lang === 'zh' ? '导入学生' : 'Import'}</span></button>
      </div>

      <h2 className="section-title">{lang === 'zh' ? '按月份查看' : 'Browse by Month'}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => {
          const ms = getStudentsByMonth(students, m);
          return (
            <button key={m} onClick={() => navigate(`/month/${m}`)} className="month-card" style={{ backgroundColor: MONTH_COLORS_LIGHT[m], borderColor: MONTH_COLORS[m] }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: MONTH_COLORS[m] }}>{m}</div>
              <div className="font-semibold text-gray-700 text-sm">{getMonthName(m, lang)}</div>
              <div className="text-xs text-gray-500">{ms.length} {lang === 'zh' ? '个生日' : 'b-days'}</div>
              {ms.length > 0 && <div className="flex -space-x-2 mt-1">{ms.slice(0, 5).map(s => <div key={s.id} className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: MONTH_COLORS[m] }}>{s.displayName.charAt(0)}</div>)}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
