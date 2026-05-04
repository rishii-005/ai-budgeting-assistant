const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function buildLocalAdvice(message, expenses = [], budgetGoal = 0) {
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const byCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount || 0);
    return acc;
  }, {});
  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const remaining = Number(budgetGoal || 0) - total;

  return [
    'Live AI server abhi available nahi tha, isliye maine aapke local data ke basis par advice di hai.',
    `Aapne ${money.format(total)} spend kiya hai${budgetGoal ? ` aur goal ${money.format(budgetGoal)} hai.` : '.'}`,
    topCategory
      ? `Sabse zyada kharcha ${topCategory[0]} category mein ${money.format(topCategory[1])} hai. Savings start karne ke liye ye best jagah hai.`
      : 'Abhi kuch expenses add karenge to advice aur personalized ho jayegi.',
    remaining < 0
      ? `Aap budget se ${money.format(Math.abs(remaining))} upar ho. 48 hours ke liye non-essential spending pause karke ek weekly limit set karo.`
      : `Aapke paas abhi ${money.format(Math.max(remaining, 0))} bachta hai. Isse weekly caps mein split karna helpful rahega.`,
    `Aapke question "${message}" ke liye next step: ek category limit decide karo, Sunday ko review karo, aur spending se pehle thodi saving auto-set karo.`,
  ].join('\n\n');
}

export function getChatApiUrl(path = '/api/chat') {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  return baseUrl ? `${baseUrl.replace(/\/$/, '')}${path}` : path;
}
