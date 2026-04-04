import React, { useState, useEffect } from 'react';
import { getObjectives, createObjective } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  ChartBarIcon,
  PlusIcon,
  LinkIcon
} from '@heroicons/react/24/outline';

function Objectives() {
  const { showError, showSuccess } = useToast();
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newObjective, setNewObjective] = useState({
    linked_to_type: '',
    linked_to_id: null,
    objective_description: '',
    target: '',
    deadline: '',
    owner_id: null,
    progress: 0,
    status: 'active'
  });

  useEffect(() => {
    loadObjectives();
  }, []);

  const loadObjectives = async () => {
    try {
      const res = await getObjectives();
      setObjectives(res.data || []);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load objectives');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createObjective(newObjective);
      showSuccess('Objective added successfully');
      setShowAddForm(false);
      setNewObjective({
        linked_to_type: '',
        linked_to_id: null,
        objective_description: '',
        target: '',
        deadline: '',
        owner_id: null,
        progress: 0,
        status: 'active'
      });
      loadObjectives();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to create objective');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'achieved': return 'badge-green';
      case 'active': return 'badge-blue';
      case 'at_risk': return 'badge-yellow';
      case 'overdue': return 'badge-red';
      case 'cancelled': return 'badge-gray';
      default: return 'badge-gray';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return <div className="text-center py-12">Loading objectives...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quality Objectives</h1>
          <p className="text-gray-600 mt-1">Section 6: Planning - Quality Objectives and Plans</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Objective
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-blue-50">
          <div className="text-sm text-gray-600">Active Objectives</div>
          <div className="text-2xl font-bold text-blue-600">
            {objectives.filter(o => o.status === 'active').length}
          </div>
        </div>
        <div className="card bg-green-50">
          <div className="text-sm text-gray-600">Achieved</div>
          <div className="text-2xl font-bold text-green-600">
            {objectives.filter(o => o.status === 'achieved').length}
          </div>
        </div>
        <div className="card bg-yellow-50">
          <div className="text-sm text-gray-600">At Risk</div>
          <div className="text-2xl font-bold text-yellow-600">
            {objectives.filter(o => o.status === 'at_risk').length}
          </div>
        </div>
        <div className="card bg-purple-50">
          <div className="text-sm text-gray-600">Avg. Progress</div>
          <div className="text-2xl font-bold text-purple-600">
            {objectives.length > 0
              ? Math.round(objectives.reduce((sum, o) => sum + o.progress, 0) / objectives.length)
              : 0}%
          </div>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Add New Objective</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Objective Description *
                </label>
                <textarea
                  className="input"
                  rows="3"
                  required
                  placeholder="e.g., Improve on-time delivery to 95% by Q4 2025"
                  value={newObjective.objective_description}
                  onChange={(e) => setNewObjective({ ...newObjective, objective_description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link to Risk/Opportunity
                </label>
                <select
                  className="input"
                  value={newObjective.linked_to_type}
                  onChange={(e) => setNewObjective({ ...newObjective, linked_to_type: e.target.value })}
                >
                  <option value="">Not linked</option>
                  <option value="risk">Risk</option>
                  <option value="opportunity">Opportunity</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target / KPI
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., 95% on-time delivery"
                  value={newObjective.target}
                  onChange={(e) => setNewObjective({ ...newObjective, target: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  className="input"
                  value={newObjective.deadline}
                  onChange={(e) => setNewObjective({ ...newObjective, deadline: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Initial Progress (%)
                </label>
                <input
                  type="number"
                  className="input"
                  min="0"
                  max="100"
                  value={newObjective.progress}
                  onChange={(e) => setNewObjective({ ...newObjective, progress: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">
                Add Objective
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Objectives List */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">
          Objectives List ({objectives.length} objectives)
        </h2>
        <div className="space-y-4">
          {objectives.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ChartBarIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No objectives defined yet</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="btn btn-primary mt-4"
              >
                Add First Objective
              </button>
            </div>
          ) : (
            objectives.map((objective) => (
              <div key={objective.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {objective.objective_description}
                      </h3>
                      {objective.linked_to_type && (
                        <span className="badge badge-purple text-xs">
                          <LinkIcon className="w-3 h-3 mr-1" />
                          Linked to {objective.linked_to_type}
                        </span>
                      )}
                    </div>
                    {objective.target && (
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Target:</strong> {objective.target}
                      </p>
                    )}
                  </div>
                  <span className={`badge ${getStatusColor(objective.status)}`}>
                    {(objective.status || '').replace('_', ' ')}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span className="font-semibold">{objective.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${getProgressColor(objective.progress)} h-2 rounded-full transition-all`}
                      style={{ width: `${objective.progress}%` }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center gap-4">
                    {objective.deadline && (
                      <span>Deadline: {new Date(objective.deadline).toLocaleDateString()}</span>
                    )}
                    {objective.owner_name && (
                      <span>Owner: {objective.owner_name}</span>
                    )}
                  </div>
                  <button className="text-primary-600 hover:text-primary-800">
                    Update Progress
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ISO Reference */}
      <div className="card mt-6 bg-blue-50">
        <p className="text-sm text-blue-900">
          <strong>ISO 9001:2015 Reference:</strong> Clause 6.2 - Quality objectives and planning to achieve them
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Quality objectives must be measurable, monitored, communicated, and updated as appropriate.
        </p>
      </div>
    </div>
  );
}

export default Objectives;
