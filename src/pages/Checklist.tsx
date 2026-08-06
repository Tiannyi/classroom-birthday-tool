import { useNavigate } from 'react-router-dom';
import { useStudents, useChecklist, useRescheduled, useAppSettings } from '../hooks/useAppStore.js';
import { getMonthName, isToday } from '../utils/dateUtils.js';
import { MONTH_COLORS } from '../types/index.js';
import { useState } from 'react';

export default function Checklist() {
  const { students } = useStudents();
  const { getChecklist, updateChecklist, addCustomItem, removeCustomItem, resetChecklist } = useChecklist();
  const { addRescheduled, getRescheduled } = useRescheduled();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const navigate = useNavigate();
  const year = new Date().getFullYear();
  const [showReschedule, setShowReschedule] = useState<string | null>(null);
  const [rf, setRf] = useState({ date: '', reason: 'weekend' as 'weekend'|'holiday'|'absent'|'early'|'late'|'other', note: '' });
  const active = students.filter(s => s.enabled).sort((a, b) => a.month - b.month || a.day - b.day);

  const handleReschedule = (sid: string) => {
    const s = students.find(x => x.id === sid); if (!s || !rf.date) return;
    addRescheduled({ studentId: sid, originalDate: `${String(s.month).padStart(2,'0')}-${String(s.day).padStart(2,'0')}`, celebrationDate: rf.date, reason: rf.reason, note: rf.note || undefined });
    setShowReschedule(null); setRf({ date: '', reason: 'weekend', note: '' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-title">{lang === 'zh' ? '✅ 庆祝准备清单' : '✅ Celebration Checklist'}</h1>
      {active.length === 0 ? <div className="card text-center py-12"><div className="text-4xl mb-3">📋</div><p className="text-gray-500">{lang === 'zh' ? '暂无学生' : 'No students'}</p></div> : (
        <div className="space-y-3">
          {active.map(s => {
            const cl = getChecklist(s.id, year);
            const today = isToday(s.month, s.day);
            const done = cl.items.filter(i => i.checked).length;
            const rescheduled = getRescheduled(s.id);
            return (
              <div key={s.id} className="card" style={{ borderLeft: `4px solid ${MONTH_COLORS[s.month]}` }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <button onClick={() => navigate(`/student/${s.id}`)} className="font-semibold text-gray-800 hover:text-blue-600">{s.displayName}</button>
                    <div className="text-xs text-gray-500">{getMonthName(s.month, lang)} {s.day}{today && <span className="text-pink-600 font-medium ml-2">🎉 {lang === 'zh' ? '今天！' : 'Today!'}</span>}</div>
                  </div>
                  <div className="text-sm text-gray-500">{done}/{cl.items.length}</div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {cl.items.map(item => (
                    <label key={item.id} className="flex items-center gap-2 p-1 hover:bg-gray-50 rounded-lg cursor-pointer text-sm">
                      <input type="checkbox" checked={item.checked} onChange={e => updateChecklist(s.id, year, cl.items.map(i => i.id === item.id ? {...i, checked: e.target.checked} : i))} className="w-4 h-4 rounded border-gray-300 text-blue-500" />
                      <span className={`flex-1 ${item.checked ? 'line-through text-gray-400' : 'text-gray-600'}`}>{lang === 'zh' ? item.label : item.labelEn}</span>
                      {item.custom && <button onClick={() => removeCustomItem(s.id, year, item.id)} className="text-gray-300 hover:text-red-400 text-xs">✕</button>}
                    </label>
                  ))}
                </div>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button onClick={() => { const l = prompt(lang === 'zh' ? '自定义项目：' : 'Custom item:'); if (l) addCustomItem(s.id, year, l, l); }} className="btn-secondary !px-2 !py-1 text-xs">{lang === 'zh' ? '+ 添加' : '+ Add'}</button>
                  <button onClick={() => resetChecklist(s.id, year)} className="btn-secondary !px-2 !py-1 text-xs">{lang === 'zh' ? '重置' : 'Reset'}</button>
                  <button onClick={() => setShowReschedule(s.id)} className="btn-secondary !px-2 !py-1 text-xs">📅 {lang === 'zh' ? '调整日期' : 'Reschedule'}</button>
                  {today && <button onClick={() => navigate(`/celebration/${s.id}`)} className="btn-primary !px-2 !py-1 text-xs">🎉 {lang === 'zh' ? '庆祝' : 'Celebrate'}</button>}
                </div>
                {rescheduled && <div className="mt-2 text-xs text-amber-600">{lang === 'zh' ? `庆祝日：${rescheduled.celebrationDate}` : `Celebration: ${rescheduled.celebrationDate}`}</div>}
                {showReschedule === s.id && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-xl border border-yellow-200">
                    <h3 className="text-sm font-medium mb-2">{lang === 'zh' ? '调整庆祝日期' : 'Reschedule'}</h3>
                    <div className="space-y-2">
                      <input type="date" className="input text-sm" value={rf.date} onChange={e => setRf({...rf, date: e.target.value})} />
                      <select className="input text-sm" value={rf.reason} onChange={e => setRf({...rf, reason: e.target.value as any})}>
                        <option value="weekend">{lang === 'zh' ? '周末' : 'Weekend'}</option>
                        <option value="holiday">{lang === 'zh' ? '假期' : 'Holiday'}</option>
                        <option value="absent">{lang === 'zh' ? '缺席' : 'Absent'}</option>
                        <option value="early">{lang === 'zh' ? '提前庆祝' : 'Early'}</option>
                        <option value="late">{lang === 'zh' ? '延后庆祝' : 'Late'}</option>
                        <option value="other">{lang === 'zh' ? '其他' : 'Other'}</option>
                      </select>
                      <input className="input text-sm" placeholder={lang === 'zh' ? '备注' : 'Note'} value={rf.note} onChange={e => setRf({...rf, note: e.target.value})} />
                      <div className="flex gap-2">
                        <button onClick={() => handleReschedule(s.id)} className="btn-primary !px-3 !py-1.5 text-xs" disabled={!rf.date}>{lang === 'zh' ? '确认' : 'Confirm'}</button>
                        <button onClick={() => setShowReschedule(null)} className="btn-secondary !px-3 !py-1.5 text-xs">{lang === 'zh' ? '取消' : 'Cancel'}</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
