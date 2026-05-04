import ChartPanel from '../components/ChartPanel.jsx';
import PageTransition from '../components/PageTransition.jsx';
import { useBudget } from '../context/BudgetContext.jsx';
import { chartOptions, getPieData, getTrendData, getWeeklyData } from '../utils/chartData.js';

export default function Insights() {
  const { expenses, totals } = useBudget();

  return (
    <PageTransition className="section-shell py-10">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-500">Insights</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Spending intelligence</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Charts update from LocalStorage, so every expense you add becomes part of the story.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Category distribution" type="pie" data={getPieData(totals.byCategory)} options={chartOptions} />
        <ChartPanel title="Weekly spending" type="bar" data={getWeeklyData(expenses)} options={chartOptions} />
        <div className="xl:col-span-2">
          <ChartPanel title="Cumulative trend" type="line" data={getTrendData(expenses)} options={chartOptions} />
        </div>
      </div>
    </PageTransition>
  );
}
