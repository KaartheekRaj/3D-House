'use client';

import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const StatCard = ({
  title,
  value,
  icon,
  color = 'indigo',
}: {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
}) => (
  <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 border-${color}-600`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm">{title}</p>
        <p className="text-2xl font-bold mt-2">{value}</p>
      </div>
      {icon && <div className="text-3xl">{icon}</div>}
    </div>
  </div>
);

export const LineChartComponent = ({ data, dataKey }: { data: any[]; dataKey: string }) => (
  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey={dataKey} stroke="#6366f1" />
    </LineChart>
  </ResponsiveContainer>
);

export const BarChartComponent = ({ data }: { data: any[] }) => (
  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="batchName" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="totalStudents" fill="#6366f1" />
      <Bar dataKey="paidStudents" fill="#10b981" />
      <Bar dataKey="pendingStudents" fill="#f59e0b" />
    </BarChart>
  </ResponsiveContainer>
);
