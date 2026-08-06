import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAppSettings } from '../hooks/useAppStore.js';
import { Menu, X, Home, Users, CalendarDays, Gift, Bell, ClipboardList, Printer, Settings, Download } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { settings } = useAppSettings();
  const lang = settings.language;
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const nav = [
    { to: '/', icon: Home, label: lang === 'zh' ? '首页' : 'Home' },
    { to: '/students', icon: Users, label: lang === 'zh' ? '学生' : 'Students' },
    { to: '/calendar', icon: CalendarDays, label: lang === 'zh' ? '日历' : 'Calendar' },
    { to: '/greeting', icon: Gift, label: lang === 'zh' ? '祝福' : 'Greetings' },
    { to: '/reminders', icon: Bell, label: lang === 'zh' ? '提醒' : 'Reminders' },
    { to: '/checklist', icon: ClipboardList, label: lang === 'zh' ? '清单' : 'Checklist' },
    { to: '/printable', icon: Printer, label: lang === 'zh' ? '打印' : 'Print' },
    { to: '/import', icon: Download, label: lang === 'zh' ? '导入/导出' : 'Import' },
    { to: '/settings', icon: Settings, label: lang === 'zh' ? '设置' : 'Settings' },
  ];

  const go = (to: string) => { navigate(to); setOpen(false); };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 h-14 flex items-center px-4">
        <button onClick={() => setOpen(!open)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg mr-2">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <button onClick={() => go('/')} className="flex items-center gap-2 font-bold text-lg text-gray-800">
          <span>🎂</span>
          <span className="hidden sm:inline">{lang === 'zh' ? '班级生日工具' : 'Classroom Birthday'}</span>
        </button>
        {settings.privacyMode && <span className="ml-3 badge bg-purple-100 text-purple-700 text-xs">{lang === 'zh' ? '隐私' : 'Privacy'}</span>}
      </header>

      <div className="flex max-w-7xl mx-auto">
        <aside className={`fixed lg:sticky top-14 left-0 z-20 w-56 h-[calc(100vh-3.5rem)] bg-white border-r border-gray-200 transition-transform duration-200 overflow-y-auto ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <nav className="p-3 space-y-1">
            {nav.map(item => {
              const isActive = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
              return (
                <button key={item.to} onClick={() => go(item.to)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition text-left ${isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>
        {open && <div className="fixed inset-0 bg-black/20 z-10 lg:hidden" onClick={() => setOpen(false)} />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 min-h-[calc(100vh-3.5rem)]">{children}</main>
      </div>
    </div>
  );
}
