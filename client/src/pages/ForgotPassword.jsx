import React from 'react';
import { Link } from 'react-router-dom';
import { EnvelopeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

function ForgotPassword() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <EnvelopeIcon className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Forgot your password?</h1>
          <p className="text-gray-600 mt-2">
            Password resets are managed by your system administrator.
          </p>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">How to reset your password</h2>
          <ol className="space-y-3 text-sm text-gray-700 list-decimal list-inside">
            <li>Contact your company's system administrator or Quality Manager.</li>
            <li>Ask them to reset your EZISO account password.</li>
            <li>You will receive new credentials to log in.</li>
          </ol>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> If you are the system administrator and cannot access your account,
              please contact EZISO support.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
