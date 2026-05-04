import axios from 'axios';
import { useMemo, useRef, useState } from 'react';
import { Bot, Send, Sparkles, UserRound } from 'lucide-react';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition.jsx';
import TypingDots from '../components/TypingDots.jsx';
import { useBudget } from '../context/BudgetContext.jsx';
import { buildLocalAdvice, getChatApiUrl } from '../utils/chatbot.js';

const starters = [
  'Analyze my biggest spending problem.',
  'How can I save ₹5,000 this month?',
  'Make a weekly budget plan for me.',
  'Which category should I reduce first?',
];

export default function Chatbot() {
  const { expenses, budgetGoal, totals } = useBudget();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi, I am your AI Budgeting Assistant. Ask me anything about your spending, savings, or budget plan.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const chatApiUrl = getChatApiUrl();

  const contextLine = useMemo(
    () => `Context: ${expenses.length} expenses, total spent ₹${totals.total}, budget goal ₹${budgetGoal}.`,
    [budgetGoal, expenses.length, totals.total],
  );

  const sendMessage = async (override) => {
    const text = (override || input).trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);

    try {
      const { data } = await axios.post(chatApiUrl, {
        message: text,
        expenses,
        budgetGoal,
        totals,
      });
      setMessages([...nextMessages, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      const serverError = error.response?.data?.error;
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content: serverError || buildLocalAdvice(text, expenses, budgetGoal),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  return (
    <PageTransition className="section-shell py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-500">AI Chatbot</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Chat with your money coach</h1>
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">{contextLine}</p>
        </div>
        <div className="glass rounded-lg px-4 py-3 text-sm font-bold text-emerald-500">
          <Sparkles className="mr-2 inline" size={17} /> Local data included in prompt
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="glass rounded-lg p-5">
          <h2 className="font-display text-xl font-bold">Try asking</h2>
          <div className="mt-4 space-y-3">
            {starters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => sendMessage(starter)}
                className="w-full rounded-lg border border-slate-200 bg-white/70 px-4 py-3 text-left text-sm font-semibold transition hover:border-cyan-400 hover:text-cyan-600 dark:border-white/10 dark:bg-white/5 dark:hover:text-cyan-200"
              >
                {starter}
              </button>
            ))}
          </div>
        </aside>

        <section className="glass flex h-[70vh] min-h-[560px] flex-col rounded-lg p-4">
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {messages.map((message, index) => (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-500">
                    <Bot size={20} />
                  </span>
                )}
                <div
                  className={`max-w-[82%] whitespace-pre-line rounded-lg px-4 py-3 text-sm leading-6 ${
                    message.role === 'user'
                      ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                      : 'border border-slate-200 bg-white/80 dark:border-white/10 dark:bg-white/10'
                  }`}
                >
                  {message.content}
                </div>
                {message.role === 'user' && (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-500">
                    <UserRound size={20} />
                  </span>
                )}
              </motion.div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-cyan-400/10 text-cyan-500">
                  <Bot size={20} />
                </span>
                <div className="rounded-lg border border-slate-200 bg-white/80 px-4 py-3 text-cyan-500 dark:border-white/10 dark:bg-white/10">
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            className="mt-4 flex gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input className="input" placeholder="Ask for a budget strategy..." value={input} onChange={(e) => setInput(e.target.value)} />
            <button type="submit" className="button-primary px-4" disabled={loading}>
              <Send size={18} />
            </button>
          </form>
        </section>
      </div>
    </PageTransition>
  );
}
