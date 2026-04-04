import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import { getPlanningInformation, updatePlanningInformation } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  PencilIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  InformationCircleIcon,
  XMarkIcon,
  ShieldExclamationIcon
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section6_planning_guide_v1';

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

function CompletionBar({ filled, total }) {
  const pct = total === 0 ? 0 : Math.round((filled / total) * 100);
  const color = pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-blue-500' : 'bg-amber-400';
  return (
    <div className="mb-6">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Section 6 overview completion</span>
        <span>{filled}/{total} fields filled · {pct}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function FormSection({ icon: Icon, title, hint, children }) {
  return (
    <div className="space-y-3">
      <div className="border-b border-gray-200 pb-2 flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5 text-gray-400" />}
        <div>
          <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
          {hint && <p className="text-xs text-gray-500">{hint}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-lg" />)}
      </div>
      <div className="h-28 bg-gray-200 rounded-lg" />
      <div className="h-28 bg-gray-200 rounded-lg" />
      <div className="h-28 bg-gray-200 rounded-lg" />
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
      label: 'What is Section 6?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            Section 6 is about <strong>Planning</strong> — how your organisation proactively manages what could go wrong (risks), what could go better (opportunities), what you're trying to achieve (quality objectives), and how you manage changes.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { num: '6.1', title: 'Risks & Opportunities', desc: 'What could affect your ability to deliver quality? Identify, assess, and act on risks from SWOT/PESTLE analysis.', icon: '⚠️', color: 'border-red-200' },
              { num: '6.2', title: 'Quality Objectives', desc: 'SMART goals linked to your quality policy. Must be measurable, monitored, and communicated to staff.', icon: '🎯', color: 'border-green-200' },
              { num: '6.3', title: 'Change Management', desc: 'When QMS changes are needed, plan and control them. Consider impact, resources, and responsibilities.', icon: '🔄', color: 'border-blue-200' },
              { num: 'SS-6A/6B', title: 'Action Planning', desc: 'For each significant risk or opportunity, create a linked objective with owner, deadline, and verification method.', icon: '📋', color: 'border-purple-200' },
            ].map((item, i) => (
              <div key={i} className={`bg-white rounded-lg p-3 border ${item.color}`}>
                <p className="text-lg mb-1">{item.icon}</p>
                <p className="font-bold text-xs text-gray-800 mb-1">{item.num} — {item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'What to Write Here',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">This page is the overview summary. The detail lives in sub-sections. Write a brief paragraph for each clause:</p>
          <div className="space-y-2">
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">6.1 — Risk & Opportunity Approach</p>
              <p className="text-xs text-gray-500 italic">"Risks and opportunities are identified through annual SWOT and PESTLE analyses (Section 4), internal audits, management reviews, and customer feedback. Each risk is assessed using a Likelihood × Consequence matrix (1–5 scale) and logged in the Risk Register (SS-6A). High and medium risks are addressed through quality objectives with assigned owners and target dates."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">6.2 — Quality Objectives Approach</p>
              <p className="text-xs text-gray-500 italic">"Quality objectives are set annually at management review, aligned with the quality policy. Objectives are SMART — specific, measurable, achievable, relevant, and time-bound. Progress is monitored monthly and reported at management review. Objectives are communicated to relevant staff."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">6.3 — Change Management</p>
              <p className="text-xs text-gray-500 italic">"Changes to the QMS are documented using the Change Request form (REC-6A). Each change is assessed for impact on the QMS, customers, and resources before approval. Responsibilities are assigned and changes are verified upon completion."</p>
            </div>
          </div>
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">Clause 6 is one of the most commonly non-conforming areas in ISO audits. Common questions:</p>
          <ul className="space-y-2">
            {[
              { q: '"Show me how you identify risks and opportunities"', a: 'Point to SWOT (Section 4), PESTLE (Section 4), and the Risk Register. Auditors want to see the link from analysis → risk log → action.' },
              { q: '"Are your quality objectives measurable?"', a: 'Objectives must have a numeric or binary target (e.g. "95% on-time delivery", not "improve delivery"). Show the target and how you track it.' },
              { q: '"How do you monitor progress against objectives?"', a: 'Point to your Objectives page with performance readings. Auditors want to see actual data being captured periodically.' },
              { q: '"How do you manage changes to the QMS?"', a: 'Show the Change Management log. Even small changes should be logged — updating a procedure, changing a supplier, introducing new equipment.' },
            ].map((item, i) => (
              <li key={i} className="bg-white rounded-lg p-3 border border-gray-200">
                <p className="text-xs font-semibold text-gray-800 mb-1">{item.q}</p>
                <p className="text-xs text-gray-600">{item.a}</p>
              </li>
            ))}
          </ul>
        </div>
      )
    }
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Getting Started — Section 6: Planning</span>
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

function Section6Planning() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [planningInfo, setPlanningInfo] = useState({
    riskOpportunityApproach: '',
    objectivesApproach: '',
    changeManagementApproach: '',
    planningOverview: ''
  });

  useEffect(() => { loadPlanningInfo(); }, []);

  const loadPlanningInfo = async () => {
    try {
      const response = await getPlanningInformation();
      if (response.data && (response.data.company_id || response.data.id)) {
        setPlanningInfo({
          riskOpportunityApproach: response.data.risk_opportunity_approach || '',
          objectivesApproach: response.data.objectives_approach || '',
          changeManagementApproach: response.data.change_management_approach || '',
          planningOverview: response.data.planning_overview || ''
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load planning information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePlanningInformation({
        risk_opportunity_approach: planningInfo.riskOpportunityApproach,
        objectives_approach: planningInfo.objectivesApproach,
        change_management_approach: planningInfo.changeManagementApproach,
        planning_overview: planningInfo.planningOverview
      });
      showSuccess('Planning information saved successfully');
      setIsEditing(false);
      loadPlanningInfo();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save planning information');
    } finally {
      setSaving(false);
    }
  };

  const filledCount = [planningInfo.riskOpportunityApproach, planningInfo.objectivesApproach, planningInfo.changeManagementApproach].filter(Boolean).length;

  const quickLinks = [
    { title: 'Risk Register', description: 'SS-6A — Identify & assess risks (ISO 6.1)', path: '/section-6/risks', icon: ExclamationTriangleIcon, bgColor: 'bg-red-50', borderColor: 'border-red-500', textColor: 'text-red-700' },
    { title: 'Opportunity Register', description: 'SS-6B — Identify & evaluate opportunities (ISO 6.1)', path: '/section-6/opportunities', icon: LightBulbIcon, bgColor: 'bg-yellow-50', borderColor: 'border-yellow-500', textColor: 'text-yellow-700' },
    { title: 'Quality Objectives', description: 'SMART goals with progress tracking (ISO 6.2)', path: '/section-6/objectives', icon: CheckCircleIcon, bgColor: 'bg-green-50', borderColor: 'border-green-500', textColor: 'text-green-700' },
    { title: 'Change Management', description: 'Planned & controlled QMS changes (ISO 6.3)', path: '/section-6/changes', icon: ArrowPathIcon, bgColor: 'bg-blue-50', borderColor: 'border-blue-500', textColor: 'text-blue-700' },
    { title: 'Documents', description: 'Section 6 document repository', path: '/section-6/documents', icon: DocumentTextIcon, bgColor: 'bg-purple-50', borderColor: 'border-purple-500', textColor: 'text-purple-700' }
  ];

  const clauses = [
    {
      key: 'riskOpportunityApproach',
      number: '6.1',
      title: 'Actions to address risks and opportunities',
      icon: ShieldExclamationIcon,
      borderColor: 'border-red-400',
      iconColor: 'text-red-600',
      required: true,
      tooltip: 'Describe your systematic approach to finding and managing risks. Include how risks are identified (SWOT, PESTLE, audits), how they are scored, and when they are reviewed.',
      hint: 'The most important clause — describe your risk identification and scoring process.',
      placeholder: 'Risks and opportunities are identified through annual SWOT and PESTLE analyses (Section 4), internal audits (Section 9), management reviews, and customer complaints/NCRs.\n\nEach risk is assessed using a Likelihood × Consequence matrix (1–5 scale). Risk scores are calculated automatically:\n• Very Low (1–5): Monitor only\n• Low (6–10): Review at management review\n• Medium (11–15): Action required\n• High (16–20): Urgent action required\n• Very High (25): Immediate action required\n\nRisks are logged in the Risk Register (SS-6A). High and medium risks are addressed through quality objectives with assigned owners and target completion dates. All risks are reviewed at quarterly management review.'
    },
    {
      key: 'objectivesApproach',
      number: '6.2',
      title: 'Quality objectives and planning to achieve them',
      icon: CheckCircleIcon,
      borderColor: 'border-green-400',
      iconColor: 'text-green-600',
      required: false,
      tooltip: 'Explain how quality objectives are set, who sets them, how they are measured, and how often they are reviewed. ISO requires objectives to be measurable.',
      hint: 'Describe how objectives are set and monitored — they must be measurable.',
      placeholder: 'Quality objectives are established annually at management review, aligned with the quality policy. Objectives are SMART:\n• Specific — clearly defined with a measurable target\n• Measurable — tracked with actual performance readings\n• Achievable — resourced and assigned to an owner\n• Relevant — linked to quality policy commitments and identified risks/opportunities\n• Time-bound — with a defined deadline\n\nProgress is monitored monthly and reported at management review. Objectives are communicated to all relevant staff. Underperforming objectives trigger a review of the plan and, if necessary, a corrective action.'
    },
    {
      key: 'changeManagementApproach',
      number: '6.3',
      title: 'Planning of changes',
      icon: ArrowPathIcon,
      borderColor: 'border-blue-400',
      iconColor: 'text-blue-600',
      required: false,
      tooltip: 'Describe how QMS changes are managed — who can request them, how they are approved, and how impact is assessed. Reference the Change Request form (REC-6A).',
      hint: 'Explain how you control changes to the QMS — planning, approval, impact assessment.',
      placeholder: 'When changes to the QMS are required, they are managed using the Change Request process (REC-6A). All proposed changes must:\n\n1. Be documented with a clear description and reason for change\n2. Undergo an impact assessment — considering effect on QMS integrity, customers, resources, and responsibilities\n3. Be approved by the Quality Manager or Managing Director before implementation\n4. Be implemented in a controlled manner with clear responsibilities\n5. Be verified for effectiveness after completion\n\nChanges that may trigger this process include: updates to procedures or work instructions, introduction of new equipment, supplier changes, regulatory requirement changes, corrective actions, and structural changes.'
    }
  ];

  if (loading) {
    return (
      <SectionContainer sectionNumber="6" sectionTitle="Planning" description="Actions to address risks and opportunities, quality objectives, and planning of changes" isoClause="6">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="6"
      sectionTitle="Planning"
      description="Actions to address risks and opportunities, quality objectives, and planning of changes"
      isoClause="6"
      actions={
        !isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn btn-primary">
            <PencilIcon className="w-5 h-5 mr-2" />
            Edit Planning Info
          </button>
        )
      }
    >
      <GettingStartedGuide />
      <CompletionBar filled={filledCount} total={3} />

      {/* Sub-section quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {quickLinks.map((link) => (
          <Link key={link.path} to={link.path} className={`card border-l-4 ${link.borderColor} ${link.bgColor} flex items-center gap-3 hover:shadow-md transition-shadow py-3`}>
            <link.icon className={`w-6 h-6 flex-shrink-0 ${link.textColor}`} />
            <div className="flex-1 min-w-0">
              <h3 className={`font-semibold text-sm ${link.textColor}`}>{link.title}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{link.description}</p>
            </div>
            <ArrowRightIcon className="w-4 h-4 flex-shrink-0 text-gray-400" />
          </Link>
        ))}
      </div>

      {isEditing ? (
        <div className="card">
          <h2 className="text-lg font-bold mb-6">Edit Planning Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="space-y-8">
              {clauses.map((clause) => {
                const Icon = clause.icon;
                return (
                  <FormSection key={clause.key} icon={Icon} title={`${clause.number} — ${clause.title}`} hint={clause.hint}>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {clause.number === '6.1' ? 'Risk & Opportunity Approach' : clause.number === '6.2' ? 'Quality Objectives Approach' : 'Change Management Approach'}
                        {clause.required && <span className="text-red-500 ml-1">*</span>}
                        <InfoTooltip text={clause.tooltip} />
                      </label>
                      <textarea
                        rows={7}
                        required={clause.required}
                        className="input"
                        placeholder={clause.placeholder}
                        value={planningInfo[clause.key]}
                        onChange={(e) => setPlanningInfo({ ...planningInfo, [clause.key]: e.target.value })}
                      />
                    </div>
                  </FormSection>
                );
              })}
            </div>
            <div className="flex gap-2 mt-8 pt-4 border-t border-gray-200">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              <button type="button" onClick={() => { setIsEditing(false); loadPlanningInfo(); }} className="btn btn-secondary" disabled={saving}>Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {clauses.map((clause) => {
            const Icon = clause.icon;
            const value = planningInfo[clause.key];
            return (
              <div key={clause.key} className={`card border-l-4 ${clause.borderColor}`}>
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${clause.iconColor}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-400 mb-0.5">ISO {clause.number}</p>
                    <h3 className="font-semibold text-gray-800 text-sm mb-2">{clause.title}</h3>
                    {value ? (
                      <p className="text-sm text-gray-700 whitespace-pre-line">{value}</p>
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-400 italic">Not documented yet.</p>
                        <button onClick={() => setIsEditing(true)} className="text-xs text-blue-600 hover:underline">Add now →</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionContainer>
  );
}

export default Section6Planning;
