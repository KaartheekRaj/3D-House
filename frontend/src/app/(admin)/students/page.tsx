'use client';

import React, { useEffect, useState } from 'react';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { StudentForm } from '@/components/forms/StudentForm';
import { Card, Button } from '@/components/ui';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students', { params: { page, limit: 10 } });
      setStudents(response.data.data.students);
      setTotal(response.data.data.pagination.total);
    } catch (error) {
      console.error('Failed to fetch students', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Students</h1>
            <Button
              variant="primary"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : 'Add Student'}
            </Button>
          </div>

          {showForm && (
            <div className="mb-8">
              <StudentForm onSuccess={() => {
                setShowForm(false);
                fetchStudents();
              }} />
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading students...</p>
            </div>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Student ID</th>
                      <th className="text-left py-3 px-4">Name</th>
                      <th className="text-left py-3 px-4">Batch</th>
                      <th className="text-left py-3 px-4">Parent</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{student.studentId}</td>
                        <td className="py-3 px-4">{student.firstName} {student.lastName}</td>
                        <td className="py-3 px-4">{student.batch.batchName}</td>
                        <td className="py-3 px-4">{student.parent.fatherName}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            student.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {student.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">{formatDate(student.joiningDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <p className="text-gray-600">Total: {total} students</p>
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
