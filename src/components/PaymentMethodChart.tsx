'use client';

import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

interface PaymentData {
  name: string;
  value: number;
}

interface PaymentMethodChartProps {
  data: PaymentData[];
}

const COLORS = ['#2F4A37', '#C56B4E', '#8FA68A', '#E0917A'];

export default function PaymentMethodChart({ data }: PaymentMethodChartProps) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-6">
      <h3 className="font-display text-lg font-semibold text-moss mb-4">
        💳 Методы оплаты
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => value + '₽'} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
