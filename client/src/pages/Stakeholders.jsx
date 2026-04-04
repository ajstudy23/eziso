import React, { useState, useEffect } from 'react';
import { getInterestedParties } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  UserGroupIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

function Stakeholders() {
  const { showError } = useToast();
  const [stakeholders, setStakeholders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    party_name: '',
    party_type: 'customer',
    needs: '',
    expectations: '',
    requirements: '',
    communication_method: ''
  });

  useEffect(() => {
    loadStakeholders();
  }, []);

  const loadStakeholders = async () => {
    try {
      const res = await getInterestedParties();
      setStakeholders(res.data || []);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load stakeholders');
    } finally {
      setLoading(false);
    }
  };

  const stakeholderTypes = [
    { value: 'customer', label: 'Customer', color: 'blue', icon: '👤' },
    { value: 'supplier', label: 'Supplier', color: 'green', icon: '🏭' },
    { value: 'employee', label: 'Employee', color: 'purple', icon: '👨‍💼' },
    { value: 'regulator', label: 'Regulatory Body', color: 'red', icon: '⚖️' },
    { value: 'shareholder', label: 'Shareholder', color: 'yellow', icon: '💼' },
    { value: 'community', label: 'Community', color: 'teal', icon: '🏘️' },
    { value: 'partner', label: 'Business Partner', color: 'indigo', icon: '🤝' },
    { value: 'other', label: 'Other', color: 'gray', icon: '📋' }
  ];

  const getTypeDetails = (type) => {
    return stakeholderTypes.find(t => t.value === type) || stakeholderTypes[stakeholderTypes.length - 1];
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // API call would go here
    console.log('Save stakeholder:', formData);
    setShowAddForm(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      party_name: '',
      party_type: 'customer',
      needs: '',
      expectations: '',
      requirements: '',
      communication_method: ''
    });
    setEditingId(null);
  };

  if (loading) {
    return <div className="text-center py-12">Loading stakeholders...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Interested Parties & Stakeholders</h1>
          <p className="text-gray-600 mt-1">Section 4: Context of the Organisation - Stakeholder Analysis</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Stakeholder
        </button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">
            {editingId ? 'Edit Stakeholder' : 'Add New Stakeholder'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stakeholder Name *
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g., ABC Manufacturing Ltd"
                  value={formData.party_name}
                  onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stakeholder Type *
                </label>
                <select
                  className="input"
                  required
                  value={formData.party_type}
                  onChange={(e) => setFormData({ ...formData, party_type: e.target.value })}
                >
                  {stakeholderTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Needs
                </label>
                <textarea
                  className="input"
                  rows="2"
                  placeholder="What does this stakeholder need from our QMS?"
                  value={formData.needs}
                  onChange={(e) => setFormData({ ...formData, needs: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expectations
                </label>
                <textarea
                  className="input"
                  rows="2"
                  placeholder="What does this stakeholder expect from us?"
                  value={formData.expectations}
                  onChange={(e) => setFormData({ ...formData, expectations: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Requirements
                </label>
                <textarea
                  className="input"
                  rows="2"
                  placeholder="Specific requirements or standards they mandate"
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Communication Method
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Monthly reports, Quarterly reviews, Email updates"
                  value={formData.communication_method}
                  onChange={(e) => setFormData({ ...formData, communication_method: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Stakeholder' : 'Add Stakeholder'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  resetForm();
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-6">
        {stakeholderTypes.map(type => {
          const count = stakeholders.filter(s => s.party_type === type.value).length;
          return (
            <div key={type.value} className={`card bg-${type.color}-50`}>
              <div className="text-center">
                <div className="text-2xl mb-1">{type.icon}</div>
                <div className={`text-2xl font-bold text-${type.color}-600`}>{count}</div>
                <div className="text-xs text-gray-600">{type.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stakeholders Table */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">
          Stakeholder Register ({stakeholders.length} parties)
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Needs</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expectations</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Communication</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stakeholders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    <UserGroupIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>No stakeholders registered yet</p>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="btn btn-primary mt-4"
                    >
                      Add First Stakeholder
                    </button>
                  </td>
                </tr>
              ) : (
                stakeholders.map((stakeholder) => {
                  const typeDetails = getTypeDetails(stakeholder.party_type);
                  return (
                    <tr key={stakeholder.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge badge-${typeDetails.color}`}>
                          {typeDetails.icon} {typeDetails.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {stakeholder.party_name}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700 max-w-xs truncate">
                          {stakeholder.needs || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700 max-w-xs truncate">
                          {stakeholder.expectations || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">
                          {stakeholder.communication_method || 'Not specified'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button className="text-primary-600 hover:text-primary-900 mr-3">
                          <PencilIcon className="w-5 h-5" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ISO Reference */}
      <div className="card mt-6 bg-blue-50">
        <p className="text-sm text-blue-900">
          <strong>ISO 9001:2015 Reference:</strong> Clause 4.2 - Understanding the needs and expectations of interested parties
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Organizations must determine relevant interested parties and their requirements relevant to the QMS.
        </p>
      </div>
    </div>
  );
}

export default Stakeholders;
