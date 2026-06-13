'use client';

import React, { useEffect, useState } from 'react';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Card, Button } from '@/components/ui';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await api.get('/payments/history', {
          params: { page, limit: 10 },
        });
        setPayments(response.data.data.payments);
        setTotal(response.data.data.pagination.total);
      } catch (error) {
        console.error('Failed to fetch payments', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [page]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Payment History</h1>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading payments...</p>
            </div>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Student</th>
                      <th className="text-left py-3 px-4">Parent</th>
                      <th className="text-left py-3 px-4">Amount</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Payment Date</th>
                      <th className="text-left py-3 px-4">Payment ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{payment.student.firstName} {payment.student.lastName}</td>
                        <td className="py-3 px-4">{payment.parent.fatherName}</td>
                        <td className="py-3 px-4 font-semibold">{formatCurrency(payment.amount)}</td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                            {payment.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">{formatDate(payment.transactionDate)}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{payment.razorpayPaymentId?.substring(0, 15)}...</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <p className="text-gray-600">Total: {total} payments</p>
                <div className="space-x-2">
                  <Button
                    variant="secondary"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="px-4 py-2">{page}</span>
                  <Button
                    variant="secondary"
                    onClick={() => setPage(page + 1)}
                    disabled={page * 10 >= total}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
