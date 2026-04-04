import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import { getNonConformances, createNonConformance, updateNonConformance, deleteNonConformance } from '../services/api';
import { ChevronDownIcon, ChevronRightIcon, PlusIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_nonconformances_guide_v1';

const NCR_SOURCES = ['internal-audit', 'external-audit', 'customer-complaint', 'process-monitoring', 'other'];
const NCR_SEVERITIES = ['minor', 'major', 'critical'];
const STATUS_WORKFLOW = ['open', 'investigating', 'corrective_action', 'closed'];
const STATUS_LABELS = {
  open: 'Open',
  investigating: 'Investigating',
  corrective_action: 'Corrective Action',
  closed: 'Closed',
};
const ROOT_CAUSE_METHOD_LABELS = {
  five_why: '5 Why Analysis',
  fishbone: 'Fishbone (Ishikawa) Diagram',
  fault_tree: 'Fault Tree Analysis',
  other: 'Other Method',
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
  const tabs = ['What is an NCR?', 'NCR Workflow', 'Auditor Tips'];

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
          <span className="font-semibold text-blue-900 text-sm">Section 10.2 — Non-Conformance Records (NCR)</span>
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
          A Non-Conformance Report (NCR) documents when a product, service or process <strong>fails to meet a defined requirement</strong>.
          ISO 9001:2015 §10.2 requires you to react to the non-conformance, investigate the root cause, implement corrective action,
          and verify that the action was effective. Every NCR should eventually be closed with evidence of resolution.
        </p>
      )}
      {tab === 1 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-700">NCR lifecycle: Open → Investigating → Corrective Action → Closed</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { step: 'Open', desc: 'Non-conformance detected and documented. Title, description, source, severity, and detection date recorded.' },
              { step: 'Investigating', desc: 'Root cause analysis being conducted. Choose a method (5 Whys, Fishbone, etc.) and document findings.' },
              { step: 'Corrective Action', desc: 'Action implemented to eliminate the root cause. Record what was done and when.' },
              { step: 'Closed', desc: 'Action verified effective. Record who verified it and when. NCR can only close after verification.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-lg p-3 border border-blue-100">
                <p className="font-semibold text-xs text-gray-800 mb-0.5">{s.step}</p>
                <p className="text-xs text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors check that <strong>every NCR has a root cause</strong> identified — "operator error" without further analysis is not accepted</li>
          <li><strong>Corrective actions must address the root cause</strong>, not just fix the immediate problem (containment)</li>
          <li>NCRs must be <strong>closed with evidence of effectiveness</strong> — not just declared closed when the action is implemented</li>
          <li>Recurring NCRs for the <strong>same root cause</strong> indicate the corrective action was ineffective</li>
          <li>Open NCRs with <strong>no activity for extended periods</strong> will be raised as a concern</li>
        </ul>
      )}
    </div>
  );
}

