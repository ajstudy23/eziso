import { extractApiError } from '../../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import { getChangeRequests, createChangeRequest, updateChangeRequest, deleteChangeRequest } from '../../services/api';
import {
  PlusIcon,
  ArrowPathIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section6_changes_guide_v1';

function InfoTooltip({ text }) {
  return (
    <span className="relative inline-flex items-center group/tip ml-1">
      <span className="cursor-help text-xs text-gray-400 bg-gray-100 hover:bg-blue-100 hover:text-blue-600 rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none transition-colors">?</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 rounded-lg bg-gray-900 text-white text-xs px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-xl whitespace-normal">
        {text}
      </span>
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-6">{[1,2,3].map(i=><div key={i} className="h-20 bg-gray-200 rounded-lg"/>)}</div>
      {[1,2,3].map(i=><div key={i} className="h-32 bg-gray-200 rounded-lg"/>)}
    </div>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = React.useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = React.useState(0);
  const dismiss = () => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); };
  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );
  const STATUSES = [
    { status: 'submitted', label: 'Submitted', desc: 'Change request logged, awaiting review', cls: 'badge-gray' },
    { status: 'under_review', label: 'Under Review', desc: 'Being assessed for impact and feasibility', cls: 'badge-blue' },
    { status: 'approved', label: 'Approved', desc: 'Approved for implementation', cls: 'badge-green' },
    { status: 'rejected', label: 'Rejected', desc: 'Not approved — reason documented', cls: 'badge-red' },
    { status: 'in_progress', label: 'In Progress', desc: 'Being implemented', cls: 'badge-yellow' },
    { status: 'implemented', label: 'Implemented', desc: 'Change complete, effectiveness to verify', cls: 'badge-purple' },
    { status: 'closed', label: 'Closed', desc: 'Change verified as effective and closed', cls: 'badge-gray' },
  ];
  const tabs = [
    {
      label: 'What is Change Management?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">ISO 9001:2015 Clause 6.3 requires that when changes to the QMS are needed, they are <strong>planned and controlled</strong>. This prevents changes from unintentionally breaking the QMS or introducing new risks.</p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-amber-800 mb-2">What types of changes need logging?</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {['Updating a procedure or work instruction','Adding or removing a product/service','Changing a key supplier or subcontractor','Introducing new equipment or technology','Structural/organisational changes affecting QMS roles','Changes arising from corrective actions or NCRs','New regulatory or customer requirements','Scope changes to the QMS'].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-amber-700"><span>→</span>{item}</div>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-500">Tip: Even small changes should be logged. Auditors regularly find non-conformances because changes were made informally without considering their impact on the QMS.</p>
        </div>
      )
    },
    {
      label: 'Change Workflow',
      content: (
        <div className="space-y-2">
          <p className="text-sm text-gray-700 mb-2">Each change request moves through a structured workflow:</p>
          <div className="space-y-2">
            {STATUSES.map((s, i) => (
              <div key={i} className="flex items-start gap-3 bg-white border border-gray-200 rounded-lg p-3">
                <span className={`badge ${s.cls} text-xs flex-shrink-0 mt-0.5`}>{s.label}</span>
                <p className="text-xs text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Examples',
      content: (
        <div className="space-y-2">
          {[
            { title: 'Update to inspection procedure SOP-8C — add chromate test step', reason: 'Customer requirement — new product specification requires additional test step', areas: 'Production, Quality inspection, Training records' },
            { title: 'Replace CMM supplier — switch from Renishaw to Hexagon calibration service', reason: 'Renishaw no longer offering local calibration — Hexagon better value and faster turnaround', areas: 'Calibration register, Approved supplier list' },
            { title: 'Introduce digital NCR system to replace paper REC-10A forms', reason: 'Corrective action from internal audit — paper forms frequently lost or incomplete', areas: 'NCR process, All departments, Training' },
          ].map((ex, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-800 mb-1">{ex.title}</p>
              <p className="text-xs text-gray-500"><span className="font-medium">Reason:</span> {ex.reason}</p>
              <p className="text-xs text-gray-500"><span className="font-medium">Affected areas:</span> {ex.areas}</p>
            </div>
          ))}
        </div>
      )
    }
  ];
  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Getting Started — Change Management (REC-6A)</span>
        </div>
        <button onClick={dismiss} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="w-5 h-5" /></button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'}`}>{t.label}</button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

function Section6Changes() {
  const { showSuccess, showError } = useToast();
  const [changeRequests, setChangeRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingChange, setEditingChange] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    request_date: new Date().toISOString().split('T')[0],
    change_title: '',
    change_description: '',
    reason_for_change: '',
    affected_areas: '',
    impact_assessment: '',
    implementation_plan: '',
    target_completion_date: '',
    actual_completion_date: '',
    status: 'submitted',
    approval_notes: ''
  });

  useEffect(() => {
    loadChangeRequests();
  }, []);

  const loadChangeRequests = async () => {
    try {
      const response = await getChangeRequests();
      setChangeRequests(response.data);
    } catch (error) {
      showError('Failed to load change requests');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return 'badge-gray';
      case 'under_review': return 'badge-blue';
      case 'approved': return 'badge-green';
      case 'rejected': return 'badge-red';
      case 'in_progress': return 'badge-yellow';
      case 'implemented': return 'badge-purple';
      case 'closed': return 'badge-gray';
      default: return 'badge-gray';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingChange) {
        await updateChangeRequest(editingChange.id, formData);
        showSuccess('Change request updated successfully');
      } else {
        await createChangeRequest(formData);
        showSuccess('Change request submitted successfully');
      }
      setShowForm(false);
      setEditingChange(null);
      resetForm();
      loadChangeRequests();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save change request'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (change) => {
    setEditingChange(change);
    setFormData({
      request_date: change.request_date || new Date().toISOString().split('T')[0],
      change_title: change.change_title,
      change_description: change.change_description,
      reason_for_change: change.reason_for_change,
      affected_areas: change.affected_areas || '',
      impact_assessment: change.impact_assessment || '',
      implementation_plan: change.implementation_plan || '',
      target_completion_date: change.target_completion_date || '',
      actual_completion_date: change.actual_completion_date || '',
      status: change.status || 'submitted',
      approval_notes: change.approval_notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = (id) => setDeleteConfirm(id);
  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteChangeRequest(id);
      showSuccess('Change request deleted');
      loadChangeRequests();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to delete change request');
      showError(msg);
    }
  };

  const resetForm = () => {
    setFormData({
      request_date: new Date().toISOString().split('T')[0],
      change_title: '',
      change_description: '',
      reason_for_change: '',
      affected_areas: '',
      impact_assessment: '',
      implementation_plan: '',
      target_completion_date: '',
      actual_completion_date: '',
      status: 'submitted',
      approval_notes: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingChange(null);
    resetForm();
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="6"
        sectionTitle="Change Management - REC-6A"
        description="Planning and control of changes to the QMS - ISO 9001:2015 Clause 6.3"
        isoClause="6.3"
        breadcrumbs={[
          { label: 'Section 6: Planning', path: '/section-6' },
          { label: 'Changes' }
        ]}
      >
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="6"
      sectionTitle="Change Management - REC-6A"
      description="Planning and control of changes to the QMS - ISO 9001:2015 Clause 6.3"
      isoClause="6.3"
      breadcrumbs={[
        { label: 'Section 6: Planning', path: '/section-6' },
        { label: 'Changes' }
      ]}
      actions={
        !showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Request Change
          </button>
        )
      }
    >
      <GettingStartedGuide />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="card bg-gray-50 border-t-4 border-gray-400 text-center py-3"><div className="text-2xl font-bold text-gray-700">{changeRequests.length}</div><div className="text-xs text-gray-500 mt-0.5">Total</div></div>
        <div className="card bg-yellow-50 border-t-4 border-yellow-500 text-center py-3"><div className="text-2xl font-bold text-yellow-600">{changeRequests.filter(c=>c.status==='submitted'||c.status==='under_review').length}</div><div className="text-xs text-gray-500 mt-0.5">Pending Review</div></div>
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3"><div className="text-2xl font-bold text-blue-600">{changeRequests.filter(c=>c.status==='approved'||c.status==='in_progress').length}</div><div className="text-xs text-gray-500 mt-0.5">In Progress</div></div>
        <div className="card bg-purple-50 border-t-4 border-purple-500 text-center py-3"><div className="text-2xl font-bold text-purple-600">{changeRequests.filter(c=>c.status==='implemented'||c.status==='closed').length}</div><div className="text-xs text-gray-500 mt-0.5">Completed</div></div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {editingChange ? `Edit Change Request ${editingChange.request_number}` : 'New Change Request'}
            </h2>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Request Date *
                </label>
                <input
                  required
                  type="date"
                  className="input"
                  value={formData.request_date}
                  onChange={(e) => setFormData({ ...formData, request_date: e.target.value })}
                />
              </div>

              {editingChange && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status *
                  </label>
                  <select
                    required
                    className="input"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="in_progress">In Progress</option>
                    <option value="implemented">Implemented</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Change Title *
                  <span className="text-gray-400 text-xs ml-2">({formData.change_title.length}/200)</span>
                  <InfoTooltip text="Use a brief but descriptive title. Someone reading it 6 months later should immediately understand what changed. E.g. 'Update to SOP-8C — add chromate test step' not 'SOP update'." />
                </label>
                <input
                  required
                  type="text"
                  minLength={2}
                  maxLength={200}
                  className="input"
                  placeholder="Brief title describing the change..."
                  value={formData.change_title}
                  onChange={(e) => setFormData({ ...formData, change_title: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Change Description *
                  <span className="text-gray-400 text-xs ml-2">({formData.change_description.length}/2000)</span>
                </label>
                <textarea
                  required
                  rows="3"
                  minLength={2}
                  maxLength={2000}
                  className="input"
                  placeholder="Detailed description of the proposed change..."
                  value={formData.change_description}
                  onChange={(e) => setFormData({ ...formData, change_description: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Change *
                  <span className="text-gray-400 text-xs ml-2">({formData.reason_for_change.length}/2000)</span>
                </label>
                <textarea
                  required
                  rows="2"
                  minLength={2}
                  maxLength={2000}
                  className="input"
                  placeholder="Why is this change necessary? (improvement, compliance, customer requirement, etc.)..."
                  value={formData.reason_for_change}
                  onChange={(e) => setFormData({ ...formData, reason_for_change: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Affected Areas
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., QMS procedures, documentation, resources, processes..."
                  value={formData.affected_areas}
                  onChange={(e) => setFormData({ ...formData, affected_areas: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Impact Assessment
                  <InfoTooltip text="Consider: Does this affect product quality? Does it change who does what? Does it need new training? Does it affect any existing procedures or records? Could it introduce new risks?" />
                </label>
                <textarea
                  rows="3"
                  className="input"
                  placeholder="Assess potential impact on QMS, products/services, resources, customers..."
                  value={formData.impact_assessment}
                  onChange={(e) => setFormData({ ...formData, impact_assessment: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Implementation Plan
                </label>
                <textarea
                  rows="3"
                  className="input"
                  placeholder="Describe how the change will be implemented, steps involved, responsibilities..."
                  value={formData.implementation_plan}
                  onChange={(e) => setFormData({ ...formData, implementation_plan: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Completion Date
                </label>
                <input
                  type="date"
                  className="input"
                  value={formData.target_completion_date}
                  onChange={(e) => setFormData({ ...formData, target_completion_date: e.target.value })}
                />
              </div>

              {editingChange && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Actual Completion Date
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={formData.actual_completion_date}
                    onChange={(e) => setFormData({ ...formData, actual_completion_date: e.target.value })}
                  />
                </div>
              )}

              {editingChange && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Approval/Review Notes
                  </label>
                  <textarea
                    rows="2"
                    className="input"
                    placeholder="Notes from reviewer or approver..."
                    value={formData.approval_notes}
                    onChange={(e) => setFormData({ ...formData, approval_notes: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingChange ? 'Update Change Request' : 'Submit Change Request'}
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change Requests List */}
      {changeRequests.length === 0 && !showForm ? (
        <div className="card text-center py-12">
          <ArrowPathIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Change Requests</h3>
          <p className="text-gray-600 mb-4">
            When changes to the QMS are needed, they should be carried out in a planned and controlled manner
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Submit First Change Request
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {changeRequests.map((change) => {
            const isOverdue = change.target_completion_date &&
                              new Date(change.target_completion_date) < new Date() &&
                              change.status !== 'implemented' &&
                              change.status !== 'closed';

            return (
              <div key={change.id} className="card hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <ArrowPathIcon className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-gray-600">{change.request_number}</span>
                          <span className={`badge ${getStatusColor(change.status)} text-xs`}>
                            {(change.status || '').replace('_', ' ')}
                          </span>
                          {isOverdue && (
                            <span className="badge badge-red text-xs">Overdue</span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-2">{change.change_title}</h3>
                        <p className="text-sm text-gray-700 mb-3">{change.change_description}</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                          <div className="p-2 bg-yellow-50 rounded">
                            <p className="text-xs font-medium text-yellow-900">Reason for Change</p>
                            <p className="text-sm text-gray-700">{change.reason_for_change}</p>
                          </div>

                          {change.affected_areas && (
                            <div className="p-2 bg-purple-50 rounded">
                              <p className="text-xs font-medium text-purple-900">Affected Areas</p>
                              <p className="text-sm text-gray-700">{change.affected_areas}</p>
                            </div>
                          )}
                        </div>

                        {change.impact_assessment && (
                          <div className="mb-3 p-3 bg-orange-50 rounded border border-orange-200">
                            <p className="text-xs font-medium text-orange-900 mb-1">Impact Assessment</p>
                            <p className="text-sm text-gray-700">{change.impact_assessment}</p>
                          </div>
                        )}

                        {change.implementation_plan && (
                          <div className="mb-3 p-3 bg-blue-50 rounded border border-blue-200">
                            <p className="text-xs font-medium text-blue-900 mb-1">Implementation Plan</p>
                            <p className="text-sm text-gray-700">{change.implementation_plan}</p>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 mb-2">
                          <div>
                            <span className="font-medium">Requested:</span> {new Date(change.request_date).toLocaleDateString()}
                            {change.requested_by_name && <span> by {change.requested_by_name}</span>}
                          </div>
                          {change.target_completion_date && (
                            <div>
                              <span className="font-medium">Target:</span> {new Date(change.target_completion_date).toLocaleDateString()}
                            </div>
                          )}
                          {change.actual_completion_date && (
                            <div>
                              <span className="font-medium">Completed:</span> {new Date(change.actual_completion_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>

                        {(change.status === 'approved' || change.status === 'rejected') && change.approved_by_name && (
                          <div className={`p-3 rounded border ${change.status === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              {change.status === 'approved' ? (
                                <CheckCircleIcon className="w-4 h-4 text-green-600" />
                              ) : (
                                <XCircleIcon className="w-4 h-4 text-red-600" />
                              )}
                              <span className={`text-xs font-semibold ${change.status === 'approved' ? 'text-green-900' : 'text-red-900'}`}>
                                {change.status === 'approved' ? 'Approved' : 'Rejected'} by {change.approved_by_name}
                              </span>
                              {change.approval_date && (
                                <span className="text-xs text-gray-600">
                                  on {new Date(change.approval_date).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            {change.approval_notes && (
                              <p className="text-sm text-gray-700">{change.approval_notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(change)}
                      className="text-indigo-600 hover:text-indigo-800"
                      title="Edit change request"
                    >
                      <PencilIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(change.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete change request"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Statistics */}
      {changeRequests.length > 0 && (
        <div className="card mt-6">
          <h3 className="text-lg font-semibold mb-4">Change Requests Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{changeRequests.length}</div>
              <div className="text-sm text-gray-600">Total Requests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {changeRequests.filter(c => c.status === 'submitted' || c.status === 'under_review').length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {changeRequests.filter(c => c.status === 'approved' || c.status === 'in_progress' || c.status === 'implemented').length}
              </div>
              <div className="text-sm text-gray-600">Approved/Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {changeRequests.filter(c => c.status === 'implemented' || c.status === 'closed').length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">REC-6A - Change Request (ISO 6.3)</h3>
        <p className="text-sm text-gray-700 mb-2">
          When changes to the QMS are determined necessary, they shall be carried out in a planned and controlled manner.
          The organization must consider:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>The purpose of the changes and their potential consequences</li>
          <li>The integrity of the quality management system</li>
          <li>The availability of resources</li>
          <li>The allocation or reallocation of responsibilities and authorities</li>
        </ul>
      </div>

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header"><h3 className="font-semibold text-gray-900">Delete Change Request</h3></div>
            <div className="modal-body"><p className="text-sm text-gray-600">Are you sure you want to delete this change request? This cannot be undone.</p></div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleConfirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section6Changes;
