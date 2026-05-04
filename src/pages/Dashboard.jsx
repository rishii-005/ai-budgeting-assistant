import { Brain, PiggyBank, ReceiptText, TrendingUp } from 'lucide-react';
import BudgetAlert from '../components/BudgetAlert.jsx';
import BudgetGoal from '../components/BudgetGoal.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseList from '../components/ExpenseList.jsx';
import MetricCard from '../components/MetricCard.jsx';
import PageTransition from '../components/PageTransition.jsx';
import { useBudget } from '../context/BudgetContext.jsx';
import { currency } from '../utils/formatters.js';

export default function Dashboard() {
  const { expenses, totals, budgetGoal, resetSampleData } = useBudget();

  return (
    <PageTransition className="section-shell py-10">
      <BudgetAlert />
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-500">Dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Budget command center</h1>
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Add expenses, set a goal, and watch your totals update automatically.</p>
        </div>
        <button type="button" onClick={resetSampleData} className="button-secondary">
          Load sample data
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={ReceiptText} label="Total spent" value={currency.format(totals.total)} tone="cyan" helper={`${expenses.length} tracked expenses`} />
        <MetricCard icon={PiggyBank} label="Budget goal" value={currency.format(budgetGoal)} tone="green" helper={`${totals.percentageUsed}% used`} />
        <MetricCard icon={TrendingUp} label="Remaining" value={currency.format(totals.remaining)} tone={totals.remaining < 0 ? 'rose' : 'amber'} helper={totals.isExceeded ? 'Over monthly goal' : 'Available this month'} />
        <MetricCard icon={Brain} label="AI status" value="Ready" tone="rose" helper="Uses your local spending data" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <ExpenseForm />
          <BudgetGoal />
        </div>
        <ExpenseList />
      </div>
    </PageTransition>
  );
}
