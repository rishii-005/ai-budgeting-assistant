import { Link, NavLink } from 'react-router-dom';
import { BrainCircuit, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'AI Chat', path: '/chatbot' },
  { label: 'Insights', path: '/insights' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1117]/70">
      <nav className="section-shell flex h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 font-display text-lg font-bold">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-cyan-300 dark:bg-white dark:text-slate-950">
            <BrainCircuit size={24} />
          </span>
          <span className="hidden sm:block">AI Budgeting Assistant</span>
          <span className="sm:hidden">AIBA</span>
        </Link>

        <div className="hidden items-center gap-2 rounded-lg border border-slate-200/70 bg-white/70 p-1 dark:border-white/10 dark:bg-white/10 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:text-cyan-600 dark:text-slate-300 dark:hover:text-cyan-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 bg-white text-slate-800 transition hover:-translate-y-0.5 hover:border-cyan-400 dark:border-white/10 dark:bg-white/10 dark:text-white"
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </nav>

      <div className="section-shell flex gap-2 pb-3 md:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex-1 rounded-lg px-3 py-2 text-center text-xs font-bold transition ${
                isActive ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950' : 'glass'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </header>
  );
}
