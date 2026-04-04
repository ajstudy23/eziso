import React, { useState, useEffect } from 'react';
import { getOpportunities, createOpportunity } from '../services/api';
import { useToast } from '../contexts/ToastContext';

function Opportunities() {
  const { showError, showSuccess } = useToast();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOpportunity, setNewOpportunity] = useState({
    opportunity_description: '',
    category: 'market',
    probability: 'medium',
    impact: 'medium',
    strategy: '',
    owner_id: '',
    target_date: '',
    status: 'identified'
  });

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      const res = await getOpportunities();
      setOpportunities(res.data);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createOpportunity(newOpportunity);
      showSuccess('Opportunity added successfully');
      setShowAddForm(false);
      setNewOpportunity({
        opportunity_description: '',
        category: 'market',
        probability: 'medium',
        impact: 'medium',
        strategy: '',
        owner_id: '',
        target_date: '',
        status: 'identified'
      });
      loadOpportunities();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to create opportunity');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'achieved': return 'badge-green';
      case 'in_progress': return 'badge-blue';
      case 'identified': return 'badge-yellow';
      case 'abandoned': return 'badge-gray';
      default: return 'badge-gray';
    }
  };

  const getPriorityLevel = (probability, impact) => {
    const priorityScore = {
      high: 3,
      medium: 2,
      low: 1
    };

    const score = priorityScore[probability] * priorityScore[impact];
    if (score >= 6) return { level: 'High', color: 'badge-green' };
    if (score >= 4) return { level: 'Medium', color: 'badge-blue' };
    return { level: 'Low', color: 'badge-gray' };
  };

  if (loading) {
    return <div className="text-center py-12">Loading opportunities...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Opportunity Register</h1>
          <p className="text-gray-600 mt-1">Section 6: Planning - Strategic Opportunities</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary"
        >
          Add Opportunity
        </button>
      </div>

      {showAddForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold mb-4">Add New Opportunity</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Opportunity Description *
                </label>
                <textarea
                  required
                  className="input"
                  rows="3"
                  placeholder="Describe the business opportunity..."
                  value={newOpportunity.opportunity_description}
                  onChange={(e) => setNewOpportunity({...newOpportunity, opportunity_description: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  className="input"
                  value={newOpportunity.category}
                  onChange={(e) => setNewOpportunity({...newOpportunity, category: e.target.value})}
                >
                  <option value="market">Market Expansion</option>
                  <option value="product">Product Development</option>
                  <option value="process">Process Improvement</option>
                  <option value="technology">Technology</option>
                  <option value="partnership">Partnership</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Probability
                </label>
                <select
                  className="input"
                  value={newOpportunity.probability}
                  onChange={(e) => setNewOpportunity({...newOpportunity, probability: e.target.value})}
                >
                  <option value="high">High (Likely to occur)</option>
                  <option value="medium">Medium (May occur)</option>
                  <option value="low">Low (Unlikely)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Impact
                </label>
                <select
                  className="input"
                  value={newOpportunity.impact}
                  onChange={(e) => setNewOpportunity({...newOpportunity, impact: e.target.value})}
                >
                  <option value="high">High (Significant benefit)</option>
                  <option value="medium">Medium (Moderate benefit)</option>
                  <option value="low">Low (Minor benefit)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  className="input"
                  value={newOpportunity.target_date}
                  onChange={(e) => setNewOpportunity({...newOpportunity, target_date: e.target.value})}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Strategy / Action Plan
                </label>
                <textarea
                  className="input"
                  rows="3"
                  placeholder="How will we pursue this opportunity?"
                  value={newOpportunity.strategy}
                  onChange={(e) => setNewOpportunity({...newOpportunity, strategy: e.target.value})}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">
                Add Opportunity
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

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Opportunity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Probability</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Impact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {opportunities.map((opp) => {
                const priority = getPriorityLevel(opp.probability, opp.impact);
                return (
                  <tr key={opp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{opp.opportunity_description}</div>
                      {opp.strategy && (
                        <div className="text-xs text-gray-500 mt-1">Strategy: {opp.strategy}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="badge badge-gray">{opp.category}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {opp.probability}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {opp.impact}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${priority.color}`}>
                        {priority.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {opp.owner_name || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusColor(opp.status)}`}>
                        {(opp.status || '').replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Opportunities;
