import { Target } from 'lucide-react';
import { useBudget } from '../context/BudgetContext.jsx';
import { currency } from '../utils/formatters.js';

export default function BudgetGoal() {
  const { budgetGoal, setBudgetGoal, totals } = useBudget();

  return (
    <div className="glass rounded-lg p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-400/10 text-emerald-500">
          <Target size={22} />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold">Budget Goal</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Set your monthly spending limit.</p>
        </div>
      </div>

      <input className="input" type="number" min="0" value={budgetGoal} onChange={(e) => setBudgetGoal(e.target.value)} />

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span>{totals.percentageUsed}% used</span>
          <span>{currency.format(totals.remaining)}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${totals.isExceeded ? 'bg-rose-500' : 'bg-emerald-400'}`}
            style={{ width: `${Math.min(totals.percentageUsed, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
