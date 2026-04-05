import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ShieldCheckIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { acceptInvite, validateToken } from '../services/api';
import { extractApiError } from '../utils/apiError';

const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, label: 'At least 8 characters' },
  { test: (p) => /[A-Z]/.test(p), label: 'One uppercase letter' },
  { test: (p) => /[a-z]/.test(p), label: 'One lowercase letter' },
  { test: (p) => /[0-9]/.test(p), label: 'One number' },
  { test: (p) => /[@$!%*?&]/.test(p), label: 'One special character (@$!%*?&)' },
];

function PasswordStrength({ password }) {
  if (!password) return null;
  const passed = PASSWORD_RULES.filter((r) => r.test(password)).length;
  const pct = (passed / PASSWORD_RULES.length) * 100;
  const color = pct <= 40 ? 'bg-red-500' : pct <= 70 ? 'bg-yellow-400' : 'bg-green-500';
  const label = pct <= 40 ? 'Weak' : pct <= 70 ? 'Fair' : pct < 100 ? 'Good' : 'Strong';
  return (
    <div className="mt-2">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-500">Password strength</span>
        <span className="text-xs font-medium text-gray-700">{label}</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
}

export default function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [tokenStatus, setTokenStatus] = useState('checking'); // 'checking' | 'valid' | 'invalid'
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) { setTokenStatus('invalid'); return; }
    validateToken(token, 'invite')
      .then(() => setTokenStatus('valid'))
      .catch(() => setTokenStatus('invalid'));
  }, [token]);

  const validate = () => {
    const errs = {};
    if (!form.password) { errs.password = 'Required'; }
    else {
      const failing = PASSWORD_RULES.filter((r) => !r.test(form.password));
      if (failing.length) errs.password = `Password doesn't meet all requirements`;
    }
    if (!form.confirmPassword) errs.confirmPassword = 'Required';
    else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await acceptInvite(token, form.password);
      setDone(true);
    } catch (err) {
      setErrors({ form: extractApiError(err) || 'Failed to activate account' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <ShieldCheckIcon className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">EZISO</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">

          {/* Checking token */}
          {tokenStatus === 'checking' && (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500 text-sm">Verifying your invitation...</p>
            </div>
          )}

          {/* Invalid token */}
          {tokenStatus === 'invalid' && (
            <div className="text-center py-4">
              <ExclamationCircleIcon className="w-12 h-12 text-red-400 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Invitation Expired</h2>
              <p className="text-sm text-gray-500 mb-6">
                This invitation link is invalid or has expired. Please ask your admin to send a new invitation.
              </p>
              <Link to="/login" className="btn btn-primary">Back to Login</Link>
            </div>
          )}

          {/* Success */}
          {done && (
            <div className="text-center py-4">
              <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Account Activated!</h2>
              <p className="text-sm text-gray-500 mb-6">
                Your account is ready. You can now log in with your email and new password.
              </p>
              <Link to="/login" className="btn btn-primary">Go to Login</Link>
            </div>
          )}

          {/* Form */}
          {tokenStatus === 'valid' && !done && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Accept Invitation</h2>
                <p className="text-sm text-gray-500 mt-1">Set your password to activate your EZISO account.</p>
              </div>

              {errors.form && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{errors.form}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">New Password</label>
                  <input
                    type="password"
                    className={`input ${errors.password ? 'border-red-500' : ''}`}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                  />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  <PasswordStrength password={form.password} />
                  {form.password && (
                    <ul className="mt-2 space-y-0.5">
                      {PASSWORD_RULES.map((r) => (
                        <li key={r.label} className={`text-xs flex items-center gap-1.5 ${r.test(form.password) ? 'text-green-600' : 'text-gray-400'}`}>
                          <span>{r.test(form.password) ? '✓' : '○'}</span> {r.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <label className="label">Confirm Password</label>
                  <input
                    type="password"
                    className={`input ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    value={form.confirmPassword}
                    onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                  />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                </div>
                <button type="submit" disabled={submitting} className="btn btn-primary w-full mt-2">
                  {submitting ? 'Activating...' : 'Activate Account'}
                </button>
              </form>

              <p className="text-center text-xs text-gray-400 mt-6">
                Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
