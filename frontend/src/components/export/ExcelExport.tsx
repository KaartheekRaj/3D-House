'use client';

import React, { useState } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui';
import { formatCurrency, formatDate, getMonthName } from '@/lib/utils';
import ExcelJS from 'exceljs';

export const ExcelExportButton = ({ batchId, month }: { batchId: string; month: Date }) => {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      // Fetch students for batch
      const response = await api.get('/students', {
        params: { batchId, limit: 1000 },
      });

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Fee Collection');

      // Add headers
      worksheet.columns = [
        { header: 'Student ID', key: 'studentId', width: 15 },
        { header: 'Student Name', key: 'studentName', width: 20 },
        { header: 'Parent Name', key: 'parentName', width: 20 },
        { header: 'Amount', key: 'amount', width: 12 },
        { header: 'Payment Date', key: 'paymentDate', width: 15 },
        { header: 'UTR Number', key: 'utrNumber', width: 20 },
        { header: 'Payment Mode', key: 'paymentMode', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
      ];

      // Add data rows
      const students = response.data.data.students;
      students.forEach((student: any) => {
        const payment = student.payments[0]; // Assuming one payment per student per month
        worksheet.addRow({
          studentId: student.studentId,
          studentName: `${student.firstName} ${student.lastName}`,
          parentName: student.parent.fatherName,
          amount: payment?.amount || 0,
          paymentDate: payment?.transactionDate ? formatDate(payment.transactionDate) : 'N/A',
          utrNumber: payment?.utrNumber || 'N/A',
          paymentMode: payment?.paymentMethod || 'N/A',
          status: payment?.status || 'Pending',
        });
      });

      // Style header
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4F46E5' },
      };

      // Generate file
      const fileName = `Fee-Collection-${getMonthName(month)}-${month.getFullYear()}.xlsx`;
      await workbook.xlsx.writeFile(fileName);
    } catch (error) {
      console.error('Export failed', error);
      alert('Failed to export Excel file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="secondary" onClick={handleExport} disabled={loading}>
      {loading ? 'Exporting...' : 'Export to Excel'}
    </Button>
  );
};
