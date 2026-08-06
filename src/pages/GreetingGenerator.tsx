import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStudents, useGreetings, useAppSettings } from '../hooks/useAppStore.js';
import { generateGreeting } from '../services/greetingService.js';
import { GREETING_STYLES_ZH, GREETING_STYLES_EN, type GreetingStyle } from '../types/index.js';

export default function GreetingGenerator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students } = useStudents();
  const { addGreeting } = useGreetings();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const styles = lang === 'zh' ? GREETING_STYLES_ZH : GREETING_STYLES_EN;
  const [selectedId, setSelectedId] = useState(id || '');
  const [style, setStyle] = useState<GreetingStyle>('warm');
  const [traits, setTraits] = useState('');
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);
  const student = students.find(s => s.id === selectedId);

  const handleGenerate = () => { if (!student) return; setContent(generateGreeting(student, style, traits || undefined)); setSaved(false); };
  const handleSave = () => { if (!content || !student) return; addGreeting({ studentId: student.id, style, content }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const handleCopy = () => navigator.clipboard.writeText(content);

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => id ? navigate(`/student/${id}`) : navigate('/')} className="btn-secondary !px-3 !py-1.5">← {lang === 'zh' ? '返回' : 'Back'}</button>
        <h1 className="page-title mb-0">{lang === 'zh' ? '💝 祝福生成器' : '💝 Greeting Generator'}</h1>
      </div>
      <p className="text-xs text-gray-400 -mt-4">{lang === 'zh' ? '* 祝福由内置模板生成，不调用 AI' : '* Greetings are generated from built-in templates'}</p>

      <div className="card">
        <label className="label">{lang === 'zh' ? '选择学生' : 'Student'}</label>
        <select className="input" value={selectedId} onChange={e => { setSelectedId(e.target.value); setContent(''); }}>
          <option value="">{lang === 'zh' ? '-- 请选择 --' : '-- Select --'}</option>
          {students.filter(s => s.enabled).map(s => <option key={s.id} value={s.id}>{s.displayName} ({s.month}/{s.day})</option>)}
        </select>
      </div>

      {student && <>
        <div className="card">
          <label className="label">{lang === 'zh' ? '风格' : 'Style'}</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.entries(styles) as [GreetingStyle, string][]).map(([k, v]) => (
              <button key={k} onClick={() => setStyle(k)} className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${style === k ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{v}</button>
            ))}
          </div>
        </div>
        <div className="card">
          <label className="label">{lang === 'zh' ? '学生特点（可选）' : 'Traits (optional)'}</label>
          <input className="input" value={traits} onChange={e => setTraits(e.target.value)} placeholder={lang === 'zh' ? '喜欢恐龙、乐于帮助同学、数学进步很大' : 'loves dinosaurs, helpful, great at math'} />
        </div>
        <button onClick={handleGenerate} className="btn-primary w-full py-3 text-lg">✨ {lang === 'zh' ? '生成祝福' : 'Generate'}</button>
        {content && <div className="card animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title mb-0">{lang === 'zh' ? '📝 祝福' : 'Greeting'}</h2>
            <div className="flex gap-2">
              <button onClick={handleCopy} className="btn-secondary !px-3 !py-1.5 text-xs">📋 {lang === 'zh' ? '复制' : 'Copy'}</button>
              <button onClick={handleGenerate} className="btn-secondary !px-3 !py-1.5 text-xs">🔄 {lang === 'zh' ? '重新生成' : 'Regen'}</button>
              <button onClick={handleSave} className="btn-success !px-3 !py-1.5 text-xs">{saved ? '✅' : '💾'} {saved ? (lang === 'zh' ? '已保存' : 'Saved') : (lang === 'zh' ? '保存' : 'Save')}</button>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100"><pre className="text-base whitespace-pre-wrap font-sans leading-relaxed">{content}</pre></div>
        </div>}
      </>}
    </div>
  );
}
