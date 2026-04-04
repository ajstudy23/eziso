import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import { getActions, createAction, updateAction, deleteAction } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { ClipboardDocumentCheckIcon, PlusIcon, PencilIcon, TrashIcon, XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_actions_guide_v1';

const EMPTY_FORM = {
  title: '',
  description: '',
  type: 'corrective',
  assigned_to: '',
  due_date: '',
  priority: 'medium',
  status: 'open',
  completion_notes: ''
};

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip inline-block ml-1 align-middle">
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-600 text-xs cursor-help font-bold">?</span>
      <span className="absolute bottom-full left-0 mb-1 hidden group-hover/tip:block w-60 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-800"></span>
      </span>
    </span>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);
  const tabs = ['What is this?', 'What to Record', 'Auditor Tips'];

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
          <span className="font-semibold text-blue-900 text-sm">Section 10.2 — Action Tracker</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-4">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-100'}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <p className="text-sm text-gray-700 leading-relaxed">
          The Action Tracker is your centralised register for all improvement actions arising from <strong>audits, management reviews, NCRs, customer feedback</strong> and any other source.
          ISO 9001:2015 §10.2 requires that corrective actions are taken to eliminate root causes, and §10.3 requires continual improvement actions.
          Every action should have an <strong>owner, a due date, and a completion note</strong> when closed.
        </p>
      )}
      {tab === 1 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li><strong>Title</strong> — Short, clear description of what needs to be done. E.g., "Update training matrix with new induction content".</li>
          <li><strong>Description</strong> — Full details of the action including context, what triggered it, and expected outcome.</li>
          <li><strong>Type</strong> — Corrective = fixing something that went wrong. Preventive = preventing something from going wrong. Improvement = making something better proactively.</li>
          <li><strong>Assigned To</strong> — The person responsible for completing the action. One person per action — multiple owners means no one owns it.</li>
          <li><strong>Due Date</strong> — Realistic deadline for completion. Auditors check that due dates are being met and overdue actions are being managed.</li>
          <li><strong>Priority</strong> — Critical/High actions should be completed before Low ones. Critical actions left open are a concern.</li>
          <li><strong>Completion Notes</strong> — When closing an action, describe exactly what was done. This is the evidence the action was completed.</li>
        </ul>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors check that actions have <strong>clear owners and realistic due dates</strong> — not just "TBD"</li>
          <li><strong>Overdue actions</strong> — especially Critical or High priority — will be raised as findings</li>
          <li>Actions from <strong>previous management reviews and audits</strong> must be tracked here and closed out</li>
          <li>Corrective actions must show <strong>they address the root cause</strong>, not just the symptom</li>
          <li>A <strong>pattern of late or incomplete actions</strong> suggests the QMS is not being managed effectively</li>
        </ul>
      )}
    </div>
  );
}

