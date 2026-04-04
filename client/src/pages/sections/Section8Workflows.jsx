import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  getWorkflows,
  getWorkflowSteps,
  createWorkflow,
  updateWorkflow,
  createWorkflowStep,
  updateWorkflowStep,
  deleteWorkflowStep,
} from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  Cog6ToothIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_workflows_guide_v1';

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
      label: 'What are Workflows?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            A <strong>Workflow</strong> is a documented sequence of steps for producing a product or delivering a service. Under ISO 9001:2015 §8.5, your organisation must plan and carry out production under <em>controlled conditions</em>.
          </p>
          <p>Workflows provide that control by defining:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>The order of operations (step sequence)</li>
            <li>Which steps require quality inspection</li>
            <li>Instructions and acceptance criteria per step</li>
          </ul>
          <p>Products and Orders are then linked to a Workflow so every production run follows the same controlled process.</p>
        </div>
      ),
    },
    {
      label: 'How to Build a Workflow',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Recommended approach:</p>
          <ol className="list-decimal list-inside space-y-1.5 ml-2">
            <li>Click <strong>Create Workflow</strong> and give it a descriptive name (e.g., "Standard PCB Assembly")</li>
            <li>Set status to <strong>Draft</strong> while building — change to Active when ready for production</li>
            <li>Expand the workflow and click <strong>Add Step</strong> for each stage</li>
            <li>Number steps in order (1, 2, 3…) — use gaps (10, 20, 30) if you may insert steps later</li>
            <li>Tick <strong>Requires Inspection</strong> on any step where a quality check must be recorded</li>
            <li>Link your Products to this Workflow so Orders trigger the correct process</li>
          </ol>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.5):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Evidence that production processes are <strong>defined and documented</strong></li>
            <li>Workflows show <strong>acceptance criteria</strong> and inspection points</li>
            <li>Active workflows are used — auditors may ask to see a completed order traceable to a workflow</li>
            <li>Status of <strong>Draft</strong> workflows should not be in use for live production</li>
            <li>Steps marked "Requires Inspection" should have corresponding Inspection Records</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Keep workflow names consistent with any work instructions or SOPs stored in the Documents section.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Production Workflows</span>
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

const INITIAL_WORKFLOW_FORM = {
  name: '',
  description: '',
  status: 'draft',
};

const INITIAL_STEP_FORM = {
  step_name: '',
  step_order: '',
  description: '',
  requires_inspection: false,
};

