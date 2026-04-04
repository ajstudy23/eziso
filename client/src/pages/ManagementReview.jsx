import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import {
  ClipboardDocumentCheckIcon,
  CalendarIcon,
  UserGroupIcon,
  PlusIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { getManagementReviews, createManagementReview, updateManagementReview } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_management_review_guide_v1';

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
  const [tab, setTab] = useState(0);
  const tabs = ['What is a Management Review?', 'What to Record', 'Auditor Tips'];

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
          <span className="font-semibold text-blue-900 text-sm">Section 9.3 — Management Review</span>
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
          ISO 9001:2015 §9.3 requires <strong>top management</strong> to review the QMS at planned intervals — typically once or twice per year.
          This is not a project meeting; it must address all <strong>19 specific agenda items</strong> defined by the standard.
          The review must be documented and demonstrate that leadership is actively engaged in quality management.
          Auditors treat a poorly documented management review as a major non-conformance.
        </p>
      )}
      {tab === 1 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li><strong>Review Date</strong> — Date the review meeting was held (not when you wrote it up)</li>
          <li><strong>Status</strong> — Planned → In Progress → Completed. Only complete once all agenda items are recorded.</li>
          <li><strong>Attendees</strong> — List all attendees including top management (MD, Quality Manager, department heads). ISO requires top management to personally attend.</li>
          <li><strong>Inputs (items 1–6)</strong> — Mandatory inputs the standard requires you to consider: previous actions, external/internal issues, performance data, resources, risks/opportunities</li>
          <li><strong>Performance (items 7–13)</strong> — QMS performance data: customer satisfaction, objectives, process performance, NCRs, audit results, suppliers</li>
          <li><strong>Outputs (items 14–19)</strong> — Decisions the review must produce: improvement opportunities, QMS changes, resource needs, assigned actions</li>
          <li><strong>Decisions & Actions</strong> — Record key decisions made and action items with owners and deadlines</li>
        </ul>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors check that the review was attended by <strong>top management</strong> (not just the quality team)</li>
          <li>All <strong>19 agenda items must be addressed</strong> — skipped items are a finding</li>
          <li><strong>Actions from the previous review</strong> must be reviewed for closure</li>
          <li>The review output must include <strong>improvement opportunities</strong> and <strong>resource needs</strong></li>
          <li>Reviews must be conducted at <strong>planned intervals</strong> — gap of more than 18 months is often flagged</li>
          <li>The review must be <strong>documented</strong> — verbal reviews with no minutes are not acceptable</li>
        </ul>
      )}
    </div>
  );
}

const emptyReview = {
  review_date: '',
  attendees: '',
  review_inputs: {},
  decisions: '',
  actions: '',
  status: 'planned'
};

