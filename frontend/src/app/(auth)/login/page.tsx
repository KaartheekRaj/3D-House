import React from 'react';
import { LoginForm } from '@/components/forms/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-600 to-purple-600">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Project NDC</h1>
          <p className="text-indigo-100">Dance Academy Management System</p>
        </div>
        <LoginForm />
        <p className="text-center text-indigo-100 mt-4 text-sm">
          Demo Admin: admin@example.com | Password: password123
        </p>
      </div>
    </div>
  );
}
