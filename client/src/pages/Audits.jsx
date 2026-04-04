import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import { getAudits, createAudit, updateAudit, deleteAudit, getAuditFindings, createAuditFinding } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';
import { InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_audits_guide_v1';

const GUIDE_TABS = [
  {
    id: 'what',
    label: 'What is an Internal Audit?',
    content: (
      <p className="text-sm text-gray-700 leading-relaxed">
        ISO 9001:2015 §9.2 requires organisations to conduct internal audits at planned intervals to determine whether
        the QMS <strong>conforms to requirements</strong> and is <strong>effectively implemented</strong>. Think of it
        as a health-check on your own processes before the certification body does it. Findings must be recorded and
        corrective actions assigned where needed.
      </p>
    ),
  },
  {
    id: 'record',
    label: 'What to Record',
    content: (
      <ul className="text-sm text-gray-700 space-y-1.5">
        <li><strong>Audit Type</strong> — Internal = your team audits yourselves; External = third party; Supplier = you audit a supplier; Certification = BSI/Lloyd's auditing you.</li>
        <li><strong>Scope</strong> — System = whole QMS; Process = one process; Product = specific product.</li>
        <li><strong>Planned Date</strong> — Schedule this in advance — shows a planned approach to auditors.</li>
        <li><strong>Auditor</strong> — Name of lead auditor. Must be independent of the area being audited for internal audits.</li>
        <li><strong>Audit Areas</strong> — List the ISO clauses or processes covered, e.g. §7.5, §8.4, Training.</li>
        <li><strong>Status</strong> — Update as audit progresses: Planned → In Progress → Completed.</li>
      </ul>
    ),
  },
  {
    id: 'tips',
    label: 'Auditor Tips',
    content: (
      <ul className="text-sm text-gray-700 space-y-1.5">
        <li>Audit programme must cover <strong>ALL clauses</strong> over a defined cycle (usually 1–3 years).</li>
        <li>Internal auditors must <strong>not audit their own work</strong> — independence is mandatory.</li>
        <li>Findings must be recorded <strong>with clause reference</strong>.</li>
        <li>All open findings must have <strong>corrective actions assigned</strong>.</li>
        <li>Auditors will check that <strong>previous findings were closed effectively</strong>.</li>
      </ul>
    ),
  },
];

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip inline-block ml-1 align-middle">
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-600 text-xs cursor-help font-bold">?</span>
      <span className="absolute bottom-full left-0 mb-1 hidden group-hover/tip:block w-56 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-800"></span>
      </span>
    </span>
  );
}

const emptyAudit = {
  audit_type: 'internal',
  scope: 'system',
  planned_date: '',
  auditor: '',
  audit_areas: '',
  status: 'planned'
};

const emptyFinding = {
  finding_type: 'observation',
  clause: '',
  description: '',
  evidence: '',
  corrective_action: '',
  due_date: '',
  status: 'open'
};

