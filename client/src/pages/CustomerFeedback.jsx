import { extractApiError } from '../utils/apiError';
import React, { useState, useEffect } from 'react';
import {
  getCustomerFeedback,
  createCustomerFeedback,
  updateCustomerFeedback,
  deleteCustomerFeedback,
} from '../services/api';
import { PlusIcon, ChatBubbleLeftRightIcon, ChevronDownIcon, ChevronRightIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_customer_feedback_guide_v1';

const TYPES = ['complaint', 'compliment', 'enquiry', 'return', 'survey'];
const STATUSES = ['open', 'in-progress', 'resolved', 'closed'];

const TYPE_COLORS = {
  complaint: 'badge-red',
  compliment: 'badge-green',
  enquiry: 'badge-blue',
  return: 'badge-orange',
  survey: 'badge-gray',
};

const STATUS_COLORS = {
  open: 'badge-red',
  'in-progress': 'badge-yellow',
  resolved: 'badge-green',
  closed: 'badge-gray',
};

const emptyForm = {
  customer_name: '',
  date: '',
  type: 'complaint',
  rating: '',
  description: '',
  product_service: '',
  resolution: '',
  resolved_date: '',
  status: 'open',
  notes: '',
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
  const tabs = ['Why Record Feedback?', 'What to Record', 'Auditor Tips'];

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
          <span className="font-semibold text-blue-900 text-sm">Section 9.1.2 — Customer Satisfaction</span>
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
          ISO 9001:2015 §9.1.2 requires organisations to <strong>monitor customer perception</strong> of whether their needs and expectations have been met.
          This means tracking not just complaints, but also compliments, enquiries, returns, and survey results.
          Evidence of this monitoring — including how complaints were resolved — is essential for certification audits.
        </p>
      )}
      {tab === 1 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li><strong>Customer Name</strong> — Company or individual — useful for identifying repeat issues from the same customer</li>
          <li><strong>Date</strong> — When the feedback was received (not when you logged it)</li>
          <li><strong>Type</strong> — Complaint = dissatisfied customer; Compliment = positive feedback; Enquiry = question; Return = product sent back; Survey = formal satisfaction survey result</li>
          <li><strong>Rating (1–5)</strong> — Use consistently across all records to build trend data. 1 = very poor, 5 = excellent.</li>
          <li><strong>Product/Service</strong> — Which product or service the feedback relates to — useful for identifying problem areas</li>
          <li><strong>Description</strong> — Full details of what the customer said, in their own words where possible</li>
          <li><strong>Resolution</strong> — What action you took to address it — especially important for complaints; this is what auditors look for</li>
        </ul>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors look for a <strong>systematic process</strong> capturing ALL customer feedback — not just complaints</li>
          <li><strong>Complaints must be investigated and resolved</strong> — open complaints with no resolution are a finding</li>
          <li><strong>Trend data</strong> showing customer satisfaction over time (use the rating field consistently)</li>
          <li>Complaints should be <strong>linked to corrective actions</strong> when the same issue recurs</li>
          <li>Average satisfaction rating <strong>trending upward</strong> is strong evidence of continual improvement</li>
        </ul>
      )}
    </div>
  );
}