function Section8Workflows() {
  const { showError, showSuccess } = useToast();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedWorkflow, setExpandedWorkflow] = useState(null);
  const [steps, setSteps] = useState({});
  const [loadingSteps, setLoadingSteps] = useState(null);

  // Delete confirm state
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { workflowId, stepId, stepName }
  const [deleting, setDeleting] = useState(false);

  // Workflow form state
  const [showWorkflowForm, setShowWorkflowForm] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  const [workflowFormData, setWorkflowFormData] = useState(INITIAL_WORKFLOW_FORM);
  const [savingWorkflow, setSavingWorkflow] = useState(false);
  const [workflowFieldErrors, setWorkflowFieldErrors] = useState({});

  // Step form state
  const [showStepForm, setShowStepForm] = useState(null); // workflow id or null
  const [editingStep, setEditingStep] = useState(null);
  const [stepFormData, setStepFormData] = useState(INITIAL_STEP_FORM);
  const [savingStep, setSavingStep] = useState(false);
  const [stepFieldErrors, setStepFieldErrors] = useState({});

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const response = await getWorkflows();
      setWorkflows(response.data);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load workflows');
    } finally {
      setLoading(false);
    }
  };

  const toggleSteps = async (workflowId) => {
    if (expandedWorkflow === workflowId) {
      setExpandedWorkflow(null);
      setShowStepForm(null);
      setEditingStep(null);
      return;
    }

    setExpandedWorkflow(workflowId);

    if (!steps[workflowId]) {
      setLoadingSteps(workflowId);
      try {
        const response = await getWorkflowSteps(workflowId);
        setSteps((prev) => ({ ...prev, [workflowId]: response.data }));
      } catch (error) {
        showError(error.response?.data?.error?.message || error.message || 'Failed to load workflow steps');
      } finally {
        setLoadingSteps(null);
      }
    }
  };

  // Workflow CRUD handlers
  const handleWorkflowSubmit = async (e) => {
    e.preventDefault();
    const wfErrors = {};
    const e1 = validateField('workflow_name', workflowFormData.name);
    if (e1) wfErrors.workflow_name = e1;
    if (Object.keys(wfErrors).length > 0) {
      setWorkflowFieldErrors(wfErrors);
      return;
    }
    setSavingWorkflow(true);
    try {
      if (editingWorkflow) {
        const response = await updateWorkflow(editingWorkflow.id, workflowFormData);
        setWorkflows((prev) =>
          prev.map((w) => (w.id === editingWorkflow.id ? response.data : w))
        );
      } else {
        const response = await createWorkflow(workflowFormData);
        setWorkflows((prev) => [...prev, response.data]);
      }
      showSuccess(editingWorkflow ? 'Workflow updated successfully' : 'Workflow created successfully');
      handleWorkflowCancel();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save workflow');
    } finally {
      setSavingWorkflow(false);
    }
  };

  const handleEditWorkflow = (workflow) => {
    setEditingWorkflow(workflow);
    setWorkflowFormData({
      name: workflow.name || '',
      description: workflow.description || '',
      status: workflow.status || 'draft',
    });
    setShowWorkflowForm(true);
  };

  const handleWorkflowCancel = () => {
    setShowWorkflowForm(false);
    setEditingWorkflow(null);
    setWorkflowFormData(INITIAL_WORKFLOW_FORM);
    setWorkflowFieldErrors({});
  };

  // Step CRUD handlers
  const handleStepSubmit = async (e, workflowId) => {
    e.preventDefault();
    const sErrors = {};
    const se1 = validateField('step_name', stepFormData.step_name);
    if (se1) sErrors.step_name = se1;
    if (Object.keys(sErrors).length > 0) {
      setStepFieldErrors(sErrors);
      return;
    }
    setSavingStep(true);
    try {
      const stepData = {
        ...stepFormData,
        step_order: parseInt(stepFormData.step_order, 10),
      };
      if (editingStep) {
        const response = await updateWorkflowStep(workflowId, editingStep.id, stepData);
        setSteps((prev) => ({
          ...prev,
          [workflowId]: prev[workflowId].map((s) =>
            s.id === editingStep.id ? response.data : s
          ),
        }));
      } else {
        const response = await createWorkflowStep(workflowId, stepData);
        setSteps((prev) => ({
          ...prev,
          [workflowId]: [...(prev[workflowId] || []), response.data],
        }));
      }
      showSuccess(editingStep ? 'Step updated successfully' : 'Step added successfully');
      handleStepCancel();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save step');
    } finally {
      setSavingStep(false);
    }
  };

  const handleEditStep = (workflowId, step) => {
    setEditingStep(step);
    setStepFormData({
      step_name: step.step_name || step.name || '',
      step_order: step.step_order ?? step.order ?? '',
      description: step.description || '',
      requires_inspection: step.requires_inspection || step.is_quality_check || false,
    });
    setShowStepForm(workflowId);
  };

  const handleDeleteStep = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteWorkflowStep(deleteConfirm.workflowId, deleteConfirm.stepId);
      showSuccess('Step deleted successfully');
      setSteps((prev) => ({
        ...prev,
        [deleteConfirm.workflowId]: prev[deleteConfirm.workflowId].filter((s) => s.id !== deleteConfirm.stepId),
      }));
      setDeleteConfirm(null);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to delete step');
    } finally {
      setDeleting(false);
    }
  };

  const handleStepCancel = () => {
    setShowStepForm(null);
    setEditingStep(null);
    setStepFormData(INITIAL_STEP_FORM);
    setStepFieldErrors({});
  };

  const getStatusBadge = (status) => {
    if (!status) return 'badge-gray';
    switch (status.toLowerCase()) {
      case 'active':
        return 'badge-green';
      case 'draft':
        return 'badge-yellow';
      case 'inactive':
      case 'archived':
        return 'badge-gray';
      default:
        return 'badge-blue';
    }
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Production Workflows"
        description="Define and manage production workflows and processes"
        isoClause="8.5"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Workflows' },
        ]}
      >
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-72" />
          <div className="space-y-3 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Production Workflows"
      description="Define and manage production workflows and processes"
      isoClause="8.5"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Workflows' },
      ]}
    >
      <GettingStartedGuide />

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workflow Register</h2>
          <p className="text-sm text-gray-600 mt-1">
            Production and service provision workflows with defined steps
          </p>
        </div>
        {!showWorkflowForm && (
          <button onClick={() => setShowWorkflowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Create Workflow
          </button>
        )}
      </div>

      {/* Create/Edit Workflow Form */}
      {showWorkflowForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">
              {editingWorkflow ? 'Edit Workflow' : 'Create Workflow'}
            </h3>
            <button onClick={handleWorkflowCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleWorkflowSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workflow Name *
                  <InfoTooltip text="A clear, descriptive name for the process (e.g., 'Standard PCB Assembly' or 'Service Delivery v2'). Used when linking Products and Orders." />
                </label>
                <input
                  type="text"
                  className={`input ${workflowFieldErrors.workflow_name ? 'border-red-500' : ''}`}
                  value={workflowFormData.name}
                  onChange={(e) => {
                    if (workflowFieldErrors.workflow_name) setWorkflowFieldErrors((prev) => ({ ...prev, workflow_name: null }));
                    setWorkflowFormData({ ...workflowFormData, name: e.target.value });
                  }}
                  onBlur={(e) => {
                    const error = validateField('workflow_name', e.target.value);
                    setWorkflowFieldErrors((prev) => ({ ...prev, workflow_name: error }));
                  }}
                  required
                  minLength={2}
                  maxLength={200}
                  placeholder="e.g., Standard Manufacturing Process"
                />
                {workflowFieldErrors.workflow_name && <p className="text-red-600 text-xs mt-1">{workflowFieldErrors.workflow_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Draft = under development, not for live production. Active = approved for use. Inactive/Archived = no longer in use." />
                </label>
                <select
                  className="input"
                  value={workflowFormData.status}
                  onChange={(e) =>
                    setWorkflowFormData({ ...workflowFormData, status: e.target.value })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
                <InfoTooltip text="Briefly describe what this workflow produces or delivers. Helps auditors understand the scope of the controlled process." />
              </label>
              <textarea
                className="input"
                rows={3}
                value={workflowFormData.description}
                onChange={(e) =>
                  setWorkflowFormData({ ...workflowFormData, description: e.target.value })
                }
                maxLength={2000}
                placeholder="Describe this workflow"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <button type="submit" className="btn btn-primary" disabled={savingWorkflow}>
                {savingWorkflow
                  ? 'Saving...'
                  : editingWorkflow
                  ? 'Update Workflow'
                  : 'Create Workflow'}
              </button>
              <button type="button" onClick={handleWorkflowCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {workflows.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Cog6ToothIcon className="w-8 h-8 text-gray-400" />
          </div>
          <p className="empty-state-title">No workflows defined yet</p>
          <p className="empty-state-text">
            Workflows define the step-by-step processes for your production and service delivery. Create your first workflow to get started.
          </p>
          <button onClick={() => setShowWorkflowForm(true)} className="btn btn-primary mt-4">
            <PlusIcon className="w-4 h-4 mr-2" />
            Create First Workflow
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Steps
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {workflows.map((workflow) => (
                <React.Fragment key={workflow.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-900">
                        {workflow.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {workflow.description || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {workflow.steps_count ?? workflow.step_count ?? '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`badge ${getStatusBadge(workflow.status)}`}
                      >
                        {workflow.status || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditWorkflow(workflow)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit workflow"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => toggleSteps(workflow.id)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm"
                        >
                          {expandedWorkflow === workflow.id ? (
                            <>
                              <ChevronUpIcon className="w-4 h-4" />
                              Hide Steps
                            </>
                          ) : (
                            <>
                              <ChevronDownIcon className="w-4 h-4" />
                              View Steps
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedWorkflow === workflow.id && (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 bg-gray-50">
                        {loadingSteps === workflow.id ? (
                          <div className="animate-pulse space-y-2 py-2">
                            {[1, 2].map((i) => (
                              <div key={i} className="h-10 bg-gray-200 rounded" />
                            ))}
                          </div>
                        ) : (
                          <div>
                            <div className="flex justify-between items-center mb-3">
                              <h4 className="font-semibold text-sm text-gray-700">
                                Workflow Steps
                              </h4>
                              {showStepForm !== workflow.id && (
                                <button
                                  onClick={() => setShowStepForm(workflow.id)}
                                  className="btn btn-primary text-sm py-1 px-3"
                                >
                                  <PlusIcon className="w-4 h-4 mr-1" />
                                  Add Step
                                </button>
                              )}
                            </div>

                            {/* Add/Edit Step Form */}
                            {showStepForm === workflow.id && (
                              <div className="bg-white rounded-lg p-4 border border-gray-200 mb-3">
                                <div className="flex justify-between items-center mb-3">
                                  <h5 className="font-medium text-sm text-gray-700">
                                    {editingStep ? 'Edit Step' : 'Add Step'}
                                  </h5>
                                  <button
                                    onClick={handleStepCancel}
                                    className="text-gray-400 hover:text-gray-600"
                                  >
                                    <XMarkIcon className="w-5 h-5" />
                                  </button>
                                </div>
                                <form
                                  onSubmit={(e) => handleStepSubmit(e, workflow.id)}
                                  className="space-y-3"
                                >
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Step Name *
                                        <InfoTooltip text="Name of the operation or task (e.g., 'Raw Material Inspection', 'Final Assembly', 'Packaging')." />
                                      </label>
                                      <input
                                        type="text"
                                        className={`input text-sm ${stepFieldErrors.step_name ? 'border-red-500' : ''}`}
                                        value={stepFormData.step_name}
                                        onChange={(e) => {
                                          if (stepFieldErrors.step_name) setStepFieldErrors((prev) => ({ ...prev, step_name: null }));
                                          setStepFormData({
                                            ...stepFormData,
                                            step_name: e.target.value,
                                          });
                                        }}
                                        onBlur={(e) => {
                                          const error = validateField('step_name', e.target.value);
                                          setStepFieldErrors((prev) => ({ ...prev, step_name: error }));
                                        }}
                                        required
                                        minLength={2}
                                        maxLength={200}
                                        placeholder="e.g., Material Inspection"
                                      />
                                      {stepFieldErrors.step_name && <p className="text-red-600 text-xs mt-1">{stepFieldErrors.step_name}</p>}
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Step Order *
                                        <InfoTooltip text="The sequence number for this step. Use increments of 10 (10, 20, 30…) to allow inserting steps later without renumbering." />
                                      </label>
                                      <input
                                        type="number"
                                        className="input text-sm"
                                        value={stepFormData.step_order}
                                        onChange={(e) =>
                                          setStepFormData({
                                            ...stepFormData,
                                            step_order: e.target.value,
                                          })
                                        }
                                        required
                                        min="1"
                                        placeholder="1"
                                      />
                                    </div>
                                    <div className="flex items-end">
                                      <label className="flex items-center gap-2 text-sm text-gray-700 pb-2">
                                        <input
                                          type="checkbox"
                                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                          checked={stepFormData.requires_inspection}
                                          onChange={(e) =>
                                            setStepFormData({
                                              ...stepFormData,
                                              requires_inspection: e.target.checked,
                                            })
                                          }
                                        />
                                        Requires Inspection
                                        <InfoTooltip text="Tick if this step requires a quality check. An Inspection Record should be created and linked to this step for each production run." />
                                      </label>
                                    </div>
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                      Description
                                    </label>
                                    <textarea
                                      className="input text-sm"
                                      rows={2}
                                      value={stepFormData.description}
                                      onChange={(e) =>
                                        setStepFormData({
                                          ...stepFormData,
                                          description: e.target.value,
                                        })
                                      }
                                      maxLength={2000}
                                      placeholder="Step instructions or description"
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      type="submit"
                                      className="btn btn-primary text-sm py-1 px-3"
                                      disabled={savingStep}
                                    >
                                      {savingStep
                                        ? 'Saving...'
                                        : editingStep
                                        ? 'Update Step'
                                        : 'Add Step'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={handleStepCancel}
                                      className="btn btn-secondary text-sm py-1 px-3"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              </div>
                            )}

                            {steps[workflow.id] && steps[workflow.id].length > 0 ? (
                              <div className="space-y-2">
                                {steps[workflow.id]
                                  .sort(
                                    (a, b) =>
                                      (a.step_order ?? a.order ?? 0) -
                                      (b.step_order ?? b.order ?? 0)
                                  )
                                  .map((step, index) => (
                                    <div
                                      key={step.id || index}
                                      className="flex items-start gap-3 bg-white rounded-lg p-3 border border-gray-200"
                                    >
                                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
                                        {step.step_order ?? step.order ?? index + 1}
                                      </div>
                                      <div className="flex-1">
                                        <p className="font-medium text-gray-900">
                                          {step.step_name || step.name}
                                        </p>
                                        {(step.description || step.instructions) && (
                                          <p className="text-sm text-gray-600 mt-1">
                                            {step.description || step.instructions}
                                          </p>
                                        )}
                                        {step.responsible && (
                                          <p className="text-xs text-gray-500 mt-1">
                                            Responsible: {step.responsible}
                                          </p>
                                        )}
                                      </div>
                                      {(step.requires_inspection || step.is_quality_check) && (
                                        <span className="badge badge-yellow text-xs">
                                          QC Check
                                        </span>
                                      )}
                                      <div className="flex gap-1 flex-shrink-0">
                                        <button
                                          onClick={() => handleEditStep(workflow.id, step)}
                                          className="text-blue-600 hover:text-blue-800"
                                          title="Edit step"
                                        >
                                          <PencilIcon className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() =>
                                            setDeleteConfirm({ workflowId: workflow.id, stepId: step.id, stepName: step.step_name || step.name })
                                          }
                                          className="text-red-600 hover:text-red-800"
                                          title="Delete step"
                                        >
                                          <TrashIcon className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500 text-center py-4">
                                No steps defined for this workflow
                              </p>
                            )}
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
      )}

      {/* Delete Step Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Step?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                Are you sure you want to delete the step <strong>"{deleteConfirm.stepName}"</strong>? This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleDeleteStep} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Step'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section8Workflows;
