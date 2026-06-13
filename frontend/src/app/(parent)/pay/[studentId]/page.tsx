'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui';
import api from '@/lib/api';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import { PaymentLink } from '@/components/payment/PaymentLink';
import { ReceiptHistory } from '@/components/receipt/ReceiptHistory';

interface StudentPaymentPageProps {
  studentId: string;
}

export const StudentPaymentPage = ({
  studentId,
}: StudentPaymentPageProps) => {
  const [student, setStudent] = useState<any>(null);
  const [monthlyFees, setMonthlyFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentRes = await api.get(`/students/${studentId}`);
        setStudent(studentRes.data.data);
        setMonthlyFees(studentRes.data.data.monthlyFees);
      } catch (error) {
        console.error('Failed to fetch student data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Student not found</p>
      </div>
    );
  }

  const currentMonthFee = monthlyFees.find(
    (f) => new Date(f.month).getMonth() === new Date().getMonth()
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Project NDC</h1>
          <p className="text-gray-600">Fee Payment Portal</p>
        </div>

        {/* Student Info Card */}
        <Card className="mb-8">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-gray-600 text-sm">Student Name</p>
              <p className="text-2xl font-bold">
                {student.firstName} {student.lastName}
              </p>
              <p className="text-gray-600 mt-2">ID: {student.studentId}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Parent Name</p>
              <p className="text-xl font-semibold">
                {student.parent.fatherName}
              </p>
              <p className="text-gray-600 mt-2">Batch: {student.batch.batchName}</p>
            </div>
          </div>
        </Card>

        {/* Current Month Fee Status */}
        {currentMonthFee && (
          <Card className="mb-8 border-2 border-indigo-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Current Month Fee</p>
                <p className="text-3xl font-bold mt-2">
                  {formatCurrency(currentMonthFee.amount)}
                </p>
                <p className="text-gray-600 mt-1">{getCurrentMonth()}</p>
              </div>
              <div
                className={`px-6 py-3 rounded-lg text-white font-semibold ${
                  currentMonthFee.status === 'Paid'
                    ? 'bg-green-600'
                    : 'bg-yellow-600'
                }`}
              >
                {currentMonthFee.status}
              </div>
            </div>
          </Card>
        )}

        {/* Payment Section */}
        {currentMonthFee && currentMonthFee.status === 'Pending' && (
          <div className="mb-8">
            <PaymentLink
              studentId={studentId}
              parentId={student.parentId}
              batchId={student.batchId}
            />
          </div>
        )}

        {/* Receipt History */}
        <div className="mb-8">
          <ReceiptHistory studentId={studentId} />
        </div>

        {/* Fee History */}
        <Card>
          <h3 className="text-lg font-bold mb-4">Fee History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Month</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Payment Date</th>
                </tr>
              </thead>
              <tbody>
                {monthlyFees.map((fee) => (
                  <tr key={fee.id} className="border-b hover:bg-gray-50">
                    <td className="py-3">
                      {new Date(fee.month).toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 font-semibold">
                      {formatCurrency(fee.amount)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          fee.status === 'Paid'
                            ? 'bg-green-100 text-green-800'
                            : fee.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {fee.paidDate
                        ? new Date(fee.paidDate).toLocaleDateString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
