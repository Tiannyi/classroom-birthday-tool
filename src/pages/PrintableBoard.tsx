import { useRef, useState } from 'react';
import { useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { getMonthName, getStudentsByMonth } from '../utils/dateUtils.js';
import { MONTH_COLORS, MONTH_COLORS_LIGHT } from '../types/index.js';
import { Printer } from 'lucide-react';

export default function PrintableBoard() {
  const { students } = useStudents();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const printRef = useRef<HTMLDivElement>(null);
  const [bw, setBw] = useState(false);
  const [singleMonth, setSingleMonth] = useState(0);
  const handlePrint = () => window.print();
  const monthsToShow = singleMonth ? [singleMonth] : Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <h1 className="page-title mb-0">{lang === 'zh' ? '🖨️ 打印生日海报' : '🖨️ Printable Board'}</h1>
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={bw} onChange={e => setBw(e.target.checked)} className="w-4 h-4" />{lang === 'zh' ? '黑白' : 'B&W'}</label>
          <select className="input w-32 text-sm" value={singleMonth} onChange={e => setSingleMonth(Number(e.target.value))}>
            <option value={0}>{lang === 'zh' ? '全部月份' : 'All months'}</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{getMonthName(m, lang)}</option>)}
          </select>
          <button onClick={handlePrint} className="btn-primary"><Printer size={16} />{lang === 'zh' ? '打印' : 'Print'}</button>
        </div>
      </div>
      <div ref={printRef} className={`card p-8 print:p-0 print:shadow-none print:border-none ${bw ? 'print:grayscale' : ''}`}>
        <div className="text-center mb-8"><h2 className="text-3xl font-bold text-gray-800">{lang === 'zh' ? '🎂 班级生日海报' : '🎂 Class Birthday Board'}</h2><p className="text-gray-500 mt-1">{new Date().getFullYear()}</p></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {monthsToShow.map(m => {
            const ms = getStudentsByMonth(students, m);
            if (ms.length === 0 && !singleMonth) return null;
            return (
              <div key={m} className="rounded-2xl p-4" style={{ backgroundColor: bw ? '#f9f9f9' : MONTH_COLORS_LIGHT[m], border: `2px solid ${bw ? '#ccc' : MONTH_COLORS[m]}` }}>
                <h3 className="font-bold text-lg mb-2" style={{ color: bw ? '#333' : MONTH_COLORS[m] }}>{getMonthName(m, lang)}</h3>
                {ms.length === 0 ? <p className="text-xs text-gray-400">{lang === 'zh' ? '无生日' : 'None'}</p> : (
                  <div className="space-y-1.5">{ms.sort((a, b) => a.day - b.day).map(s => <div key={s.id} className="flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: bw ? '#666' : MONTH_COLORS[m] }}>{s.displayName.charAt(0)}</div><span className="text-sm font-medium text-gray-700">{s.displayName}</span><span className="text-xs text-gray-400">{s.day}</span></div>)}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <style>{`@media print { body { background: white; } @page { margin: 1.5cm; } .no-print { display: none !important; } }`}</style>
    </div>
  );
}
