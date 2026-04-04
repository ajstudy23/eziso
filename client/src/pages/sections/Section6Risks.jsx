import { extractApiError } from '../../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import { getRisks, createRisk, updateRisk, deleteRisk } from '../../services/api';
import {
  PlusIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section6_risks_guide_v1';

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
      {[1,2,3].map(i=><div key={i} className="h-28 bg-gray-200 rounded-lg"/>)}
    </div>
  );
}

const RISK_LEVELS = [
  { range: [1, 5],   label: 'Very Low', cls: 'badge-green',  bg: 'bg-green-50',  border: 'border-green-300',  text: 'text-green-800' },
  { range: [6, 10],  label: 'Low',      cls: 'badge-blue',   bg: 'bg-blue-50',   border: 'border-blue-300',   text: 'text-blue-800' },
  { range: [11, 15], label: 'Medium',   cls: 'badge-yellow', bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-800' },
  { range: [16, 20], label: 'High',     cls: 'badge-orange', bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-800' },
  { range: [21, 25], label: 'Very High',cls: 'badge-red',    bg: 'bg-red-50',    border: 'border-red-300',    text: 'text-red-800' },
];

function getRiskLevel(score) {
  if (!score) return null;
  return RISK_LEVELS.find(l => score >= l.range[0] && score <= l.range[1]) || null;
}

function LiveRiskScore({ likelihood, consequences }) {
  const l = parseInt(likelihood) || 0;
  const c = parseInt(consequences) || 0;
  if (!l || !c) return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
      <span className="text-xs text-gray-500">Select Likelihood and Consequences to see your risk score</span>
    </div>
  );
  const score = l * c;
  const level = getRiskLevel(score);
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${level?.border || 'border-gray-300'} ${level?.bg || 'bg-gray-50'}`}>
      <div className="text-center">
        <div className={`text-2xl font-black ${level?.text || 'text-gray-700'}`}>{score}</div>
        <div className="text-xs text-gray-500">score</div>
      </div>
      <div className="flex-1">
        <div className={`font-bold text-sm ${level?.text || 'text-gray-700'}`}>{level?.label} Risk</div>
        <div className="text-xs text-gray-500">{l} (likelihood) × {c} (consequences) = {score}</div>
        <div className="text-xs text-gray-400 mt-0.5">
          {score <= 5 ? 'Monitor — no immediate action needed' :
           score <= 10 ? 'Review at management review, consider action' :
           score <= 15 ? 'Action required — set objective with owner and deadline' :
           score <= 20 ? 'Urgent action required — address as priority' :
           'Immediate action required — escalate now'}
        </div>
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
      label: 'What is a Risk Register?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            ISO 9001:2015 Clause 6.1 requires you to identify risks that could affect your ability to deliver conforming products/services and customer satisfaction. The Risk Register (SS-6A) is your tool for doing this systematically.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 border border-red-100 text-center">
              <p className="text-xl mb-1">🔍</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Identify</p>
              <p className="text-xs text-gray-500">What could go wrong? Use SWOT, PESTLE, NCRs, complaints, and audit findings as sources.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-red-100 text-center">
              <p className="text-xl mb-1">📊</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Assess</p>
              <p className="text-xs text-gray-500">Score each risk: Likelihood (1–5) × Consequences (1–5) = Risk Score (1–25). The score determines priority.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-red-100 text-center">
              <p className="text-xl mb-1">✅</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Act</p>
              <p className="text-xs text-gray-500">For medium/high risks, set an objective with an owner and deadline. Monitor completion.</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">Review your Risk Register at least annually. Add new risks as they're identified through audits, NCRs, or management review.</p>
        </div>
      )
    },
    {
      label: 'Risk Scoring Matrix',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">Score = <strong>Likelihood × Consequences</strong>. Both are rated 1–5:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Likelihood Scale</p>
              <div className="space-y-1">
                {[
                  { val: 1, label: 'Very Unlikely', desc: 'Could happen but very rare' },
                  { val: 2, label: 'Small Chance', desc: 'Possible but unlikely' },
                  { val: 3, label: 'Reasonable Chance', desc: 'Could happen sometimes' },
                  { val: 4, label: 'Likely', desc: 'Will probably happen' },
                  { val: 5, label: 'Very Likely', desc: 'Almost certain to happen' },
                ].map(item => (
                  <div key={item.val} className="flex items-center gap-2 text-xs">
                    <span className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700 flex-shrink-0">{item.val}</span>
                    <span className="font-medium text-gray-700">{item.label}</span>
                    <span className="text-gray-400">— {item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Consequences Scale</p>
              <div className="space-y-1">
                {[
                  { val: 1, label: 'Minor', desc: 'No significant impact on quality' },
                  { val: 2, label: 'Minor Effects', desc: 'Small quality issues, easily resolved' },
                  { val: 3, label: 'Minor NCs', desc: 'Minor non-conformances observed' },
                  { val: 4, label: 'Major NCs', desc: 'Major non-conformances, rework needed' },
                  { val: 5, label: 'Total QMS Loss', desc: 'Loss of certification / customer' },
                ].map(item => (
                  <div key={item.val} className="flex items-center gap-2 text-xs">
                    <span className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700 flex-shrink-0">{item.val}</span>
                    <span className="font-medium text-gray-700">{item.label}</span>
                    <span className="text-gray-400">— {item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {RISK_LEVELS.map(l => <span key={l.label} className={`badge ${l.cls} text-xs`}>{l.range[0]}–{l.range[1]}: {l.label}</span>)}
          </div>
        </div>
      )
    },
    {
      label: 'Examples',
      content: (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {[
            { source: 'PESTLE', risk: 'Rising raw material costs reducing product margins and competitive position', l: 4, c: 3, controls: 'Dual sourcing, quarterly price reviews, contract price caps', pursue: true },
            { source: 'Internal Audit', risk: 'Calibration records not maintained for 3 pieces of measuring equipment', l: 3, c: 4, controls: 'Calibration schedule in place but not consistently followed', pursue: true },
            { source: 'Customer Complaint', risk: 'Risk of repeated late deliveries due to production scheduling gaps', l: 3, c: 3, controls: 'Current production planning via whiteboard — no formal system', pursue: true },
            { source: 'SWOT', risk: 'Key operator with specialist skills planning to retire in 18 months', l: 4, c: 4, controls: 'No succession plan or knowledge transfer in place', pursue: true },
            { source: 'PESTLE', risk: 'New import tariffs increasing cost of specialist components', l: 2, c: 2, controls: 'Existing UK supplier relationships, seek alternatives if needed', pursue: false },
          ].map((ex, i) => {
            const score = ex.l * ex.c;
            const level = getRiskLevel(score);
            return (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-800">{ex.risk}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Source: {ex.source} · Controls: {ex.controls}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className={`badge ${level?.cls} text-xs`}>{level?.label} ({score})</span>
                    <span className="text-xs text-gray-400">{ex.l}×{ex.c}</span>
                    {ex.pursue ? <span className="text-xs text-blue-600 font-medium">Pursued</span> : <span className="text-xs text-gray-400">Monitored</span>}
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
          <span className="font-semibold text-blue-900">Getting Started — Risk Register (SS-6A)</span>
        </div>
        <button onClick={dismiss} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="w-5 h-5" /></button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

const EMPTY_FORM = {
  source_of_risk: '', date_identified: '', identified_hazard_risk: '', current_controls: '',
  likelihood: '', consequences: '', will_risk_be_pursued: '', objective: '', date_set: '',
  plan_to_achieve_objective: '', required_resources: '', responsibility: '',
  to_be_completed_by: '', verification_of_completion: '', completion_date: '', status: ''
};

function Section6Risks() {
  const { showSuccess, showError } = useToast();
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRisk, setEditingRisk] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => { loadRisks(); }, []);

  const loadRisks = async () => {
    try {
      const response = await getRisks();
      setRisks(response.data);
    } catch (error) {
      showError('Failed to load risks');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRisk) {
        await updateRisk(editingRisk.id, formData);
        showSuccess('Risk updated successfully');
      } else {
        await createRisk(formData);
        showSuccess('Risk added successfully');
      }
      setShowForm(false); setEditingRisk(null); setFormData(EMPTY_FORM);
      loadRisks();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save risk'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (risk) => {
    setEditingRisk(risk);
    setFormData({
      source_of_risk: risk.source_of_risk || '', date_identified: risk.date_identified || '',
      identified_hazard_risk: risk.identified_hazard_risk || '', current_controls: risk.current_controls || '',
      likelihood: risk.likelihood || '', consequences: risk.consequences || '',
      will_risk_be_pursued: risk.will_risk_be_pursued || '', objective: risk.objective || '',
      date_set: risk.date_set || '', plan_to_achieve_objective: risk.plan_to_achieve_objective || '',
      required_resources: risk.required_resources || '', responsibility: risk.responsibility || '',
      to_be_completed_by: risk.to_be_completed_by || '', verification_of_completion: risk.verification_of_completion || '',
      completion_date: risk.completion_date || '', status: risk.status || ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteRisk(id);
      showSuccess('Risk deleted');
      loadRisks();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete risk'));
    }
  };

  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  if (loading) {
    return (
      <SectionContainer sectionNumber="6" sectionTitle="Planning" description="6.1 - Risk and Objective Register (SS-6A)">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const highRisks = risks.filter(r => r.risk_level === 'High' || r.risk_level === 'Very High');
  const pursued = risks.filter(r => r.will_risk_be_pursued === 'Yes');

  return (
    <SectionContainer
      sectionNumber="6"
      sectionTitle="Planning"
      pageTitle="Risk Register — SS-6A"
      description="6.1 — Identify, assess, and manage risks with linked objectives"
      breadcrumbs={[{ label: 'Section 6: Planning', path: '/section-6' }, { label: 'Risk Register' }]}
      actions={!showForm && (
        <button onClick={() => { setShowForm(true); setEditingRisk(null); setFormData(EMPTY_FORM); }} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />Add Risk
        </button>
      )}
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="card bg-gray-50 border-t-4 border-gray-400 text-center py-3">
          <div className="text-2xl font-bold text-gray-700">{risks.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total Risks</div>
        </div>
        <div className="card bg-red-50 border-t-4 border-red-500 text-center py-3">
          <div className="text-2xl font-bold text-red-600">{highRisks.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">High / Very High</div>
        </div>
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3">
          <div className="text-2xl font-bold text-blue-600">{pursued.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Being Actioned</div>
        </div>
        <div className="card bg-green-50 border-t-4 border-green-500 text-center py-3">
          <div className="text-2xl font-bold text-green-600">{risks.filter(r => r.status === 'Closed').length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Closed</div>
        </div>
      </div>

      {/* Risk Level Reference */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-xs font-semibold text-gray-500 self-center">Score guide:</span>
        {RISK_LEVELS.map(l => <span key={l.label} className={`badge ${l.cls} text-xs`}>{l.range[0]}–{l.range[1]}: {l.label}</span>)}
      </div>

      {showForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold">{editingRisk ? 'Edit Risk' : 'Add New Risk'}</h3>
            <button onClick={() => { setShowForm(false); setEditingRisk(null); setFormData(EMPTY_FORM); }} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="w-5 h-5" /></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Section 1: Identification */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">1. Risk Identification</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Source of Risk
                    <InfoTooltip text="Where was this risk identified? Common sources: SWOT analysis, PESTLE analysis, internal audit, customer complaint, NCR, management review, supplier issues." />
                  </label>
                  <input type="text" className="input" value={formData.source_of_risk}
                    onChange={e => update('source_of_risk', e.target.value)}
                    placeholder="e.g. SWOT Analysis, Internal Audit, Customer Complaint" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date Identified</label>
                  <input type="date" className="input" value={formData.date_identified} onChange={e => update('date_identified', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Risk Description *
                  <InfoTooltip text="Describe the risk clearly — what could go wrong, and what is the potential impact on quality or the QMS? Be specific enough that someone unfamiliar with the situation could understand it." />
                </label>
                <textarea rows="2" className="input" required placeholder="e.g. Key calibration records not being completed for CMM machine, leading to undetected product non-conformances passing to customers"
                  value={formData.identified_hazard_risk} onChange={e => update('identified_hazard_risk', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Controls
                  <InfoTooltip text="What controls are already in place to reduce this risk? E.g. procedures, inspection checks, calibration schedule, supplier approvals. These affect whether you need additional action." />
                </label>
                <textarea rows="2" className="input" placeholder="e.g. Calibration schedule in place but not consistently followed — no reminder system in use"
                  value={formData.current_controls} onChange={e => update('current_controls', e.target.value)} />
              </div>
            </div>

            {/* Section 2: Scoring */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">2. Risk Assessment (Likelihood × Consequences)</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Likelihood (1–5)
                    <InfoTooltip text="How likely is this risk to occur? 1 = Very Unlikely (rare edge case), 5 = Very Likely (almost certain to happen)." />
                  </label>
                  <select className="input" value={formData.likelihood} onChange={e => update('likelihood', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="1">1 — Very Unlikely</option>
                    <option value="2">2 — Small Chance</option>
                    <option value="3">3 — Reasonable Chance</option>
                    <option value="4">4 — Likely</option>
                    <option value="5">5 — Very Likely</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Consequences (1–5)
                    <InfoTooltip text="If this risk occurred, how bad would the impact be on quality? 1 = Minor inconvenience, 5 = Total failure of QMS or loss of certification." />
                  </label>
                  <select className="input" value={formData.consequences} onChange={e => update('consequences', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="1">1 — Minor (no significant quality impact)</option>
                    <option value="2">2 — Minor Effects (small issues, easily resolved)</option>
                    <option value="3">3 — Minor Non-conformances</option>
                    <option value="4">4 — Major Non-conformances</option>
                    <option value="5">5 — Total Loss of QMS</option>
                  </select>
                </div>
              </div>
              <LiveRiskScore likelihood={formData.likelihood} consequences={formData.consequences} />
            </div>

            {/* Section 3: Action Decision */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200 pb-1">3. Action Decision</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Will this risk be actively pursued?
                  <InfoTooltip text="For Medium/High/Very High risks, select Yes and complete the action plan below. For Very Low and Low risks, you can select No and just monitor them." />
                </label>
                <select className="input w-64" value={formData.will_risk_be_pursued} onChange={e => update('will_risk_be_pursued', e.target.value)}>
                  <option value="">Select...</option>
                  <option value="Yes">Yes — set objective and action plan</option>
                  <option value="No">No — monitor only</option>
                </select>
              </div>
            </div>

            {formData.will_risk_be_pursued === 'Yes' && (
              <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">4. Objective & Action Plan</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Objective
                    <InfoTooltip text="What specific, measurable outcome will address this risk? E.g. 'Implement automated calibration reminder system by Q2 2025 to ensure 100% of equipment is calibrated on time.'" />
                  </label>
                  <textarea rows="2" className="input" placeholder="e.g. Implement automated calibration reminders to ensure 100% on-time calibration of all measuring equipment"
                    value={formData.objective} onChange={e => update('objective', e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Plan to Achieve
                    <InfoTooltip text="List the specific steps to achieve the objective. Who does what, in what order?" />
                  </label>
                  <textarea rows="2" className="input" placeholder="e.g. 1. Quality Manager to set up calendar reminders by end of month&#10;2. Update calibration procedure SOP-7A to include reminder process&#10;3. Review effectiveness at next internal audit"
                    value={formData.plan_to_achieve_objective} onChange={e => update('plan_to_achieve_objective', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Owner
                      <InfoTooltip text="Who is responsible for achieving this objective? Name a specific person, not just a department." />
                    </label>
                    <input type="text" className="input" placeholder="e.g. Quality Manager" value={formData.responsibility} onChange={e => update('responsibility', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Required Resources</label>
                    <input type="text" className="input" placeholder="e.g. Software licence, 2 days staff time" value={formData.required_resources} onChange={e => update('required_resources', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Target Date
                      <InfoTooltip text="When should this objective be completed by? Set a realistic date." />
                    </label>
                    <input type="date" className="input" value={formData.to_be_completed_by} onChange={e => update('to_be_completed_by', e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Verification Method
                      <InfoTooltip text="How will you confirm this has been completed and is effective? E.g. 'Internal audit check', 'Quality Manager sign-off', 'Zero missed calibrations for 3 months'." />
                    </label>
                    <input type="text" className="input" placeholder="e.g. Internal audit check — zero missed calibrations for 3 consecutive months" value={formData.verification_of_completion} onChange={e => update('verification_of_completion', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select className="input" value={formData.status} onChange={e => update('status', e.target.value)}>
                      <option value="">Select...</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Closed">Closed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingRisk ? 'Update Risk' : 'Add Risk'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingRisk(null); setFormData(EMPTY_FORM); }} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Risks List */}
      {risks.length === 0 ? (
        <div className="empty-state">
          <ExclamationTriangleIcon className="empty-state-icon" />
          <h3 className="empty-state-title">No risks identified yet</h3>
          <p className="empty-state-text">Start by reviewing your SWOT and PESTLE analysis from Section 4. Transfer any threats or weaknesses with significant impact here as risks.</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4"><PlusIcon className="w-5 h-5 mr-2" />Add First Risk</button>
        </div>
      ) : (
        <div className="space-y-3">
          {risks.map(risk => {
            const level = risk.risk_level ? getRiskLevel(risk.risk_level === 'Very Low' ? 3 : risk.risk_level === 'Low' ? 8 : risk.risk_level === 'Medium' ? 13 : risk.risk_level === 'High' ? 18 : 25) : null;
            const levelByScore = risk.risk_score ? getRiskLevel(risk.risk_score) : null;
            const displayLevel = levelByScore || level;
            const isOverdue = risk.to_be_completed_by && new Date(risk.to_be_completed_by) < new Date() && risk.status !== 'Closed';
            return (
              <div key={risk.id} className={`card border-l-4 ${displayLevel?.border || 'border-gray-300'} hover:shadow-md transition-shadow`}>
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {risk.risk_score && displayLevel && (
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${displayLevel.bg} ${displayLevel.text} ring-1 ${displayLevel.border}`}>
                          {displayLevel.label} · {risk.risk_score}
                        </span>
                      )}
                      {risk.will_risk_be_pursued === 'Yes' && <span className="badge badge-blue text-xs">Actioned</span>}
                      {risk.will_risk_be_pursued === 'No' && <span className="badge badge-gray text-xs">Monitored</span>}
                      {risk.status === 'Closed' && <span className="badge badge-green text-xs">Closed</span>}
                      {isOverdue && <span className="badge badge-red text-xs">Overdue</span>}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{risk.identified_hazard_risk}</h3>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                      {risk.source_of_risk && <span>Source: <span className="font-medium text-gray-700">{risk.source_of_risk}</span></span>}
                      {risk.likelihood && risk.consequences && <span>Score: {risk.likelihood} × {risk.consequences} = {risk.risk_score}</span>}
                      {risk.date_identified && <span>Identified: {new Date(risk.date_identified).toLocaleDateString('en-GB')}</span>}
                    </div>
                    {risk.current_controls && <p className="text-xs text-gray-600 mb-2"><span className="font-medium">Controls:</span> {risk.current_controls}</p>}

                    {risk.will_risk_be_pursued === 'Yes' && risk.objective && (
                      <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-xs font-semibold text-blue-800 mb-1">Objective & Action</p>
                        <p className="text-xs text-gray-700">{risk.objective}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                          {risk.responsibility && <span>Owner: <span className="font-medium">{risk.responsibility}</span></span>}
                          {risk.to_be_completed_by && <span className={isOverdue ? 'text-red-600 font-medium' : ''}>Due: {new Date(risk.to_be_completed_by).toLocaleDateString('en-GB')}</span>}
                          {risk.status && <span>Status: <span className="font-medium">{risk.status}</span></span>}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(risk)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50"><PencilIcon className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteConfirm(risk.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50"><TrashIcon className="w-4 h-4" /></button>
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
            <div className="modal-header"><h3 className="font-semibold text-gray-900">Delete Risk</h3></div>
            <div className="modal-body"><p className="text-sm text-gray-600">Are you sure you want to delete this risk? This cannot be undone.</p></div>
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

export default Section6Risks;
