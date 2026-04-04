import React, { useState, useEffect } from 'react';
import { getSWOT, createSWOT } from '../services/api';
import {
  ChartPieIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

function SWOT() {
  const { showError } = useToast();
  const [swotData, setSWotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const currentYear = new Date().getFullYear();

  const [formData, setFormData] = useState({
    year: currentYear,
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  });

  const [newItem, setNewItem] = useState({
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: ''
  });

  useEffect(() => {
    loadSWOT();
  }, []);

  const loadSWOT = async () => {
    try {
      const res = await getSWOT();
      if (res.data && res.data.length > 0) {
        const latest = res.data[0];
        setSWotData(latest);
        setFormData({
          year: latest.year,
          strengths: JSON.parse(latest.strengths || '[]'),
          weaknesses: JSON.parse(latest.weaknesses || '[]'),
          opportunities: JSON.parse(latest.opportunities || '[]'),
          threats: JSON.parse(latest.threats || '[]')
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load SWOT analysis');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = (category) => {
    if (newItem[category].trim()) {
      setFormData({
        ...formData,
        [category]: [...formData[category], newItem[category].trim()]
      });
      setNewItem({ ...newItem, [category]: '' });
    }
  };

  const handleRemoveItem = (category, index) => {
    setFormData({
      ...formData,
      [category]: formData[category].filter((_, i) => i !== index)
    });
  };

  const handleSave = async () => {
    try {
      const dataToSave = {
        year: formData.year,
        strengths: JSON.stringify(formData.strengths),
        weaknesses: JSON.stringify(formData.weaknesses),
        opportunities: JSON.stringify(formData.opportunities),
        threats: JSON.stringify(formData.threats)
      };
      await createSWOT(dataToSave);
      setEditMode(false);
      loadSWOT();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save SWOT analysis');
    }
  };

  const categories = [
    { key: 'strengths', label: 'Strengths', color: 'green', icon: '💪' },
    { key: 'weaknesses', label: 'Weaknesses', color: 'red', icon: '⚠️' },
    { key: 'opportunities', label: 'Opportunities', color: 'blue', icon: '🎯' },
    { key: 'threats', label: 'Threats', color: 'yellow', icon: '⚡' }
  ];

  if (loading) {
    return <div className="text-center py-12">Loading SWOT analysis...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SWOT Analysis</h1>
          <p className="text-gray-600 mt-1">Section 4: Context of the Organisation - Strategic Analysis</p>
        </div>
        <div className="flex gap-2">
          {editMode ? (
            <>
              <button onClick={handleSave} className="btn btn-primary">
                Save Changes
              </button>
              <button onClick={() => setEditMode(false)} className="btn btn-secondary">
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setEditMode(true)} className="btn btn-primary">
              {swotData ? 'Edit Analysis' : 'Create Analysis'}
            </button>
          )}
        </div>
      </div>

      {/* Year Selector */}
      {editMode && (
        <div className="card mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Analysis Year
          </label>
          <input
            type="number"
            className="input w-32"
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
            min="2020"
            max="2030"
          />
        </div>
      )}

      {/* SWOT Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => (
          <div key={category.key} className={`card bg-${category.color}-50 border-2 border-${category.color}-200`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold text-${category.color}-900 flex items-center gap-2`}>
                <span>{category.icon}</span>
                {category.label}
              </h2>
              <span className={`badge badge-${category.color}`}>
                {formData[category.key].length} items
              </span>
            </div>

            {/* Items List */}
            <div className="space-y-2 mb-4">
              {formData[category.key].length === 0 ? (
                <p className="text-gray-500 text-sm italic">No items added yet</p>
              ) : (
                formData[category.key].map((item, index) => (
                  <div key={index} className="flex items-start gap-2 bg-white p-3 rounded-lg">
                    <span className="text-gray-700 flex-1">{item}</span>
                    {editMode && (
                      <button
                        onClick={() => handleRemoveItem(category.key, index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Add New Item */}
            {editMode && (
              <div className="border-t pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="input flex-1"
                    placeholder={`Add ${category.label.toLowerCase()}...`}
                    value={newItem[category.key]}
                    onChange={(e) => setNewItem({ ...newItem, [category.key]: e.target.value })}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddItem(category.key);
                      }
                    }}
                  />
                  <button
                    onClick={() => handleAddItem(category.key)}
                    className="btn btn-primary"
                  >
                    <PlusIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Strategic Insights */}
      {!editMode && swotData && (
        <div className="card mt-6">
          <div className="flex items-center gap-2 mb-4">
            <ChartPieIcon className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-bold">Strategic Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="font-semibold text-green-900 mb-2">S-O Strategy (Aggressive)</p>
              <p className="text-gray-700">Use strengths to capitalize on opportunities</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="font-semibold text-red-900 mb-2">W-O Strategy (Reorientation)</p>
              <p className="text-gray-700">Overcome weaknesses by taking advantage of opportunities</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="font-semibold text-blue-900 mb-2">S-T Strategy (Diversification)</p>
              <p className="text-gray-700">Use strengths to avoid threats</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="font-semibold text-yellow-900 mb-2">W-T Strategy (Defensive)</p>
              <p className="text-gray-700">Minimize weaknesses and avoid threats</p>
            </div>
          </div>
        </div>
      )}

      {/* ISO Reference */}
      <div className="card mt-6 bg-blue-50">
        <p className="text-sm text-blue-900">
          <strong>ISO 9001:2015 Reference:</strong> Clause 4.1 - Understanding the organization and its context
        </p>
        <p className="text-sm text-gray-700 mt-2">
          SWOT analysis helps identify internal and external issues relevant to the QMS strategic direction.
        </p>
      </div>
    </div>
  );
}

export default SWOT;
