'use client';

import React, { useEffect, useState } from 'react';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { StatCard, LineChartComponent, BarChartComponent } from '@/components/dashboard/Charts';
import { Card } from '@/components/ui';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, trendsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/trends'),
        ]);
        setStats(statsRes.data.data);
        setTrends(trendsRes.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard
              title="Total Students"
              value={stats?.totalStudents || 0}
              color="indigo"
            />
            <StatCard
              title="Active Students"
              value={stats?.activeStudents || 0}
              color="green"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats?.totalRevenue || 0)}
              color="blue"
            />
            <StatCard
              title="Pending Revenue"
              value={formatCurrency(stats?.pendingRevenue || 0)}
              color="yellow"
            />
            <StatCard
              title="This Month"
              value={formatCurrency(stats?.thisMonthCollection || 0)}
              color="purple"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card>
              <h3 className="text-lg font-bold mb-6">Monthly Collection Trend</h3>
              <LineChartComponent data={trends} dataKey="collection" />
            </Card>
            <Card>
              <h3 className="text-lg font-bold mb-6">Batch-wise Statistics</h3>
              <BarChartComponent data={stats?.batchStats || []} />
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
