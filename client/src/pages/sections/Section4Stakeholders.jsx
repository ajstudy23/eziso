import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  UserIcon,
  BanknotesIcon,
  TruckIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { getInterestedParties, createInterestedParty, updateInterestedParty, deleteInterestedParty } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section4_stakeholders_guide_v1';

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
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-lg" />)}
      </div>
      {[1, 2, 3].map(i => <div key={i} className="h-28 bg-gray-200 rounded-lg" />)}
    </div>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);

  const dismiss = () => {
    localStorage.setItem(GUIDE_KEY, 'dismissed');
    setOpen(false);
  };

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  const tabs = [
    {
      label: 'Who are Interested Parties?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            ISO 9001:2015 Clause 4.2 requires you to identify <strong>interested parties</strong> — anyone who has an interest in, or is affected by, your QMS and its outputs.
          </p>
          <p className="text-sm text-gray-700">The standard uses the term "interested parties" rather than "stakeholders" — they are the same thing.</p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-blue-800 mb-2">The key question to ask for each party:</p>
            <div className="space-y-1">
              {[
                'What do they need or expect from us?',
                'What legal or regulatory requirements apply?',
                'How do they affect our ability to deliver quality?',
                'What would happen to the QMS if we ignored them?',
              ].map((q, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold text-xs mt-0.5">→</span>
                  <p className="text-xs text-blue-700">{q}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-500">Review your interested parties register at least annually. Add or remove parties as your business changes.</p>
        </div>
      )
    },
    {
      label: 'Types & Examples',
      content: (
        <div className="space-y-2">
          {[
            {
              type: 'Customer', icon: '👤', examples: 'Direct buyers of your products/services',
              needs: 'Conforming products, on-time delivery, responsive support, quality consistency',
              impact: 'High'
            },
            {
              type: 'Supplier / Subcontractor', icon: '🚛', examples: 'Material suppliers, processing subcontractors, service providers',
              needs: 'Clear specifications, timely purchase orders, fair payment terms',
              impact: 'High'
            },
            {
              type: 'Employee', icon: '👥', examples: 'All staff — operators, supervisors, managers',
              needs: 'Safe working environment, training, clear expectations, fair treatment',
              impact: 'High'
            },
            {
              type: 'Regulator / Authority', icon: '🏛️', examples: 'HSE, Environment Agency, Trading Standards, ISO certification body',
              needs: 'Legal compliance, accurate records, cooperation during inspections',
              impact: 'High'
            },
            {
              type: 'Investor / Owner', icon: '💷', examples: 'Business owners, shareholders, directors',
              needs: 'Financial performance, risk management, sustainable growth',
              impact: 'Medium'
            },
            {
              type: 'Partner / Contractor', icon: '🤝', examples: 'Joint venture partners, contractors on-site',
              needs: 'Defined scope, quality alignment, communication protocols',
              impact: 'Medium'
            },
          ].map((party, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-gray-800">{party.icon} {party.type}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{party.examples}</p>
                  <p className="text-xs text-gray-600 mt-1"><span className="font-medium">What they need:</span> {party.needs}</p>
                </div>
                <span className={`text-xs badge flex-shrink-0 ${party.impact === 'High' ? 'badge-red' : 'badge-yellow'}`}>{party.impact}</span>
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      label: 'What ISO Requires',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">ISO 9001:2015 Clause 4.2 specifies that you must:</p>
          <div className="space-y-2">
            {[
              { req: 'Identify relevant interested parties', detail: 'Not every external party — only those relevant to your QMS. A competitor is not an interested party.' },
              { req: 'Understand their relevant requirements', detail: 'Focus on requirements that affect your QMS — not all requirements. E.g. customer delivery speed, regulatory compliance, employee safety.' },
              { req: 'Monitor and review this information', detail: 'Keep the register up to date. Ideally review at each management review meeting.' },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-800 mb-1">✓ {item.req}</p>
                <p className="text-xs text-gray-500">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-amber-800 mb-1">Auditor tip</p>
            <p className="text-xs text-amber-700">Auditors will ask: <em>"Show me your interested parties register and explain how their requirements influence your QMS."</em> Having this register populated with at least customers, employees, and a regulator is usually sufficient for most organisations.</p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Getting Started — Interested Parties</span>
        </div>
        <button onClick={dismiss} className="text-gray-400 hover:text-gray-600" title="Dismiss guide">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setTab(i)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

function Section4Stakeholders() {
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stakeholders, setStakeholders] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'customer',
    requirements: '',
    expectations: '',
    communicationMethod: '',
    frequency: '',
    impact: 'medium'
  });

  useEffect(() => { loadStakeholders(); }, []);

  const loadStakeholders = async () => {
    try {
      const response = await getInterestedParties();
      if (response.data) {
        const mappedParties = response.data.map(party => ({
          id: party.id,
          name: party.party_name,
          type: party.party_type,
          requirements: party.needs ? (Array.isArray(party.needs) ? party.needs.join('\n') : party.needs) : '',
          expectations: party.expectations ? (Array.isArray(party.expectations) ? party.expectations.join('\n') : party.expectations) : '',
          communicationMethod: party.communication_method || '',
          frequency: party.communication_frequency || '',
          impact: party.importance || 'medium',
          createdAt: party.created_at
        }));
        setStakeholders(mappedParties);
      }
    } catch (error) {
      showError('Failed to load interested parties');
    } finally {
      setLoading(false);
    }
  };

  const stakeholderTypes = [
    { value: 'customer', label: 'Customer', icon: UserIcon },
    { value: 'supplier', label: 'Supplier', icon: TruckIcon },
    { value: 'employee', label: 'Employee', icon: UserGroupIcon },
    { value: 'regulator', label: 'Regulator / Authority', icon: ShieldCheckIcon },
    { value: 'investor', label: 'Investor / Shareholder', icon: BanknotesIcon },
    { value: 'partner', label: 'Partner / Contractor', icon: BuildingOfficeIcon },
    { value: 'other', label: 'Other', icon: UserGroupIcon }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const snError = validateField('stakeholder_name', formData.name);
    if (snError) {
      setFieldErrors(prev => ({ ...prev, stakeholder_name: snError }));
      return;
    }
    const needsArray = formData.requirements.split('\n').filter(r => r.trim());
    const expectationsArray = formData.expectations.split('\n').filter(e => e.trim());
    const payload = {
      party_name: formData.name,
      party_type: formData.type,
      needs: needsArray,
      expectations: expectationsArray,
      importance: formData.impact,
      communication_method: formData.communicationMethod,
      communication_frequency: formData.frequency
    };
    setSaving(true);
    try {
      if (editingId) {
        await updateInterestedParty(editingId, payload);
        showSuccess('Stakeholder updated successfully');
      } else {
        await createInterestedParty(payload);
        showSuccess('Stakeholder added successfully');
      }
      await loadStakeholders();
      resetForm();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save stakeholder'));
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', type: 'customer', requirements: '', expectations: '', communicationMethod: '', frequency: '', impact: 'medium' });
    setShowAddForm(false);
    setEditingId(null);
    setFieldErrors({});
  };

  const handleEdit = (stakeholder) => {
    setFormData({
      name: stakeholder.name,
      type: stakeholder.type,
      requirements: stakeholder.requirements,
      expectations: stakeholder.expectations,
      communicationMethod: stakeholder.communicationMethod,
      frequency: stakeholder.frequency,
      impact: stakeholder.impact
    });
    setEditingId(stakeholder.id);
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => setDeleteConfirm(id);

  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteInterestedParty(id);
      showSuccess('Stakeholder deleted');
      await loadStakeholders();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete stakeholder'));
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'badge-red';
      case 'medium': return 'badge-yellow';
      case 'low': return 'badge-green';
      default: return 'badge-gray';
    }
  };

  const getTypeIcon = (type) => {
    const typeObj = stakeholderTypes.find(t => t.value === type);
    return typeObj ? typeObj.icon : UserGroupIcon;
  };

  const getTypeLabel = (type) => {
    const typeObj = stakeholderTypes.find(t => t.value === type);
    return typeObj ? typeObj.label : type;
  };

  const REQUIREMENTS_PLACEHOLDER = {
    customer: 'e.g. Conforming products delivered on time\ne.g. Products to customer specification with CoC documentation\ne.g. Responsive customer service and complaint handling',
    supplier: 'e.g. Clear purchase specifications and approved supplier status\ne.g. Timely payment in agreed terms\ne.g. Fair and transparent evaluation process',
    employee: 'e.g. Safe working environment in compliance with health & safety law\ne.g. Adequate training and development\ne.g. Clear job expectations and performance feedback',
    regulator: 'e.g. Full compliance with relevant legislation and standards\ne.g. Maintenance of ISO 9001:2015 certification\ne.g. Accurate records available on request during inspections',
    investor: 'e.g. Financial performance and return on investment\ne.g. Risk management and business continuity\ne.g. Transparent financial reporting',
    partner: 'e.g. Defined scope and responsibilities\ne.g. Quality-aligned processes and communication protocols',
    other: 'e.g. Describe what this party requires from your QMS...'
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="4" sectionTitle="Interested Parties" description="4.2 - Understanding the needs and expectation of interested Parties (SS-4C)" isoClause="4.2">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="4"
      sectionTitle="Interested Parties"
      description="4.2 - Understanding the needs and expectation of interested Parties (SS-4C)"
      isoClause="4.2"
      breadcrumbs={[
        { label: 'Section 4: Context of the Organisation', path: '/section-4' },
        { label: 'Interested Parties' }
      ]}
      actions={
        <button onClick={() => { resetForm(); setShowAddForm(true); }} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Stakeholder
        </button>
      }
    >
      <GettingStartedGuide />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3">
          <div className="text-2xl font-bold text-blue-600">{stakeholders.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total</div>
        </div>
        <div className="card bg-green-50 border-t-4 border-green-500 text-center py-3">
          <div className="text-2xl font-bold text-green-600">{stakeholders.filter(s => s.type === 'customer').length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Customers</div>
        </div>
        <div className="card bg-purple-50 border-t-4 border-purple-500 text-center py-3">
          <div className="text-2xl font-bold text-purple-600">{stakeholders.filter(s => s.type === 'supplier').length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Suppliers</div>
        </div>
        <div className="card bg-red-50 border-t-4 border-red-500 text-center py-3">
          <div className="text-2xl font-bold text-red-600">{stakeholders.filter(s => s.impact === 'high').length}</div>
          <div className="text-xs text-gray-500 mt-0.5">High Impact</div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <h2 className="text-base font-bold mb-4">{editingId ? 'Edit Stakeholder' : 'Add Stakeholder'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                    <InfoTooltip text="Use a specific name or group name. E.g. 'ABC Corporation' for a customer, 'Production team' for employees, 'Health & Safety Executive' for a regulator." />
                  </label>
                  <input
                    type="text"
                    required
                    className={`input ${fieldErrors.stakeholder_name ? 'border-red-500' : ''}`}
                    placeholder="e.g. ABC Corporation, Production Team, Health & Safety Executive"
                    minLength={2}
                    maxLength={200}
                    value={formData.name}
                    onChange={(e) => {
                      if (fieldErrors.stakeholder_name) setFieldErrors(prev => ({ ...prev, stakeholder_name: null }));
                      setFormData({ ...formData, name: e.target.value });
                    }}
                    onBlur={(e) => {
                      const error = validateField('stakeholder_name', e.target.value);
                      setFieldErrors(prev => ({ ...prev, stakeholder_name: error }));
                    }}
                  />
                  {fieldErrors.stakeholder_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.stakeholder_name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type *
                    <InfoTooltip text="Categorise this party. This is used for filtering and reporting. Customers and regulators typically carry the highest compliance obligations." />
                  </label>
                  <select
                    className="input"
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    {stakeholderTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Requirements *
                  <InfoTooltip text="What do they need from your QMS? Focus on quality-relevant requirements — things that affect how you design, produce, or deliver. Enter one requirement per line for clarity." />
                </label>
                <textarea
                  required
                  rows="3"
                  className="input"
                  placeholder={REQUIREMENTS_PLACEHOLDER[formData.type] || REQUIREMENTS_PLACEHOLDER.other}
                  maxLength={2000}
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                />
                <p className="text-xs text-gray-400 mt-1">Enter one requirement per line</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expectations
                  <InfoTooltip text="Expectations are broader than formal requirements — things they hope for or anticipate, even if not explicitly stated. E.g. customers expect proactive communication if there's a delay." />
                </label>
                <textarea
                  rows="2"
                  className="input"
                  placeholder="e.g. Proactive communication about delays or issues&#10;e.g. Continuous improvement in quality performance over time"
                  maxLength={2000}
                  value={formData.expectations}
                  onChange={(e) => setFormData({ ...formData, expectations: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Communication Method
                    <InfoTooltip text="How do you communicate with this party? E.g. email, meetings, formal reports, site visits, audit responses." />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Email, monthly meetings, reports"
                    maxLength={200}
                    value={formData.communicationMethod}
                    onChange={(e) => setFormData({ ...formData, communicationMethod: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Frequency
                    <InfoTooltip text="How often do you communicate with this party on QMS-related matters?" />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Monthly, Quarterly, As needed"
                    maxLength={100}
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Impact Level *
                    <InfoTooltip text="How much influence does this party have on your QMS? High = their requirements significantly shape how you operate. Low = minimal influence on day-to-day QMS activities." />
                  </label>
                  <select
                    className="input"
                    required
                    value={formData.impact}
                    onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                  >
                    <option value="low">Low — Limited QMS influence</option>
                    <option value="medium">Medium — Moderate QMS influence</option>
                    <option value="high">High — Significant QMS influence</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-5 pt-4 border-t border-gray-200">
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Saving...' : (editingId ? 'Update' : 'Add') + ' Stakeholder'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Empty State */}
      {stakeholders.length === 0 && !showAddForm ? (
        <div className="empty-state">
          <UserGroupIcon className="empty-state-icon" />
          <h3 className="empty-state-title">No interested parties added yet</h3>
          <p className="empty-state-text">
            Start by adding your customers, then suppliers and employees. Most organisations need at least 4–6 parties to satisfy an ISO audit.
          </p>
          <button onClick={() => setShowAddForm(true)} className="btn btn-primary mt-4">
            Add First Stakeholder
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {stakeholders.map((stakeholder) => {
            const Icon = getTypeIcon(stakeholder.type);
            return (
              <div key={stakeholder.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-gray-100 rounded-lg flex-shrink-0">
                      <Icon className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900">{stakeholder.name}</h3>
                        <span className="badge badge-blue text-xs">{getTypeLabel(stakeholder.type)}</span>
                        <span className={`badge text-xs ${getImpactColor(stakeholder.impact)}`}>{stakeholder.impact} impact</span>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        {stakeholder.requirements && (
                          <div>
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Requirements</span>
                            <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{stakeholder.requirements}</p>
                          </div>
                        )}
                        {stakeholder.expectations && (
                          <div>
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Expectations</span>
                            <p className="text-sm text-gray-600 mt-0.5">{stakeholder.expectations}</p>
                          </div>
                        )}
                        {(stakeholder.communicationMethod || stakeholder.frequency) && (
                          <div className="flex flex-wrap gap-3 mt-2 pt-2 border-t border-gray-100">
                            {stakeholder.communicationMethod && (
                              <span className="text-xs text-gray-500">
                                <span className="font-medium">Via:</span> {stakeholder.communicationMethod}
                              </span>
                            )}
                            {stakeholder.frequency && (
                              <span className="text-xs text-gray-500">
                                <span className="font-medium">Frequency:</span> {stakeholder.frequency}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(stakeholder)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50" title="Edit">
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(stakeholder.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50" title="Delete">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ISO Guidance footer */}
      {stakeholders.length > 0 && (
        <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
          <p className="text-xs font-semibold text-blue-900 mb-1">ISO 9001:2015 Clause 4.2 — {stakeholders.length} interested {stakeholders.length === 1 ? 'party' : 'parties'} registered</p>
          <p className="text-xs text-blue-700">
            Review this register at each management review. Consider how their requirements influence your risk assessment (Section 6), quality objectives (Section 6), and communication plan (Section 7).
          </p>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="font-semibold text-gray-900">Delete Stakeholder</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">Are you sure you want to delete this stakeholder? This cannot be undone.</p>
            </div>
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

export default Section4Stakeholders;
