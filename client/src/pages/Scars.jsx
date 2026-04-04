import { extractApiError } from '../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../components/SectionContainer';
import { getScars, getSuppliers, createScar, updateScar, deleteScar } from '../services/api';
import { PlusIcon, ExclamationTriangleIcon, ChevronDownIcon, ChevronRightIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section8_scars_guide_v1';

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip ml-1 inline-flex">
      <span className="cursor-help text-gray-400 hover:text-blue-500 text-xs font-bold bg-gray-100 hover:bg-blue-100 rounded-full w-4 h-4 inline-flex items-center justify-center transition-colors">?</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </span>
    </span>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  const tabs = [
    {
      label: 'What is a SCAR?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            A <strong>Supplier Corrective Action Request (SCAR)</strong> is a formal notification issued to a supplier when they have delivered non-conforming products, failed to meet quality requirements, or caused a quality problem in your process.
          </p>
          <p>Under ISO 9001:2015 §8.4, your organisation must <em>monitor the performance of external providers</em> and take appropriate action when requirements are not met.</p>
          <p>SCARs create a documented trail showing:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>What the non-conformance was</li>
            <li>The supplier's root cause analysis</li>
            <li>Corrective and preventive actions taken</li>
            <li>Closure verification</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'SCAR Workflow',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">A SCAR progresses through these stages:</p>
          <div className="space-y-1.5">
            {[
              { status: 'Open', color: 'bg-red-100 text-red-700', desc: 'SCAR issued — awaiting supplier response' },
              { status: 'In Progress', color: 'bg-yellow-100 text-yellow-700', desc: 'Supplier is investigating and implementing corrections' },
              { status: 'Closed', color: 'bg-green-100 text-green-700', desc: 'Corrective action verified as effective — SCAR resolved' },
              { status: 'Rejected', color: 'bg-gray-100 text-gray-700', desc: 'SCAR rejected (e.g., dispute resolved in supplier\'s favour)' },
            ].map((s) => (
              <div key={s.status} className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${s.color} min-w-[80px] text-center`}>{s.status}</span>
                <span className="text-xs text-gray-600">{s.desc}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">Click on a row to expand it and view the full description, root cause, and actions. Use the "Update" button to progress the SCAR.</p>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.4 / §10.2):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>SCARs are <strong>issued promptly</strong> after a non-conformance is detected</li>
            <li>Root cause is <strong>documented</strong> — auditors check the quality of analysis</li>
            <li>Corrective actions are <strong>specific and time-bound</strong></li>
            <li>Preventive actions are documented to <strong>prevent recurrence</strong></li>
            <li>Closed SCARs have a <strong>closure date</strong> and evidence of effectiveness</li>
            <li>Repeat SCARs to the same supplier may result in supplier <strong>re-evaluation or de-listing</strong></li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Link poor-performing suppliers in the Approved Supplier List to their open SCARs as evidence of monitoring.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Supplier Corrective Action Requests</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-3 border-b border-blue-200">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={`pb-2 px-1 text-xs font-medium border-b-2 transition-colors ${tab === i ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

const SEVERITY_COLORS = {
  minor: 'badge-yellow',
  major: 'badge-orange',
  critical: 'badge-red',
};

const STATUS_COLORS = {
  open: 'badge-red',
  'in-progress': 'badge-yellow',
  closed: 'badge-green',
  rejected: 'badge-gray',
};

const STATUS_WORKFLOW = ['open', 'in-progress', 'closed', 'rejected'];

const emptyForm = {
  supplier_id: '',
  supplier_name: '',
  scar_number: '',
  issue_date: '',
  due_date: '',
  severity: 'minor',
  description: '',
  root_cause: '',
  corrective_action: '',
  preventive_action: '',
  status: 'open',
  notes: '',
};

function Scars() {
  const { showSuccess, showError } = useToast();
  const [scars, setScars] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingScar, setEditingScar] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [createForm, setCreateForm] = useState({ ...emptyForm });
  const [createErrors, setCreateErrors] = useState({});
  const [editForm, setEditForm] = useState({
    status: 'open',
    root_cause: '',
    corrective_action: '',
    preventive_action: '',
    closed_date: '',
    notes: '',
  });
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadScars();
    loadSuppliers();
  }, []);

  const loadScars = async () => {
    try {
      const res = await getScars();
      setScars(res.data?.items || res.data || []);
    } catch {
      showError('Failed to load SCARs');
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await getSuppliers();
      setSuppliers(res.data?.items || res.data || []);
    } catch {
      // non-blocking
    }
  };

  const validateCreate = () => {
    const errors = {};
    if (!createForm.supplier_name?.trim()) errors.supplier_name = 'Supplier name is required';
    if (!createForm.scar_number?.trim()) errors.scar_number = 'SCAR number is required';
    if (!createForm.issue_date) errors.issue_date = 'Issue date is required';
    if (!createForm.description?.trim() || createForm.description.trim().length < 10)
      errors.description = 'Description must be at least 10 characters';
    return errors;
  };

  const handleSupplierChange = (supplierId) => {
    const supplier = suppliers.find((s) => s.id === supplierId);
    setCreateForm((prev) => ({
      ...prev,
      supplier_id: supplierId,
      supplier_name: supplier ? (supplier.supplier_name || '') : '',
    }));
    if (createErrors.supplier_name) setCreateErrors((p) => ({ ...p, supplier_name: null }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const errors = validateCreate();
    if (Object.keys(errors).length > 0) { setCreateErrors(errors); return; }
    setSaving(true);
    try {
      await createScar(createForm);
      showSuccess('SCAR created successfully');
      setShowCreateModal(false);
      setCreateForm({ ...emptyForm });
      setCreateErrors({});
      loadScars();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to create SCAR');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (scar) => {
    setEditingScar(scar);
    setEditForm({
      status: scar.status || 'open',
      root_cause: scar.root_cause || '',
      corrective_action: scar.corrective_action || '',
      preventive_action: scar.preventive_action || '',
      closed_date: scar.closed_date || '',
      notes: scar.notes || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateScar(editingScar.id, editForm);
      showSuccess('SCAR updated');
      setEditingScar(null);
      loadScars();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to update SCAR');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteScar(id);
      showSuccess('SCAR deleted');
      setDeleteConfirmId(null);
      loadScars();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to delete SCAR');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = filterStatus === 'all' ? scars : scars.filter((s) => s.status === filterStatus);

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Supplier Corrective Action Requests"
        description="Section 8.4: Supplier Quality Management — SCAR Register"
        isoClause="8.4"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'SCARs' },
        ]}
      >
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 bg-gray-200 rounded" />)}
          </div>
          <div className="space-y-3 mt-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Supplier Corrective Action Requests"
      description="Section 8.4: Supplier Quality Management — SCAR Register"
      isoClause="8.4"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'SCARs' },
      ]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">SCAR Register</h2>
          <p className="text-sm text-gray-600 mt-1">Supplier non-conformance tracking and corrective action management</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          New SCAR
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-700">{scars.length}</div>
          <div className="text-sm font-medium text-gray-600">Total</div>
        </div>
        <div className="card border-t-4 border-red-500 text-center">
          <div className="text-2xl font-bold text-red-700">{scars.filter((s) => s.status === 'open').length}</div>
          <div className="text-sm font-medium text-gray-600">Open</div>
        </div>
        <div className="card border-t-4 border-yellow-400 text-center">
          <div className="text-2xl font-bold text-yellow-700">{scars.filter((s) => s.status === 'in-progress').length}</div>
          <div className="text-sm font-medium text-gray-600">In Progress</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-700">{scars.filter((s) => s.status === 'closed').length}</div>
          <div className="text-sm font-medium text-gray-600">Closed</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        {['all', 'open', 'in-progress', 'closed', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded text-sm font-medium ${filterStatus === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ExclamationTriangleIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="empty-state-title">No SCARs found</p>
            <p className="empty-state-text">
              Issue a Supplier Corrective Action Request when a supplier delivers non-conforming products or fails to meet quality requirements.
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary mt-4">Issue First SCAR</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 w-8"></th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SCAR #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((scar) => (
                  <React.Fragment key={scar.id}>
                    <tr
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => setExpandedRow(expandedRow === scar.id ? null : scar.id)}
                    >
                      <td className="px-6 py-4">
                        {expandedRow === scar.id
                          ? <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                          : <ChevronRightIcon className="w-4 h-4 text-gray-400" />}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{scar.scar_number}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{scar.supplier_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{scar.issue_date || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{scar.due_date || '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`badge ${SEVERITY_COLORS[scar.severity] || 'badge-gray'}`}>
                          {scar.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`badge ${STATUS_COLORS[scar.status] || 'badge-gray'}`}>
                          {scar.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-3" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEdit(scar)} className="text-primary-600 hover:text-primary-700 font-medium">
                          Update
                        </button>
                        <button onClick={() => setDeleteConfirmId(scar.id)} className="text-red-600 hover:text-red-700 font-medium">
                          Delete
                        </button>
                      </td>
                    </tr>
                    {expandedRow === scar.id && (
                      <tr>
                        <td colSpan="8" className="px-6 py-4 bg-gray-50">
                          <div className="ml-8 grid grid-cols-2 gap-6 text-sm">
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Description</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{scar.description || '-'}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Root Cause</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{scar.root_cause || 'Not yet determined'}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Corrective Action</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{scar.corrective_action || 'Pending'}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-700 mb-1">Preventive Action</p>
                              <p className="text-gray-600 whitespace-pre-wrap">{scar.preventive_action || 'Pending'}</p>
                            </div>
                            {scar.notes && (
                              <div className="col-span-2">
                                <p className="font-semibold text-gray-700 mb-1">Notes</p>
                                <p className="text-gray-600">{scar.notes}</p>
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
              <h2 className="text-2xl font-bold mb-6">Issue New SCAR</h2>
              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      Supplier *
                    </label>
                    <select
                      className={`input ${createErrors.supplier_name ? 'border-red-500' : ''}`}
                      value={createForm.supplier_id}
                      onChange={(e) => handleSupplierChange(e.target.value)}
                    >
                      <option value="">Select supplier...</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>{s.supplier_name}</option>
                      ))}
                      <option value="__manual__">Enter manually</option>
                    </select>
                    {createForm.supplier_id === '__manual__' && (
                      <input
                        type="text"
                        className={`input mt-2 ${createErrors.supplier_name ? 'border-red-500' : ''}`}
                        placeholder="Supplier name"
                        value={createForm.supplier_name}
                        onChange={(e) => {
                          setCreateForm((p) => ({ ...p, supplier_name: e.target.value }));
                          if (createErrors.supplier_name) setCreateErrors((p) => ({ ...p, supplier_name: null }));
                        }}
                      />
                    )}
                    {createErrors.supplier_name && <p className="text-red-600 text-xs mt-1">{createErrors.supplier_name}</p>}
                  </div>
                  <div>
                    <label className="label">
                      SCAR Number *
                      <InfoTooltip text="A unique reference number (e.g., SCAR-2026-001). Use a consistent format for easy retrieval. Auditors will reference SCARs by number." />
                    </label>
                    <input
                      type="text"
                      className={`input ${createErrors.scar_number ? 'border-red-500' : ''}`}
                      placeholder="e.g. SCAR-2025-001"
                      value={createForm.scar_number}
                      maxLength={100}
                      onChange={(e) => {
                        setCreateForm((p) => ({ ...p, scar_number: e.target.value }));
                        if (createErrors.scar_number) setCreateErrors((p) => ({ ...p, scar_number: null }));
                      }}
                    />
                    {createErrors.scar_number && <p className="text-red-600 text-xs mt-1">{createErrors.scar_number}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Issue Date *</label>
                    <input
                      type="date"
                      className={`input ${createErrors.issue_date ? 'border-red-500' : ''}`}
                      value={createForm.issue_date}
                      onChange={(e) => {
                        setCreateForm((p) => ({ ...p, issue_date: e.target.value }));
                        if (createErrors.issue_date) setCreateErrors((p) => ({ ...p, issue_date: null }));
                      }}
                    />
                    {createErrors.issue_date && <p className="text-red-600 text-xs mt-1">{createErrors.issue_date}</p>}
                  </div>
                  <div>
                    <label className="label">Due Date</label>
                    <input
                      type="date"
                      className="input"
                      value={createForm.due_date}
                      onChange={(e) => setCreateForm((p) => ({ ...p, due_date: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <label className="label">
                    Severity *
                    <InfoTooltip text="Minor = isolated issue, low risk. Major = systemic problem or significant impact on quality. Critical = safety risk or major production impact requiring immediate action." />
                  </label>
                  <select
                    className="input"
                    value={createForm.severity}
                    onChange={(e) => setCreateForm((p) => ({ ...p, severity: e.target.value }))}
                  >
                    <option value="minor">Minor</option>
                    <option value="major">Major</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="label">
                    Description of Issue *
                    <InfoTooltip text="Clearly describe the non-conformance: what was found, when, on which product/delivery, and how many units were affected. Be specific — this is the auditable evidence." />
                  </label>
                  <textarea
                    className={`input ${createErrors.description ? 'border-red-500' : ''}`}
                    rows="4"
                    placeholder="Describe the non-conformance or quality issue found..."
                    value={createForm.description}
                    maxLength={5000}
                    onChange={(e) => {
                      setCreateForm((p) => ({ ...p, description: e.target.value }));
                      if (createErrors.description) setCreateErrors((p) => ({ ...p, description: null }));
                    }}
                  />
                  {createErrors.description && <p className="text-red-600 text-xs mt-1">{createErrors.description}</p>}
                </div>

                <div>
                  <label className="label">Notes</label>
                  <textarea
                    className="input"
                    rows="2"
                    value={createForm.notes}
                    maxLength={2000}
                    onChange={(e) => setCreateForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={() => { setShowCreateModal(false); setCreateErrors({}); }} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="btn btn-primary">
                    {saving ? 'Saving...' : 'Issue SCAR'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Update Modal */}
      {editingScar && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setEditingScar(null)}></div>
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full relative z-50">
              <h2 className="text-2xl font-bold mb-2">Update SCAR</h2>
              <p className="text-gray-600 mb-6">{editingScar.scar_number} — {editingScar.supplier_name}</p>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input"
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    {STATUS_WORKFLOW.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">
                    Root Cause
                    <InfoTooltip text="The fundamental reason why the non-conformance occurred. A good root cause analysis goes beyond symptoms to identify the underlying process or system failure." />
                  </label>
                  <textarea
                    className="input"
                    rows="3"
                    value={editForm.root_cause}
                    maxLength={5000}
                    onChange={(e) => setEditForm((p) => ({ ...p, root_cause: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label">
                    Corrective Action
                    <InfoTooltip text="The specific action taken to correct the non-conformance and prevent it happening again. Should be specific, measurable, and include who is responsible and by when." />
                  </label>
                  <textarea
                    className="input"
                    rows="3"
                    value={editForm.corrective_action}
                    maxLength={5000}
                    onChange={(e) => setEditForm((p) => ({ ...p, corrective_action: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label">
                    Preventive Action
                    <InfoTooltip text="Actions taken to prevent similar non-conformances occurring with this or other suppliers. May include process changes, additional controls, or updated specifications." />
                  </label>
                  <textarea
                    className="input"
                    rows="3"
                    value={editForm.preventive_action}
                    maxLength={5000}
                    onChange={(e) => setEditForm((p) => ({ ...p, preventive_action: e.target.value }))}
                  />
                </div>
                {editForm.status === 'closed' && (
                  <div>
                    <label className="label">Closed Date</label>
                    <input
                      type="date"
                      className="input"
                      value={editForm.closed_date}
                      onChange={(e) => setEditForm((p) => ({ ...p, closed_date: e.target.value }))}
                    />
                  </div>
                )}
                <div>
                  <label className="label">Notes</label>
                  <textarea
                    className="input"
                    rows="2"
                    value={editForm.notes}
                    maxLength={2000}
                    onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={() => setEditingScar(null)} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete SCAR?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirmId)} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete SCAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Scars;
