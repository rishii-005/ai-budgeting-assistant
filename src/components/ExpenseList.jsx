import { Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBudget } from '../context/BudgetContext.jsx';
import { compactDate, currency } from '../utils/formatters.js';

export default function ExpenseList() {
  const { expenses, deleteExpense } = useBudget();

  return (
    <div className="glass rounded-lg p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Recent Expenses</h2>
        <span className="rounded-lg bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-500">{expenses.length} items</span>
      </div>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {expenses.map((expense) => (
            <motion.div
              key={expense.id}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5"
            >
              <div className="min-w-0">
                <p className="truncate font-bold">{expense.title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {expense.category} · {compactDate(expense.date)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">{currency.format(expense.amount)}</span>
                <button
                  type="button"
                  onClick={() => deleteExpense(expense.id)}
                  className="grid h-9 w-9 place-items-center rounded-lg text-rose-500 transition hover:bg-rose-500/10"
                  aria-label={`Delete ${expense.title}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
