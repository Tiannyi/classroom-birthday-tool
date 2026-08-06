import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { getMonthName, getCalendarGrid, getWeekdayName } from '../utils/dateUtils.js';
import { MONTH_COLORS, MONTH_COLORS_LIGHT } from '../types/index.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Calendar() {
  const { students } = useStudents();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const navigate = useNavigate();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const grid = getCalendarGrid(month, year);
  const ms = students.filter(s => s.enabled && s.month === month);
  const smap: Record<number, typeof students> = {};
  ms.forEach(s => { if (!smap[s.day]) smap[s.day] = []; smap[s.day].push(s); });
  const prev = () => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const next = () => { if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1); };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-title">{lang === 'zh' ? '📅 生日日历' : '📅 Birthday Calendar'}</h1>
      <div className="flex items-center justify-between card">
        <button onClick={prev} className="btn-secondary !px-3 !py-1.5"><ChevronLeft size={18} /></button>
        <div className="text-lg font-bold" style={{ color: MONTH_COLORS[month] }}>{getMonthName(month, lang)} {year}</div>
        <button onClick={next} className="btn-secondary !px-3 !py-1.5"><ChevronRight size={18} /></button>
      </div>
      <div className="card p-4">
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }, (_, i) => <div key={i} className="text-center text-xs font-medium text-gray-500 py-2">{getWeekdayName(i, lang)}</div>)}
          {grid.map((day, i) => (
            <div key={i} className={`min-h-[80px] p-1 rounded-lg text-sm ${day ? 'bg-gray-50' : ''} ${day && smap[day] ? MONTH_COLORS_LIGHT[month] : ''}`}>
              {day && <>
                <div className={`text-xs font-medium mb-1 ${day === now.getDate() && month === now.getMonth() + 1 && year === now.getFullYear() ? 'bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center' : 'text-gray-600'}`}>{day}</div>
                {smap[day]?.map(s => <button key={s.id} onClick={() => navigate(`/student/${s.id}`)} className="block text-xs truncate rounded px-1 py-0.5 mb-0.5 text-white font-medium w-full text-left" style={{ backgroundColor: MONTH_COLORS[month] }}>{s.displayName}</button>)}
              </>}
            </div>
          ))}
        </div>
      </div>
      <div className="card"><h2 className="section-title" style={{ color: MONTH_COLORS[month] }}>{getMonthName(month, lang)} — {ms.length} {lang === 'zh' ? '个生日' : 'birthdays'}</h2>
        {ms.length === 0 ? <p className="text-gray-400 text-sm">{lang === 'zh' ? '本月没有生日' : 'No birthdays'}</p> : (
          <div className="space-y-2">{ms.sort((a, b) => a.day - b.day).map(s => <button key={s.id} onClick={() => navigate(`/student/${s.id}`)} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg w-full text-left"><div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: MONTH_COLORS[month] }}>{s.displayName.charAt(0)}</div><div className="flex-1 text-sm"><span className="font-medium">{s.displayName}</span><span className="text-gray-400 ml-2">{getMonthName(month, lang)} {s.day}</span></div></button>)}</div>
        )}
      </div>
    </div>
  );
}
