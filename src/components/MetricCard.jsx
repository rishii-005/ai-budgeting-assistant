import { motion } from 'framer-motion';

export default function MetricCard({ icon: Icon, label, value, tone = 'cyan', helper }) {
  const toneMap = {
    cyan: 'text-cyan-500 bg-cyan-400/10',
    green: 'text-emerald-500 bg-emerald-400/10',
    rose: 'text-rose-500 bg-rose-400/10',
    amber: 'text-amber-500 bg-amber-400/10',
  };

  return (
    <motion.div whileHover={{ y: -6 }} className="glass rounded-lg p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{value}</p>
        </div>
        <span className={`grid h-12 w-12 place-items-center rounded-lg ${toneMap[tone]}`}>
          <Icon size={23} />
        </span>
      </div>
      {helper && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{helper}</p>}
    </motion.div>
  );
}
