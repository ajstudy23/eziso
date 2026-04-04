import { extractApiError } from '../../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import { getObjectives, createObjective, updateObjective, deleteObjective, getRisks, getOpportunities, getObjectiveReadings, createObjectiveReading, deleteObjectiveReading } from '../../services/api';
import {
  PlusIcon,
  CheckCircleIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  LinkIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section6_objectives_guide_v1';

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
      <div className="grid grid-cols-4 gap-4 mb-6">{[1,2,3,4].map(i=><div key={i} className="h-20 bg-gray-200 rounded-lg"/>)}</div>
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
  const tabs = [
    {
      label: 'What are Quality Objectives?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">ISO 9001:2015 Clause 6.2 requires quality objectives to be <strong>measurable, consistent with the quality policy, and monitored</strong>. Think of them as your annual quality KPIs — specific goals with targets and owners.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { letter: 'S', label: 'Specific', desc: 'Clear, unambiguous — what exactly will be achieved?', color: 'text-blue-700 bg-blue-50 border-blue-200' },
              { letter: 'M', label: 'Measurable', desc: 'A number or percentage — "95% on-time delivery", not "improve delivery"', color: 'text-green-700 bg-green-50 border-green-200' },
              { letter: 'A', label: 'Achievable', desc: 'Challenging but realistic given your resources', color: 'text-purple-700 bg-purple-50 border-purple-200' },
              { letter: 'R', label: 'Relevant', desc: 'Linked to quality policy, customer needs, or identified risks/opportunities', color: 'text-orange-700 bg-orange-50 border-orange-200' },
              { letter: 'T', label: 'Time-bound', desc: 'A specific deadline — annual, quarterly, or by a fixed date', color: 'text-red-700 bg-red-50 border-red-200' },
            ].map((item, i) => (
              <div key={i} className={`rounded-lg p-2 border ${item.color}`}>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-black ${item.color.split(' ')[0]}`}>{item.letter}</span>
                  <div>
                    <p className="font-bold text-xs">{item.label}</p>
                    <p className="text-xs opacity-80">{item.desc}</p>
                  </div>
                </div>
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
            { obj: 'Achieve ≥95% on-time delivery rate (measured monthly against despatch target date)', target: '95%', link: 'Risk: late deliveries causing customer complaints' },
            { obj: 'Reduce customer complaints to fewer than 3 per quarter (tracked via NCR log)', target: '<3 per quarter', link: 'Quality Policy: customer satisfaction commitment' },
            { obj: 'Complete 100% of planned internal audits within the annual audit programme', target: '100% audits completed', link: 'Opportunity: strengthen QMS through systematic review' },
            { obj: 'Achieve zero overdue calibration items by introducing automated reminder system', target: '0 overdue items', link: 'Risk: uncalibrated equipment producing non-conforming product' },
            { obj: 'Train 3 additional staff on SPC techniques by end of Q3 to reduce quality inspection bottleneck', target: '3 staff trained', link: 'Opportunity: reduce reliance on specialist staff' },
          ].map((ex, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-800 mb-1">{ex.obj}</p>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                <span>Target: <span className="font-medium text-blue-700">{ex.target}</span></span>
                <span>Linked to: <span className="font-medium">{ex.link}</span></span>
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      label: 'Performance Readings',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">The <strong>Performance Readings</strong> feature lets you log actual data against each objective over time. This is the ISO evidence auditors want to see.</p>
          <div className="space-y-2">
            {[
              { step: '1', title: 'Expand an objective', desc: 'Click "Show Performance Readings" on any objective to see its history.' },
              { step: '2', title: 'Log a reading', desc: 'Click "+ Log reading". Enter the period (e.g. "Jan 2025"), actual value (e.g. "96%"), target (e.g. "95%"), and whether the target was met.' },
              { step: '3', title: 'Review monthly', desc: 'Log readings every month or quarter. Auditors expect to see regular data — not just one reading at audit time.' },
              { step: '4', title: 'Report at management review', desc: 'Present objective performance at each management review. Show trend — improving, stable, or deteriorating.' },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{item.step}</span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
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
          <span className="font-semibold text-blue-900">Getting Started — Quality Objectives</span>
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

function Section6Objectives() {
  const { showSuccess, showError } = useToast();
  const [objectives, setObjectives] = useState([]);
  const [risks, setRisks] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingObjective, setEditingObjective] = useState(null);
  const [readingsMap, setReadingsMap] = useState({}); // objectiveId → readings[]
  const [expandedReadings, setExpandedReadings] = useState({}); // objectiveId → bool
  const [readingForm, setReadingForm] = useState({ period: '', actual_value: '', target_value: '', met_target: null, notes: '' });
  const [addingReadingFor, setAddingReadingFor] = useState(null); // objectiveId
  const [savingReading, setSavingReading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    objective_description: '',
    target: '',
    deadline: '',
    linked_to_type: '',
    linked_to_id: '',
    progress: 0,
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [objectivesRes, risksRes, opportunitiesRes] = await Promise.all([
        getObjectives(),
        getRisks(),
        getOpportunities()
      ]);
      setObjectives(objectivesRes.data);
      setRisks(risksRes.data);
      setOpportunities(opportunitiesRes.data);
    } catch (error) {
      showError('Failed to load objectives data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'badge-green';
      case 'on_hold': return 'badge-yellow';
      case 'completed': return 'badge-blue';
      case 'cancelled': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingObjective) {
        await updateObjective(editingObjective.id, formData);
        showSuccess('Objective updated successfully');
      } else {
        await createObjective(formData);
        showSuccess('Objective created successfully');
      }
      setShowForm(false);
      setEditingObjective(null);
      resetForm();
      loadData();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to save objective');
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (objective) => {
    setEditingObjective(objective);
    setFormData({
      objective_description: objective.objective_description,
      target: objective.target || '',
      deadline: objective.deadline || '',
      linked_to_type: objective.linked_to_type || '',
      linked_to_id: objective.linked_to_id || '',
      progress: objective.progress || 0,
      status: objective.status || 'active'
    });
    setShowForm(true);
  };

  const handleDelete = (id) => setDeleteConfirm(id);
  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteObjective(id);
      showSuccess('Objective deleted');
      loadData();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete objective'));
    }
  };

  const resetForm = () => {
    setFormData({
      objective_description: '',
      target: '',
      deadline: '',
      linked_to_type: '',
      linked_to_id: '',
      progress: 0,
      status: 'active'
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingObjective(null);
    resetForm();
  };

  const getLinkedItemDescription = (objective) => {
    if (!objective.linked_to_type || !objective.linked_to_id) return null;

    if (objective.linked_to_type === 'risk') {
      const risk = risks.find(r => r.id === objective.linked_to_id);
      return risk ? { type: 'Risk', description: risk.identified_hazard_risk || risk.risk_description || risk.title || '' } : null;
    } else if (objective.linked_to_type === 'opportunity') {
      const opportunity = opportunities.find(o => o.id === objective.linked_to_id);
      return opportunity ? { type: 'Opportunity', description: opportunity.identified_opportunity || opportunity.opportunity_description || opportunity.title || '' } : null;
    }
    return null;
  };

  const toggleReadings = async (objectiveId) => {
    const isOpen = expandedReadings[objectiveId];
    setExpandedReadings((p) => ({ ...p, [objectiveId]: !isOpen }));
    if (!isOpen && !readingsMap[objectiveId]) {
      try {
        const res = await getObjectiveReadings(objectiveId);
        const items = res.data?.items || res.data || [];
        setReadingsMap((p) => ({ ...p, [objectiveId]: items }));
      } catch { /* non-blocking */ }
    }
  };

  const handleAddReading = async (objectiveId) => {
    if (!readingForm.period || !readingForm.actual_value) return;
    setSavingReading(true);
    try {
      await createObjectiveReading(objectiveId, { ...readingForm, met_target: readingForm.met_target === 'true' ? true : readingForm.met_target === 'false' ? false : null });
      setAddingReadingFor(null);
      setReadingForm({ period: '', actual_value: '', target_value: '', met_target: null, notes: '' });
      const res = await getObjectiveReadings(objectiveId);
      setReadingsMap((p) => ({ ...p, [objectiveId]: res.data?.items || res.data || [] }));
      showSuccess('Reading logged');
    } catch { showError('Failed to log reading'); }
    finally { setSavingReading(false); }
  };

  const handleDeleteReading = async (objectiveId, readingId) => {
    try {
      await deleteObjectiveReading(objectiveId, readingId);
      const res = await getObjectiveReadings(objectiveId);
      setReadingsMap((p) => ({ ...p, [objectiveId]: res.data?.items || res.data || [] }));
    } catch { showError('Failed to delete reading'); }
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="6"
        sectionTitle="Quality Objectives - SS-6A/6B"
        description="Quality objectives, monitoring, and performance tracking - ISO 9001:2015 Clause 6.2"
        isoClause="6.2"
        breadcrumbs={[
          { label: 'Section 6: Planning', path: '/section-6' },
          { label: 'Objectives' }
        ]}
      >
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="6"
      sectionTitle="Quality Objectives - SS-6A/6B"
      description="Quality objectives, monitoring, and performance tracking - ISO 9001:2015 Clause 6.2"
      isoClause="6.2"
      breadcrumbs={[
        { label: 'Section 6: Planning', path: '/section-6' },
        { label: 'Objectives' }
      ]}
      actions={
        !showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Objective
          </button>
        )
      }
    >
      <GettingStartedGuide />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3"><div className="text-2xl font-bold text-blue-600">{objectives.length}</div><div className="text-xs text-gray-500 mt-0.5">Total</div></div>
        <div className="card bg-green-50 border-t-4 border-green-500 text-center py-3"><div className="text-2xl font-bold text-green-600">{objectives.filter(o=>o.status==='active').length}</div><div className="text-xs text-gray-500 mt-0.5">Active</div></div>
        <div className="card bg-blue-50 border-t-4 border-indigo-500 text-center py-3"><div className="text-2xl font-bold text-indigo-600">{objectives.filter(o=>o.status==='completed').length}</div><div className="text-xs text-gray-500 mt-0.5">Completed</div></div>
        <div className="card bg-red-50 border-t-4 border-red-500 text-center py-3"><div className="text-2xl font-bold text-red-600">{objectives.filter(o=>o.deadline && new Date(o.deadline)<new Date() && o.status!=='completed').length}</div><div className="text-xs text-gray-500 mt-0.5">Overdue</div></div>
        <div className="card bg-purple-50 border-t-4 border-purple-500 text-center py-3"><div className="text-2xl font-bold text-purple-600">{objectives.filter(o=>o.linked_to_id).length}</div><div className="text-xs text-gray-500 mt-0.5">Linked</div></div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {editingObjective ? 'Edit Objective' : 'Add New Quality Objective'}
            </h2>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Objective Description *
                  <InfoTooltip text="Describe what you want to achieve. Write it in terms of the outcome, not the activity. E.g. 'Achieve 95% on-time delivery' not 'Monitor delivery dates'." />
                </label>
                <textarea
                  required
                  rows="3"
                  className="input"
                  placeholder="Describe the quality objective (must be measurable when practicable)..."
                  value={formData.objective_description}
                  onChange={(e) => setFormData({ ...formData, objective_description: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Objectives must be consistent with the quality policy, measurable, relevant to product/service conformity
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link to Risk or Opportunity
                  <InfoTooltip text="Linking objectives to risks/opportunities demonstrates ISO 6.1 compliance — showing that your objectives address identified issues." />
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <select
                    className="input"
                    value={formData.linked_to_type}
                    onChange={(e) => setFormData({ ...formData, linked_to_type: e.target.value, linked_to_id: '' })}
                  >
                    <option value="">-- Not Linked --</option>
                    <option value="risk">Risk</option>
                    <option value="opportunity">Opportunity</option>
                  </select>

                  {formData.linked_to_type === 'risk' && (
                    <select
                      className="input"
                      value={formData.linked_to_id}
                      onChange={(e) => setFormData({ ...formData, linked_to_id: e.target.value })}
                    >
                      <option value="">-- Select Risk --</option>
                      {risks.map(risk => (
                        <option key={risk.id} value={risk.id}>
                          {(risk.identified_hazard_risk || risk.risk_description || risk.title || 'Unnamed risk').substring(0, 60)}...
                        </option>
                      ))}
                    </select>
                  )}

                  {formData.linked_to_type === 'opportunity' && (
                    <select
                      className="input"
                      value={formData.linked_to_id}
                      onChange={(e) => setFormData({ ...formData, linked_to_id: e.target.value })}
                    >
                      <option value="">-- Select Opportunity --</option>
                      {opportunities.map(opp => (
                        <option key={opp.id} value={opp.id}>
                          {(opp.identified_opportunity || opp.opportunity_description || opp.title || 'Unnamed opportunity').substring(0, 60)}...
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Link this objective to a specific risk or opportunity for traceability
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Measurable Target *
                  <InfoTooltip text="Must be a number, percentage, or yes/no — something you can measure. E.g. '95%', '<3 per quarter', '100% completed'. Vague targets like 'improve' won't satisfy an ISO audit." />
                </label>
                <input
                  required
                  type="text"
                  className="input"
                  placeholder="e.g., 95% customer satisfaction, reduce defects by 20%"
                  value={formData.target}
                  onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deadline *
                </label>
                <input
                  required
                  type="date"
                  className="input"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Progress (%) *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    required
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="flex-1"
                    value={formData.progress}
                    onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                  />
                  <span className="text-lg font-semibold text-gray-700 w-12 text-right">
                    {formData.progress}%
                  </span>
                </div>
              </div>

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
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingObjective ? 'Update Objective' : 'Add Objective'}
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Objectives List */}
      {objectives.length === 0 && !showForm ? (
        <div className="card text-center py-12">
          <CheckCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Quality Objectives Set</h3>
          <p className="text-gray-600 mb-4">
            Establish measurable quality objectives aligned with the quality policy
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Objective
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {objectives.map((objective) => {
            const linkedItem = getLinkedItemDescription(objective);
            const isOverdue = objective.deadline && new Date(objective.deadline) < new Date() && objective.status !== 'completed';

            return (
              <div key={objective.id} className="card hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <CheckCircleIcon className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <p className="text-gray-900 font-medium mb-2">{objective.objective_description}</p>

                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className={`badge ${getStatusColor(objective.status)} text-xs font-semibold`}>
                            {(objective.status || '').replace('_', ' ')}
                          </span>
                          {isOverdue && (
                            <span className="badge badge-red text-xs">Overdue</span>
                          )}
                        </div>

                        {/* Linked Risk/Opportunity */}
                        {linkedItem && (
                          <div className="mb-3 p-3 bg-purple-50 rounded border border-purple-200">
                            <div className="flex items-center gap-2 mb-1">
                              <LinkIcon className="w-4 h-4 text-purple-600" />
                              <span className="text-xs font-semibold text-purple-900">
                                Linked to {linkedItem.type}
                              </span>
                            </div>
                            <p className="text-xs text-gray-700">{linkedItem.description}</p>
                          </div>
                        )}

                        {/* Target and Deadline */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                          <div className="p-2 bg-blue-50 rounded">
                            <p className="text-xs font-medium text-blue-900">Target</p>
                            <p className="text-sm text-gray-700">{objective.target}</p>
                          </div>
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="text-xs font-medium text-gray-900">Deadline</p>
                            <p className="text-sm text-gray-700">
                              {new Date(objective.deadline).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-2">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-gray-700">Progress</span>
                            <span className="text-xs font-semibold text-gray-900">{objective.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`${getProgressColor(objective.progress)} h-2 rounded-full transition-all`}
                              style={{ width: `${objective.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Performance Readings */}
                        <div className="mt-3 border-t pt-3">
                          <button
                            className="text-xs font-medium text-primary-600 hover:text-primary-700"
                            onClick={() => toggleReadings(objective.id)}
                          >
                            {expandedReadings[objective.id] ? '▾ Hide' : '▸ Show'} Performance Readings
                          </button>
                          {expandedReadings[objective.id] && (
                            <div className="mt-3">
                              {(readingsMap[objective.id] || []).length > 0 ? (
                                <table className="w-full text-xs divide-y divide-gray-100 mb-3">
                                  <thead>
                                    <tr className="text-gray-500">
                                      <th className="text-left py-1 pr-4">Period</th>
                                      <th className="text-left py-1 pr-4">Actual</th>
                                      <th className="text-left py-1 pr-4">Target</th>
                                      <th className="text-left py-1 pr-4">Met?</th>
                                      <th className="text-left py-1">Notes</th>
                                      <th></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {(readingsMap[objective.id] || []).map((r) => (
                                      <tr key={r.id} className="hover:bg-gray-50">
                                        <td className="py-1 pr-4 font-medium text-gray-800">{r.period}</td>
                                        <td className="py-1 pr-4 text-gray-700">{r.actual_value}</td>
                                        <td className="py-1 pr-4 text-gray-500">{r.target_value || '-'}</td>
                                        <td className="py-1 pr-4">
                                          {r.met_target === true ? <span className="text-green-600 font-medium">✓ Yes</span>
                                            : r.met_target === false ? <span className="text-red-600 font-medium">✗ No</span>
                                              : <span className="text-gray-400">—</span>}
                                        </td>
                                        <td className="py-1 text-gray-500">{r.notes || '-'}</td>
                                        <td className="py-1 pl-2">
                                          <button onClick={() => handleDeleteReading(objective.id, r.id)} className="text-red-400 hover:text-red-600">×</button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <p className="text-xs text-gray-400 mb-2">No readings yet.</p>
                              )}
                              {addingReadingFor === objective.id ? (
                                <div className="bg-gray-50 rounded p-3 space-y-2">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-xs font-medium text-gray-600">Period *</label>
                                      <input type="text" className="input text-xs" placeholder="e.g. Jan 2025, Q1 2025"
                                        value={readingForm.period} maxLength={50}
                                        onChange={(e) => setReadingForm((p) => ({ ...p, period: e.target.value }))} />
                                    </div>
                                    <div>
                                      <label className="text-xs font-medium text-gray-600">Actual Value *</label>
                                      <input type="text" className="input text-xs" placeholder="e.g. 94%, 12 complaints"
                                        value={readingForm.actual_value} maxLength={200}
                                        onChange={(e) => setReadingForm((p) => ({ ...p, actual_value: e.target.value }))} />
                                    </div>
                                    <div>
                                      <label className="text-xs font-medium text-gray-600">Target Value</label>
                                      <input type="text" className="input text-xs" placeholder="e.g. 95%, &lt;10"
                                        value={readingForm.target_value} maxLength={200}
                                        onChange={(e) => setReadingForm((p) => ({ ...p, target_value: e.target.value }))} />
                                    </div>
                                    <div>
                                      <label className="text-xs font-medium text-gray-600">Met Target?</label>
                                      <select className="input text-xs" value={readingForm.met_target ?? ''}
                                        onChange={(e) => setReadingForm((p) => ({ ...p, met_target: e.target.value || null }))}>
                                        <option value="">Unknown</option>
                                        <option value="true">Yes</option>
                                        <option value="false">No</option>
                                      </select>
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-xs font-medium text-gray-600">Notes</label>
                                    <input type="text" className="input text-xs" value={readingForm.notes} maxLength={2000}
                                      onChange={(e) => setReadingForm((p) => ({ ...p, notes: e.target.value }))} />
                                  </div>
                                  <div className="flex gap-2">
                                    <button onClick={() => handleAddReading(objective.id)} disabled={savingReading} className="btn-primary text-xs py-1 px-3">
                                      {savingReading ? 'Saving...' : 'Log Reading'}
                                    </button>
                                    <button onClick={() => setAddingReadingFor(null)} className="btn-secondary text-xs py-1 px-3">Cancel</button>
                                  </div>
                                </div>
                              ) : (
                                <button onClick={() => setAddingReadingFor(objective.id)} className="text-xs text-primary-600 hover:text-primary-700 font-medium mt-1">
                                  + Log reading
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="text-xs text-gray-500 mt-2">
                          Created: {new Date(objective.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(objective)}
                      className="text-indigo-600 hover:text-indigo-800"
                      title="Edit objective"
                    >
                      <PencilIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(objective.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete objective"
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
      {objectives.length > 0 && (
        <div className="card mt-6">
          <h3 className="text-lg font-semibold mb-4">Objectives Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{objectives.length}</div>
              <div className="text-sm text-gray-600">Total Objectives</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {objectives.filter(o => o.status === 'active').length}
              </div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {objectives.filter(o => o.status === 'completed').length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {objectives.filter(o => o.linked_to_id).length}
              </div>
              <div className="text-sm text-gray-600">Linked</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(objectives.reduce((sum, o) => sum + o.progress, 0) / objectives.length) || 0}%
              </div>
              <div className="text-sm text-gray-600">Avg Progress</div>
            </div>
          </div>
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">ISO 6.2 - Quality Objectives Criteria</h3>
        <p className="text-sm text-gray-700 mb-2">Quality objectives must be:</p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>Consistent with the quality policy</li>
          <li>Measurable (when practicable)</li>
          <li>Take into account applicable requirements</li>
          <li>Relevant to conformity of products and services</li>
          <li>Monitored, communicated, and updated as appropriate</li>
        </ul>
        <p className="text-sm text-gray-700 mt-3">
          <strong>Best Practice:</strong> Link objectives to identified risks (SS-6A) and opportunities (SS-6B) for systematic addressing of ISO 6.1 requirements.
        </p>
      </div>

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header"><h3 className="font-semibold text-gray-900">Delete Objective</h3></div>
            <div className="modal-body"><p className="text-sm text-gray-600">Are you sure you want to delete this objective and all its performance readings? This cannot be undone.</p></div>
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

export default Section6Objectives;
