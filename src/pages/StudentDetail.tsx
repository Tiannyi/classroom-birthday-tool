import { useNavigate, useParams } from 'react-router-dom';
import { useStudents, useGreetings, useChecklist, useRescheduled, useAppSettings } from '../hooks/useAppStore.js';
import { daysUntilBirthday, isToday, getMonthName, getAge } from '../utils/dateUtils.js';
import { MONTH_COLORS } from '../types/index.js';
import { PartyPopper, Gift, Trash2, ArrowLeft } from 'lucide-react';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getStudent, deleteStudent } = useStudents();
  const { getGreetingsForStudent, deleteGreeting } = useGreetings();
  const { getChecklist, updateChecklist, addCustomItem, removeCustomItem, resetChecklist } = useChecklist();
  const { getRescheduled } = useRescheduled();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const student = getStudent(id || '');
  const year = new Date().getFullYear();

  if (!student) return <div className="card text-center py-12"><p className="text-gray-500">{lang === 'zh' ? '学生未找到' : 'Not found'}</p><button onClick={() => navigate('/students')} className="btn-primary mt-3">{lang === 'zh' ? '返回' : 'Back'}</button></div>;

  const days = daysUntilBirthday(student.month, student.day, settings.leapDayRule);
  const today = isToday(student.month, student.day);
  const greetings = getGreetingsForStudent(student.id);
  const cl = getChecklist(student.id, year);
  const rescheduled = getRescheduled(student.id);

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <button onClick={() => navigate('/students')} className="btn-secondary !px-3 !py-1.5 flex items-center gap-1"><ArrowLeft size={16} />{lang === 'zh' ? '返回' : 'Back'}</button>

      <div className="card text-center" style={{ borderTop: `4px solid ${MONTH_COLORS[student.month]}` }}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3" style={{ backgroundColor: MONTH_COLORS[student.month] }}>{student.displayName.charAt(0)}</div>
        <h1 className="text-2xl font-bold text-gray-800">{student.displayName}</h1>
        <div className="text-gray-500 mt-1">{getMonthName(student.month, lang)} {student.day}{student.year && !settings.privacyMode ? `, ${student.year} (${getAge(student.year)}${lang === 'zh' ? '岁' : 'yo'})` : ''}</div>
        <div className={`mt-4 inline-block px-5 py-2 rounded-full text-lg font-bold ${today ? 'bg-pink-100 text-pink-700 animate-pulse-soft' : days <= 3 ? 'bg-orange-100 text-orange-700' : days <= 7 ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
          {today ? (lang === 'zh' ? '🎉 生日快乐！' : '🎉 Happy Birthday!') : days === 0 ? (lang === 'zh' ? '生日已过' : 'Passed') : lang === 'zh' ? `距离生日还有 ${days} 天` : `${days} days to go`}
        </div>
        {today && <button onClick={() => navigate(`/celebration/${student.id}`)} className="btn-primary mt-4 text-lg px-8 py-3 animate-bounce-in"><PartyPopper size={20} />{lang === 'zh' ? '开始庆祝！' : 'Celebrate!'}</button>}
      </div>

      {(student.interests || student.strengths || student.favoriteColor) && (
        <div className="card"><h2 className="section-title">{lang === 'zh' ? '📋 信息' : 'Info'}</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {student.interests && <div><span className="text-gray-500">{lang === 'zh' ? '兴趣' : 'Interests'}</span><div className="font-medium">{student.interests}</div></div>}
            {student.strengths && <div><span className="text-gray-500">{lang === 'zh' ? '特点' : 'Strengths'}</span><div className="font-medium">{student.strengths}</div></div>}
            {student.favoriteColor && <div><span className="text-gray-500">{lang === 'zh' ? '颜色' : 'Color'}</span><div className="font-medium flex items-center gap-2"><span className="w-4 h-4 rounded-full inline-block" style={{backgroundColor: student.favoriteColor}} />{student.favoriteColor}</div></div>}
          </div>
        </div>
      )}

      {rescheduled && <div className="card bg-yellow-50 border-yellow-200"><h2 className="section-title">{lang === 'zh' ? '📅 调整后的庆祝日期' : 'Rescheduled'}</h2><p className="text-sm">{lang === 'zh' ? `原生日 ${rescheduled.originalDate} → 班级庆祝 ${rescheduled.celebrationDate}` : `Original ${rescheduled.originalDate} → Celebration ${rescheduled.celebrationDate}`}</p></div>}

      <div className="card"><h2 className="section-title">{lang === 'zh' ? '✅ 准备清单' : 'Checklist'}</h2>
        <div className="space-y-2">
          {cl.items.map(item => (
            <label key={item.id} className="flex items-center gap-3 p-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
              <input type="checkbox" checked={item.checked} onChange={e => updateChecklist(student.id, year, cl.items.map(i => i.id === item.id ? {...i, checked: e.target.checked} : i))} className="w-4 h-4 rounded border-gray-300 text-blue-500" />
              <span className={`text-sm flex-1 ${item.checked ? 'line-through text-gray-400' : 'text-gray-700'}`}>{lang === 'zh' ? item.label : item.labelEn}</span>
              {item.custom && <button onClick={() => removeCustomItem(student.id, year, item.id)} className="text-gray-300 hover:text-red-400 text-xs">✕</button>}
            </label>
          ))}
        </div>
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
          <button onClick={() => { const l = prompt(lang === 'zh' ? '自定义项目：' : 'Custom item:'); if (l) addCustomItem(student.id, year, l, l); }} className="btn-secondary !px-3 !py-1 text-xs">{lang === 'zh' ? '+ 添加' : '+ Add'}</button>
          <button onClick={() => resetChecklist(student.id, year)} className="btn-secondary !px-3 !py-1 text-xs">{lang === 'zh' ? '重置' : 'Reset'}</button>
        </div>
      </div>

      {greetings.length > 0 && <div className="card"><h2 className="section-title">{lang === 'zh' ? '💝 祝福' : 'Greetings'}</h2>
        <div className="space-y-3">{greetings.map(g => <div key={g.id} className="bg-gray-50 rounded-xl p-4 relative"><pre className="text-sm whitespace-pre-wrap font-sans">{g.content}</pre><button onClick={() => deleteGreeting(g.id)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xs">✕</button></div>)}</div>
      </div>}

      <div className="flex gap-3">
        <button onClick={() => navigate(`/greeting/${student.id}`)} className="btn-primary flex-1"><Gift size={16} />{lang === 'zh' ? '生成祝福' : 'Greeting'}</button>
        <button onClick={() => { if (window.confirm(lang === 'zh' ? `删除 ${student.displayName}？` : `Delete ${student.displayName}?`)) { deleteStudent(student.id); navigate('/students'); } }} className="btn-danger"><Trash2 size={16} /></button>
      </div>
    </div>
  );
}
