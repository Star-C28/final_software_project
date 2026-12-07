import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { PerformanceSemesterData } from '../../types';

interface PerformanceChartProps {
  trend: PerformanceSemesterData[];
  height?: number;
}

export function PerformanceChart({ trend, height = 300 }: PerformanceChartProps) {
  if (!trend || trend.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500">
        No semester performance records available yet.
      </div>
    );
  }

  const chartData = trend.map(item => ({
    name: `Sem ${item.semesterNumber}`,
    semesterGpa: Number(item.semesterGpa.toFixed(2)),
    overallCgpa: Number(item.overallCgpa.toFixed(2)),
    ygpa: item.ygpa !== undefined ? Number(item.ygpa.toFixed(2)) : null,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            domain={[0, 4.0]}
            ticks={[0, 1.0, 2.0, 2.5, 3.0, 3.5, 4.0]}
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '0.75rem',
              fontSize: '12px',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
            }}
            formatter={(value: any, name: string) => [
              value !== null && value !== undefined ? Number(value).toFixed(2) : '—',
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar
            dataKey="semesterGpa"
            name="Semester GPA (SGPA)"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
            barSize={28}
          />
          <Line
            type="monotone"
            dataKey="overallCgpa"
            name="Progressive CGPA"
            stroke="#1e40af"
            strokeWidth={3}
            dot={{ r: 5, fill: '#1e40af', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 7 }}
          />
          <Line
            type="monotone"
            dataKey="ygpa"
            name="Yearly YGPA (2nd Term)"
            stroke="#d97706"
            strokeWidth={2.5}
            strokeDasharray="4 4"
            connectNulls
            dot={{ r: 5, fill: '#d97706', strokeWidth: 2, stroke: '#fff' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