function NonConformances() {
  const { showSuccess, showError } = useToast();
  const [nonConformances, setNonConformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingCreate, setSavingCreate] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editingNCR, setEditingNCR] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    source: 'internal-audit',
    severity: 'minor',
    detected_by: '',
    detection_date: '',
  });
  const [editForm, setEditForm] = useState({
    status: '',
    description: '',
    root_cause: '',
    root_cause_method: '',
    corrective_action: '',
    corrective_action_date: '',
    effectiveness_verified: false,
    effectiveness_date: '',
    effectiveness_notes: '',
    verified_by: '',
  });

  useEffect(() => { loadNonConformances(); }, []);

  const loadNonConformances = async () => {
    try {
      const res = await getNonConformances();
      setNonConformances(res.data?.items || res.data || []);
    } catch (error) {
      showError('Failed to load non-conformances');
    } finally {
      setLoading(false);
    }
  };

  const resetCreateForm = () => {
    setCreateForm({ title: '', description: '', source: 'internal-audit', severity: 'minor', detected_by: '', detection_date: '' });
    setFieldErrors({});
  };

  const validateCreate = () => {
    const errors = {};
    const e1 = validateField('ncr_title', createForm.title);
    if (e1) errors.ncr_title = e1;
    const e2 = validateField('ncr_description', createForm.description);
    if (e2) errors.ncr_description = e2;
    const e3 = validateField('ncr_detected_by', createForm.detected_by);
    if (e3) errors.ncr_detected_by = e3;
    const e4 = validateField('ncr_detection_date', createForm.detection_date);
    if (e4) errors.ncr_detection_date = e4;
    return errors;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errors = validateCreate();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setSavingCreate(true);
    try {
      await createNonConformance(createForm);
      showSuccess('Non-conformance created');
      setShowCreateModal(false);
      resetCreateForm();
      loadNonConformances();
    } catch (error) {
      showError(extractApiError(error, 'Failed to create non-conformance'));
    } finally {
      setSavingCreate(false);
    }
  };

  const handleEdit = (nc) => {
    setEditingNCR(nc);
    setEditForm({
      status: nc.status || 'open',
      description: nc.description || '',
      root_cause: nc.root_cause || '',
      root_cause_method: nc.root_cause_method || '',
      corrective_action: nc.corrective_action || '',
      corrective_action_date: nc.corrective_action_date || '',
      effectiveness_verified: nc.effectiveness_verified || false,
      effectiveness_date: nc.effectiveness_date || '',
      effectiveness_notes: nc.effectiveness_notes || '',
      verified_by: nc.verified_by || '',
    });
  };

  const handleEditCancel = () => {
    setEditingNCR(null);
    setEditForm({ status: '', description: '', root_cause: '', root_cause_method: '', corrective_action: '', corrective_action_date: '', effectiveness_verified: false, effectiveness_date: '', effectiveness_notes: '', verified_by: '' });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await updateNonConformance(editingNCR.id, editForm);
      showSuccess('Non-conformance updated');
      setEditingNCR(null);
      loadNonConformances();
    } catch (error) {
      showError(extractApiError(error, 'Failed to update non-conformance'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteNonConformance(id);
      showSuccess('Non-conformance deleted');
      setDeleteConfirmId(null);
      loadNonConformances();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete non-conformance'));
    } finally {
      setDeleting(false);
    }
  };

  const getAvailableStatuses = (currentStatus) => {
    const currentIndex = STATUS_WORKFLOW.indexOf(currentStatus);
    if (currentIndex === -1) return STATUS_WORKFLOW;
    return STATUS_WORKFLOW.filter((_, i) => i >= currentIndex);
  };

  const shouldShowSection = (sectionStatus) => {
    const selectedIndex = STATUS_WORKFLOW.indexOf(editForm.status);
    const sectionIndex = STATUS_WORKFLOW.indexOf(sectionStatus);
    return selectedIndex >= sectionIndex;
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'closed': return 'badge-green';
      case 'corrective_action': return 'badge-blue';
      case 'investigating': return 'badge-yellow';
      default: return 'badge-red';
    }
  };

  const getNCTypeColor = (source) => {
    switch (source) {
      case 'customer-complaint': return 'badge-red';
      case 'external-audit': return 'badge-red';
      case 'internal-audit': return 'badge-yellow';
      case 'process-monitoring': return 'badge-blue';
      default: return 'badge-gray';
    }
  };

  const openCount = nonConformances.filter(n => n.status !== 'closed').length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="10"
        sectionTitle="Non-Conformances"
        description="Section 10.2 — NCR & CAPA Management"
        isoClause="10.2"
        breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Non-Conformances' }]}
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
      sectionTitle="Non-Conformances"
      description="Section 10.2 — NCR & CAPA Management"
      isoClause="10.2"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Non-Conformances' }]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Non-Conformance Records</h2>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          Create NCR
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400">
          <div className="text-2xl font-bold text-gray-700">{nonConformances.length}</div>
          <div className="text-sm text-gray-500">Total NCRs</div>
        </div>
        <div className="card border-t-4 border-red-500">
          <div className="text-2xl font-bold text-red-600">{openCount}</div>
          <div className="text-sm text-gray-500">Open</div>
        </div>
        <div className="card border-t-4 border-yellow-500">
          <div className="text-2xl font-bold text-yellow-600">{nonConformances.filter(n => n.status === 'investigating').length}</div>
          <div className="text-sm text-gray-500">Investigating</div>
        </div>
        <div className="card border-t-4 border-green-500">
          <div className="text-2xl font-bold text-green-600">{nonConformances.filter(n => n.status === 'closed').length}</div>
          <div className="text-sm text-gray-500">Closed</div>
        </div>
      </div>

      {openCount > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
          <span className="font-semibold">{openCount} open NCR{openCount !== 1 ? 's' : ''}</span> require attention — ensure each has a corrective action assigned.
        </div>
      )}

      {/* Create NCR Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Create Non-Conformance</h3>
            <form onSubmit={handleCreate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                    <InfoTooltip text="A short, clear title describing what went wrong. E.g., 'Incorrect product dispatched to Customer X' or 'Missing calibration certificate for micrometer #4'." />
                  </label>
                  <input type="text" className={`input ${fieldErrors.ncr_title ? 'border-red-500' : ''}`}
                    minLength={5} maxLength={200} value={createForm.title}
                    onChange={(e) => { if (fieldErrors.ncr_title) setFieldErrors((p) => ({ ...p, ncr_title: null })); setCreateForm({ ...createForm, title: e.target.value }); }}
                    onBlur={(e) => { const error = validateField('ncr_title', e.target.value); setFieldErrors((p) => ({ ...p, ncr_title: error })); }}
                    required />
                  {fieldErrors.ncr_title && <p className="text-red-600 text-xs mt-1">{fieldErrors.ncr_title}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                    <InfoTooltip text="Detailed description of the non-conformance: what happened, where, when, and what requirement was not met. The more detail here, the easier root cause analysis becomes." />
                  </label>
                  <textarea className={`input ${fieldErrors.ncr_description ? 'border-red-500' : ''}`} rows="3"
                    minLength={10} maxLength={2000} value={createForm.description}
                    onChange={(e) => { if (fieldErrors.ncr_description) setFieldErrors((p) => ({ ...p, ncr_description: null })); setCreateForm({ ...createForm, description: e.target.value }); }}
                    onBlur={(e) => { const error = validateField('ncr_description', e.target.value); setFieldErrors((p) => ({ ...p, ncr_description: error })); }}
                    required />
                  {fieldErrors.ncr_description && <p className="text-red-600 text-xs mt-1">{fieldErrors.ncr_description}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Source *
                      <InfoTooltip text="Where was the non-conformance detected? Internal Audit = found during your own audit. Customer Complaint = reported by customer. Process Monitoring = found during routine checks." />
                    </label>
                    <select className="input" value={createForm.source}
                      onChange={(e) => setCreateForm({ ...createForm, source: e.target.value })} required>
                      {NCR_SOURCES.map((s) => (
                        <option key={s} value={s}>{s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Severity *
                      <InfoTooltip text="Minor = isolated issue, limited impact. Major = systemic issue or significant impact. Critical = safety risk, regulatory breach or major customer impact." />
                    </label>
                    <select className="input" value={createForm.severity}
                      onChange={(e) => setCreateForm({ ...createForm, severity: e.target.value })} required>
                      {NCR_SEVERITIES.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Detected By *
                      <InfoTooltip text="Name of the person or team who detected/reported the non-conformance." />
                    </label>
                    <input type="text" className={`input ${fieldErrors.ncr_detected_by ? 'border-red-500' : ''}`}
                      maxLength={200} value={createForm.detected_by}
                      onChange={(e) => { if (fieldErrors.ncr_detected_by) setFieldErrors((p) => ({ ...p, ncr_detected_by: null })); setCreateForm({ ...createForm, detected_by: e.target.value }); }}
                      onBlur={(e) => { const error = validateField('ncr_detected_by', e.target.value); setFieldErrors((p) => ({ ...p, ncr_detected_by: error })); }}
                      required />
                    {fieldErrors.ncr_detected_by && <p className="text-red-600 text-xs mt-1">{fieldErrors.ncr_detected_by}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Detection Date *
                      <InfoTooltip text="The date the non-conformance was detected, not the date you're recording it." />
                    </label>
                    <input type="date" className={`input ${fieldErrors.ncr_detection_date ? 'border-red-500' : ''}`}
                      value={createForm.detection_date}
                      onChange={(e) => { if (fieldErrors.ncr_detection_date) setFieldErrors((p) => ({ ...p, ncr_detection_date: null })); setCreateForm({ ...createForm, detection_date: e.target.value }); }}
                      onBlur={(e) => { const error = validateField('ncr_detection_date', e.target.value); setFieldErrors((p) => ({ ...p, ncr_detection_date: error })); }}
                      required />
                    {fieldErrors.ncr_detection_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.ncr_detection_date}</p>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-6 justify-end">
                <button type="button" onClick={() => { setShowCreateModal(false); resetCreateForm(); }} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={savingCreate} className="btn btn-primary">{savingCreate ? 'Creating...' : 'Create NCR'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit NCR Modal */}
      {editingNCR && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Edit NCR: {editingNCR.ncr_number}</h3>
            <p className="text-sm text-gray-500 mb-4">Workflow: Open → Investigating → Corrective Action → Closed</p>
            <form onSubmit={handleEditSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                    <InfoTooltip text="Move through the workflow as investigation and corrective action progresses. Status can only move forward, not backward." />
                  </label>
                  <select className="input" value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                    {getAvailableStatuses(editingNCR.status).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea className="input" rows="3" maxLength={2000} value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                </div>

                {shouldShowSection('investigating') && (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-bold text-gray-800 uppercase mb-3">Root Cause Analysis
                      <InfoTooltip text="Document how you investigated the root cause. Choose a recognised method — auditors expect this, not just a guess." />
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Analysis Method
                          <InfoTooltip text="5 Whys = ask 'why?' 5 times to drill to root cause. Fishbone = categorise causes (people, process, equipment, materials). Fault Tree = logical diagram of cause chains." />
                        </label>
                        <select className="input" value={editForm.root_cause_method}
                          onChange={(e) => setEditForm({ ...editForm, root_cause_method: e.target.value })}>
                          <option value="">Select method...</option>
                          <option value="five_why">5 Why Analysis</option>
                          <option value="fishbone">Fishbone (Ishikawa) Diagram</option>
                          <option value="fault_tree">Fault Tree Analysis</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Root Cause
                          <InfoTooltip text="The fundamental reason the non-conformance occurred. This should explain WHY it happened, not just what happened." />
                        </label>
                        <textarea className="input" rows="3" placeholder="Describe the identified root cause..." maxLength={2000}
                          value={editForm.root_cause}
                          onChange={(e) => setEditForm({ ...editForm, root_cause: e.target.value })} />
                      </div>
                    </div>
                  </div>
                )}

                {shouldShowSection('corrective_action') && (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-bold text-gray-800 uppercase mb-3">Corrective Action
                      <InfoTooltip text="The action taken to ELIMINATE the root cause so the non-conformance cannot recur. Must address the root cause, not just the symptom." />
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Corrective Action Taken</label>
                        <textarea className="input" rows="3" placeholder="Describe the corrective action taken..." maxLength={2000}
                          value={editForm.corrective_action}
                          onChange={(e) => setEditForm({ ...editForm, corrective_action: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Action Implementation Date</label>
                        <input type="date" className="input" value={editForm.corrective_action_date}
                          onChange={(e) => setEditForm({ ...editForm, corrective_action_date: e.target.value })} />
                      </div>
                    </div>
                  </div>
                )}

                {shouldShowSection('closed') && (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-bold text-gray-800 uppercase mb-3">Effectiveness Verification
                      <InfoTooltip text="After implementing the corrective action, verify it actually worked. Check that the non-conformance has not recurred after a reasonable period." />
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" id="effectiveness_verified" className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                          checked={editForm.effectiveness_verified || false}
                          onChange={(e) => setEditForm({ ...editForm, effectiveness_verified: e.target.checked })} />
                        <label htmlFor="effectiveness_verified" className="text-sm font-medium text-gray-700">
                          Effectiveness Verified — the corrective action has prevented recurrence
                        </label>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Verification Date</label>
                        <input type="date" className="input" value={editForm.effectiveness_date}
                          onChange={(e) => setEditForm({ ...editForm, effectiveness_date: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Verified By</label>
                        <input type="text" className="input" placeholder="Name of verifier..." maxLength={200}
                          value={editForm.verified_by}
                          onChange={(e) => setEditForm({ ...editForm, verified_by: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Effectiveness Notes</label>
                        <textarea className="input" rows="3" placeholder="Notes on effectiveness verification..." maxLength={2000}
                          value={editForm.effectiveness_notes}
                          onChange={(e) => setEditForm({ ...editForm, effectiveness_notes: e.target.value })} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-6 justify-end">
                <button type="button" onClick={handleEditCancel} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={savingEdit} className="btn btn-primary">{savingEdit ? 'Saving...' : 'Update NCR'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete non-conformance?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This cannot be undone. Consider closing the NCR with effectiveness verification notes instead to preserve the audit trail.</p>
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
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-8"></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">NCR #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Detected By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {nonConformances.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center">
                    <p className="text-gray-500">No non-conformances recorded yet.</p>
                    <p className="text-xs text-gray-400 mt-1">When something doesn't meet requirements, create an NCR to track investigation and resolution.</p>
                    <button onClick={() => setShowCreateModal(true)} className="btn btn-primary mt-4">Create First NCR</button>
                  </td>
                </tr>
              ) : (
                nonConformances.map((nc) => (
                  <React.Fragment key={nc.id}>
                    <tr className={`hover:bg-gray-50 cursor-pointer ${nc.status !== 'closed' && nc.severity === 'critical' ? 'bg-red-50' : ''}`}
                      onClick={() => setExpandedRow(expandedRow === nc.id ? null : nc.id)}>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                        {expandedRow === nc.id ? <ChevronDownIcon className="w-4 h-4" /> : <ChevronRightIcon className="w-4 h-4" />}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{nc.ncr_number}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{nc.title || nc.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getNCTypeColor(nc.source)}`}>
                          {nc.source ? nc.source.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${nc.severity === 'critical' ? 'badge-red' : nc.severity === 'major' ? 'badge-yellow' : 'badge-gray'}`}>
                          {nc.severity || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{nc.detected_by || nc.detected_by_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{nc.detection_date || nc.detected_date}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getStatusBadgeColor(nc.status)}`}>{STATUS_LABELS[nc.status] || nc.status}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-3">
                          <button onClick={(e) => { e.stopPropagation(); handleEdit(nc); }}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                          <button onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(nc.id); }}
                            className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                        </div>
                      </td>
                    </tr>

                    {expandedRow === nc.id && (
                      <tr>
                        <td colSpan="9" className="px-6 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <h4 className="text-sm font-bold text-gray-800 uppercase mb-2">Root Cause Analysis</h4>
                              {nc.root_cause_method || nc.root_cause ? (
                                <div className="space-y-2 text-sm">
                                  {nc.root_cause_method && <div><span className="text-gray-500">Method: </span><span className="font-medium text-gray-900">{ROOT_CAUSE_METHOD_LABELS[nc.root_cause_method] || nc.root_cause_method}</span></div>}
                                  {nc.root_cause && <div><span className="text-gray-500">Root Cause: </span><span className="text-gray-900">{nc.root_cause}</span></div>}
                                </div>
                              ) : <p className="text-sm text-gray-400 italic">Not yet identified</p>}
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <h4 className="text-sm font-bold text-gray-800 uppercase mb-2">Corrective Action</h4>
                              {nc.corrective_action ? (
                                <div className="space-y-2 text-sm">
                                  <div><span className="text-gray-500">Action: </span><span className="text-gray-900">{nc.corrective_action}</span></div>
                                  {nc.corrective_action_date && <div><span className="text-gray-500">Implemented: </span><span className="font-medium text-gray-900">{nc.corrective_action_date}</span></div>}
                                </div>
                              ) : <p className="text-sm text-gray-400 italic">No action recorded</p>}
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <h4 className="text-sm font-bold text-gray-800 uppercase mb-2">Effectiveness Verification</h4>
                              {nc.effectiveness_verified !== undefined && nc.effectiveness_verified !== null ? (
                                <div className="space-y-2 text-sm">
                                  <div><span className="text-gray-500">Verified: </span><span className={`font-medium ${nc.effectiveness_verified ? 'text-green-700' : 'text-red-700'}`}>{nc.effectiveness_verified ? 'Yes' : 'No'}</span></div>
                                  {nc.verified_by && <div><span className="text-gray-500">By: </span><span className="text-gray-900">{nc.verified_by}</span></div>}
                                  {nc.effectiveness_date && <div><span className="text-gray-500">Date: </span><span className="text-gray-900">{nc.effectiveness_date}</span></div>}
                                  {nc.effectiveness_notes && <div><span className="text-gray-500">Notes: </span><span className="text-gray-900">{nc.effectiveness_notes}</span></div>}
                                </div>
                              ) : <p className="text-sm text-gray-400 italic">Not yet verified</p>}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SectionContainer>
  );
}

export default NonConformances;
