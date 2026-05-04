import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, ChartPie, Lock, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import ThreeBackground from '../components/ThreeBackground.jsx';

const cards = [
  {
    icon: ChartPie,
    title: 'Track daily spending',
    text: 'Food, travel, shopping, bills, education, and anything else that touches your wallet.',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80',
  },
  {
    icon: Bot,
    title: 'Ask your money coach',
    text: 'Get quick, practical budgeting ideas based on your own local expense data.',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
  },
  {
    icon: Lock,
    title: 'No database needed',
    text: 'Everything is stored in your browser LocalStorage for a simple beginner-friendly demo.',
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=900&q=80',
  },
];

export default function Landing() {
  return (
    <PageTransition>
      <section className="relative min-h-[calc(100vh-5rem)] overflow-hidden py-16 sm:py-20">
        <ThreeBackground />
        <div className="section-shell grid min-h-[72vh] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-bold text-cyan-600 dark:text-cyan-200"
            >
              <Sparkles size={16} /> Fintech demo kit for smarter spending
            </motion.div>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-6xl lg:text-7xl">
              Your spending, explained by <span className="gradient-text">AI.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Plan a monthly budget, add expenses, watch charts update instantly, and chat with an AI coach that understands your local spending patterns.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/dashboard" className="button-primary">
                Open dashboard <ArrowRight size={18} />
              </Link>
              <Link to="/chatbot" className="button-secondary">
                Ask AI coach
              </Link>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-lg p-4"
          >
            <div className="rounded-lg bg-slate-950 p-5 text-white">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm font-bold text-cyan-200">April Budget Pulse</span>
                <span className="rounded-lg bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-200">Live</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Monthly goal</p>
                  <p className="mt-2 font-display text-3xl font-bold">₹25,000</p>
                </div>
                <div className="rounded-lg bg-white/10 p-4">
                  <p className="text-sm text-slate-300">AI saving idea</p>
                  <p className="mt-2 text-sm font-semibold">Cap shopping for 7 days and redirect ₹1,500.</p>
                </div>
              </div>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '48%' }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-shell grid gap-5 pb-16 md:grid-cols-3">
        {cards.map((card, index) => (
          <motion.article
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="glass overflow-hidden rounded-lg"
          >
            <img src={card.image} alt="" className="h-44 w-full object-cover" />
            <div className="p-5">
              <card.icon className="mb-4 text-cyan-500" size={28} />
              <h2 className="font-display text-xl font-bold">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{card.text}</p>
            </div>
          </motion.article>
        ))}
      </section>
    </PageTransition>
  );
}
