'use client';

import React, { useEffect, useState } from 'react';
import { Card, Button } from '@/components/ui';
import api from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';

interface ReceiptHistoryProps {
  studentId: string;
}

export const ReceiptHistory = ({ studentId }: ReceiptHistoryProps) => {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReceipts = async () => {
      try {
        const response = await api.get(
          `/receipts/student/${studentId}/history`
        );
        setReceipts(response.data.data);
      } catch (error) {
        console.error('Failed to fetch receipts', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReceipts();
  }, [studentId]);

  const handleDownload = async (paymentId: string) => {
    try {
      const response = await api.get(
        `/receipts/${paymentId}/download`,
        {
          responseType: 'blob',
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Receipt-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    } catch (error) {
      console.error('Failed to download receipt', error);
      alert('Failed to download receipt');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading receipts...</div>;
  }

  if (receipts.length === 0) {
    return <div className="text-center py-8 text-gray-600">No receipts available</div>;
  }

  return (
    <Card>
      <h3 className="text-lg font-bold mb-4">Receipt History</h3>
      <div className="space-y-3">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
          >
            <div>
              <p className="font-semibold">{receipt.receiptNumber}</p>
              <p className="text-sm text-gray-600">
                {formatDate(receipt.paymentDate)}
              </p>
              <p className="text-sm text-gray-600">
                {formatCurrency(receipt.amount)}
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => handleDownload(receipt.paymentId)}
            >
              Download
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
};
