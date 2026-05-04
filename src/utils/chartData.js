import { compactDate } from './formatters.js';

const chartColors = ['#22d3ee', '#36d399', '#fb7185', '#fbbf24', '#8b5cf6', '#60a5fa', '#f472b6', '#94a3b8'];

export function getPieData(byCategory) {
  const labels = Object.keys(byCategory);
  return {
    labels,
    datasets: [
      {
        data: labels.map((label) => byCategory[label]),
        backgroundColor: chartColors,
        borderWidth: 0,
      },
    ],
  };
}

export function getWeeklyData(expenses) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().slice(0, 10);
  });

  const totals = days.map((day) =>
    expenses
      .filter((expense) => expense.date === day)
      .reduce((sum, expense) => sum + Number(expense.amount), 0),
  );

  return {
    labels: days.map(compactDate),
    datasets: [
      {
        label: 'Weekly spending',
        data: totals,
        backgroundColor: '#22d3ee',
        borderRadius: 8,
      },
    ],
  };
}

export function getTrendData(expenses) {
  const sorted = [...expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
  let runningTotal = 0;

  return {
    labels: sorted.map((expense) => compactDate(expense.date)),
    datasets: [
      {
        label: 'Spending trend',
        data: sorted.map((expense) => {
          runningTotal += Number(expense.amount);
          return runningTotal;
        }),
        borderColor: '#36d399',
        backgroundColor: 'rgba(54, 211, 153, 0.12)',
        tension: 0.42,
        fill: true,
      },
    ],
  };
}

export const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        usePointStyle: true,
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148, 163, 184, 0.14)' },
    },
    y: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148, 163, 184, 0.14)' },
    },
  },
};