function ManagementReview() {
  const { showSuccess, showError } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [formData, setFormData] = useState({ ...emptyReview });
  const [fieldErrors, setFieldErrors] = useState({});

  const currentYear = new Date().getFullYear();

  const agendaItems = [
    { id: 1, title: 'Status of actions from previous management reviews', category: 'Inputs' },
    { id: 2, title: 'Changes in external and internal issues relevant to QMS', category: 'Inputs' },
    { id: 3, title: 'Information on QMS performance and effectiveness', category: 'Inputs' },
    { id: 4, title: 'Adequacy of resources', category: 'Inputs' },
    { id: 5, title: 'Effectiveness of actions taken to address risks and opportunities', category: 'Inputs' },
    { id: 6, title: 'Opportunities for improvement', category: 'Inputs' },
    { id: 7, title: 'Customer satisfaction and feedback from relevant interested parties', category: 'Performance' },
    { id: 8, title: 'Extent to which quality objectives have been met', category: 'Performance' },
    { id: 9, title: 'Process performance and conformity of products and services', category: 'Performance' },
    { id: 10, title: 'Nonconformities and corrective actions', category: 'Performance' },
    { id: 11, title: 'Monitoring and measurement results', category: 'Performance' },
    { id: 12, title: 'Audit results (internal and external)', category: 'Performance' },
    { id: 13, title: 'Performance of external providers', category: 'Performance' },
    { id: 14, title: 'Opportunities for improvement', category: 'Outputs' },
    { id: 15, title: 'Any need for changes to the QMS', category: 'Outputs' },
    { id: 16, title: 'Resource needs', category: 'Outputs' },
    { id: 17, title: 'Decisions related to QMS effectiveness', category: 'Outputs' },
    { id: 18, title: 'Decisions related to product/service improvements', category: 'Outputs' },
    { id: 19, title: 'Actions assigned with owners and deadlines', category: 'Outputs' }
  ];

  useEffect(() => { loadReviews(); }, []);

  const loadReviews = async () => {
    try {
      const response = await getManagementReviews();
      setReviews(response.data || []);
    } catch (error) {
      showError('Failed to load management reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingReview(null);
    setFormData({ ...emptyReview });
    setShowForm(true);
  };

  const handleOpenEdit = (review) => {
    setEditingReview(review);
    setFormData({
      review_date: review.review_date || '',
      attendees: review.attendees || '',
      review_inputs: review.review_inputs || {},
      decisions: review.decisions || '',
      actions: review.actions || '',
      status: review.status || 'planned'
    });
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingReview(null);
    setFormData({ ...emptyReview });
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const rdError = validateField('review_date', formData.review_date);
    if (rdError) {
      setFieldErrors((prev) => ({ ...prev, review_date: rdError }));
      return;
    }
    setSaving(true);
    try {
      if (editingReview) {
        await updateManagementReview(editingReview.id, formData);
        showSuccess('Management review updated successfully');
      } else {
        await createManagementReview(formData);
        showSuccess('Management review scheduled successfully');
      }
      handleCloseForm();
      loadReviews();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save management review'));
    } finally {
      setSaving(false);
    }
  };

  const handleAgendaInput = (itemId, value) => {
    setFormData({
      ...formData,
      review_inputs: { ...formData.review_inputs, [String(itemId)]: value }
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'badge-green';
      case 'in_progress': return 'badge-blue';
      case 'planned': return 'badge-yellow';
      default: return 'badge-gray';
    }
  };

  const showAgendaInputs = formData.status === 'in_progress' || formData.status === 'completed';

  const categoryTips = {
    Inputs: 'Items 1–6: These are the mandatory inputs the standard requires management to consider BEFORE the review. Gather this data in advance.',
    Performance: 'Items 7–13: QMS performance data that must be presented and discussed during the review.',
    Outputs: 'Items 14–19: Decisions and actions that must come OUT of the review. These are required outputs, not optional.',
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="9"
        sectionTitle="Management Review"
        description="Section 9.3: Performance Evaluation — Management Review of QMS"
        isoClause="9.3"
        breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Management Review' }]}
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
      sectionTitle="Management Review"
      description="Section 9.3: Performance Evaluation — Management Review of QMS"
      isoClause="9.3"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Management Review' }]}
    >
      <GettingStartedGuide />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Management Reviews</h2>
        <button onClick={handleOpenAdd} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Schedule Review
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">
                {reviews.filter(r => r.status === 'completed' && new Date(r.review_date).getFullYear() === currentYear).length}
              </div>
              <div className="text-sm text-gray-600">Completed ({currentYear})</div>
            </div>
            <CheckCircleIcon className="w-8 h-8 text-green-400" />
          </div>
        </div>
        <div className="card border-t-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-600">{reviews.filter(r => r.status === 'in_progress').length}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <ClipboardDocumentCheckIcon className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        <div className="card border-t-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-yellow-600">{reviews.filter(r => r.status === 'planned').length}</div>
              <div className="text-sm text-gray-600">Planned</div>
            </div>
            <CalendarIcon className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        <div className="card border-t-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-purple-600">{reviews.length}</div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </div>
            <UserGroupIcon className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">
            {editingReview ? 'Edit Management Review' : 'Schedule Management Review'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Review Date *
                  <InfoTooltip text="The date the management review meeting was held. Schedule in advance to demonstrate a planned approach." />
                </label>
                <input
                  type="date"
                  className={`input ${fieldErrors.review_date ? 'border-red-500' : ''}`}
                  required
                  value={formData.review_date}
                  onChange={(e) => {
                    if (fieldErrors.review_date) setFieldErrors((prev) => ({ ...prev, review_date: null }));
                    setFormData({ ...formData, review_date: e.target.value });
                  }}
                  onBlur={(e) => {
                    const error = validateField('review_date', e.target.value);
                    setFieldErrors((prev) => ({ ...prev, review_date: error }));
                  }}
                />
                {fieldErrors.review_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.review_date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Planned = not yet held. In Progress = meeting held, recording notes. Completed = all 19 agenda items documented and signed off." />
                </label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Attendees
                  <InfoTooltip text="List all attendees including top management (MD, CEO, Quality Manager, department heads). ISO 9.3 requires TOP MANAGEMENT to attend — not just the quality team." />
                </label>
                <textarea
                  className="input"
                  rows="2"
                  placeholder="e.g., John Smith (Managing Director), Sarah Jones (Quality Manager), Mike Brown (Production Manager)..."
                  maxLength={2000}
                  value={formData.attendees}
                  onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                />
              </div>
            </div>

            {/* Agenda Item Responses - shown when in_progress or completed */}
            {showAgendaInputs && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">ISO 9001:2015 Agenda Item Responses</h3>
                <p className="text-sm text-gray-600 mb-4">Enter notes for each agenda item discussed during the review. All 19 items should be addressed.</p>

                <div className="space-y-6">
                  {['Inputs', 'Performance', 'Outputs'].map(category => (
                    <div key={category}>
                      <h4 className="font-bold text-md text-gray-800 mb-1 flex items-center gap-1">
                        {category}
                        <InfoTooltip text={categoryTips[category]} />
                      </h4>
                      <div className="space-y-3">
                        {agendaItems.filter(item => item.category === category).map(item => (
                          <div key={item.id} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-start gap-3 mb-2">
                              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold text-sm">
                                {item.id}
                              </span>
                              <span className="flex-1 text-sm font-medium text-gray-900">{item.title}</span>
                            </div>
                            <textarea
                              className="input mt-1"
                              rows="2"
                              placeholder={`Notes for item ${item.id}: ${item.title}`}
                              value={(formData.review_inputs && formData.review_inputs[String(item.id)]) || ''}
                              onChange={(e) => handleAgendaInput(item.id, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Decisions
                  <InfoTooltip text="Key decisions made during the review — e.g., to add a new quality objective, increase audit frequency, invest in training, change a supplier." />
                </label>
                <textarea
                  className="input"
                  rows="4"
                  placeholder="Record key decisions made during the review..."
                  maxLength={5000}
                  value={formData.decisions}
                  onChange={(e) => setFormData({ ...formData, decisions: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Actions
                  <InfoTooltip text="Action items arising from the review. Each action should have: what needs to be done, who is responsible, and when it must be completed by." />
                </label>
                <textarea
                  className="input"
                  rows="4"
                  placeholder="e.g., 1. Update training matrix by 30 Apr — Sarah Jones&#10;2. Review supplier evaluation criteria by 31 May — Mike Brown"
                  maxLength={5000}
                  value={formData.actions}
                  onChange={(e) => setFormData({ ...formData, actions: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingReview ? 'Update Review' : 'Schedule Review'}
              </button>
              <button type="button" onClick={handleCloseForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ISO Agenda Template (shown when not in form mode) */}
      {!showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-2">ISO 9001:2015 Required Agenda (19 Items)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Top management must review the QMS at planned intervals. All 19 items below must be covered.
          </p>
          <div className="space-y-6">
            {['Inputs', 'Performance', 'Outputs'].map(category => (
              <div key={category}>
                <h3 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-1">
                  {category}
                  <InfoTooltip text={categoryTips[category]} />
                </h3>
                <div className="space-y-2">
                  {agendaItems.filter(item => item.category === category).map(item => (
                    <div key={item.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                      <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold text-sm">
                        {item.id}
                      </span>
                      <span className="flex-1 text-gray-900 text-sm">{item.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews History */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Review History ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ClipboardDocumentCheckIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p>No management reviews scheduled yet.</p>
            <p className="text-xs text-gray-400 mt-1">ISO 9001:2015 requires at least one review per year.</p>
            <button onClick={handleOpenAdd} className="btn btn-primary mt-4">Schedule First Review</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendees</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agenda Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reviews.map((review) => {
                  const inputCount = review.review_inputs
                    ? Object.values(review.review_inputs).filter(v => v && v.trim()).length
                    : 0;
                  return (
                    <tr key={review.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(review.review_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(review.review_date).getFullYear()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
                        {review.attendees || <span className="text-gray-400 italic">Not specified</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getStatusColor(review.status)}`}>
                          {(review.status || '').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {inputCount > 0 ? (
                          <span className={`font-medium ${inputCount === 19 ? 'text-green-600' : 'text-yellow-600'}`}>
                            {inputCount}/19 completed
                          </span>
                        ) : (
                          <span className="text-gray-400">Not started</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button onClick={() => handleOpenEdit(review)} className="text-primary-600 hover:text-primary-900 font-medium">
                          Edit Details
                        </button>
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

export default ManagementReview;
