import { AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useBudget } from '../context/BudgetContext.jsx';

export default function BudgetAlert() {
  const { totals } = useBudget();

  if (!totals.isExceeded) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed right-4 top-24 z-50 flex max-w-sm items-center gap-3 rounded-lg border border-rose-300 bg-rose-500 px-4 py-3 text-white shadow-soft"
    >
      <AlertTriangle size={22} />
      <div>
        <p className="font-bold">Budget exceeded</p>
        <p className="text-sm text-rose-50">Open AI Chat for a quick recovery plan.</p>
      </div>
    </motion.div>
  );
}
