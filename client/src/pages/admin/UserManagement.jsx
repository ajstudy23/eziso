import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UsersIcon,
  PlusIcon,
  PencilIcon,
  EnvelopeIcon,
  InformationCircleIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import {
  adminListUsers,
  adminCreateUser,
  adminInviteUser,
  adminUpdateUser,
  adminDeactivateUser,
  adminActivateUser,
  adminSendResetEmail,
} from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { extractApiError } from '../../utils/apiError';

const GUIDE_KEY = 'eziso_user_management_guide_v1';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin', desc: 'Full access + user management' },
  { value: 'quality_manager', label: 'Quality Manager', desc: 'Full QMS access, can approve/close records' },
  { value: 'production', label: 'Production', desc: 'Create NCRs, actions, inspection records' },
  { value: 'operator', label: 'Operator', desc: 'Read-only access across all sections' },
];

const ROLE_COLORS = {
  admin: 'badge-purple',
  quality_manager: 'badge-blue',
  production: 'badge-yellow',
  operator: 'badge-gray',
};

const ROLE_LABELS = {
  admin: 'Admin',
  quality_manager: 'Quality Manager',
  production: 'Production',
  operator: 'Operator',
};

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip inline-block ml-1 align-middle">
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-600 text-xs cursor-help font-bold">?</span>
      <span className="absolute bottom-full left-0 mb-1 hidden group-hover/tip:block w-64 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-800"></span>
      </span>
    </span>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">User Management</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <p className="text-sm text-gray-700 mb-3">
        Invite team members to your EZISO account and assign them roles that control what they can see and do.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ROLE_OPTIONS.map((r) => (
          <div key={r.value} className="bg-white rounded-lg p-3 border border-blue-100">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`badge text-xs ${ROLE_COLORS[r.value]}`}>{r.label}</span>
            </div>
            <p className="text-xs text-gray-500">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function UserManagement() {
  const { showSuccess, showError } = useToast();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add user modal (tab: 'create' | 'invite')
  const [showAddModal, setShowAddModal] = useState(false);
  const [addTab, setAddTab] = useState('create');

  // Create with password
  const [createForm, setCreateForm] = useState({ firstName: '', lastName: '', email: '', role: 'quality_manager', password: '', confirmPassword: '' });
  const [creating, setCreating] = useState(false);
  const [createErrors, setCreateErrors] = useState({});

  // Invite modal (SES)
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ firstName: '', lastName: '', email: '', role: 'quality_manager' });
  const [inviting, setInviting] = useState(false);
  const [inviteErrors, setInviteErrors] = useState({});

  // Edit modal
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', role: '' });
  const [saving, setSaving] = useState(false);

  // Deactivate confirm
  const [deactivateConfirmId, setDeactivateConfirmId] = useState(null);
  const [toggling, setToggling] = useState(false);

  // Redirect non-admins
  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') navigate('/dashboard');
  }, [currentUser, navigate]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminListUsers();
      setUsers(res.data || []);
    } catch (err) {
      showError(extractApiError(err) || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => { setAddTab('create'); setCreateForm({ firstName: '', lastName: '', email: '', role: 'quality_manager', password: '', confirmPassword: '' }); setCreateErrors({}); setShowAddModal(true); };
  const closeAddModal = () => setShowAddModal(false);

  const PASSWORD_RULES = [
    { test: (p) => p.length >= 8, label: 'At least 8 characters' },
    { test: (p) => /[A-Z]/.test(p), label: 'One uppercase letter' },
    { test: (p) => /[a-z]/.test(p), label: 'One lowercase letter' },
    { test: (p) => /[0-9]/.test(p), label: 'One number' },
    { test: (p) => /[@$!%*?&]/.test(p), label: 'One special character (@$!%*?&)' },
  ];

  const validateCreate = () => {
    const errs = {};
    if (!createForm.firstName.trim()) errs.firstName = 'Required';
    if (!createForm.lastName.trim()) errs.lastName = 'Required';
    if (!createForm.email.trim()) errs.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createForm.email)) errs.email = 'Enter a valid email';
    if (!createForm.role) errs.role = 'Required';
    if (!createForm.password) errs.password = 'Required';
    else if (PASSWORD_RULES.some((r) => !r.test(createForm.password))) errs.password = "Password doesn't meet requirements";
    if (!createForm.confirmPassword) errs.confirmPassword = 'Required';
    else if (createForm.password !== createForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateCreate();
    if (Object.keys(errs).length) { setCreateErrors(errs); return; }
    setCreating(true);
    try {
      await adminCreateUser({ firstName: createForm.firstName, lastName: createForm.lastName, email: createForm.email, role: createForm.role, password: createForm.password });
      showSuccess(`User ${createForm.firstName} ${createForm.lastName} created`);
      closeAddModal();
      load();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  // ─── Stats ────────────────────────────────────────────────────────────
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.is_active).length;
  const pendingUsers = users.filter((u) => !u.is_active && !u.password_hash).length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  // ─── Invite ───────────────────────────────────────────────────────────
  const validateInvite = () => {
    const errs = {};
    if (!inviteForm.firstName.trim()) errs.firstName = 'Required';
    if (!inviteForm.lastName.trim()) errs.lastName = 'Required';
    if (!inviteForm.email.trim()) errs.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteForm.email)) errs.email = 'Enter a valid email';
    if (!inviteForm.role) errs.role = 'Required';
    return errs;
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    const errs = validateInvite();
    if (Object.keys(errs).length) { setInviteErrors(errs); return; }

    setInviting(true);
    try {
      await adminInviteUser(inviteForm);
      showSuccess(`Invite sent to ${inviteForm.email}`);
      setShowInviteModal(false);
      setInviteForm({ firstName: '', lastName: '', email: '', role: 'quality_manager' });
      setInviteErrors({});
      load();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to send invite');
    } finally {
      setInviting(false);
    }
  };

  // ─── Edit ────────────────────────────────────────────────────────────
  const openEdit = (user) => {
    setEditingUser(user);
    setEditForm({ firstName: user.first_name, lastName: user.last_name, role: user.role });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateUser(editingUser.id, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        role: editForm.role,
      });
      showSuccess('User updated');
      setEditingUser(null);
      load();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  // ─── Deactivate / Activate ───────────────────────────────────────────
  const handleDeactivate = async (id) => {
    setToggling(true);
    try {
      await adminDeactivateUser(id);
      showSuccess('User deactivated');
      load();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to deactivate user');
    } finally {
      setToggling(false);
      setDeactivateConfirmId(null);
    }
  };

  const handleActivate = async (id) => {
    setToggling(true);
    try {
      await adminActivateUser(id);
      showSuccess('User activated');
      load();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to activate user');
    } finally {
      setToggling(false);
    }
  };

  // ─── Admin reset email ───────────────────────────────────────────────
  const handleSendReset = async (user) => {
    try {
      await adminSendResetEmail(user.id);
      showSuccess(`Password reset email sent to ${user.email}`);
    } catch (err) {
      showError(extractApiError(err) || 'Failed to send reset email');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>)}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Invite and manage your team's access to EZISO</p>
        </div>
        <button
          onClick={openAddModal}
          className="btn btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-4 h-4" />
          Add User
        </button>
      </div>

      <GettingStartedGuide />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Users', value: totalUsers, color: 'border-blue-500', textColor: 'text-blue-600' },
          { label: 'Active', value: activeUsers, color: 'border-green-500', textColor: 'text-green-600' },
          { label: 'Pending Invite', value: pendingUsers, color: 'border-yellow-500', textColor: 'text-yellow-600' },
          { label: 'Admins', value: adminCount, color: 'border-purple-500', textColor: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className={`card border-t-4 ${s.color}`}>
            <div className={`text-2xl font-bold ${s.textColor}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* User table */}
      <div className="card p-0 overflow-hidden">
        {users.length === 0 ? (
          <div className="text-center py-12">
            <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No team members yet.</p>
            <button onClick={() => setShowInviteModal(true)} className="btn btn-primary">
              Invite First User
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((u) => {
                const isCurrentUser = u.id === currentUser?.id;
                const isPending = !u.is_active && !u.password_hash;
                return (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-semibold text-xs flex items-center justify-center flex-shrink-0">
                          {(u.first_name?.[0] || '').toUpperCase()}{(u.last_name?.[0] || '').toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {u.first_name} {u.last_name}
                            {isCurrentUser && <span className="ml-2 text-xs text-gray-400">(you)</span>}
                          </p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge text-xs ${ROLE_COLORS[u.role] || 'badge-gray'}`}>
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {isPending ? (
                        <span className="badge badge-yellow text-xs">Invite Pending</span>
                      ) : u.is_active ? (
                        <span className="badge badge-green text-xs flex items-center gap-1 w-fit">
                          <CheckCircleIcon className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="badge badge-red text-xs flex items-center gap-1 w-fit">
                          <ExclamationCircleIcon className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {u.last_login
                        ? new Date(u.last_login).toLocaleDateString()
                        : <span className="text-gray-400">Never</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => openEdit(u)}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium flex items-center gap-1"
                        >
                          <PencilIcon className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleSendReset(u)}
                          className="text-gray-500 hover:text-gray-700 text-xs font-medium flex items-center gap-1"
                          title="Send password reset email"
                        >
                          <EnvelopeIcon className="w-3.5 h-3.5" /> Reset
                        </button>
                        {!isCurrentUser && (
                          u.is_active ? (
                            <button
                              onClick={() => setDeactivateConfirmId(u.id)}
                              className="text-red-500 hover:text-red-700 text-xs font-medium"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => handleActivate(u.id)}
                              disabled={toggling}
                              className="text-green-600 hover:text-green-800 text-xs font-medium"
                            >
                              Activate
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-lg">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Add User</h3>
              <button onClick={closeAddModal} className="text-gray-400 hover:text-gray-600">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 px-6 pt-4">
              <button
                onClick={() => setAddTab('create')}
                className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors ${addTab === 'create' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                Set Password
              </button>
              <button
                onClick={() => setAddTab('invite')}
                className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${addTab === 'invite' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                Send Email Invite
                <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Coming soon</span>
              </button>
            </div>

            {addTab === 'create' && (
              <form onSubmit={handleCreate}>
                <div className="modal-body space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">First Name *</label>
                      <input
                        className={`input ${createErrors.firstName ? 'border-red-500' : ''}`}
                        value={createForm.firstName}
                        onChange={(e) => setCreateForm((p) => ({ ...p, firstName: e.target.value }))}
                        placeholder="Jane"
                      />
                      {createErrors.firstName && <p className="text-red-500 text-xs mt-1">{createErrors.firstName}</p>}
                    </div>
                    <div>
                      <label className="label">Last Name *</label>
                      <input
                        className={`input ${createErrors.lastName ? 'border-red-500' : ''}`}
                        value={createForm.lastName}
                        onChange={(e) => setCreateForm((p) => ({ ...p, lastName: e.target.value }))}
                        placeholder="Smith"
                      />
                      {createErrors.lastName && <p className="text-red-500 text-xs mt-1">{createErrors.lastName}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="label">Email Address *</label>
                    <input
                      type="email"
                      className={`input ${createErrors.email ? 'border-red-500' : ''}`}
                      value={createForm.email}
                      onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="jane@company.com"
                    />
                    {createErrors.email && <p className="text-red-500 text-xs mt-1">{createErrors.email}</p>}
                  </div>
                  <div>
                    <label className="label">
                      Role *
                      <InfoTooltip text="Controls what the user can see and do in EZISO." />
                    </label>
                    <select
                      className={`input ${createErrors.role ? 'border-red-500' : ''}`}
                      value={createForm.role}
                      onChange={(e) => setCreateForm((p) => ({ ...p, role: e.target.value }))}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>{r.label} — {r.desc}</option>
                      ))}
                    </select>
                    {createErrors.role && <p className="text-red-500 text-xs mt-1">{createErrors.role}</p>}
                  </div>
                  <div>
                    <label className="label">Password *</label>
                    <input
                      type="password"
                      className={`input ${createErrors.password ? 'border-red-500' : ''}`}
                      value={createForm.password}
                      onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))}
                      autoComplete="new-password"
                    />
                    {createErrors.password && <p className="text-red-500 text-xs mt-1">{createErrors.password}</p>}
                    {createForm.password && (
                      <ul className="mt-1.5 space-y-0.5">
                        {PASSWORD_RULES.map((r) => (
                          <li key={r.label} className={`text-xs flex items-center gap-1.5 ${r.test(createForm.password) ? 'text-green-600' : 'text-gray-400'}`}>
                            <span>{r.test(createForm.password) ? '✓' : '○'}</span> {r.label}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <label className="label">Confirm Password *</label>
                    <input
                      type="password"
                      className={`input ${createErrors.confirmPassword ? 'border-red-500' : ''}`}
                      value={createForm.confirmPassword}
                      onChange={(e) => setCreateForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      autoComplete="new-password"
                    />
                    {createErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{createErrors.confirmPassword}</p>}
                  </div>
                  <p className="text-xs text-gray-500">
                    The user will be active immediately. Share the email and password with them directly.
                  </p>
                </div>
                <div className="modal-footer">
                  <button type="button" onClick={closeAddModal} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={creating} className="btn btn-primary">
                    {creating ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>
            )}

            {addTab === 'invite' && (
              <div className="modal-body">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <EnvelopeIcon className="w-10 h-10 text-gray-300 mb-3" />
                  <p className="text-sm font-medium text-gray-700 mb-1">Email invitations coming soon</p>
                  <p className="text-xs text-gray-500 max-w-xs">
                    Once AWS SES is configured, users will receive an email with a secure link to set their own password.
                    For now, use the "Set Password" tab to create users.
                  </p>
                </div>
                <div className="modal-footer">
                  <button type="button" onClick={closeAddModal} className="btn btn-secondary">Close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingUser && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-md">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Edit User</h3>
              <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEdit}>
              <div className="modal-body space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">First Name</label>
                    <input
                      className="input"
                      value={editForm.firstName}
                      onChange={(e) => setEditForm((p) => ({ ...p, firstName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input
                      className="input"
                      value={editForm.lastName}
                      onChange={(e) => setEditForm((p) => ({ ...p, lastName: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="label">
                    Role
                    <InfoTooltip text="Changing this takes effect immediately on next login." />
                  </label>
                  <select
                    className="input"
                    value={editForm.role}
                    onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}
                    disabled={editingUser.id === currentUser?.id}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                  {editingUser.id === currentUser?.id && (
                    <p className="text-xs text-gray-500 mt-1">You cannot change your own role.</p>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setEditingUser(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deactivate Confirm Modal */}
      {deactivateConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Deactivate User?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                This user will no longer be able to log in. You can reactivate them at any time.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeactivateConfirmId(null)} className="btn btn-secondary">Cancel</button>
              <button
                onClick={() => handleDeactivate(deactivateConfirmId)}
                disabled={toggling}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium"
              >
                {toggling ? 'Deactivating...' : 'Deactivate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
