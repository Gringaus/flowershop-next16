'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ProductData {
  name: string;
  orders: number;
  revenue: number;
}

interface TopProductsChartProps {
  data: ProductData[];
}

export default function TopProductsChart({ data }: TopProductsChartProps) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-lg font-semibold text-moss mb-4">
        🏆 Топ товары
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            height={80}
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis stroke="#666" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar dataKey="orders" fill="#2F4A37" name="Заказов" />
          <Bar dataKey="revenue" fill="#C56B4E" name="Доход (₽)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
