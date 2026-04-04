import { extractApiError } from '../../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import { getOpportunities, createOpportunity, updateOpportunity, deleteOpportunity } from '../../services/api';
import {
  PlusIcon,
  LightBulbIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section6_opportunities_guide_v1';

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
      <div className="grid grid-cols-3 gap-4 mb-6">{[1,2,3].map(i=><div key={i} className="h-20 bg-gray-200 rounded-lg"/>)}</div>
      {[1,2,3].map(i=><div key={i} className="h-28 bg-gray-200 rounded-lg"/>)}
    </div>
  );
}

function LiveOpportunityScore({ cost, time, risk }) {
  const c = parseInt(cost) || 0;
  const t = parseInt(time) || 0;
  const r = parseInt(risk) || 0;
  if (!c || !t || !r) return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
      <span className="text-xs text-gray-500">Score all three factors above to see the overall opportunity score</span>
    </div>
  );
  const score = c + t + r;
  const { label, cls, bg, border, text, advice } = score <= 5
    ? { label: 'Low Effort', cls: 'badge-green', bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-800', advice: 'Good candidate to pursue — low effort with manageable risk' }
    : score <= 8
    ? { label: 'Moderate Effort', cls: 'badge-yellow', bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-800', advice: 'Worth pursuing with a clear plan — moderate cost and time investment' }
    : { label: 'High Effort', cls: 'badge-orange', bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-800', advice: 'Consider carefully — significant cost, time, or risk involved. Plan thoroughly before committing.' };

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${border} ${bg}`}>
      <div className="text-center">
        <div className={`text-2xl font-black ${text}`}>{score}</div>
        <div className="text-xs text-gray-500">score</div>
      </div>
      <div className="flex-1">
        <div className={`font-bold text-sm ${text}`}>{label}</div>
        <div className="text-xs text-gray-500">{c} (cost) + {t} (time) + {r} (risk) = {score}</div>
        <div className="text-xs text-gray-400 mt-0.5">{advice}</div>
      </div>
    </div>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);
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
      label: 'What is an Opportunity?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            ISO 9001:2015 Clause 6.1 requires you to address <strong>both risks AND opportunities</strong>. Opportunities are positive possibilities — things you could do to improve quality, reduce costs, grow the business, or better serve customers.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: '🔧', title: 'Process Improvements', desc: 'Automation, lean methods, digitisation of paper-based processes' },
              { icon: '📈', title: 'Market Opportunities', desc: 'New customers, sectors, certifications, or export markets' },
              { icon: '🤝', title: 'Partnership Opportunities', desc: 'New suppliers, technology partners, subcontractors' },
              { icon: '💡', title: 'Technology Adoption', desc: 'New equipment, software tools, or production methods' },
              { icon: '🎓', title: 'Skill Development', desc: 'Training programmes, apprenticeships, cross-skilling staff' },
              { icon: '♻️', title: 'Sustainability', desc: 'Reducing waste, energy efficiency, green credentials for customers' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-lg p-2 border border-yellow-100 flex items-start gap-2">
                <span className="text-lg">{item.icon}</span>
                <div>
                  <p className="font-semibold text-xs text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Scoring Methodology',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">Opportunities are scored on <strong>effort and risk</strong> (lower = easier to pursue): Cost + Time + Risk = Overall Score (3–15)</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { title: 'Cost (1–5)', items: ['1 — Free or minimal cost', '2 — Small investment', '3 — Moderate spend', '4 — Significant spend', '5 — Major capital investment'] },
              { title: 'Time (1–5)', items: ['1 — Quick win (days)', '2 — Short project (weeks)', '3 — Medium (1–3 months)', '4 — Long project (3–6 months)', '5 — Major project (6+ months)'] },
              { title: 'Risk (1–5)', items: ['1 — No risk, pure upside', '2 — Mild risk of failure', '3 — Moderate risk', '4 — Significant risk', '5 — Very high risk of failure'] },
            ].map((col, i) => (
              <div key={i}>
                <p className="text-xs font-bold text-gray-700 mb-1">{col.title}</p>
                <div className="space-y-0.5">
                  {col.items.map((item, j) => <p key={j} className="text-xs text-gray-500">{item}</p>)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-green text-xs">3–5: Low Effort — Pursue</span>
            <span className="badge badge-yellow text-xs">6–8: Moderate — Plan carefully</span>
            <span className="badge badge-orange text-xs">9–15: High Effort — Consider thoroughly</span>
          </div>
        </div>
      )
    },
    {
      label: 'Examples',
      content: (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {[
            { source: 'SWOT', opp: 'Introduce digital job card system to eliminate paper records and reduce data entry errors', c: 3, t: 3, r: 2, pursue: true },
            { source: 'Customer Feedback', opp: 'Add customer satisfaction survey after each delivery to better track NPS and identify issues early', c: 1, t: 1, r: 1, pursue: true },
            { source: 'PESTLE', opp: 'Expand into healthcare sector — ISO 9001 certification positions us well for regulated customer requirements', c: 4, t: 4, r: 3, pursue: true },
            { source: 'Internal Review', opp: 'Cross-train two production operators on CNC programming to reduce dependency on single specialist', c: 2, t: 3, r: 2, pursue: true },
            { source: 'Management Review', opp: 'Apply for government innovation grant to fund automated quality inspection camera system', c: 1, t: 3, r: 3, pursue: false },
          ].map((ex, i) => {
            const score = ex.c + ex.t + ex.r;
            const cls = score <= 5 ? 'badge-green' : score <= 8 ? 'badge-yellow' : 'badge-orange';
            const label = score <= 5 ? 'Low Effort' : score <= 8 ? 'Moderate' : 'High Effort';
            return (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-800">{ex.opp}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Source: {ex.source} · Cost {ex.c} + Time {ex.t} + Risk {ex.r}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className={`badge ${cls} text-xs`}>{label} ({score})</span>
                    <span className="text-xs text-gray-400">{ex.pursue ? '✓ Pursued' : '○ Noted'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )
    }
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Getting Started — Opportunity Register (SS-6B)</span>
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

const EMPTY_FORM = {
  source_of_opportunity: '', date_identified: '', identified_opportunity: '',
  cost_involved: '', time_involved: '', possible_risk_associated: '',
  will_opportunity_be_pursued: '', objective: '', date_set: '',
  plan_to_achieve_objective: '', required_resources: '', responsibility: '',
  to_be_completed_by: '', verification_of_completion: '', status: ''
};

function Section6Opportunities() {
  const { showSuccess, showError } = useToast();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => { loadOpportunities(); }, []);

  const loadOpportunities = async () => {
    try {
      const response = await getOpportunities();
      setOpportunities(response.data);
    } catch (error) {
      showError('Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  const getScoreInfo = (score) => {
    if (!score) return { cls: 'badge-gray', label: 'Not Scored' };
    if (score <= 5) return { cls: 'badge-green', label: `Low Effort (${score})` };
    if (score <= 8) return { cls: 'badge-yellow', label: `Moderate (${score})` };
    return { cls: 'badge-orange', label: `High Effort (${score})` };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingOpportunity) {
        await updateOpportunity(editingOpportunity.id, formData);
        showSuccess('Opportunity updated successfully');
      } else {
        await createOpportunity(formData);
        showSuccess('Opportunity added successfully');
      }
      setShowForm(false); setEditingOpportunity(null); setFormData(EMPTY_FORM);
      loadOpportunities();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save opportunity'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (opp) => {
    setEditingOpportunity(opp);
    setFormData({
      source_of_opportunity: opp.source_of_opportunity || '', date_identified: opp.date_identified || '',
      identified_opportunity: opp.identified_opportunity || '', cost_involved: opp.cost_involved || '',
      time_involved: opp.time_involved || '', possible_risk_associated: opp.possible_risk_associated || '',
      will_opportunity_be_pursued: opp.will_opportunity_be_pursued || '', objective: opp.objective || '',
      date_set: opp.date_set || '', plan_to_achieve_objective: opp.plan_to_achieve_objective || '',
      required_resources: opp.required_resources || '', responsibility: opp.responsibility || '',
      to_be_completed_by: opp.to_be_completed_by || '', verification_of_completion: opp.verification_of_completion || '',
      status: opp.status || ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteOpportunity(id);
      showSuccess('Opportunity deleted');
      loadOpportunities();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete opportunity'));
    }
  };

  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  if (loading) {
    return (
      <SectionContainer sectionNumber="6" sectionTitle="Planning" description="6.1 - Opportunity and Objective Register (SS-6B)">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const pursued = opportunities.filter(o => o.will_opportunity_be_pursued === 'Yes');

  return (
    <SectionContainer
      sectionNumber="6"
      sectionTitle="Planning"
      pageTitle="Opportunity Register — SS-6B"
      description="6.1 — Identify and evaluate opportunities for improvement"
      breadcrumbs={[{ label: 'Section 6: Planning', path: '/section-6' }, { label: 'Opportunity Register' }]}
      actions={!showForm && (
        <button onClick={() => { setShowForm(true); setEditingOpportunity(null); setFormData(EMPTY_FORM); }} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />Add Opportunity
        </button>
      )}
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card bg-yellow-50 border-t-4 border-yellow-500 text-center py-3">
          <div className="text-2xl font-bold text-yellow-600">{opportunities.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total Identified</div>
        </div>
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3">
          <div className="text-2xl font-bold text-blue-600">{pursued.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Being Pursued</div>
        </div>
        <div className="card bg-green-50 border-t-4 border-green-500 text-center py-3">
          <div className="text-2xl font-bold text-green-600">{opportunities.filter(o => o.status === 'Closed').length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Completed</div>
        </div>
      </div>

      {showForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold">{editingOpportunity ? 'Edit Opportunity' : 'Add New Opportunity'}</h3>
            <button onClick={() => { setShowForm(false); setEditingOpportunity(null); setFormData(EMPTY_FORM); }} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="w-5 h-5" /></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">1. Opportunity Identification</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Source
                    <InfoTooltip text="Where did this opportunity come from? SWOT (Section 4 strengths/opportunities), customer feedback, management review, market research, staff suggestion." />
                  </label>
                  <input type="text" className="input" placeholder="e.g. SWOT Analysis, Customer Feedback, Management Review"
                    value={formData.source_of_opportunity} onChange={e => update('source_of_opportunity', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date Identified</label>
                  <input type="date" className="input" value={formData.date_identified} onChange={e => update('date_identified', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Opportunity Description *
                  <InfoTooltip text="Describe the opportunity clearly — what could be improved, and what benefit would it bring? Be specific: 'Introduce digital inspection records' not just 'improve records'." />
                </label>
                <textarea rows="2" className="input" required placeholder="e.g. Introduce automated customer satisfaction survey after each delivery to capture NPS scores and identify quality issues early"
                  value={formData.identified_opportunity} onChange={e => update('identified_opportunity', e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">2. Effort & Risk Assessment (lower score = easier to pursue)</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cost Involved (1–5)
                    <InfoTooltip text="1 = Free or minimal cost. 5 = Major capital investment required. Score the estimated financial cost to implement." />
                  </label>
                  <select className="input" value={formData.cost_involved} onChange={e => update('cost_involved', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="1">1 — Free or minimal cost</option>
                    <option value="2">2 — Small investment</option>
                    <option value="3">3 — Moderate spend</option>
                    <option value="4">4 — Significant spend</option>
                    <option value="5">5 — Major capital investment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time Involved (1–5)
                    <InfoTooltip text="1 = Quick win that takes days. 5 = Major multi-month project with significant disruption to normal operations." />
                  </label>
                  <select className="input" value={formData.time_involved} onChange={e => update('time_involved', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="1">1 — Quick win (days)</option>
                    <option value="2">2 — Short project (weeks)</option>
                    <option value="3">3 — Medium project (1–3 months)</option>
                    <option value="4">4 — Long project (3–6 months)</option>
                    <option value="5">5 — Major project (6+ months)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Risk of Failure (1–5)
                    <InfoTooltip text="What is the risk that this opportunity fails to deliver the expected benefit? 1 = Very safe, certain to improve things. 5 = Very uncertain, high chance of failure." />
                  </label>
                  <select className="input" value={formData.possible_risk_associated} onChange={e => update('possible_risk_associated', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="1">1 — No risk, pure upside</option>
                    <option value="2">2 — Mild risk of failure</option>
                    <option value="3">3 — Moderate risk</option>
                    <option value="4">4 — Significant risk</option>
                    <option value="5">5 — Very high risk of failure</option>
                  </select>
                </div>
              </div>
              <LiveOpportunityScore cost={formData.cost_involved} time={formData.time_involved} risk={formData.possible_risk_associated} />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">3. Decision</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Will this opportunity be pursued?
                  <InfoTooltip text="If Yes, complete the action plan below. If No, record it anyway for management review discussion — it may become worth pursuing in future." />
                </label>
                <select className="input w-64" value={formData.will_opportunity_be_pursued} onChange={e => update('will_opportunity_be_pursued', e.target.value)}>
                  <option value="">Select...</option>
                  <option value="Yes">Yes — create objective and action plan</option>
                  <option value="No">No — note for future review</option>
                </select>
              </div>
            </div>

            {formData.will_opportunity_be_pursued === 'Yes' && (
              <div className="space-y-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-xs font-bold text-yellow-700 uppercase tracking-wide">4. Objective & Action Plan</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Objective
                    <InfoTooltip text="What measurable outcome will this achieve? E.g. 'Launch customer satisfaction survey by March 2025 — achieve minimum 80% response rate within 6 months.'" />
                  </label>
                  <textarea rows="2" className="input" placeholder="e.g. Launch automated post-delivery NPS survey by end of Q1 — achieve minimum 80% response rate within 6 months"
                    value={formData.objective} onChange={e => update('objective', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Plan to Achieve</label>
                  <textarea rows="2" className="input" placeholder="e.g. 1. Select survey tool (Quality Manager, by week 2)&#10;2. Design survey questions (MD and QM review, week 3)&#10;3. Set up automated trigger from order system, week 4&#10;4. Review first month's responses at management review"
                    value={formData.plan_to_achieve_objective} onChange={e => update('plan_to_achieve_objective', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                    <input type="text" className="input" placeholder="e.g. Quality Manager" value={formData.responsibility} onChange={e => update('responsibility', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Required Resources</label>
                    <input type="text" className="input" placeholder="e.g. Survey software licence £20/mo" value={formData.required_resources} onChange={e => update('required_resources', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Date</label>
                    <input type="date" className="input" value={formData.to_be_completed_by} onChange={e => update('to_be_completed_by', e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Verification Method</label>
                    <input type="text" className="input" placeholder="e.g. Survey live and responses received for 3 consecutive months" value={formData.verification_of_completion} onChange={e => update('verification_of_completion', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select className="input" value={formData.status} onChange={e => update('status', e.target.value)}>
                      <option value="">Select...</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Closed">Closed</option>
                      <option value="Closed N/A">Closed N/A</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingOpportunity ? 'Update Opportunity' : 'Add Opportunity'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingOpportunity(null); setFormData(EMPTY_FORM); }} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {opportunities.length === 0 ? (
        <div className="empty-state">
          <LightBulbIcon className="empty-state-icon" />
          <h3 className="empty-state-title">No opportunities identified yet</h3>
          <p className="empty-state-text">Review the Opportunities quadrant of your SWOT analysis (Section 4) and the Improving trend factors in your PESTLE analysis. Transfer them here to evaluate and action.</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4"><PlusIcon className="w-5 h-5 mr-2" />Add First Opportunity</button>
        </div>
      ) : (
        <div className="space-y-3">
          {opportunities.map(opp => {
            const scoreInfo = getScoreInfo(opp.overall_risk_score);
            const isOverdue = opp.to_be_completed_by && new Date(opp.to_be_completed_by) < new Date() && opp.status !== 'Closed' && opp.status !== 'Closed N/A';
            return (
              <div key={opp.id} className="card border-l-4 border-yellow-400 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {opp.overall_risk_score && <span className={`badge ${scoreInfo.cls} text-xs`}>{scoreInfo.label}</span>}
                      {opp.will_opportunity_be_pursued === 'Yes' && <span className="badge badge-blue text-xs">Pursued</span>}
                      {opp.will_opportunity_be_pursued === 'No' && <span className="badge badge-gray text-xs">Noted</span>}
                      {opp.status === 'Closed' && <span className="badge badge-green text-xs">Closed</span>}
                      {isOverdue && <span className="badge badge-red text-xs">Overdue</span>}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{opp.identified_opportunity}</h3>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                      {opp.source_of_opportunity && <span>Source: <span className="font-medium text-gray-700">{opp.source_of_opportunity}</span></span>}
                      {opp.overall_risk_score && <span>Cost {opp.cost_involved} + Time {opp.time_involved} + Risk {opp.possible_risk_associated} = {opp.overall_risk_score}</span>}
                      {opp.date_identified && <span>Identified: {new Date(opp.date_identified).toLocaleDateString('en-GB')}</span>}
                    </div>
                    {opp.will_opportunity_be_pursued === 'Yes' && opp.objective && (
                      <div className="mt-2 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                        <p className="text-xs font-semibold text-yellow-800 mb-1">Objective & Action</p>
                        <p className="text-xs text-gray-700">{opp.objective}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                          {opp.responsibility && <span>Owner: <span className="font-medium">{opp.responsibility}</span></span>}
                          {opp.to_be_completed_by && <span className={isOverdue ? 'text-red-600 font-medium' : ''}>Due: {new Date(opp.to_be_completed_by).toLocaleDateString('en-GB')}</span>}
                          {opp.status && <span>Status: <span className="font-medium">{opp.status}</span></span>}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(opp)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50"><PencilIcon className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteConfirm(opp.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50"><TrashIcon className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header"><h3 className="font-semibold text-gray-900">Delete Opportunity</h3></div>
            <div className="modal-body"><p className="text-sm text-gray-600">Are you sure you want to delete this opportunity? This cannot be undone.</p></div>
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

export default Section6Opportunities;
