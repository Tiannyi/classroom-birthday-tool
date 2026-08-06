import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { useToast } from '../components/Toast.js';
import { getMonthName, getAge } from '../utils/dateUtils.js';
import { MONTH_COLORS } from '../types/index.js';
import { Search, Plus, Edit2, Trash2, Eye, ToggleLeft, ToggleRight } from 'lucide-react';

export default function Students() {
  const navigate = useNavigate();
  const { students, addStudent, updateStudent, deleteStudent, toggleStudent } = useStudents();
  const { settings } = useAppSettings();
  const { toast } = useToast();
  const lang = settings.language;
  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [f, setF] = useState({ firstName: '', lastName: '', displayName: '', month: '7', day: '26', year: '', interests: '', strengths: '', favoriteColor: '', greetingLang: 'zh' as 'zh'|'en'|'both' });

  const filtered = students.filter(s => {
    if (search && !s.displayName.toLowerCase().includes(search.toLowerCase()) && !s.firstName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterMonth && s.month !== filterMonth) return false;
    return true;
  }).sort((a, b) => a.month - b.month || a.day - b.day);

  const resetForm = () => setF({ firstName: '', lastName: '', displayName: '', month: '7', day: '26', year: '', interests: '', strengths: '', favoriteColor: '', greetingLang: 'zh' });
  const openAdd = () => { resetForm(); setEditId(null); setShowForm(true); };
  const openEdit = (id: string) => {
    const s = students.find(x => x.id === id); if (!s) return;
    setF({ firstName: s.firstName, lastName: s.lastName, displayName: s.displayName, month: String(s.month), day: String(s.day), year: s.year ? String(s.year) : '', interests: s.interests || '', strengths: s.strengths || '', favoriteColor: s.favoriteColor || '', greetingLang: s.greetingLang });
    setEditId(id); setShowForm(true);
  };
  const handleSave = () => {
    if (!f.displayName.trim()) { toast('error', lang === 'zh' ? '请输入显示姓名' : 'Display name is required'); return; }
    const data = { firstName: f.firstName.trim(), lastName: f.lastName.trim(), displayName: f.displayName.trim(), month: parseInt(f.month), day: parseInt(f.day), year: f.year ? parseInt(f.year) : undefined, interests: f.interests || undefined, strengths: f.strengths || undefined, favoriteColor: f.favoriteColor || undefined, greetingLang: f.greetingLang, remindersEnabled: true, enabled: true };
    if (editId) { updateStudent(editId, data); toast('success', lang === 'zh' ? '已更新' : 'Updated'); } else { addStudent(data); toast('success', lang === 'zh' ? '已添加' : 'Added'); }
    setShowForm(false); resetForm();
  };
  const handleDelete = (id: string, name: string) => {
    if (window.confirm(lang === 'zh' ? `确定要删除 ${name} 吗？` : `Delete ${name}?`)) { deleteStudent(id); toast('success', lang === 'zh' ? '已删除' : 'Deleted'); }
  };

  const displayName = (s: { displayName: string }) => {
    if (settings.privacyMode && settings.privacyShowInitials) {
      return s.displayName.split(' ').map(p => p.charAt(0).toUpperCase() + '.').join(' ');
    }
    return s.displayName;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">{lang === 'zh' ? '👥 学生管理' : '👥 Students'}</h1>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} />{lang === 'zh' ? '添加学生' : 'Add'}</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input className="input pl-9" placeholder={lang === 'zh' ? '搜索学生...' : 'Search...'} value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select className="input max-w-[150px]" value={filterMonth} onChange={e => setFilterMonth(Number(e.target.value))}>
          <option value={0}>{lang === 'zh' ? '全部' : 'All'}</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{getMonthName(m, lang)}</option>)}
        </select>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/30 z-40 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{editId ? (lang === 'zh' ? '编辑学生' : 'Edit Student') : (lang === 'zh' ? '添加学生' : 'Add Student')}</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">{lang === 'zh' ? '名' : 'First Name'}</label><input className="input" value={f.firstName} onChange={e => setF({...f, firstName: e.target.value})} /></div>
                <div><label className="label">{lang === 'zh' ? '姓' : 'Last Name'}</label><input className="input" value={f.lastName} onChange={e => setF({...f, lastName: e.target.value})} /></div>
              </div>
              <div><label className="label">{lang === 'zh' ? '显示姓名 *' : 'Display Name *'}</label><input className="input" value={f.displayName} onChange={e => setF({...f, displayName: e.target.value})} autoFocus /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">{lang === 'zh' ? '月份' : 'Month'}</label><select className="input" value={f.month} onChange={e => setF({...f, month: e.target.value})}>{Array.from({length:12},(_,i)=>i+1).map(m => <option key={m} value={m}>{getMonthName(m, lang)}</option>)}</select></div>
                <div><label className="label">{lang === 'zh' ? '日期' : 'Day'}</label><select className="input" value={f.day} onChange={e => setF({...f, day: e.target.value})}>{Array.from({length:31},(_,i)=>i+1).map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              </div>
              <div><label className="label">{lang === 'zh' ? '出生年份（可选）' : 'Birth Year (optional)'}</label><input className="input" type="number" value={f.year} onChange={e => setF({...f, year: e.target.value})} /></div>
              <div><label className="label">{lang === 'zh' ? '兴趣爱好' : 'Interests'}</label><input className="input" value={f.interests} onChange={e => setF({...f, interests: e.target.value})} /></div>
              <div><label className="label">{lang === 'zh' ? '学生特点' : 'Strengths'}</label><input className="input" value={f.strengths} onChange={e => setF({...f, strengths: e.target.value})} /></div>
              <div><label className="label">{lang === 'zh' ? '祝福语言' : 'Language'}</label><select className="input" value={f.greetingLang} onChange={e => setF({...f, greetingLang: e.target.value as any})}><option value="zh">中文</option><option value="en">English</option><option value="both">双语</option></select></div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="btn-primary flex-1" disabled={!f.displayName.trim()}>{editId ? (lang === 'zh' ? '保存' : 'Save') : (lang === 'zh' ? '添加' : 'Add')}</button>
              <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">{lang === 'zh' ? '取消' : 'Cancel'}</button>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card text-center py-12"><div className="text-4xl mb-3">📋</div><p className="text-gray-500">{lang === 'zh' ? '暂无学生' : 'No students'}</p></div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(s => (
            <div key={s.id} className="card flex items-center gap-4 p-4" style={{ borderLeft: `4px solid ${MONTH_COLORS[s.month]}` }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: MONTH_COLORS[s.month] }}>{s.displayName.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-800 truncate">{displayName(s)}</div>
                <div className="text-xs text-gray-500">{getMonthName(s.month, lang)} {s.day}{s.year && !settings.privacyMode ? ` · ${getAge(s.year)}${lang === 'zh' ? '岁' : 'yo'}` : ''}</div>
              </div>
              <div className="flex items-center gap-1.5">
                {!s.enabled && <span className="badge bg-gray-100 text-gray-500 text-xs">{lang === 'zh' ? '停用' : 'Off'}</span>}
                <button onClick={() => toggleStudent(s.id)} className="btn-secondary !px-2 !py-1 text-xs" title={lang === 'zh' ? '启用/停用' : 'Toggle'}>{s.enabled ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}</button>
                <button onClick={() => openEdit(s.id)} className="btn-secondary !px-2 !py-1 text-xs"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(s.id, s.displayName)} className="btn-danger !px-2 !py-1 text-xs"><Trash2 size={14} /></button>
                <button onClick={() => navigate(`/student/${s.id}`)} className="btn-primary !px-2 !py-1 text-xs"><Eye size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
