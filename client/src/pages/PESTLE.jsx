import React, { useState, useEffect } from 'react';
import { getPESTLE } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  GlobeAltIcon,
  BanknotesIcon,
  UsersIcon,
  ComputerDesktopIcon,
  ScaleIcon,
  BeakerIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

function PESTLE() {
  const { showError } = useToast();
  const [pestleData, setPestleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const currentYear = new Date().getFullYear();

  const [formData, setFormData] = useState({
    year: currentYear,
    political: [],
    economic: [],
    social: [],
    technological: [],
    legal: [],
    environmental: []
  });

  const [newItem, setNewItem] = useState({
    political: '',
    economic: '',
    social: '',
    technological: '',
    legal: '',
    environmental: ''
  });

  useEffect(() => {
    loadPESTLE();
  }, []);

  const loadPESTLE = async () => {
    try {
      const res = await getPESTLE();
      if (res.data && res.data.length > 0) {
        const latest = res.data[0];
        setPestleData(latest);
        setFormData({
          year: latest.year,
          political: JSON.parse(latest.political || '[]'),
          economic: JSON.parse(latest.economic || '[]'),
          social: JSON.parse(latest.social || '[]'),
          technological: JSON.parse(latest.technological || '[]'),
          legal: JSON.parse(latest.legal || '[]'),
          environmental: JSON.parse(latest.environmental || '[]')
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load PESTLE analysis');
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

  const categories = [
    { key: 'political', label: 'Political', color: 'purple', icon: GlobeAltIcon, desc: 'Government policies, stability, regulations' },
    { key: 'economic', label: 'Economic', color: 'green', icon: BanknotesIcon, desc: 'Economic growth, inflation, exchange rates' },
    { key: 'social', label: 'Social', color: 'blue', icon: UsersIcon, desc: 'Demographics, culture, lifestyle changes' },
    { key: 'technological', label: 'Technological', color: 'indigo', icon: ComputerDesktopIcon, desc: 'Innovation, automation, R&D' },
    { key: 'legal', label: 'Legal', color: 'red', icon: ScaleIcon, desc: 'Laws, regulations, compliance requirements' },
    { key: 'environmental', label: 'Environmental', color: 'teal', icon: BeakerIcon, desc: 'Climate, sustainability, waste management' }
  ];

  if (loading) {
    return <div className="text-center py-12">Loading PESTLE analysis...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">PESTLE Analysis</h1>
          <p className="text-gray-600 mt-1">Section 4: Context of the Organisation - External Factors Analysis</p>
        </div>
        <div className="flex gap-2">
          {editMode ? (
            <>
              <button className="btn btn-primary">
                Save Changes
              </button>
              <button onClick={() => setEditMode(false)} className="btn btn-secondary">
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setEditMode(true)} className="btn btn-primary">
              {pestleData ? 'Edit Analysis' : 'Create Analysis'}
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

      {/* PESTLE Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <div key={category.key} className={`card bg-${category.color}-50 border-2 border-${category.color}-200`}>
              <div className="flex items-center gap-3 mb-3">
                <Icon className={`w-8 h-8 text-${category.color}-600`} />
                <div className="flex-1">
                  <h2 className={`text-lg font-bold text-${category.color}-900`}>
                    {category.label}
                  </h2>
                  <p className="text-xs text-gray-600">{category.desc}</p>
                </div>
                <span className={`badge badge-${category.color}`}>
                  {formData[category.key].length}
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                {formData[category.key].length === 0 ? (
                  <p className="text-gray-500 text-sm italic">No factors identified</p>
                ) : (
                  formData[category.key].map((item, index) => (
                    <div key={index} className="flex items-start gap-2 bg-white p-2 rounded text-sm">
                      <span className="text-gray-700 flex-1">{item}</span>
                      {editMode && (
                        <button
                          onClick={() => handleRemoveItem(category.key, index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Add New Item */}
              {editMode && (
                <div className="border-t pt-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="input flex-1 text-sm"
                      placeholder={`Add ${category.label.toLowerCase()} factor...`}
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
                      className="btn btn-primary p-2"
                    >
                      <PlusIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Statistics */}
      {!editMode && pestleData && (
        <div className="card mt-6">
          <h2 className="text-xl font-bold mb-4">Analysis Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {categories.map((category) => (
              <div key={category.key} className="text-center">
                <div className={`text-3xl font-bold text-${category.color}-600`}>
                  {formData[category.key].length}
                </div>
                <div className="text-sm text-gray-600">{category.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ISO Reference */}
      <div className="card mt-6 bg-blue-50">
        <p className="text-sm text-blue-900">
          <strong>ISO 9001:2015 Reference:</strong> Clause 4.1 - Understanding the organization and its context
        </p>
        <p className="text-sm text-gray-700 mt-2">
          PESTLE analysis identifies external macro-environmental factors that may affect the QMS and strategic direction.
        </p>
      </div>
    </div>
  );
}

export default PESTLE;
