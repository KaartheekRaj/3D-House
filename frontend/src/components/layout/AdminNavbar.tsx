'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { removeToken } from '@/lib/auth';

export const AdminNavbar = () => {
  const router = useRouter();

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold">Project NDC</h1>
            <div className="hidden md:flex space-x-4">
              <Link
                href="/admin/dashboard"
                className="hover:bg-indigo-700 px-3 py-2 rounded-md"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/students"
                className="hover:bg-indigo-700 px-3 py-2 rounded-md"
              >
                Students
              </Link>
              <Link
                href="/admin/batches"
                className="hover:bg-indigo-700 px-3 py-2 rounded-md"
              >
                Batches
              </Link>
              <Link
                href="/admin/payments"
                className="hover:bg-indigo-700 px-3 py-2 rounded-md"
              >
                Payments
              </Link>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};
