'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '@/components/ui';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';

interface PaymentLinkProps {
  studentId: string;
  parentId: string;
  batchId: string;
}

export const PaymentLink = ({
  studentId,
  parentId,
  batchId,
}: PaymentLinkProps) => {
  const [amount, setAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    document.head.appendChild(script);
  }, []);

  const handlePayment = async () => {
    if (!scriptLoaded) {
      alert('Razorpay script not loaded');
      return;
    }

    setLoading(true);

    try {
      // Create payment order
      const orderResponse = await api.post('/payments/create-order', {
        studentId,
        parentId,
        amount,
        month: new Date(),
      });

      const { payment, razorpayOrder, razorpayKeyId } = orderResponse.data.data;

      // Open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.id,
        handler: async (response: any) => {
          // Verify payment
          try {
            await api.post('/payments/verify', {
              paymentId: payment.id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            });
            alert('Payment successful!');
            window.location.reload();
          } catch (error) {
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: '',
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (error) {
      alert('Failed to create payment order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <h3 className="text-xl font-bold mb-6">Make Payment</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Amount (₹)</label>
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value))}
            placeholder="Enter amount"
            min="0"
            step="0.01"
          />
        </div>
        <Button
          variant="primary"
          className="w-full"
          onClick={handlePayment}
          disabled={loading || amount <= 0 || !scriptLoaded}
        >
          {loading ? 'Processing...' : `Pay ${formatCurrency(amount)}`}
        </Button>
      </div>
    </Card>
  );
};
