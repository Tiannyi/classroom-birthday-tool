import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.js';
import { ToastProvider } from './components/Toast.js';
import Dashboard from './pages/Dashboard.js';
import Students from './pages/Students.js';
import MonthView from './pages/MonthView.js';
import Calendar from './pages/Calendar.js';
import GreetingGenerator from './pages/GreetingGenerator.js';
import ReminderCenter from './pages/ReminderCenter.js';
import CelebrationMode from './pages/CelebrationMode.js';
import ImportExport from './pages/ImportExport.js';
import Settings from './pages/Settings.js';
import StudentDetail from './pages/StudentDetail.js';
import Checklist from './pages/Checklist.js';
import PrintableBoard from './pages/PrintableBoard.js';

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <Routes>
          <Route path="/celebration/:id" element={<CelebrationMode />} />
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/students" element={<Students />} />
                <Route path="/month/:month" element={<MonthView />} />
                <Route path="/student/:id" element={<StudentDetail />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/greeting" element={<GreetingGenerator />} />
                <Route path="/greeting/:id" element={<GreetingGenerator />} />
                <Route path="/reminders" element={<ReminderCenter />} />
                <Route path="/checklist" element={<Checklist />} />
                <Route path="/printable" element={<PrintableBoard />} />
                <Route path="/import" element={<ImportExport />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </ToastProvider>
    </HashRouter>
  );
}