function Actions() {
  const { showSuccess, showError } = useToast();
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { loadActions(); }, []);

  const loadActions = async () => {
    try {
      const res = await getActions();
      setActions(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      showError('Failed to load actions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setFieldErrors({});
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('action_title', formData.title);
    if (e1) errors.action_title = e1;
    const e2 = validateField('action_description', formData.description);
    if (e2) errors.action_description = e2;
    const e3 = validateField('action_assigned_to', formData.assigned_to);
    if (e3) errors.action_assigned_to = e3;
    const e4 = validateField('action_due_date', formData.due_date);
    if (e4) errors.action_due_date = e4;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
  };

  const handleEdit = (action) => {
    setFormData({
      title: action.title || '',
      description: action.description || '',
      type: action.type || 'corrective',
      assigned_to: action.assigned_to || '',
      due_date: action.due_date ? action.due_date.slice(0, 10) : '',
      priority: action.priority || 'medium',
      status: action.status || 'open',
      completion_notes: action.completion_notes || ''
    });
    setEditingId(action.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteAction(id);
      showSuccess('Action deleted');
      setDeleteConfirmId(null);
      await loadActions();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete action'));
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setSaving(true);
    try {
      if (editingId) {
        await updateAction(editingId, formData);
        showSuccess('Action updated successfully');
      } else {
        await createAction(formData);
        showSuccess('Action created successfully');
      }
      await loadActions();
      resetForm();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save action'));
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'completed': return 'badge-green';
      case 'in-progress': return 'badge-blue';
      case 'overdue': return 'badge-red';
      case 'cancelled': return 'badge-gray';
      default: return 'badge-yellow';
    }
  };

  const overdueCount = actions.filter(a => {
    if (!a.due_date) return false;
    const status = (a.status || '').toLowerCase();
    return new Date(a.due_date) < new Date() && status !== 'completed' && status !== 'closed' && status !== 'cancelled';
  }).length;

  const openCount = actions.filter(a => !['completed', 'closed', 'cancelled'].includes(a.status)).length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="10"
        sectionTitle="Action Tracker"
        description="Section 10.2 — Centralised Action Management"
        isoClause="10.2"
        breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Actions' }]}
      >
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>)}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Action Tracker"
      description="Section 10.2 — Centralised Action Management"
      isoClause="10.2"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Actions' }]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Actions</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            New Action
          </button>
        )}
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400">
          <div className="text-2xl font-bold text-gray-700">{actions.length}</div>
          <div className="text-sm text-gray-500">Total</div>
        </div>
        <div className="card border-t-4 border-blue-500">
          <div className="text-2xl font-bold text-blue-600">{openCount}</div>
          <div className="text-sm text-gray-500">Open</div>
        </div>
        <div className="card border-t-4 border-red-500">
          <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
          <div className="text-sm text-gray-500">Overdue</div>
        </div>
        <div className="card border-t-4 border-green-500">
          <div className="text-2xl font-bold text-green-600">{actions.filter(a => ['completed', 'closed'].includes(a.status)).length}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
      </div>

      {overdueCount > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
          <span className="font-semibold">{overdueCount} overdue action{overdueCount !== 1 ? 's' : ''}</span> — these need immediate attention. Overdue actions are flagged in ISO audits.
        </div>
      )}

      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">{editingId ? 'Edit Action' : 'New Action'}</h2>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                  <InfoTooltip text="Short, clear description of the action. E.g., 'Update supplier evaluation procedure to include delivery KPI'." />
                  <span className="text-gray-400 text-xs ml-2">({formData.title.length}/200)</span>
                </label>
                <input required type="text" minLength={5} maxLength={200}
                  className={`input ${fieldErrors.action_title ? 'border-red-500' : ''}`}
                  placeholder="Brief action title (min 5 characters)"
                  value={formData.title}
                  onChange={(e) => { if (fieldErrors.action_title) setFieldErrors((p) => ({ ...p, action_title: null })); setFormData({ ...formData, title: e.target.value }); }}
                  onBlur={(e) => handleBlur('action_title', e.target.value)} />
                {fieldErrors.action_title && <p className="text-red-600 text-xs mt-1">{fieldErrors.action_title}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                  <InfoTooltip text="Full context: what triggered this action, what needs to be done, and the expected outcome when complete." />
                  <span className="text-gray-400 text-xs ml-2">({formData.description.length}/2000)</span>
                </label>
                <textarea required rows="3" minLength={10} maxLength={2000}
                  className={`input ${fieldErrors.action_description ? 'border-red-500' : ''}`}
                  placeholder="Describe the action in detail..."
                  value={formData.description}
                  onChange={(e) => { if (fieldErrors.action_description) setFieldErrors((p) => ({ ...p, action_description: null })); setFormData({ ...formData, description: e.target.value }); }}
                  onBlur={(e) => handleBlur('action_description', e.target.value)} />
                {fieldErrors.action_description && <p className="text-red-600 text-xs mt-1">{fieldErrors.action_description}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type *
                  <InfoTooltip text="Corrective = fix something that went wrong. Preventive = prevent something before it goes wrong. Improvement = proactive enhancement not triggered by a problem." />
                </label>
                <select required className="input" value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                  <option value="corrective">Corrective</option>
                  <option value="preventive">Preventive</option>
                  <option value="improvement">Improvement</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assigned To *
                  <InfoTooltip text="The single person responsible for completing this action. One owner prevents 'everyone's responsibility is no one's responsibility'." />
                </label>
                <input required type="text" maxLength={200}
                  className={`input ${fieldErrors.action_assigned_to ? 'border-red-500' : ''}`}
                  placeholder="Name of responsible person"
                  value={formData.assigned_to}
                  onChange={(e) => { if (fieldErrors.action_assigned_to) setFieldErrors((p) => ({ ...p, action_assigned_to: null })); setFormData({ ...formData, assigned_to: e.target.value }); }}
                  onBlur={(e) => handleBlur('action_assigned_to', e.target.value)} />
                {fieldErrors.action_assigned_to && <p className="text-red-600 text-xs mt-1">{fieldErrors.action_assigned_to}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                  <InfoTooltip text="Set a realistic, achievable deadline. Auditors check that due dates are met. Set a date you can commit to, not an aspirational one." />
                </label>
                <input required type="date"
                  className={`input ${fieldErrors.action_due_date ? 'border-red-500' : ''}`}
                  value={formData.due_date}
                  onChange={(e) => { if (fieldErrors.action_due_date) setFieldErrors((p) => ({ ...p, action_due_date: null })); setFormData({ ...formData, due_date: e.target.value }); }}
                  onBlur={(e) => handleBlur('action_due_date', e.target.value)} />
                {fieldErrors.action_due_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.action_due_date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                  <InfoTooltip text="Critical = immediate action required, safety or major quality risk. High = complete within days. Medium = complete within weeks. Low = can be scheduled." />
                </label>
                <select className="input" value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Open = not started. In Progress = being worked on. Completed = done, add completion notes. Cancelled = no longer required (document why)." />
                </label>
                <select className="input" value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="closed">Closed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Completion Notes
                  <InfoTooltip text="When closing an action, describe exactly what was done and how it was verified. This is the evidence that the action was properly completed." />
                </label>
                <textarea rows="2" className="input" placeholder="Describe what was done to complete this action..."
                  maxLength={2000} value={formData.completion_notes}
                  onChange={(e) => setFormData({ ...formData, completion_notes: e.target.value })} />
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Action' : 'Create Action'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete action?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This cannot be undone. Consider setting the status to "Cancelled" with a note instead to preserve the audit trail.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirmId)} disabled={deleting}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {actions.length === 0 ? (
          <div className="empty-state">
            <ClipboardDocumentCheckIcon className="empty-state-icon" />
            <p className="empty-state-title">No actions yet</p>
            <p className="empty-state-text">Create actions from Non-Conformances, Audits or Management Reviews, or add them directly here.</p>
            <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4">Create First Action</button>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr>
                  <th className="table-th">Action #</th>
                  <th className="table-th">Title</th>
                  <th className="table-th">Type</th>
                  <th className="table-th">Assigned To</th>
                  <th className="table-th">Due Date</th>
                  <th className="table-th">Priority</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {actions.map((action) => {
                  const isOverdue = action.due_date && new Date(action.due_date) < new Date()
                    && !['completed', 'closed', 'cancelled'].includes(action.status);
                  return (
                    <tr key={action.id} className={`table-row-hover ${isOverdue ? 'bg-red-50' : ''}`}>
                      <td className="table-td font-medium text-gray-900">
                        {action.action_number || `#${action.id?.slice(0, 8)}`}
                      </td>
                      <td className="table-td text-gray-700">{action.title || action.description}</td>
                      <td className="table-td">
                        <span className="badge badge-gray">{action.type || '—'}</span>
                      </td>
                      <td className="table-td text-gray-700">{action.assigned_to_name || action.assigned_to || 'Unassigned'}</td>
                      <td className={`table-td ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                        {action.due_date ? new Date(action.due_date).toLocaleDateString('en-GB') : '—'}
                        {isOverdue && <span className="ml-1 text-xs">(overdue)</span>}
                      </td>
                      <td className="table-td">
                        <span className={`badge ${action.priority === 'critical' ? 'badge-red' : action.priority === 'high' ? 'badge-yellow' : 'badge-gray'}`}>
                          {action.priority || '—'}
                        </span>
                      </td>
                      <td className="table-td">
                        <span className={`badge ${getStatusBadgeColor(action.status)}`}>{action.status}</span>
                      </td>
                      <td className="table-td">
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(action)} className="text-blue-600 hover:text-blue-800" title="Edit">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteConfirmId(action.id)} className="text-red-600 hover:text-red-800" title="Delete">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default Actions;
