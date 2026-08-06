import { useState, useRef } from 'react';
import { useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { useToast } from '../components/Toast.js';
import { Download, Upload } from 'lucide-react';

export default function ImportExport() {
  const { students, importCSV, exportCSV, loadDemoData } = useStudents();
  const { settings } = useAppSettings();
  const { toast } = useToast();
  const lang = settings.language;
  const [csvText, setCsvText] = useState('');
  const [result, setResult] = useState<{ success: number; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(reader.result as string);
    reader.readAsText(file);
  };

  const handleImport = () => {
    const r = importCSV(csvText);
    setResult(r);
    if (r.success > 0) {
      setCsvText('');
      toast('success', lang === 'zh' ? `成功导入 ${r.success} 条` : `Imported ${r.success} students`);
    }
    if (r.errors.length > 0) {
      toast('warning', lang === 'zh' ? `${r.errors.length} 行导入失败` : `${r.errors.length} rows failed`);
    }
  };

  const handleExport = () => {
    const csv = exportCSV();
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'classroom-birthdays.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('success', lang === 'zh' ? '已导出' : 'Exported');
  };

  const downloadTemplate = () => {
    const tpl = 'firstName,lastName,displayName,birthMonth,birthDay,birthYear,interests,strengths,favoriteColor,greetingLanguage\nEmma,Wang,Emma Wang,1,15,2014,画画,数学进步很大,紫色,both\nLeo,Chen,Leo Chen,1,28,2015,足球,乐于助人,蓝色,zh';
    const blob = new Blob(['\ufeff' + tpl], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'csv-template.csv';
    a.click();
    URL.revokeObjectURL(url);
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
      <h1 className="page-title">{lang === 'zh' ? '📥 导入 / 📤 导出' : '📥 Import / 📤 Export'}</h1>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '📥 导入 CSV' : '📥 Import CSV'}</h2>
        <p className="text-sm text-gray-500 mb-3">{lang === 'zh' ? '格式：firstName,lastName,displayName,birthMonth,birthDay,birthYear,interests,strengths,favoriteColor,greetingLanguage' : 'Format: firstName,lastName,displayName,birthMonth,birthDay,birthYear,interests,strengths,favoriteColor,greetingLanguage'}</p>
        <div className="flex gap-2 mb-3">
          <button onClick={downloadTemplate} className="btn-secondary"><Download size={14} />{lang === 'zh' ? '下载模板' : 'Template'}</button>
          <button onClick={() => fileRef.current?.click()} className="btn-secondary"><Upload size={14} />{lang === 'zh' ? '选择文件' : 'Choose File'}</button>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
        </div>
        <textarea className="input h-32 font-mono text-xs" value={csvText} onChange={e => setCsvText(e.target.value)} placeholder={lang === 'zh' ? '或直接粘贴 CSV 内容...' : 'Or paste CSV content...'} />
        {result && (
          <div className={`text-sm mt-2 ${result.errors.length > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            {lang === 'zh' ? `成功导入 ${result.success} 条` : `Imported ${result.success}`}
            {result.errors.length > 0 && <ul className="mt-1 text-xs text-red-500">{result.errors.map((e, i) => <li key={i}>{e}</li>)}</ul>}
          </div>
        )}
        <button onClick={handleImport} className="btn-primary mt-3" disabled={!csvText.trim()}>{lang === 'zh' ? '导入' : 'Import'}</button>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '📤 导出数据' : '📤 Export Data'}</h2>
        <p className="text-sm text-gray-500 mb-3">{lang === 'zh' ? `当前有 ${students.filter(s => s.enabled).length} 位活跃学生` : `${students.filter(s => s.enabled).length} active students`}</p>
        <button onClick={handleExport} className="btn-primary"><Download size={16} />{lang === 'zh' ? '导出 CSV' : 'Export CSV'}</button>
      </div>

      <div className="card">
        <h2 className="section-title">{lang === 'zh' ? '🎲 示例数据' : '🎲 Demo Data'}</h2>
        <p className="text-sm text-gray-500 mb-3">{lang === 'zh' ? '加载 24 个虚拟学生数据，方便体验所有功能。' : 'Load 24 demo students to explore all features.'}</p>
        <button onClick={handleLoadDemo} className="btn-warning">🎲 {lang === 'zh' ? '加载示例数据' : 'Load Demo Data'}</button>
      </div>
    </div>
  );
}
