import { useAppSettings, useStudents } from '../hooks/useAppStore.js';
import { useToast } from '../components/Toast.js';
import { Trash2, Download } from 'lucide-react';

export default function Settings() {
  const { settings, setSettings } = useAppSettings();
  const { students, loadDemoData } = useStudents();
  const { toast } = useToast();
  const lang = settings.language;

  const handleBackup = () => {
    const d = JSON.stringify(localStorage);
    const b = new Blob([d], { type: 'application/json' });
    const u = URL.createObjectURL(b);
    const a = document.createElement('a');
    a.href = u;
    a.download = `cbt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(u);
    toast('success', lang === 'zh' ? '备份已下载' : 'Backup downloaded');
  };

  const handleClear = () => {
    if (window.confirm(lang === 'zh' ? '确定清除所有数据？此操作不可撤销。' : 'Clear all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleLoadDemo = () => {
    if (students.length > 0) {
      if (!window.confirm(lang === 'zh' ? '已有学生数据，加载示例数据将覆盖？' : 'Students exist. Override with demo data?')) return;
    }
    loadDemoData();
    toast('success', lang === 'zh' ? '示例数据已加载' : 'Demo data loaded');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="page-title">{lang === 'zh' ? '⚙️ 设置' : '⚙️ Settings'}</h1>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🏫 班级信息' : '🏫 Classroom'}</h2>
        <div className="space-y-3">
          <div><label className="label">{lang === 'zh' ? '班级名称' : 'Classroom Name'}</label><input className="input" value={settings.classroomName} onChange={e => setSettings({...settings, classroomName: e.target.value})} placeholder={lang === 'zh' ? '例如：三年级一班' : 'e.g. Grade 3 Class 1'} /></div>
          <div><label className="label">{lang === 'zh' ? '老师姓名' : 'Teacher Name'}</label><input className="input" value={settings.teacherName} onChange={e => setSettings({...settings, teacherName: e.target.value})} /></div>
          <div><label className="label">{lang === 'zh' ? '老师邮箱（模拟）' : 'Teacher Email (simulated)'}</label><input className="input" type="email" value={settings.teacherEmail} onChange={e => setSettings({...settings, teacherEmail: e.target.value})} placeholder="teacher@school.edu" /></div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🌐 默认设置' : '🌐 Defaults'}</h2>
        <div className="space-y-3">
          <div>
            <label className="label">{lang === 'zh' ? '默认祝福语言' : 'Default Greeting Language'}</label>
            <select className="input" value={settings.defaultGreetingLang} onChange={e => setSettings({...settings, defaultGreetingLang: e.target.value as any})}>
              <option value="zh">中文</option>
              <option value="en">English</option>
              <option value="both">{lang === 'zh' ? '双语' : 'Bilingual'}</option>
            </select>
          </div>
          <div>
            <label className="label">{lang === 'zh' ? '默认提醒天数' : 'Default Reminder Days'}</label>
            <input className="input" type="number" min={1} max={30} value={settings.defaultReminderDays} onChange={e => setSettings({...settings, defaultReminderDays: parseInt(e.target.value) || 3})} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🌐 语言' : '🌐 Language'}</h2>
        <div className="flex gap-3">
          <button onClick={() => setSettings({...settings, language: 'zh'})} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${settings.language === 'zh' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>🇨🇳 中文</button>
          <button onClick={() => setSettings({...settings, language: 'en'})} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${settings.language === 'en' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>🇺🇸 English</button>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🔒 隐私模式' : '🔒 Privacy Mode'}</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={settings.privacyMode} onChange={e => setSettings({...settings, privacyMode: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-purple-500 focus:ring-purple-400" />
            <div><div className="font-medium text-gray-800">{lang === 'zh' ? '开启隐私模式' : 'Enable Privacy Mode'}</div><div className="text-sm text-gray-500">{lang === 'zh' ? '隐藏出生年份、邮箱，庆祝模式不显示管理按钮' : 'Hide birth years, emails, management buttons in celebration'}</div></div>
          </label>
          {settings.privacyMode && (
            <label className="flex items-center gap-3 cursor-pointer ml-8">
              <input type="checkbox" checked={settings.privacyShowInitials} onChange={e => setSettings({...settings, privacyShowInitials: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-purple-500" />
              <span className="text-sm text-gray-600">{lang === 'zh' ? '只显示姓名首字母' : 'Show only initials'}</span>
            </label>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🎵 庆祝设置' : '🎵 Celebration'}</h2>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={settings.celebrationMusic} onChange={e => setSettings({...settings, celebrationMusic: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-blue-500" />
          <span className="text-sm">{lang === 'zh' ? '庆祝时播放音乐' : 'Play music during celebration'}</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer mt-2">
          <input type="checkbox" checked={settings.reducedMotion} onChange={e => setSettings({...settings, reducedMotion: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-blue-500" />
          <span className="text-sm">{lang === 'zh' ? '减少动画效果' : 'Reduced animation'}</span>
        </label>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '📅 闰年规则' : '📅 Leap Day Rule'}</h2>
        <p className="text-xs text-gray-500 mb-2">{lang === 'zh' ? '2 月 29 日生日在非闰年时：' : 'For Feb 29 birthdays in non-leap years:'}</p>
        <div className="flex gap-2">
          {(['before', 'after', 'skip'] as const).map(r => (
            <button key={r} onClick={() => setSettings({...settings, leapDayRule: r})} className={`px-3 py-2 rounded-xl text-sm transition ${settings.leapDayRule === r ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {r === 'before' ? (lang === 'zh' ? '2月28日' : 'Feb 28') : r === 'after' ? (lang === 'zh' ? '3月1日' : 'Mar 1') : (lang === 'zh' ? '跳过' : 'Skip')}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '💾 数据管理' : '💾 Data'}</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleBackup} className="btn-secondary"><Download size={16} />{lang === 'zh' ? '备份' : 'Backup'}</button>
          <button onClick={handleLoadDemo} className="btn-warning">🎲 {lang === 'zh' ? '示例数据' : 'Demo Data'}</button>
          <button onClick={handleClear} className="btn-danger"><Trash2 size={16} />{lang === 'zh' ? '清除数据' : 'Clear All'}</button>
        </div>
      </div>

      <div className="card text-center text-sm text-gray-400">
        <p>Classroom Birthday Tool v1.0</p>
        <p className="mt-1">{lang === 'zh' ? '专为小学课堂设计的生日管理工具' : 'A birthday management tool for classrooms'}</p>
      </div>
    </div>
  );
}
