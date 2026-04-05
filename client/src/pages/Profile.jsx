import React, { useState, useEffect } from 'react';
import { UserCircleIcon, KeyIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { getProfile, updateProfile, changePassword } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { extractApiError } from '../utils/apiError';

const ROLE_LABELS = {
  admin: 'Admin',
  quality_manager: 'Quality Manager',
  production: 'Production',
  operator: 'Operator',
};

const ROLE_COLORS = {
  admin: 'badge-purple',
  quality_manager: 'badge-blue',
  production: 'badge-yellow',
  operator: 'badge-gray',
};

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
      <ul className="mt-2 space-y-0.5">
        {PASSWORD_RULES.map((r) => (
          <li key={r.label} className={`text-xs flex items-center gap-1.5 ${r.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
            <span>{r.test(password) ? '✓' : '○'}</span> {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Profile() {
  const { showSuccess, showError } = useToast();
  const { user: authUser, login } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile form
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', email: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});

  // Password form
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwErrors, setPwErrors] = useState({});

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getProfile();
      const u = res.data;
      setProfile(u);
      setProfileForm({
        firstName: u.first_name || '',
        lastName: u.last_name || '',
        email: u.email || '',
      });
    } catch (err) {
      showError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // ─── Profile update ───────────────────────────────────────────────────
  const validateProfile = () => {
    const errs = {};
    if (!profileForm.firstName.trim()) errs.firstName = 'Required';
    if (!profileForm.lastName.trim()) errs.lastName = 'Required';
    if (!profileForm.email.trim()) errs.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) errs.email = 'Enter a valid email';
    return errs;
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = validateProfile();
    if (Object.keys(errs).length) { setProfileErrors(errs); return; }

    setProfileSaving(true);
    try {
      const res = await updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        email: profileForm.email,
      });
      setProfile(res.data);
      showSuccess('Profile updated');
      setProfileErrors({});
    } catch (err) {
      showError(extractApiError(err) || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  // ─── Password change ──────────────────────────────────────────────────
  const validatePw = () => {
    const errs = {};
    if (!pwForm.currentPassword) errs.currentPassword = 'Required';
    if (!pwForm.newPassword) errs.newPassword = 'Required';
    else {
      const failing = PASSWORD_RULES.filter((r) => !r.test(pwForm.newPassword));
      if (failing.length) errs.newPassword = `Password doesn't meet requirements`;
    }
    if (!pwForm.confirmPassword) errs.confirmPassword = 'Required';
    else if (pwForm.newPassword !== pwForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const errs = validatePw();
    if (Object.keys(errs).length) { setPwErrors(errs); return; }

    setPwSaving(true);
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      showSuccess('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwErrors({});
    } catch (err) {
      showError(extractApiError(err) || 'Failed to change password');
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="h-48 bg-gray-200 rounded-xl"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your personal details and password</p>
      </div>

      {/* ─── Personal Details ─────────────────────────── */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-blue-100">
            <UserCircleIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Personal Details</h2>
            <p className="text-xs text-gray-500">Update your name and email address</p>
          </div>
        </div>

        {/* Role badge (read-only) */}
        <div className="flex items-center gap-2 mb-5 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <ShieldCheckIcon className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">Your role:</span>
          <span className={`badge text-xs ${ROLE_COLORS[profile?.role] || 'badge-gray'}`}>
            {ROLE_LABELS[profile?.role] || profile?.role}
          </span>
          <span className="text-xs text-gray-400 ml-1">(managed by your admin)</span>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input
                className={`input ${profileErrors.firstName ? 'border-red-500' : ''}`}
                value={profileForm.firstName}
                onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
              />
              {profileErrors.firstName && <p className="text-red-500 text-xs mt-1">{profileErrors.firstName}</p>}
            </div>
            <div>
              <label className="label">Last Name</label>
              <input
                className={`input ${profileErrors.lastName ? 'border-red-500' : ''}`}
                value={profileForm.lastName}
                onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
              />
              {profileErrors.lastName && <p className="text-red-500 text-xs mt-1">{profileErrors.lastName}</p>}
            </div>
          </div>
          <div>
            <label className="label">Email Address</label>
            <input
              type="email"
              className={`input ${profileErrors.email ? 'border-red-500' : ''}`}
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
            />
            {profileErrors.email && <p className="text-red-500 text-xs mt-1">{profileErrors.email}</p>}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={profileSaving} className="btn btn-primary">
              {profileSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* ─── Change Password ──────────────────────────── */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-orange-100">
            <KeyIcon className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Change Password</h2>
            <p className="text-xs text-gray-500">Choose a strong password you haven't used before</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              className={`input ${pwErrors.currentPassword ? 'border-red-500' : ''}`}
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              autoComplete="current-password"
            />
            {pwErrors.currentPassword && <p className="text-red-500 text-xs mt-1">{pwErrors.currentPassword}</p>}
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              className={`input ${pwErrors.newPassword ? 'border-red-500' : ''}`}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              autoComplete="new-password"
            />
            {pwErrors.newPassword && <p className="text-red-500 text-xs mt-1">{pwErrors.newPassword}</p>}
            <PasswordStrength password={pwForm.newPassword} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              className={`input ${pwErrors.confirmPassword ? 'border-red-500' : ''}`}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              autoComplete="new-password"
            />
            {pwErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{pwErrors.confirmPassword}</p>}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={pwSaving} className="btn btn-primary">
              {pwSaving ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
