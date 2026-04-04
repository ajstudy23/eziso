import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  ShieldExclamationIcon,
  InformationCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { getSWOT, createSWOT } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section4_swot_guide_v1';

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
      <div className="h-6 w-40 bg-gray-200 rounded mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-gray-200 rounded-lg" />)}
      </div>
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
      label: 'What is SWOT?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            SWOT stands for <strong>Strengths, Weaknesses, Opportunities, Threats</strong>. ISO 9001:2015 Clause 4.1 requires you to identify internal and external issues that affect your QMS. SWOT is the structured tool for this.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Strengths', desc: 'Internal positive factors you control', color: 'bg-green-50 border-green-300 text-green-800' },
              { label: 'Weaknesses', desc: 'Internal areas that need improvement', color: 'bg-yellow-50 border-yellow-300 text-yellow-800' },
              { label: 'Opportunities', desc: 'External factors you can capitalise on', color: 'bg-blue-50 border-blue-300 text-blue-800' },
              { label: 'Threats', desc: 'External factors that could harm you', color: 'bg-red-50 border-red-300 text-red-800' },
            ].map(item => (
              <div key={item.label} className={`rounded-lg p-3 border ${item.color}`}>
                <p className="font-bold text-xs mb-1">{item.label}</p>
                <p className="text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500">Tip: Review your SWOT at least annually, ideally at your management review. ISO auditors will ask how you identified issues affecting your QMS.</p>
        </div>
      )
    },
    {
      label: 'Examples',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">Manufacturing industry examples to get you started:</p>
          <div className="space-y-2">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs font-bold text-green-800 mb-1">Strengths examples</p>
              <ul className="text-xs text-green-700 space-y-0.5 list-disc list-inside">
                <li>Experienced and stable workforce with specialist skills</li>
                <li>ISO 9001 certified — differentiates us from competitors</li>
                <li>Modern equipment with low downtime history</li>
                <li>Long-standing relationships with key customers</li>
              </ul>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-xs font-bold text-yellow-800 mb-1">Weaknesses examples</p>
              <ul className="text-xs text-yellow-700 space-y-0.5 list-disc list-inside">
                <li>Reliance on a small number of key customers</li>
                <li>Limited capacity during peak demand periods</li>
                <li>Manual processes that could be automated</li>
                <li>Staff training gaps in specific technical areas</li>
              </ul>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs font-bold text-blue-800 mb-1">Opportunities examples</p>
              <ul className="text-xs text-blue-700 space-y-0.5 list-disc list-inside">
                <li>Growing demand in target market sector</li>
                <li>New export markets opened by trade agreements</li>
                <li>Technology improvements reducing costs</li>
                <li>Competitor closures creating new customer opportunities</li>
              </ul>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-xs font-bold text-red-800 mb-1">Threats examples</p>
              <ul className="text-xs text-red-700 space-y-0.5 list-disc list-inside">
                <li>Rising raw material costs and supply chain disruptions</li>
                <li>New regulatory requirements increasing compliance burden</li>
                <li>Key staff retention risk</li>
                <li>Increased competition from lower-cost manufacturers</li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      label: 'Using the Results',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">Your SWOT analysis feeds directly into other parts of your QMS:</p>
          <div className="space-y-2">
            {[
              { from: 'Weaknesses + Threats', to: 'Risk Register (Section 6)', desc: 'Convert these into risks with likelihood and impact ratings' },
              { from: 'Opportunities', to: 'Opportunity Register (Section 6)', desc: 'Log opportunities to exploit and assign owners' },
              { from: 'Weaknesses', to: 'Quality Objectives (Section 6)', desc: 'Set measurable objectives to address your weaknesses' },
              { from: 'All items (High impact)', to: 'Management Review (Section 9)', desc: 'Review high-impact items at each management review meeting' },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-gray-700">{item.from}</span>
                  <span className="text-xs text-gray-400">→</span>
                  <span className="text-xs font-semibold text-blue-700">{item.to}</span>
                </div>
                <p className="text-xs text-gray-500">{item.desc}</p>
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
          <span className="font-semibold text-blue-900">Getting Started — SWOT Analysis</span>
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

function Section4SWOT() {
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [swotData, setSwotData] = useState({
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  });
  const [currentYear] = useState(new Date().getFullYear());
  const [newItem, setNewItem] = useState({ category: 'strengths', description: '', impact: 'medium' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadSWOT(); }, []);

  const loadSWOT = async () => {
    try {
      const response = await getSWOT();
      if (response.data) {
        setSwotData({
          strengths: response.data.strengths || [],
          weaknesses: response.data.weaknesses || [],
          opportunities: response.data.opportunities || [],
          threats: response.data.threats || []
        });
      }
    } catch (error) {
      showError('Failed to load SWOT analysis');
    } finally {
      setLoading(false);
    }
  };

  const saveSWOT = async (updatedData) => {
    try {
      await createSWOT({ year: currentYear, ...updatedData });
      showSuccess('SWOT analysis saved');
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to save SWOT analysis';
      showError(msg);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    const category = newItem.category;
    let updatedData;
    if (editingItem) {
      const src = editingItem.category;
      if (src === category) {
        updatedData = {
          ...swotData,
          [category]: swotData[category].map(item =>
            item.id === editingItem.id ? { ...item, description: newItem.description, impact: newItem.impact } : item
          )
        };
      } else {
        const updatedItem = { ...swotData[src].find(i => i.id === editingItem.id), description: newItem.description, impact: newItem.impact };
        updatedData = {
          ...swotData,
          [src]: swotData[src].filter(i => i.id !== editingItem.id),
          [category]: [...swotData[category], updatedItem]
        };
      }
      setEditingItem(null);
    } else {
      updatedData = {
        ...swotData,
        [category]: [...swotData[category], { id: Date.now(), description: newItem.description, impact: newItem.impact, createdAt: new Date().toISOString() }]
      };
    }
    setSwotData(updatedData);
    await saveSWOT(updatedData);
    setNewItem({ category: 'strengths', description: '', impact: 'medium' });
    setShowAddForm(false);
  };

  const handleEditItem = (category, item) => {
    setEditingItem({ category, id: item.id });
    setNewItem({ category, description: item.description, impact: item.impact || 'medium' });
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = (category, id) => setDeleteConfirm({ category, id });

  const handleConfirmDelete = async () => {
    const { category, id } = deleteConfirm;
    setDeleteConfirm(null);
    const updatedData = { ...swotData, [category]: swotData[category].filter(item => item.id !== id) };
    setSwotData(updatedData);
    await saveSWOT(updatedData);
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'badge-red';
      case 'medium': return 'badge-yellow';
      case 'low': return 'badge-green';
      default: return 'badge-gray';
    }
  };

  const PLACEHOLDER = {
    strengths: 'e.g. Experienced workforce with specialist technical skills\ne.g. ISO 9001 certified — competitive differentiator\ne.g. Modern equipment with low downtime history',
    weaknesses: 'e.g. Reliance on a small number of key customers\ne.g. Limited capacity during peak demand\ne.g. Manual processes that could be automated',
    opportunities: 'e.g. Growing demand in target market sector\ne.g. Competitor closure creating new customer opportunities\ne.g. Technology improvements that could reduce production costs',
    threats: 'e.g. Rising raw material and energy costs\ne.g. New regulatory requirements\ne.g. Key staff retention risk in specialist roles'
  };

  const categories = [
    { key: 'strengths', title: 'Strengths', subtitle: 'Internal positive attributes', icon: CheckCircleIcon, bgColor: 'bg-green-50', borderColor: 'border-green-500', textColor: 'text-green-700' },
    { key: 'weaknesses', title: 'Weaknesses', subtitle: 'Internal areas for improvement', icon: ExclamationTriangleIcon, bgColor: 'bg-yellow-50', borderColor: 'border-yellow-500', textColor: 'text-yellow-700' },
    { key: 'opportunities', title: 'Opportunities', subtitle: 'External favorable conditions', icon: LightBulbIcon, bgColor: 'bg-blue-50', borderColor: 'border-blue-500', textColor: 'text-blue-700' },
    { key: 'threats', title: 'Threats', subtitle: 'External challenges or risks', icon: ShieldExclamationIcon, bgColor: 'bg-red-50', borderColor: 'border-red-500', textColor: 'text-red-700' }
  ];

  if (loading) {
    return (
      <SectionContainer sectionNumber="4" sectionTitle="SWOT Analysis" description="4.1 - Understanding the organisation and its context (SS-4A)" isoClause="4.1">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const totalItems = Object.values(swotData).flat().length;

  return (
    <SectionContainer
      sectionNumber="4"
      sectionTitle="SWOT Analysis"
      description="4.1 - Understanding the organisation and its context (SS-4A)"
      isoClause="4.1"
      breadcrumbs={[
        { label: 'Section 4: Context of the Organisation', path: '/section-4' },
        { label: 'SWOT Analysis' }
      ]}
      actions={
        <button onClick={() => { setShowAddForm(true); setEditingItem(null); setNewItem({ category: 'strengths', description: '', impact: 'medium' }); }} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Item
        </button>
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {categories.map(cat => (
          <div key={cat.key} className={`card py-3 text-center ${cat.bgColor} border-t-4 ${cat.borderColor}`}>
            <div className={`text-2xl font-bold ${cat.textColor}`}>{swotData[cat.key].length}</div>
            <div className="text-xs text-gray-600 mt-0.5">{cat.title}</div>
          </div>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showAddForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <h2 className="text-base font-bold mb-4">{editingItem ? 'Edit SWOT Item' : 'Add SWOT Item'}</h2>
          <form onSubmit={handleAddItem}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                  <InfoTooltip text="Strengths and Weaknesses are internal factors you control. Opportunities and Threats are external factors in your market or environment." />
                </label>
                <select className="input" required value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}>
                  <option value="strengths">Strength — Internal positive factor</option>
                  <option value="weaknesses">Weakness — Internal area for improvement</option>
                  <option value="opportunities">Opportunity — External factor to exploit</option>
                  <option value="threats">Threat — External risk or challenge</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                  <InfoTooltip text="Be specific. 'Strong customer relationships' is weaker than 'Three customers with 5+ year relationships accounting for 60% of revenue'." />
                </label>
                <textarea
                  required
                  rows="3"
                  className="input"
                  placeholder={PLACEHOLDER[newItem.category]}
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                />
              </div>
              <div className="w-48">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Impact Level *
                  <InfoTooltip text="High impact items should feed into your Risk Register, Objectives, or Management Review agenda. Low impact items are still worth capturing." />
                </label>
                <select className="input" required value={newItem.impact} onChange={(e) => setNewItem({ ...newItem, impact: e.target.value })}>
                  <option value="low">Low impact</option>
                  <option value="medium">Medium impact</option>
                  <option value="high">High impact</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">{editingItem ? 'Save Changes' : 'Add Item'}</button>
              <button type="button" onClick={() => { setShowAddForm(false); setEditingItem(null); setNewItem({ category: 'strengths', description: '', impact: 'medium' }); }} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* SWOT Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const items = swotData[category.key];
          return (
            <div key={category.key} className={`card ${category.bgColor} border-l-4 ${category.borderColor}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon className={`w-6 h-6 ${category.textColor}`} />
                  <div>
                    <h2 className={`text-base font-bold ${category.textColor}`}>{category.title}</h2>
                    <p className="text-xs text-gray-500">{category.subtitle}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white ${category.textColor}`}>{items.length}</span>
              </div>

              {items.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-500 mb-2">No {category.title.toLowerCase()} identified yet</p>
                  <button
                    onClick={() => { setNewItem({ ...newItem, category: category.key }); setShowAddForm(true); }}
                    className={`text-xs ${category.textColor} hover:underline font-medium`}
                  >
                    + Add first {category.title.toLowerCase().slice(0, -1)}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div key={item.id} className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <div className="flex items-start gap-2">
                            <span className="text-xs font-semibold text-gray-400 mt-0.5 flex-shrink-0">{index + 1}.</span>
                            <p className="text-sm text-gray-900">{item.description}</p>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`badge ${getImpactColor(item.impact)} text-xs`}>{item.impact} impact</span>
                            {item.createdAt && (
                              <span className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => handleEditItem(category.key, item)} className="text-blue-600 hover:text-blue-800 p-1" title="Edit">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => confirmDelete(category.key, item.id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-gray-200">
                <button
                  onClick={() => { setNewItem({ ...newItem, category: category.key }); setShowAddForm(true); }}
                  className={`text-xs ${category.textColor} hover:underline flex items-center gap-1`}
                >
                  <PlusIcon className="w-3.5 h-3.5" /> Add {category.title.toLowerCase().replace(/s$/, '')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      {totalItems > 0 && (
        <div className="card mt-6 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">SWOT Summary</h2>
            <span className="text-sm text-gray-500">{totalItems} total items · {Object.values(swotData).flat().filter(i => i.impact === 'high').length} high impact</span>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs font-semibold text-blue-800 mb-1">Next steps with your SWOT</p>
            <p className="text-xs text-blue-700">
              Transfer <strong>Weaknesses and Threats</strong> with high impact into your Risk Register (Section 6). Log <strong>Opportunities</strong> in the Opportunity Register. Review all high-impact items at your next management review.
            </p>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="font-semibold text-gray-900">Delete SWOT Item</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">Are you sure you want to delete this item? This cannot be undone.</p>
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

export default Section4SWOT;