function Audits() {
  const { showSuccess, showError } = useToast();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingFinding, setSavingFinding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAudit, setEditingAudit] = useState(null);
  const [formData, setFormData] = useState({ ...emptyAudit });
  const [expandedAuditId, setExpandedAuditId] = useState(null);
  const [findings, setFindings] = useState([]);
  const [findingsLoading, setFindingsLoading] = useState(false);
  const [showFindingForm, setShowFindingForm] = useState(false);
  const [findingData, setFindingData] = useState({ ...emptyFinding });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [findingFieldErrors, setFindingFieldErrors] = useState({});
  const [guideOpen, setGuideOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [activeTab, setActiveTab] = useState('what');

  useEffect(() => {
    loadAudits();
  }, []);

  const loadAudits = async () => {
    try {
      const res = await getAudits();
      setAudits(res.data);
    } catch (error) {
      showError('Failed to load audits');
    } finally {
      setLoading(false);
    }
  };

  const loadFindings = async (auditId) => {
    setFindingsLoading(true);
    try {
      const res = await getAuditFindings(auditId);
      setFindings(res.data || []);
    } catch (error) {
      showError('Failed to load findings');
      setFindings([]);
    } finally {
      setFindingsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingAudit(null);
    setFormData({ ...emptyAudit });
    setShowForm(true);
  };

  const handleOpenEdit = (audit) => {
    setEditingAudit(audit);
    setFormData({
      audit_type: audit.audit_type || 'internal',
      scope: audit.scope || 'system',
      planned_date: audit.planned_date || '',
      auditor: audit.auditor || '',
      audit_areas: audit.audit_areas || '',
      status: audit.status || 'planned'
    });
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingAudit(null);
    setFormData({ ...emptyAudit });
    setFieldErrors({});
  };

  const validateAudit = () => {
    const errors = {};
    const e1 = validateField('audit_planned_date', formData.planned_date);
    if (e1) errors.audit_planned_date = e1;
    return errors;
  };

  const validateFinding = () => {
    const errors = {};
    const e1 = validateField('finding_description', findingData.description);
    if (e1) errors.finding_description = e1;
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateAudit();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setSaving(true);
    try {
      if (editingAudit) {
        await updateAudit(editingAudit.id, formData);
        showSuccess('Audit updated successfully');
      } else {
        await createAudit(formData);
        showSuccess('Audit scheduled successfully');
      }
      handleCloseForm();
      loadAudits();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to save audit');
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAudit(id);
      showSuccess('Audit deleted');
      setDeleteConfirm(null);
      if (expandedAuditId === id) {
        setExpandedAuditId(null);
        setFindings([]);
      }
      loadAudits();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to delete audit');
      showError(msg);
    }
  };

  const handleToggleFindings = async (auditId) => {
    if (expandedAuditId === auditId) {
      setExpandedAuditId(null);
      setFindings([]);
      setShowFindingForm(false);
    } else {
      setExpandedAuditId(auditId);
      setShowFindingForm(false);
      await loadFindings(auditId);
    }
  };

  const handleSubmitFinding = async (e) => {
    e.preventDefault();
    const errors = validateFinding();
    if (Object.keys(errors).length > 0) {
      setFindingFieldErrors(errors);
      return;
    }
    setSavingFinding(true);
    try {
      await createAuditFinding(expandedAuditId, findingData);
      showSuccess('Finding recorded');
      setShowFindingForm(false);
      setFindingData({ ...emptyFinding });
      setFindingFieldErrors({});
      await loadFindings(expandedAuditId);
      loadAudits();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to save finding');
      showError(msg);
    } finally {
      setSavingFinding(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'badge-green';
      case 'in_progress': return 'badge-blue';
      case 'planned': return 'badge-yellow';
      case 'cancelled': return 'badge-gray';
      default: return 'badge-gray';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'internal': return 'badge-blue';
      case 'external': return 'badge-purple';
      case 'supplier': return 'badge-green';
      case 'certification': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const getFindingTypeLabel = (type) => {
    switch (type) {
      case 'non_conformity_major': return 'Major NC';
      case 'non_conformity_minor': return 'Minor NC';
      case 'observation': return 'Observation';
      case 'opportunity_for_improvement': return 'OFI';
      default: return type;
    }
  };

  const getFindingTypeColor = (type) => {
    switch (type) {
      case 'non_conformity_major': return 'badge-red';
      case 'non_conformity_minor': return 'badge-yellow';
      case 'observation': return 'badge-blue';
      case 'opportunity_for_improvement': return 'badge-green';
      default: return 'badge-gray';
    }
  };

  const getFindingStatusColor = (status) => {
    switch (status) {
      case 'open': return 'badge-red';
      case 'in_progress': return 'badge-yellow';
      case 'closed': return 'badge-green';
      default: return 'badge-gray';
    }
  };

  const dismissGuide = () => {
    localStorage.setItem(GUIDE_KEY, 'dismissed');
    setGuideOpen(false);
  };

  const showGuidePanel = () => {
    localStorage.removeItem(GUIDE_KEY);
    setGuideOpen(true);
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="9"
        sectionTitle="Audits"
        description="Schedule, conduct and record internal audit findings"
        isoClause="9.2"
        breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Audits' }]}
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
      sectionNumber="9"
      sectionTitle="Audits"
      description="Schedule, conduct and record internal audit findings"
      isoClause="9.2"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Audits' }]}
    >
      {/* Guide dismiss button */}
      {!guideOpen && (
        <div className="flex justify-end mb-4">
          <button
            onClick={showGuidePanel}
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            <InformationCircleIcon className="w-4 h-4" />
            Show guide
          </button>
        </div>
      )}

      {/* Getting Started Guide */}
      {guideOpen && (
        <div className="border border-blue-200 bg-blue-50 rounded-xl mb-6">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div className="flex items-center gap-2">
              <InformationCircleIcon className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900 text-sm">Getting Started Guide</span>
            </div>
            <button onClick={dismissGuide} className="text-blue-400 hover:text-blue-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-1 px-4 border-b border-blue-200">
            {GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-blue-500 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="px-4 py-4">
            {GUIDE_TABS.find((t) => t.id === activeTab)?.content}
          </div>
        </div>
      )}

      {/* Page header action */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Audit Schedule</h2>
        <button onClick={handleOpenAdd} className="btn btn-primary">
          Schedule Audit
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">
            {editingAudit ? 'Edit Audit' : 'Schedule New Audit'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Audit Type *
                  <InfoTooltip text="Internal = your team audits yourselves. External = third party. Supplier = you audit a supplier. Certification = BSI/Lloyd's auditing you." />
                </label>
                <select
                  className="input"
                  required
                  value={formData.audit_type}
                  onChange={(e) => setFormData({...formData, audit_type: e.target.value})}
                >
                  <option value="internal">Internal Audit</option>
                  <option value="external">External Audit</option>
                  <option value="supplier">Supplier Audit</option>
                  <option value="certification">Certification Audit</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scope *
                  <InfoTooltip text="System = whole QMS. Process = one specific process. Product = a specific product or service." />
                </label>
                <select
                  className="input"
                  required
                  value={formData.scope}
                  onChange={(e) => setFormData({...formData, scope: e.target.value})}
                >
                  <option value="system">ISO 9001 QMS System Audit</option>
                  <option value="process">Process Audit</option>
                  <option value="product">Product Audit</option>
                  <option value="compliance">Compliance Audit</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Planned Date *
                  <InfoTooltip text="Schedule this in advance — demonstrates a planned, systematic approach to auditors." />
                </label>
                <input
                  type="date"
                  required
                  className={`input ${fieldErrors.audit_planned_date ? 'border-red-500' : ''}`}
                  value={formData.planned_date}
                  onChange={(e) => {
                    if (fieldErrors.audit_planned_date) setFieldErrors((prev) => ({ ...prev, audit_planned_date: null }));
                    setFormData({...formData, planned_date: e.target.value});
                  }}
                  onBlur={(e) => {
                    const error = validateField('audit_planned_date', e.target.value);
                    setFieldErrors((prev) => ({ ...prev, audit_planned_date: error }));
                  }}
                />
                {fieldErrors.audit_planned_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.audit_planned_date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Auditor
                  <InfoTooltip text="Name of the lead auditor. For internal audits, the auditor must be independent of the area being audited." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Lead auditor name"
                  maxLength={200}
                  value={formData.auditor}
                  onChange={(e) => setFormData({...formData, auditor: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Update as the audit progresses: Planned → In Progress → Completed." />
                </label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Audit Areas
                  <InfoTooltip text="List the ISO clauses or processes covered, e.g. §7.5, §8.4, Training Records." />
                </label>
                <textarea
                  className="input"
                  rows="3"
                  placeholder="e.g., Section 4-10, Document Control, Training, Operations..."
                  maxLength={5000}
                  value={formData.audit_areas}
                  onChange={(e) => setFormData({...formData, audit_areas: e.target.value})}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Saving...' : (editingAudit ? 'Update Audit' : 'Schedule Audit')}
              </button>
              <button type="button" onClick={handleCloseForm} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-blue-500">
          <div className="text-2xl font-bold text-blue-600">{audits.filter(a => a.status === 'planned').length}</div>
          <div className="text-sm text-gray-600">Planned</div>
        </div>
        <div className="card border-t-4 border-yellow-500">
          <div className="text-2xl font-bold text-yellow-600">{audits.filter(a => a.status === 'in_progress').length}</div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>
        <div className="card border-t-4 border-green-500">
          <div className="text-2xl font-bold text-green-600">{audits.filter(a => a.status === 'completed').length}</div>
          <div className="text-sm text-gray-600">Completed This Year</div>
        </div>
        <div className="card border-t-4 border-purple-500">
          <div className="text-2xl font-bold text-purple-600">
            {audits.reduce((sum, a) => sum + (a.findings_count || 0), 0)}
          </div>
          <div className="text-sm text-gray-600">Total Findings</div>
        </div>
      </div>

      {/* Audit table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Audit Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scope</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Planned Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Findings</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {audits.map((audit) => (
                <React.Fragment key={audit.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {audit.audit_type === 'internal' && 'Internal Audit'}
                        {audit.audit_type === 'external' && 'External Audit'}
                        {audit.audit_type === 'supplier' && 'Supplier Audit'}
                        {audit.audit_type === 'certification' && 'Certification Audit'}
                      </div>
                      {audit.audit_areas && (
                        <div className="text-xs text-gray-500 mt-1">{audit.audit_areas}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getTypeColor(audit.audit_type)}`}>
                        {audit.audit_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {audit.scope}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {audit.planned_date ? new Date(audit.planned_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusColor(audit.status)}`}>
                        {(audit.status || '').replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleToggleFindings(audit.id)}
                        className="text-primary-600 hover:text-primary-900 font-medium"
                      >
                        {expandedAuditId === audit.id ? 'Hide Findings' : 'View Findings'}
                        {audit.findings_count > 0 && (
                          <span className="ml-1 text-red-600">({audit.findings_count})</span>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenEdit(audit)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(audit.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Findings Row */}
                  {expandedAuditId === audit.id && (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 bg-gray-50">
                        <div className="mb-3 flex justify-between items-center">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Findings for this Audit
                          </h3>
                          <button
                            onClick={() => {
                              setShowFindingForm(!showFindingForm);
                              setFindingData({ ...emptyFinding });
                            }}
                            className="btn btn-primary text-sm"
                          >
                            {showFindingForm ? 'Cancel' : 'Add Finding'}
                          </button>
                        </div>

                        {/* Add Finding Form */}
                        {showFindingForm && (
                          <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
                            <h4 className="font-medium text-gray-900 mb-3">New Finding</h4>
                            <form onSubmit={handleSubmitFinding}>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Finding Type *
                                    <InfoTooltip text="Major NC = failure to meet a requirement. Minor NC = partial failure. Observation = potential issue. OFI = opportunity for improvement." />
                                  </label>
                                  <select
                                    className="input"
                                    required
                                    value={findingData.finding_type}
                                    onChange={(e) => setFindingData({...findingData, finding_type: e.target.value})}
                                  >
                                    <option value="non_conformity_major">Major Non-Conformity</option>
                                    <option value="non_conformity_minor">Minor Non-Conformity</option>
                                    <option value="observation">Observation</option>
                                    <option value="opportunity_for_improvement">Opportunity for Improvement</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ISO Clause Reference
                                    <InfoTooltip text="Reference the specific ISO 9001:2015 clause being addressed, e.g. 7.5.1, 8.2.3." />
                                  </label>
                                  <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g., 7.5.1, 8.2.3"
                                    maxLength={200}
                                    value={findingData.clause}
                                    onChange={(e) => setFindingData({...findingData, clause: e.target.value})}
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                    <InfoTooltip text="Track the finding through: Open → In Progress → Closed. All findings must eventually be closed with evidence." />
                                  </label>
                                  <select
                                    className="input"
                                    value={findingData.status}
                                    onChange={(e) => setFindingData({...findingData, status: e.target.value})}
                                  >
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="closed">Closed</option>
                                  </select>
                                </div>
                                <div className="md:col-span-3">
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description *
                                    <InfoTooltip text="Describe what was observed. Be specific — reference the evidence seen and the requirement not being met." />
                                  </label>
                                  <textarea
                                    className={`input ${findingFieldErrors.finding_description ? 'border-red-500' : ''}`}
                                    rows="2"
                                    required
                                    placeholder="Describe the finding..."
                                    maxLength={5000}
                                    value={findingData.description}
                                    onChange={(e) => {
                                      if (findingFieldErrors.finding_description) setFindingFieldErrors((prev) => ({ ...prev, finding_description: null }));
                                      setFindingData({...findingData, description: e.target.value});
                                    }}
                                    onBlur={(e) => {
                                      const error = validateField('finding_description', e.target.value);
                                      setFindingFieldErrors((prev) => ({ ...prev, finding_description: error }));
                                    }}
                                  />
                                  {findingFieldErrors.finding_description && <p className="text-red-600 text-xs mt-1">{findingFieldErrors.finding_description}</p>}
                                </div>
                                <div className="md:col-span-3">
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Evidence
                                    <InfoTooltip text="Record the objective evidence observed — e.g. document reference, record number, process step where the issue was found." />
                                  </label>
                                  <textarea
                                    className="input"
                                    rows="2"
                                    placeholder="Objective evidence observed..."
                                    maxLength={5000}
                                    value={findingData.evidence}
                                    onChange={(e) => setFindingData({...findingData, evidence: e.target.value})}
                                  />
                                </div>
                                <div className="md:col-span-2">
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Corrective Action
                                    <InfoTooltip text="What action will be taken to address the root cause — not just fix the symptom. Required for all non-conformities." />
                                  </label>
                                  <textarea
                                    className="input"
                                    rows="2"
                                    placeholder="Proposed or taken corrective action..."
                                    maxLength={5000}
                                    value={findingData.corrective_action}
                                    onChange={(e) => setFindingData({...findingData, corrective_action: e.target.value})}
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Due Date
                                    <InfoTooltip text="Set a realistic deadline for corrective action. Auditors check that open findings have assigned due dates." />
                                  </label>
                                  <input
                                    type="date"
                                    className="input"
                                    value={findingData.due_date}
                                    onChange={(e) => setFindingData({...findingData, due_date: e.target.value})}
                                  />
                                </div>
                              </div>
                              <div className="mt-4">
                                <button type="submit" disabled={savingFinding} className="btn btn-primary">
                                  {savingFinding ? 'Saving...' : 'Save Finding'}
                                </button>
                              </div>
                            </form>
                          </div>
                        )}

                        {/* Findings List */}
                        {findingsLoading ? (
                          <div className="text-center py-4 text-gray-500">Loading findings...</div>
                        ) : findings.length === 0 ? (
                          <div className="text-center py-4 text-gray-500">
                            No findings recorded for this audit.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {findings.map((finding) => (
                              <div key={finding.id} className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className={`badge ${getFindingTypeColor(finding.finding_type)}`}>
                                      {getFindingTypeLabel(finding.finding_type)}
                                    </span>
                                    <span className={`badge ${getFindingStatusColor(finding.status)}`}>
                                      {(finding.status || '').replace('_', ' ')}
                                    </span>
                                    {finding.clause && (
                                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                        Clause {finding.clause}
                                      </span>
                                    )}
                                  </div>
                                  {finding.due_date && (
                                    <span className="text-xs text-gray-500">
                                      Due: {new Date(finding.due_date).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-900 mb-1">{finding.description}</p>
                                {finding.evidence && (
                                  <p className="text-xs text-gray-600 mt-1">
                                    <strong>Evidence:</strong> {finding.evidence}
                                  </p>
                                )}
                                {finding.corrective_action && (
                                  <p className="text-xs text-gray-600 mt-1">
                                    <strong>Corrective Action:</strong> {finding.corrective_action}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <div className="modal-header"><h3>Delete Audit?</h3></div>
            <div className="modal-body"><p className="text-sm text-gray-600">This cannot be undone. All findings for this audit will also be deleted.</p></div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Audits;
