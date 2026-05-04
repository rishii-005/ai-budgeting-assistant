import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useBudget } from '../context/BudgetContext.jsx';

export default function ExpenseForm() {
  const { addExpense, categories } = useBudget();
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: categories[0],
    date: new Date().toISOString().slice(0, 10),
  });

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) return;
    addExpense({ ...form, category: form.category || categories[0] });
    setForm({ title: '', amount: '', category: categories[0], date: new Date().toISOString().slice(0, 10) });
  };

  return (
    <form onSubmit={handleSubmit} className="glass rounded-lg p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold">Add Expense</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Your data is saved in this browser only.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <input className="input" placeholder="Expense title" value={form.title} onChange={(e) => updateForm('title', e.target.value)} />
        <input className="input" type="number" min="1" placeholder="Amount" value={form.amount} onChange={(e) => updateForm('amount', e.target.value)} />
        <select className="input" value={form.category || categories[0] || ''} onChange={(e) => updateForm('category', e.target.value)}>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <input className="input" type="date" value={form.date} onChange={(e) => updateForm('date', e.target.value)} />
      </div>
      <button className="button-primary mt-5 w-full" type="submit">
        <Plus size={18} /> Add expense
      </button>
    </form>
  );
}
