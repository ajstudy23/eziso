import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  BuildingLibraryIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  CpuChipIcon,
  ScaleIcon,
  GlobeAltIcon,
  InformationCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { getPESTLE, createPESTLE } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section4_pestle_guide_v1';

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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-40 bg-gray-200 rounded-lg" />)}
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

  const EXAMPLES = [
    { key: 'political', color: 'purple', title: 'Political', items: ['Government trade policies affecting import/export of raw materials', 'Brexit impact on customs documentation and supplier relationships', 'Changes in government funding/grants for manufacturing'] },
    { key: 'economic', color: 'green', title: 'Economic', items: ['Rising energy and raw material costs', 'Exchange rate fluctuations affecting export pricing', 'Interest rate changes impacting capital investment decisions'] },
    { key: 'social', color: 'pink', title: 'Social', items: ['Skills shortage in technical manufacturing roles', 'Increased customer demand for sustainable products', 'Aging workforce — succession planning required'] },
    { key: 'technological', color: 'blue', title: 'Technological', items: ['Automation and robotics reducing production costs for competitors', 'Digital quality management tools replacing paper records', 'Cybersecurity risks as production systems become connected'] },
    { key: 'legal', color: 'amber', title: 'Legal', items: ['REACH/RoHS regulations on materials used in products', 'Employment law changes affecting HR processes', 'Product liability legislation changes'] },
    { key: 'environmental', color: 'teal', title: 'Environmental', items: ['Carbon reduction targets affecting energy-intensive processes', 'Waste disposal regulations and landfill restrictions', 'Customer sustainability requirements (Scope 3 emissions)'] },
  ];

  const tabs = [
    {
      label: 'What is PESTLE?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            PESTLE is a structured framework for analysing the <strong>external environment</strong> around your organisation. ISO 9001:2015 Clause 4.1 requires you to understand external issues that affect your QMS. PESTLE covers six categories of external forces.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              { letter: 'P', label: 'Political', desc: 'Government, regulations, policies', color: 'text-purple-700 bg-purple-50 border-purple-200' },
              { letter: 'E', label: 'Economic', desc: 'Market, costs, exchange rates', color: 'text-green-700 bg-green-50 border-green-200' },
              { letter: 'S', label: 'Social', desc: 'Demographics, culture, skills', color: 'text-pink-700 bg-pink-50 border-pink-200' },
              { letter: 'T', label: 'Technological', desc: 'Innovation, automation, digital', color: 'text-blue-700 bg-blue-50 border-blue-200' },
              { letter: 'L', label: 'Legal', desc: 'Laws, compliance, liability', color: 'text-amber-700 bg-amber-50 border-amber-200' },
              { letter: 'E', label: 'Environmental', desc: 'Climate, sustainability, waste', color: 'text-teal-700 bg-teal-50 border-teal-200' },
            ].map(item => (
              <div key={item.label} className={`rounded-lg p-2 border ${item.color}`}>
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
          <p className="text-xs text-gray-500 mt-2">Aim for at least 2–3 factors per category. Review annually at management review or when significant external changes occur.</p>
        </div>
      )
    },
    {
      label: 'Examples',
      content: (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {EXAMPLES.map(cat => (
            <div key={cat.key} className={`bg-${cat.color}-50 border border-${cat.color}-200 rounded-lg p-3`}>
              <p className={`text-xs font-bold text-${cat.color}-800 mb-1`}>{cat.title}</p>
              <ul className={`text-xs text-${cat.color}-700 space-y-0.5 list-disc list-inside`}>
                {cat.items.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )
    },
    {
      label: 'Using the Results',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">Your PESTLE factors feed into several other parts of your QMS:</p>
          <div className="space-y-2">
            {[
              { from: 'High-impact factors', to: 'Risk Register (Section 6)', desc: 'Log threatening factors as risks with likelihood and impact ratings' },
              { from: 'Favourable trends', to: 'Opportunity Register (Section 6)', desc: 'Capture economic, technological, or market opportunities' },
              { from: 'Legal/regulatory factors', to: 'Compliance Obligations', desc: 'Ensure these are tracked in your document control system' },
              { from: 'All factors', to: 'Management Review (Section 9)', desc: 'Present your PESTLE at management review and discuss any significant changes' },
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
          <span className="font-semibold text-blue-900">Getting Started — PESTLE Analysis</span>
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

function Section4PESTLE() {
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [pestleData, setPestleData] = useState({
    political: [], economic: [], social: [], technological: [], legal: [], environmental: []
  });
  const [currentYear] = useState(new Date().getFullYear());
  const [newItem, setNewItem] = useState({ category: 'political', description: '', impact: 'medium', trend: 'stable' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadPESTLE(); }, []);

  const loadPESTLE = async () => {
    try {
      const response = await getPESTLE();
      if (response.data) {
        setPestleData({
          political: response.data.political || [],
          economic: response.data.economic || [],
          social: response.data.social || [],
          technological: response.data.technological || [],
          legal: response.data.legal || [],
          environmental: response.data.environmental || []
        });
      }
    } catch (error) {
      showError('Failed to load PESTLE analysis');
    } finally {
      setLoading(false);
    }
  };

  const savePESTLE = async (updatedData) => {
    try {
      await createPESTLE({ year: currentYear, ...updatedData });
      showSuccess('PESTLE analysis saved');
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to save PESTLE analysis';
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
          ...pestleData,
          [category]: pestleData[category].map(item =>
            item.id === editingItem.id ? { ...item, description: newItem.description, impact: newItem.impact, trend: newItem.trend } : item
          )
        };
      } else {
        const updatedItem = { ...pestleData[src].find(i => i.id === editingItem.id), description: newItem.description, impact: newItem.impact, trend: newItem.trend };
        updatedData = {
          ...pestleData,
          [src]: pestleData[src].filter(i => i.id !== editingItem.id),
          [category]: [...pestleData[category], updatedItem]
        };
      }
      setEditingItem(null);
    } else {
      updatedData = {
        ...pestleData,
        [category]: [...pestleData[category], { id: Date.now(), description: newItem.description, impact: newItem.impact, trend: newItem.trend, createdAt: new Date().toISOString() }]
      };
    }
    setPestleData(updatedData);
    await savePESTLE(updatedData);
    setNewItem({ category: 'political', description: '', impact: 'medium', trend: 'stable' });
    setShowAddForm(false);
  };

  const handleEditItem = (category, item) => {
    setEditingItem({ category, id: item.id });
    setNewItem({ category, description: item.description, impact: item.impact || 'medium', trend: item.trend || 'stable' });
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = (category, id) => setDeleteConfirm({ category, id });

  const handleConfirmDelete = async () => {
    const { category, id } = deleteConfirm;
    setDeleteConfirm(null);
    const updatedData = { ...pestleData, [category]: pestleData[category].filter(item => item.id !== id) };
    setPestleData(updatedData);
    await savePESTLE(updatedData);
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'badge-red';
      case 'medium': return 'badge-yellow';
      case 'low': return 'badge-blue';
      default: return 'badge-gray';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return { label: '↑ Improving', cls: 'badge-green' };
      case 'declining': return { label: '↓ Declining', cls: 'badge-red' };
      default: return { label: '→ Stable', cls: 'badge-blue' };
    }
  };

  const PLACEHOLDER = {
    political: 'e.g. Government trade policies affecting raw material imports\ne.g. Changes in public sector procurement rules\ne.g. Political instability in key supplier regions',
    economic: 'e.g. Rising energy costs increasing production overheads\ne.g. Exchange rate fluctuations affecting export pricing\ne.g. Interest rate changes impacting capital investment',
    social: 'e.g. Skills shortage in technical manufacturing roles\ne.g. Increased customer demand for ethically produced goods\ne.g. Aging workforce requiring succession planning',
    technological: 'e.g. Automation reducing labour costs for competitors\ne.g. Digital QMS tools replacing paper-based processes\ne.g. Cybersecurity risk as production systems become networked',
    legal: 'e.g. REACH/RoHS restrictions on materials used in products\ne.g. Employment law changes affecting HR obligations\ne.g. Product liability legislation changes',
    environmental: 'e.g. Carbon reduction targets affecting energy-intensive processes\ne.g. Waste disposal and packaging regulations\ne.g. Customer Scope 3 emissions reporting requirements'
  };

  const categories = [
    { key: 'political', title: 'Political', subtitle: 'Government, policies, regulations', icon: BuildingLibraryIcon, bgColor: 'bg-purple-50', borderColor: 'border-purple-500', textColor: 'text-purple-700' },
    { key: 'economic', title: 'Economic', subtitle: 'Markets, costs, exchange rates', icon: CurrencyDollarIcon, bgColor: 'bg-green-50', borderColor: 'border-green-500', textColor: 'text-green-700' },
    { key: 'social', title: 'Social', subtitle: 'Demographics, culture, workforce', icon: UserGroupIcon, bgColor: 'bg-pink-50', borderColor: 'border-pink-500', textColor: 'text-pink-700' },
    { key: 'technological', title: 'Technological', subtitle: 'Innovation, automation, digital', icon: CpuChipIcon, bgColor: 'bg-blue-50', borderColor: 'border-blue-500', textColor: 'text-blue-700' },
    { key: 'legal', title: 'Legal', subtitle: 'Laws, compliance, liability', icon: ScaleIcon, bgColor: 'bg-amber-50', borderColor: 'border-amber-500', textColor: 'text-amber-700' },
    { key: 'environmental', title: 'Environmental', subtitle: 'Climate, sustainability, waste', icon: GlobeAltIcon, bgColor: 'bg-teal-50', borderColor: 'border-teal-500', textColor: 'text-teal-700' }
  ];

  if (loading) {
    return (
      <SectionContainer sectionNumber="4" sectionTitle="PESTLE Analysis" description="4.1 - Understanding the organisation and its context (SS-4B)" isoClause="4.1">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const totalItems = Object.values(pestleData).flat().length;
  const highImpact = Object.values(pestleData).flat().filter(i => i.impact === 'high').length;

  return (
    <SectionContainer
      sectionNumber="4"
      sectionTitle="PESTLE Analysis"
      description="4.1 - Understanding the organisation and its context (SS-4B)"
      isoClause="4.1"
      breadcrumbs={[
        { label: 'Section 4: Context of the Organisation', path: '/section-4' },
        { label: 'PESTLE Analysis' }
      ]}
      actions={
        <button
          onClick={() => { setShowAddForm(true); setEditingItem(null); setNewItem({ category: 'political', description: '', impact: 'medium', trend: 'stable' }); }}
          className="btn btn-primary"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Factor
        </button>
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-6">
        {categories.map(cat => (
          <div key={cat.key} className={`card py-2 text-center ${cat.bgColor} border-t-4 ${cat.borderColor}`}>
            <div className={`text-xl font-bold ${cat.textColor}`}>{pestleData[cat.key].length}</div>
            <div className="text-xs text-gray-500 mt-0.5">{cat.title}</div>
          </div>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showAddForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <h2 className="text-base font-bold mb-4">{editingItem ? 'Edit PESTLE Factor' : 'Add PESTLE Factor'}</h2>
          <form onSubmit={handleAddItem}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                  <InfoTooltip text="Choose the category that best describes the type of external factor. Some factors may fit multiple categories — pick the most relevant one." />
                </label>
                <select className="input" required value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}>
                  <option value="political">Political — Government, trade, regulations</option>
                  <option value="economic">Economic — Market, costs, exchange rates</option>
                  <option value="social">Social — Demographics, culture, workforce</option>
                  <option value="technological">Technological — Innovation, automation, digital</option>
                  <option value="legal">Legal — Laws, compliance, liability</option>
                  <option value="environmental">Environmental — Climate, sustainability, waste</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                  <InfoTooltip text="Describe the specific external factor and how it affects or could affect your organisation. Be as specific as possible — generic descriptions are hard to act on." />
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Impact Level *
                    <InfoTooltip text="How much could this factor affect your ability to achieve quality objectives? High-impact factors should go in your Risk or Opportunity Register." />
                  </label>
                  <select className="input" required value={newItem.impact} onChange={(e) => setNewItem({ ...newItem, impact: e.target.value })}>
                    <option value="low">Low — Minimal effect on QMS</option>
                    <option value="medium">Medium — Moderate effect on QMS</option>
                    <option value="high">High — Significant effect on QMS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trend *
                    <InfoTooltip text="Is this factor getting better (Improving/Favourable), staying the same (Stable), or getting worse (Declining/Unfavourable) over time?" />
                  </label>
                  <select className="input" required value={newItem.trend} onChange={(e) => setNewItem({ ...newItem, trend: e.target.value })}>
                    <option value="improving">↑ Improving — Becoming more favourable</option>
                    <option value="stable">→ Stable — No significant change</option>
                    <option value="declining">↓ Declining — Becoming less favourable</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary">{editingItem ? 'Save Changes' : 'Add Factor'}</button>
              <button type="button" onClick={() => { setShowAddForm(false); setEditingItem(null); setNewItem({ category: 'political', description: '', impact: 'medium', trend: 'stable' }); }} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* PESTLE Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const items = pestleData[category.key];
          return (
            <div key={category.key} className={`card ${category.bgColor} border-l-4 ${category.borderColor}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon className={`w-6 h-6 ${category.textColor} flex-shrink-0`} />
                  <div>
                    <h2 className={`text-sm font-bold ${category.textColor}`}>{category.title}</h2>
                    <p className="text-xs text-gray-500">{category.subtitle}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white ${category.textColor}`}>{items.length}</span>
              </div>

              {items.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-xs text-gray-500 mb-2">No {category.title.toLowerCase()} factors yet</p>
                  <button
                    onClick={() => { setNewItem({ ...newItem, category: category.key }); setShowAddForm(true); }}
                    className={`text-xs ${category.textColor} hover:underline font-medium`}
                  >
                    + Add {category.title.toLowerCase()} factor
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((item, index) => {
                    const trend = getTrendIcon(item.trend);
                    return (
                      <div key={item.id} className="bg-white rounded-lg p-3 shadow-sm">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1">
                            <div className="flex items-start gap-1.5">
                              <span className="text-xs font-semibold text-gray-400 mt-0.5 flex-shrink-0">{index + 1}.</span>
                              <p className="text-xs text-gray-900">{item.description}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              <span className={`badge ${getImpactColor(item.impact)} text-xs`}>{item.impact}</span>
                              <span className={`badge ${trend.cls} text-xs`}>{trend.label}</span>
                            </div>
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            <button onClick={() => handleEditItem(category.key, item)} className="text-blue-600 hover:text-blue-800 p-1" title="Edit">
                              <PencilIcon className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => confirmDelete(category.key, item.id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-gray-200">
                <button
                  onClick={() => { setNewItem({ ...newItem, category: category.key }); setShowAddForm(true); }}
                  className={`text-xs ${category.textColor} hover:underline flex items-center gap-1`}
                >
                  <PlusIcon className="w-3.5 h-3.5" /> Add factor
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
            <h2 className="font-bold text-gray-800">PESTLE Summary</h2>
            <span className="text-sm text-gray-500">{totalItems} total factors · {highImpact} high impact</span>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs font-semibold text-blue-800 mb-1">Next steps</p>
            <p className="text-xs text-blue-700">
              Transfer <strong>high-impact, declining</strong> factors into your Risk Register (Section 6). Log <strong>improving factors</strong> with significant upside in the Opportunity Register. Present your PESTLE summary at the next management review.
            </p>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="font-semibold text-gray-900">Delete PESTLE Factor</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">Are you sure you want to delete this factor? This cannot be undone.</p>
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

export default Section4PESTLE;