function CustomerFeedback() {
  const { showSuccess, showError } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [createForm, setCreateForm] = useState({ ...emptyForm });
  const [createErrors, setCreateErrors] = useState({});
  const [editForm, setEditForm] = useState({ status: 'open', resolution: '', resolved_date: '', notes: '' });
  const [expandedRow, setExpandedRow] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getCustomerFeedback();
      setRecords(res.data?.items || res.data || []);
    } catch { showError('Failed to load customer feedback'); }
    finally { setLoading(false); }
  };

  const validateCreate = () => {
    const errors = {};
    if (!createForm.customer_name?.trim()) errors.customer_name = 'Customer name is required';
    if (!createForm.date) errors.date = 'Date is required';
    if (!createForm.description?.trim() || createForm.description.trim().length < 5)
      errors.description = 'Description must be at least 5 characters';
    return errors;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const errors = validateCreate();
    if (Object.keys(errors).length > 0) { setCreateErrors(errors); return; }
    setSaving(true);
    try {
      await createCustomerFeedback({ ...createForm, rating: createForm.rating ? Number(createForm.rating) : null });
      showSuccess('Feedback recorded');
      setShowCreateModal(false);
      setCreateForm({ ...emptyForm });
      setCreateErrors({});
      load();
    } catch (err) { showError(extractApiError(err) || 'Failed to save feedback'); }
    finally { setSaving(false); }
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    setEditForm({
      status: record.status || 'open',
      resolution: record.resolution || '',
      resolved_date: record.resolved_date || '',
      notes: record.notes || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCustomerFeedback(editingRecord.id, editForm);
      showSuccess('Updated');
      setEditingRecord(null);
      load();
    } catch (err) { showError(extractApiError(err) || 'Failed to update'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteCustomerFeedback(id);
      showSuccess('Deleted');
      setDeleteConfirmId(null);
      load();
    } catch (err) { showError(extractApiError(err) || 'Failed to delete'); }
    finally { setDeleting(false); }
  };

  const filtered = filterType === 'all' ? records : records.filter((r) => r.type === filterType);
  const avgRating = records.filter((r) => r.rating).length
    ? (records.filter((r) => r.rating).reduce((sum, r) => sum + Number(r.rating), 0) / records.filter((r) => r.rating).length).toFixed(1)
    : '—';

  const StarRating = ({ value }) => (
    <span>{[1,2,3,4,5].map((s) => (
      <span key={s} className={s <= value ? 'text-yellow-400' : 'text-gray-300'}>★</span>
    ))}</span>
  );

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="9"
        sectionTitle="Customer Satisfaction"
        description="Section 9.1.2: Monitoring Customer Perception (ISO 9001:2015)"
        isoClause="9.1.2"
        breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Customer Feedback' }]}
      >
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>)}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="9"
      sectionTitle="Customer Satisfaction"
      description="Section 9.1.2: Monitoring Customer Perception (ISO 9001:2015)"
      isoClause="9.1.2"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Customer Feedback' }]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Customer Feedback Log</h2>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          Log Feedback
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400">
          <div className="text-2xl font-bold text-gray-700">{records.length}</div>
          <div className="text-sm text-gray-500">Total</div>
        </div>
        <div className="card border-t-4 border-red-500">
          <div className="text-2xl font-bold text-red-600">{records.filter((r) => r.type === 'complaint').length}</div>
          <div className="text-sm text-gray-500">Complaints</div>
        </div>
        <div className="card border-t-4 border-green-500">
          <div className="text-2xl font-bold text-green-600">{records.filter((r) => r.type === 'compliment').length}</div>
          <div className="text-sm text-gray-500">Compliments</div>
        </div>
        <div className="card border-t-4 border-orange-500">
          <div className="text-2xl font-bold text-orange-600">{records.filter((r) => r.status === 'open').length}</div>
          <div className="text-sm text-gray-500">Open</div>
        </div>
        <div className="card border-t-4 border-yellow-500">
          <div className="text-2xl font-bold text-yellow-600">{avgRating}</div>
          <div className="text-sm text-gray-500">Avg Rating</div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {['all', ...TYPES].map((t) => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded text-sm font-medium capitalize ${filterType === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No feedback recorded yet.</p>
            <p className="text-xs text-gray-400 mt-1">ISO §9.1.2 requires systematic monitoring of customer perception.</p>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary mt-4">Log First Feedback</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 w-8"></th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product/Service</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr className="hover:bg-gray-50 cursor-pointer" onClick={() => setExpandedRow(expandedRow === r.id ? null : r.id)}>
                      <td className="px-4 py-4">
                        {expandedRow === r.id ? <ChevronDownIcon className="w-4 h-4 text-gray-400" /> : <ChevronRightIcon className="w-4 h-4 text-gray-400" />}
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">{r.customer_name}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{r.date}</td>
                      <td className="px-4 py-4">
                        <span className={`badge capitalize ${TYPE_COLORS[r.type] || 'badge-gray'}`}>{r.type}</span>
                      </td>
                      <td className="px-4 py-4">
                        {r.rating ? <StarRating value={Number(r.rating)} /> : <span className="text-gray-400 text-sm">—</span>}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">{r.product_service || '-'}</td>
                      <td className="px-4 py-4">
                        <span className={`badge capitalize ${STATUS_COLORS[r.status] || 'badge-gray'}`}>{r.status}</span>
                      </td>
                      <td className="px-4 py-4 text-sm space-x-3" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEdit(r)} className="text-primary-600 hover:text-primary-700 font-medium">Update</button>
                        <button onClick={() => setDeleteConfirmId(r.id)} className="text-red-600 hover:text-red-700 font-medium">Delete</button>
                      </td>
                    </tr>
                    {expandedRow === r.id && (
                      <tr>
                        <td colSpan="8" className="px-6 py-4 bg-gray-50">
                          <div className="ml-6 grid grid-cols-2 gap-6 text-sm">
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Description</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{r.description}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Resolution</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{r.resolution || <span className="text-gray-400 italic">Pending</span>}</p>
                            </div>
                            {r.notes && (
                              <div className="col-span-2">
                                <p className="font-semibold text-gray-700 mb-1">Notes</p>
                                <p className="text-gray-600">{r.notes}</p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => { setShowCreateModal(false); setCreateErrors({}); }}></div>
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full relative z-50">
              <h2 className="text-2xl font-bold mb-6">Log Customer Feedback</h2>
              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name *
                      <InfoTooltip text="Company or person name. Tracking by customer helps identify repeat issues from the same source." />
                    </label>
                    <input type="text" className={`input ${createErrors.customer_name ? 'border-red-500' : ''}`}
                      value={createForm.customer_name} maxLength={200}
                      onChange={(e) => { setCreateForm((p) => ({ ...p, customer_name: e.target.value })); if (createErrors.customer_name) setCreateErrors((p) => ({ ...p, customer_name: null })); }} />
                    {createErrors.customer_name && <p className="text-red-600 text-xs mt-1">{createErrors.customer_name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date *
                      <InfoTooltip text="Date the feedback was received, not when you logged it." />
                    </label>
                    <input type="date" className={`input ${createErrors.date ? 'border-red-500' : ''}`}
                      value={createForm.date}
                      onChange={(e) => { setCreateForm((p) => ({ ...p, date: e.target.value })); if (createErrors.date) setCreateErrors((p) => ({ ...p, date: null })); }} />
                    {createErrors.date && <p className="text-red-600 text-xs mt-1">{createErrors.date}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type *
                      <InfoTooltip text="Complaint = customer dissatisfied. Compliment = positive. Enquiry = general question. Return = product returned. Survey = formal satisfaction survey." />
                    </label>
                    <select className="input" value={createForm.type} onChange={(e) => setCreateForm((p) => ({ ...p, type: e.target.value }))}>
                      {TYPES.map((t) => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rating (1–5)
                      <InfoTooltip text="Use consistently: 1=very poor, 2=poor, 3=acceptable, 4=good, 5=excellent. Regular ratings build trend data for management review." />
                    </label>
                    <select className="input" value={createForm.rating} onChange={(e) => setCreateForm((p) => ({ ...p, rating: e.target.value }))}>
                      <option value="">Not rated</option>
                      {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product / Service
                    <InfoTooltip text="Which product or service this feedback relates to. Helps identify which products generate the most complaints or compliments." />
                  </label>
                  <input type="text" className="input" value={createForm.product_service} maxLength={200}
                    onChange={(e) => setCreateForm((p) => ({ ...p, product_service: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                    <InfoTooltip text="Full details of what the customer said. Use their own words where possible — this is the evidence auditors will read." />
                  </label>
                  <textarea className={`input ${createErrors.description ? 'border-red-500' : ''}`} rows="4"
                    value={createForm.description} maxLength={5000}
                    onChange={(e) => { setCreateForm((p) => ({ ...p, description: e.target.value })); if (createErrors.description) setCreateErrors((p) => ({ ...p, description: null })); }} />
                  {createErrors.description && <p className="text-red-600 text-xs mt-1">{createErrors.description}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                    <InfoTooltip text="Internal notes about this feedback — e.g., context, who it was escalated to, related NCR number." />
                  </label>
                  <textarea className="input" rows="2" value={createForm.notes} maxLength={2000}
                    onChange={(e) => setCreateForm((p) => ({ ...p, notes: e.target.value }))} />
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={() => { setShowCreateModal(false); setCreateErrors({}); }} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Log Feedback'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setEditingRecord(null)}></div>
            <div className="bg-white rounded-lg p-8 max-w-lg w-full relative z-50">
              <h2 className="text-2xl font-bold mb-2">Update Feedback</h2>
              <p className="text-gray-600 mb-6">{editingRecord.customer_name} — {editingRecord.type}</p>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select className="input" value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}>
                    {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Resolution / Action Taken</label>
                  <textarea className="input" rows="4" value={editForm.resolution} maxLength={5000}
                    onChange={(e) => setEditForm((p) => ({ ...p, resolution: e.target.value }))}
                    placeholder="Describe what was done to address this feedback..." />
                </div>
                {(editForm.status === 'resolved' || editForm.status === 'closed') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resolved Date</label>
                    <input type="date" className="input" value={editForm.resolved_date}
                      onChange={(e) => setEditForm((p) => ({ ...p, resolved_date: e.target.value }))} />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea className="input" rows="2" value={editForm.notes} maxLength={2000}
                    onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))} />
                </div>
                <div className="flex justify-end space-x-3">
                  <button type="button" onClick={() => setEditingRecord(null)} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete feedback record?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This cannot be undone. Consider updating the status to 'closed' instead to preserve the audit trail.</p>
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
    </SectionContainer>
  );
}

export default CustomerFeedback;
