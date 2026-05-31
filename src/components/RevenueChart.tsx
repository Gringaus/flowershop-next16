'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  height?: number;
}

export default function RevenueChart({ data, height = 300 }: RevenueChartProps) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-lg font-semibold text-moss mb-4">
        📈 Доход по дням
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="date"
            stroke="#666"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="#666" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '8px',
            }}
            formatter={(value) => value + '₽'}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#2F4A37"
            dot={{ fill: '#2F4A37', r: 4 }}
            activeDot={{ r: 6 }}
            name="Доход (₽)"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="orders"
            stroke="#C56B4E"
            dot={{ fill: '#C56B4E', r: 4 }}
            activeDot={{ r: 6 }}
            name="Заказов"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
