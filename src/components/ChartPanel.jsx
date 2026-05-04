import { Bar, Line, Pie } from 'react-chartjs-2';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  ArcElement,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

export default function ChartPanel({ title, type, data, options }) {
  const charts = {
    pie: <Pie data={data} options={{ ...options, scales: undefined }} />,
    bar: <Bar data={data} options={options} />,
    line: <Line data={data} options={options} />,
  };

  return (
    <div className="glass rounded-lg p-5">
      <h2 className="mb-4 font-display text-xl font-bold">{title}</h2>
      <div className="h-72">{charts[type]}</div>
    </div>
  );
}
