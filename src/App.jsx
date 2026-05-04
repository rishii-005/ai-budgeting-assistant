import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Chatbot from './pages/Chatbot.jsx';
import Insights from './pages/Insights.jsx';
import { BudgetProvider } from './context/BudgetContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';

export default function App() {
  const location = useLocation();

  return (
    <ThemeProvider>
      <BudgetProvider>
        <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950 transition-colors duration-500 dark:bg-[#0d1117] dark:text-white">
          <Navbar />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Landing />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/chatbot" element={<Chatbot />} />
              <Route path="/insights" element={<Insights />} />
            </Routes>
          </AnimatePresence>
        </div>
      </BudgetProvider>
    </ThemeProvider>
  );
}
