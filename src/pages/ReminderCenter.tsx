import { useState } from 'react';
import { useReminders, useStudents, useAppSettings } from '../hooks/useAppStore.js';
import { daysUntilBirthday, getMonthName } from '../utils/dateUtils.js';
import { Bell, Mail, RotateCcw, Eye } from 'lucide-react';

export default function ReminderCenter() {
  const { settings, setSettings, logs, addLog, clearLogs, hasBeenSent } = useReminders();
  const { students } = useStudents();
  const { settings: appSettings } = useAppSettings();
  const lang = appSettings.language;
  const [emailError, setEmailError] = useState('');
  const [preview, setPreview] = useState<{ student: string; type: string } | null>(null);

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const handleEmail = (e: string) => { setSettings({ ...settings, email: e }); if (e && !validateEmail(e)) setEmailError(lang === 'zh' ? '邮箱格式无效' : 'Invalid email'); else setEmailError(''); };

  const upcoming = students.filter(s => s.enabled).map(s => ({
    student: s,
    days: daysUntilBirthday(s.month, s.day, appSettings.leapDayRule),
    types: [] as string[],
  })).filter(x => {
    if (x.days === 0 && settings.dayOf) x.types.push('dayOf');
    if (x.days === 3 && settings.daysBefore3) x.types.push('3days');
    if (x.days === 7 && settings.daysBefore7) x.types.push('7days');
    if (settings.customEnabled && x.days === settings.customDays) x.types.push('custom');
    return x.types.length > 0;
  });

  const handleSimulate = (studentId: string, studentName: string, type: string) => {
    if (hasBeenSent(studentId, type)) return;
    addLog({ studentId, studentName, type, sentAt: new Date().toISOString(), status: 'simulated' });
  };

  const handleSendTest = () => {
    if (!validateEmail(settings.email)) { setEmailError(lang === 'zh' ? '请先输入有效邮箱' : 'Enter a valid email'); return; }
    addLog({ studentId: 'test', studentName: 'Test', type: 'test', sentAt: new Date().toISOString(), status: 'simulated' });
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="page-title flex items-center gap-2"><Bell size={24} />{lang === 'zh' ? '提醒中心' : 'Reminder Center'}</h1>
      <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg -mt-4">{lang === 'zh' ? '⚠️ 邮件发送为模拟功能，不发送真实邮件' : '⚠️ Email sending is simulated in this prototype.'}</p>

      <div className="card">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={settings.enabled} onChange={e => setSettings({...settings, enabled: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-blue-500" />
          <div><div className="font-medium">{lang === 'zh' ? '开启提醒' : 'Enable Reminders'}</div><div className="text-sm text-gray-500">{lang === 'zh' ? '在指定时间模拟发送提醒' : 'Simulate reminders at specified times'}</div></div>
        </label>
      </div>

      {settings.enabled && <>
        <div className="card">
          <label className="label">{lang === 'zh' ? '老师邮箱' : 'Teacher Email'}</label>
          <input type="email" className="input" value={settings.email} onChange={e => handleEmail(e.target.value)} placeholder="teacher@school.edu" />
          {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
        </div>

        <div className="card">
          <h2 className="section-title">{lang === 'zh' ? '⏰ 提醒时间' : 'Timing'}</h2>
          <div className="space-y-3">
            {[
              { key: 'daysBefore7' as const, label: lang === 'zh' ? '提前 7 天' : '7 days before' },
              { key: 'daysBefore3' as const, label: lang === 'zh' ? '提前 3 天' : '3 days before' },
              { key: 'dayOf' as const, label: lang === 'zh' ? '生日当天' : 'On the day' },
            ].map(item => (
              <label key={item.key} className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={settings[item.key]} onChange={e => setSettings({...settings, [item.key]: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500" />
                <span className="text-sm">{item.label}</span>
              </label>
            ))}
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={settings.customEnabled} onChange={e => setSettings({...settings, customEnabled: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-blue-500" />
              <span className="text-sm">{lang === 'zh' ? '自定义' : 'Custom'}</span>
              <input type="number" className="input w-20" min={1} max={30} value={settings.customDays} onChange={e => setSettings({...settings, customDays: parseInt(e.target.value) || 5})} disabled={!settings.customEnabled} />
              <span className="text-sm text-gray-500">{lang === 'zh' ? '天前' : 'days'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">{lang === 'zh' ? '📋 待提醒' : 'Pending Reminders'}</h2>
          {upcoming.length === 0 ? <p className="text-gray-400 text-sm">{lang === 'zh' ? '暂无待提醒' : 'No pending reminders'}</p> : (
            <div className="space-y-2">
              {upcoming.map(({ student: s, types }) => types.map(t => {
                const sent = hasBeenSent(s.id, t);
                return (
                  <div key={s.id + t} className={`flex items-center justify-between p-3 rounded-xl text-sm ${sent ? 'bg-green-50' : 'bg-gray-50'}`}>
                    <div>
                      <span className="font-medium">{s.displayName}</span>
                      <span className="text-gray-400 ml-2">{getMonthName(s.month, lang)} {s.day}</span>
                      <span className={`ml-2 badge ${t === 'dayOf' ? 'bg-pink-100 text-pink-700' : t === '3days' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>{t}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setPreview({ student: s.displayName, type: t })} className="btn-secondary !px-2 !py-1 text-xs"><Eye size={12} /></button>
                      {sent ? <span className="text-green-600 text-xs">{lang === 'zh' ? '已发送' : 'Sent'}</span> : <button onClick={() => handleSimulate(s.id, s.displayName, t)} className="btn-primary !px-2 !py-1 text-xs"><Mail size={12} />{lang === 'zh' ? '模拟发送' : 'Send'}</button>}
                    </div>
                  </div>
                );
              }))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={handleSendTest} className="btn-primary"><Mail size={16} />{lang === 'zh' ? '发送测试' : 'Test Email'}</button>
          <button onClick={clearLogs} className="btn-secondary"><RotateCcw size={16} />{lang === 'zh' ? '清除历史' : 'Clear Logs'}</button>
        </div>

        {preview && (
          <div className="card bg-blue-50 border-blue-200">
            <h3 className="font-medium text-sm mb-2">{lang === 'zh' ? '📧 邮件预览' : '📧 Email Preview'}</h3>
            <div className="bg-white rounded-xl p-4 text-sm border">
              <p><strong>{lang === 'zh' ? '收件人' : 'To'}:</strong> {settings.email || 'teacher@school.edu'}</p>
              <p><strong>{lang === 'zh' ? '主题' : 'Subject'}:</strong> {lang === 'zh' ? `🎂 生日提醒：${preview.student}` : `🎂 Birthday Reminder: ${preview.student}`}</p>
              <hr className="my-2" />
              <p>{lang === 'zh' ? `亲爱的老师，${preview.student} 的生日即将到来。请准备庆祝活动！` : `Dear teacher, ${preview.student}'s birthday is coming up. Please prepare the celebration!`}</p>
            </div>
            <button onClick={() => setPreview(null)} className="btn-secondary !px-3 !py-1.5 text-xs mt-2">{lang === 'zh' ? '关闭' : 'Close'}</button>
          </div>
        )}

        <div className="card">
          <h2 className="section-title">{lang === 'zh' ? '📋 提醒历史' : 'History'}</h2>
          {logs.length === 0 ? <p className="text-gray-400 text-sm">{lang === 'zh' ? '暂无记录' : 'No history'}</p> : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {[...logs].reverse().slice(0, 50).map(log => (
                <div key={log.id} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded-lg">
                  <div><span className="font-medium">{log.studentName}</span><span className="text-gray-400 ml-2">{log.type}</span></div>
                  <div className="flex items-center gap-2"><span className="text-xs text-gray-400">{new Date(log.sentAt).toLocaleString()}</span><span className={`badge ${log.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{log.status === 'sent' ? (lang === 'zh' ? '已发送' : 'Sent') : (lang === 'zh' ? '模拟' : 'Sim')}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </>}
    </div>
  );
}
