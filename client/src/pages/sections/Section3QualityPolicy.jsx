import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PencilIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  ClockIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  SparklesIcon,
  UserCircleIcon,
  CalendarDaysIcon,
  DocumentCheckIcon,
  StarIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { getQualityPolicy, updateQualityPolicy } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

// ─────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────

const GUIDE_KEY = 'eziso_section3_guide_v1';

const POLICY_FIELDS = [
  'policyStatement', 'customerFocus', 'continuousImprovement',
  'complianceCommitment', 'objectives', 'commitments',
  'approvedBy', 'nextReviewDate',
];

const STATUS_CONFIG = {
  approved:     { badge: 'badge-green',  label: 'Approved',     icon: CheckCircleIcon  },
  draft:        { badge: 'badge-gray',   label: 'Draft',        icon: PencilIcon       },
  under_review: { badge: 'badge-yellow', label: 'Under Review', icon: ClockIcon        },
};

// ─────────────────────────────────────────────────────────
// Helper components
// ─────────────────────────────────────────────────────────

function InfoTooltip({ content, wide = false }) {
  return (
    <span className="relative inline-flex items-center group/tip ml-1.5 cursor-help align-middle">
      <span className="w-4 h-4 rounded-full bg-gray-100 text-gray-400 text-[10px] font-bold flex items-center justify-center group-hover/tip:bg-blue-100 group-hover/tip:text-blue-600 transition-colors select-none leading-none">
        ?
      </span>
      <span className={`absolute left-6 top-0 z-[60] ${wide ? 'w-80' : 'w-64'} bg-gray-900 text-white text-xs rounded-xl p-3 shadow-2xl leading-relaxed pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150 whitespace-normal`}>
        {content}
        <span className="absolute right-full top-3 border-4 border-transparent border-r-gray-900" />
      </span>
    </span>
  );
}

function CharCount({ current, max }) {
  const pct = (current || 0) / max;
  return (
    <span className={`text-[11px] ${pct > 0.9 ? 'text-amber-500 font-medium' : 'text-gray-400'}`}>
      {current || 0}/{max}
    </span>
  );
}

function CompletionBar({ info }) {
  const filled = POLICY_FIELDS.filter(f => info[f] && String(info[f]).trim().length > 0).length;
  const pct    = Math.round((filled / POLICY_FIELDS.length) * 100);
  const color  = pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-primary-500' : 'bg-amber-500';
  const label  = pct === 100 ? 'Complete' : pct >= 60 ? 'Good progress' : 'Incomplete';
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap font-medium">
        {filled}/{POLICY_FIELDS.length} fields · {label}
      </span>
    </div>
  );
}

function FormSection({ icon: Icon, title, hint, children }) {
  return (
    <div className="pt-5 first:pt-0">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
        <div className="p-1.5 bg-gray-100 rounded-lg"><Icon className="w-4 h-4 text-gray-500" /></div>
        <div>
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
          {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

/** Lifecycle workflow stepper */
function PolicyWorkflow({ status }) {
  const steps = [
    { key: 'draft',        label: 'Draft'        },
    { key: 'under_review', label: 'Under Review' },
    { key: 'approved',     label: 'Approved'     },
  ];
  const idx = steps.findIndex(s => s.key === status);
  return (
    <div className="flex items-center gap-1">
      {steps.map((s, i) => (
        <React.Fragment key={s.key}>
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            i === idx   ? 'bg-primary-600 text-white' :
            i < idx     ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-400'
          }`}>
            {i < idx && <CheckCircleIcon className="w-3 h-3" />}
            {s.label}
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-px ${i < idx ? 'bg-green-300' : 'bg-gray-200'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

function GettingStartedGuide() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(GUIDE_KEY) === 'true'; } catch { return false; }
  });
  const [tab, setTab] = useState('what');

  const dismiss = () => { setDismissed(true); try { localStorage.setItem(GUIDE_KEY, 'true'); } catch {} };
  const reopen  = () => { setDismissed(false); try { localStorage.removeItem(GUIDE_KEY); } catch {} };

  if (dismissed) {
    return (
      <button onClick={reopen} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-primary-600 transition-colors mb-4">
        <InformationCircleIcon className="w-4 h-4" />
        Show Section 3 guidance
      </button>
    );
  }

  return (
    <div className="card mb-5 border-blue-100 bg-gradient-to-br from-blue-50/60 to-white">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
            <ShieldCheckIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Section 3 — Quality Policy (ISO 9001:2015 Clause 5.2)</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              A documented commitment from top management — the foundation of your entire QMS.
            </p>
          </div>
        </div>
        <button onClick={dismiss} className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 ml-4">
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-1 border-b border-blue-100 mb-4">
        {[
          { id: 'what',     label: 'What is it?'        },
          { id: 'required', label: 'Required Elements'  },
          { id: 'writing',  label: 'Writing Tips'       },
          { id: 'workflow', label: 'Approval Workflow'  },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-t-lg transition-colors border-b-2 -mb-px ${
              tab === t.id
                ? 'text-primary-700 border-primary-500 bg-white'
                : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-blue-50/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'what' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <ShieldCheckIcon className="w-3.5 h-3.5" /> What is a Quality Policy?
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              A short, signed statement from top management declaring their commitment to quality. It is the most public-facing document in your QMS — displayed in your facility and shown to every auditor.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <StarIcon className="w-3.5 h-3.5" /> ISO 5.2 requirements
            </p>
            <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
              <li>✓ Appropriate to the organisation's context</li>
              <li>✓ Commitment to satisfy applicable requirements</li>
              <li>✓ Commitment to continual improvement</li>
              <li>✓ Communicated & understood internally</li>
              <li>✓ Available to interested parties</li>
              <li>✓ Reviewed at least annually</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <SparklesIcon className="w-3.5 h-3.5" /> What auditors check
            </p>
            <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
              <li>• Is it signed and dated by top management?</li>
              <li>• Does it reference customer requirements?</li>
              <li>• Does it mention continual improvement?</li>
              <li>• Is it displayed / communicated to staff?</li>
              <li>• Has it been reviewed in the last 12 months?</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'required' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              title: 'Policy Statement', required: true,
              desc: 'The main body of the policy — 1–3 paragraphs stating the organisation\'s commitment to quality. This is the text displayed on posters and shown to auditors.',
            },
            {
              title: 'Customer Focus', required: true,
              desc: 'ISO 5.2 explicitly requires a commitment to meeting customer and applicable requirements. Your policy must reference customers.',
            },
            {
              title: 'Continual Improvement', required: true,
              desc: 'ISO 5.2 explicitly requires a commitment to continually improve the QMS. The phrase "continual improvement" should appear in your policy.',
            },
            {
              title: 'Compliance Commitment', required: false,
              desc: 'A commitment to comply with applicable statutory, regulatory and other requirements. Strongly recommended as auditors often ask about this.',
            },
            {
              title: 'Objectives Framework', required: false,
              desc: 'How the policy provides a framework for setting quality objectives (ISO 6.2). Describes the approach to goal-setting.',
            },
            {
              title: 'Key Commitments', required: false,
              desc: 'A bulleted list of specific commitments extracted from the policy. Useful for staff notice boards and communication.',
            },
          ].map(item => (
            <div key={item.title} className="bg-white rounded-xl border border-gray-100 p-3 flex gap-2.5">
              <span className={`badge flex-shrink-0 mt-0.5 ${item.required ? 'badge-red' : 'badge-gray'}`}>
                {item.required ? 'Required' : 'Optional'}
              </span>
              <div>
                <p className="text-xs font-semibold text-gray-700">{item.title}</p>
                <p className="text-[11px] text-gray-400 leading-snug mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'writing' && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">A Quality Policy should be concise, meaningful and specific to your organisation. Avoid generic corporate language.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-gray-100 p-3">
              <p className="text-xs font-semibold text-green-700 mb-2">✓ Good example (Manufacturing)</p>
              <p className="text-[11px] text-gray-600 italic leading-snug">
                "Acme Engineering is committed to delivering precision-machined components that consistently meet customer specifications and applicable regulatory requirements. We invest in our people, processes and technology to drive continual improvement across all our operations. This policy is reviewed annually by the Managing Director."
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-3">
              <p className="text-xs font-semibold text-red-600 mb-2">✗ Avoid this (too vague)</p>
              <p className="text-[11px] text-gray-600 italic leading-snug">
                "We are committed to quality in everything we do. We aim to satisfy our customers and improve our business. Quality is everyone's responsibility."
              </p>
              <p className="text-[11px] text-red-500 mt-1.5">Missing: what you do, specific requirements, improvement commitment.</p>
            </div>
          </div>
          <div className="bg-blue-50 rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5">Template you can adapt:</p>
            <p className="text-[11px] text-gray-600 italic leading-snug">
              "[Company name] is committed to [what you do] that meet/exceed customer expectations and comply with applicable regulatory requirements. We are dedicated to the continual improvement of our Quality Management System through [specific actions]. This policy is reviewed annually and communicated to all personnel."
            </p>
          </div>
        </div>
      )}

      {tab === 'workflow' && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">Follow these steps to create and formally approve your Quality Policy.</p>
          <div className="space-y-2">
            {[
              { step: '1', title: 'Write the Policy',     desc: 'Click "Edit Draft" to write the policy statement and fill in the supporting elements. Save as Draft.', color: 'bg-gray-100 text-gray-600' },
              { step: '2', title: 'Add Approver Name',    desc: 'Enter the name and title of the person approving the policy (usually the Managing Director or CEO).', color: 'bg-gray-100 text-gray-600' },
              { step: '3', title: 'Set Review Date',      desc: 'Set the Next Review Date to 12 months from today. ISO requires annual review at Management Review.', color: 'bg-gray-100 text-gray-600' },
              { step: '4', title: 'Approve the Policy',   desc: 'Click "Approve Policy". This records today\'s date as the approval date and marks the policy as Approved.', color: 'bg-green-100 text-green-700' },
              { step: '5', title: 'Communicate & Display',desc: 'Print and display the policy. Email it to all staff. Ensure new starters read it during induction.', color: 'bg-primary-100 text-primary-700' },
            ].map(item => (
              <div key={item.step} className="flex gap-3 bg-white rounded-lg border border-gray-100 p-3">
                <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${item.color}`}>
                  {item.step}
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{item.title}</p>
                  <p className="text-[11px] text-gray-400 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-5 bg-gray-100 rounded-lg w-full" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl" />)}
      </div>
      <div className="h-48 bg-gray-100 rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-28 bg-gray-100 rounded-xl" />
        <div className="h-28 bg-gray-100 rounded-xl" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────

function Section3QualityPolicy() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [loading, setLoading]     = useState(true);
  const [formError, setFormError] = useState('');
  const [policyInfo, setPolicyInfo] = useState({
    policyStatement: '', commitments: '', objectives: '',
    customerFocus: '', continuousImprovement: '', complianceCommitment: '',
    version: '1.0', approvedBy: '', approvalDate: '',
    reviewDate: '', nextReviewDate: '', status: 'draft',
  });

  useEffect(() => { loadPolicyInfo(); }, []);

  const loadPolicyInfo = async () => {
    try {
      const response = await getQualityPolicy();
      if (response.data) {
        setPolicyInfo({
          policyStatement:       response.data.policyStatement       || '',
          commitments:           response.data.commitments           || '',
          objectives:            response.data.objectives            || '',
          customerFocus:         response.data.customerFocus         || '',
          continuousImprovement: response.data.continuousImprovement || '',
          complianceCommitment:  response.data.complianceCommitment  || '',
          version:               response.data.version               || '1.0',
          approvedBy:            response.data.approvedBy            || '',
          approvalDate:          response.data.approvalDate          || '',
          reviewDate:            response.data.reviewDate            || '',
          nextReviewDate:        response.data.nextReviewDate        || '',
          status:                response.data.status                || 'draft',
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to load quality policy');
    } finally {
      setLoading(false);
    }
  };

  const set = (field, value) => setPolicyInfo(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!policyInfo.policyStatement?.trim()) { setFormError('Policy Statement is required'); return; }
    if (!policyInfo.customerFocus?.trim())   { setFormError('Customer Focus Commitment is required by ISO 5.2'); return; }
    if (!policyInfo.continuousImprovement?.trim()) { setFormError('Continual Improvement Commitment is required by ISO 5.2'); return; }
    setSaving(true);
    try {
      await updateQualityPolicy(policyInfo);
      showSuccess('Quality policy saved');
      setIsEditing(false);
      loadPolicyInfo();
    } catch (error) {
      const msg = error.response?.data?.error?.message || 'Failed to save quality policy';
      showError(msg);
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!policyInfo.approvedBy?.trim()) {
      showError('Add the approver\'s name before approving. Click "Edit Draft" to add it.');
      return;
    }
    if (!policyInfo.policyStatement?.trim()) {
      showError('Add a Policy Statement before approving. Click "Edit Draft" to add content.');
      return;
    }
    try {
      await updateQualityPolicy({
        ...policyInfo,
        status: 'approved',
        approvalDate: new Date().toISOString().split('T')[0],
      });
      showSuccess('Quality policy approved');
      loadPolicyInfo();
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to approve quality policy');
    }
  };

  const handleCancel = () => { setIsEditing(false); setFormError(''); loadPolicyInfo(); };

  if (loading) {
    return (
      <SectionContainer sectionNumber="3" sectionTitle="Quality Policy" description="Loading…">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const statusConfig  = STATUS_CONFIG[policyInfo.status] || STATUS_CONFIG.draft;
  const StatusIcon    = statusConfig.icon;
  const isEmpty       = !policyInfo.policyStatement?.trim();
  const missing       = POLICY_FIELDS.filter(f => !policyInfo[f] || String(policyInfo[f]).trim().length === 0);
  const fieldLabels   = {
    policyStatement: 'Policy Statement', customerFocus: 'Customer Focus',
    continuousImprovement: 'Continual Improvement', complianceCommitment: 'Compliance',
    objectives: 'Objectives Framework', commitments: 'Key Commitments',
    approvedBy: 'Approved By', nextReviewDate: 'Next Review Date',
  };

  // Review overdue check
  const isReviewOverdue = policyInfo.nextReviewDate &&
    new Date(policyInfo.nextReviewDate) < new Date() &&
    policyInfo.status === 'approved';

  const isReviewDueSoon = policyInfo.nextReviewDate &&
    !isReviewOverdue &&
    new Date(policyInfo.nextReviewDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const canApprove = (policyInfo.status === 'draft' || policyInfo.status === 'under_review') && !isEditing;

  return (
    <SectionContainer
      sectionNumber="3"
      sectionTitle="Quality Policy"
      description="Top management's documented commitment to quality — ISO 9001:2015 Clause 5.2"
      isoClause="5.2"
      actions={
        <>
          {!isEditing && policyInfo.status === 'approved' && (
            <button onClick={() => setIsEditing(true)} className="btn btn-secondary">
              <PencilIcon className="w-4 h-4" />
              Revise Policy
            </button>
          )}
          {canApprove && (
            <>
              <button onClick={() => setIsEditing(true)} className="btn btn-secondary">
                <PencilIcon className="w-4 h-4" />
                Edit Draft
              </button>
              <button onClick={handleApprove} className="btn btn-primary">
                <CheckCircleIcon className="w-4 h-4" />
                Approve Policy
              </button>
            </>
          )}
        </>
      }
    >

      {/* ── Guidance ────────────────────────────── */}
      <GettingStartedGuide />

      {/* ── Completion bar ──────────────────────── */}
      <div className="mb-5">
        <CompletionBar info={policyInfo} />
      </div>

      {/* ── Status + workflow ───────────────────── */}
      <div className="card mb-5 py-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`badge ${statusConfig.badge}`}>
              <StatusIcon className="w-3 h-3" />
              {statusConfig.label}
            </span>
            <span className="badge badge-gray">v{policyInfo.version}</span>
          </div>
          <div className="flex-1 min-w-0">
            <PolicyWorkflow status={policyInfo.status} />
          </div>
        </div>
      </div>

      {/* ── Review overdue / due soon warnings ──── */}
      {isReviewOverdue && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
          <ExclamationTriangleIcon className="w-4 h-4 text-red-500 flex-shrink-0" />
          <p className="text-xs text-red-700 flex-1">
            <span className="font-semibold">Policy review overdue.</span> Due{' '}
            {new Date(policyInfo.nextReviewDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
            Review and update the policy, then re-approve it.
          </p>
          <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs py-1 px-3 flex-shrink-0">Review Now</button>
        </div>
      )}
      {isReviewDueSoon && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-4">
          <ClockIcon className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <p className="text-xs text-amber-700 flex-1">
            <span className="font-semibold">Review due soon.</span> Scheduled for{' '}
            {new Date(policyInfo.nextReviewDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
          </p>
        </div>
      )}

      {isEditing ? (
        /* ══════════════════════════════════════════
           EDIT MODE
           ══════════════════════════════════════════ */
        <div className="card">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Edit Quality Policy</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Complete all Required fields. After saving, use "Approve Policy" to formally activate it.
              </p>
            </div>
            <button onClick={handleCancel} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-5">
              <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-0 divide-y divide-gray-100">

            {/* ── 1. Policy Statement ──────────────── */}
            <FormSection
              icon={ShieldCheckIcon}
              title="Policy Statement"
              hint="The main body of your Quality Policy — the text displayed to staff and shown to auditors."
            >
              <div>
                <label className="label flex items-center">
                  Quality Policy Statement <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">The heart of your QMS — 1–3 paragraphs.</p>
                      <p className="mb-1">Must be specific to your business. Include what you make/do, your commitment to customers, and a phrase about continual improvement. It is signed by your MD or CEO.</p>
                      <p className="text-gray-300">See the "Writing Tips" tab in the guide above for a full example.</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={6}
                  className="input"
                  placeholder={`Write the policy statement that will be signed and displayed.\n\nTip: include —\n• What your company makes/does\n• Commitment to meeting customer requirements\n• Commitment to continual improvement\n• Reference to compliance with applicable requirements`}
                  value={policyInfo.policyStatement}
                  onChange={e => set('policyStatement', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-400">This text will appear on your printed policy document. Keep it meaningful and specific.</p>
                  <CharCount current={policyInfo.policyStatement.length} max={5000} />
                </div>
              </div>
            </FormSection>

            {/* ── 2. ISO Required Commitments ─────── */}
            <FormSection
              icon={CheckCircleIcon}
              title="ISO Required Commitments"
              hint="ISO 5.2 requires these three commitments to be explicitly stated in your policy."
            >
              <div>
                <label className="label flex items-center">
                  Customer Focus Commitment <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip content="ISO 5.2.1 requires the policy to include a commitment to satisfying customer requirements and applicable statutory/regulatory requirements. State specifically how you demonstrate customer focus." />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={`How does your policy demonstrate commitment to customers?\n\nExample: "We are committed to understanding and consistently meeting our customers' requirements, delivering products on time to agreed specifications, and actively seeking feedback to improve customer satisfaction."`}
                  value={policyInfo.customerFocus}
                  onChange={e => set('customerFocus', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={policyInfo.customerFocus.length} max={1000} />
                </div>
              </div>

              <div>
                <label className="label flex items-center">
                  Continual Improvement Commitment <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip content="ISO 5.2.1 requires a commitment to continual improvement of the QMS. The phrase 'continual improvement' should appear in your policy. Describe how you pursue improvement — e.g. through objectives, audits, management review." />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={`How does your policy demonstrate commitment to continual improvement?\n\nExample: "We are committed to continually improving our Quality Management System through the setting and monitoring of quality objectives, regular internal audits, and annual management review."`}
                  value={policyInfo.continuousImprovement}
                  onChange={e => set('continuousImprovement', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={policyInfo.continuousImprovement.length} max={1000} />
                </div>
              </div>

              <div>
                <label className="label flex items-center">
                  Compliance Commitment
                  <InfoTooltip content="A commitment to comply with applicable statutory, regulatory and other requirements. While not a separate ISO clause, auditors always ask about this. Strongly recommended." />
                </label>
                <textarea
                  rows={2}
                  className="input"
                  placeholder={`Example: "We are committed to complying with all applicable legal, regulatory and customer-specified requirements relevant to our products and services."`}
                  value={policyInfo.complianceCommitment}
                  onChange={e => set('complianceCommitment', e.target.value)}
                />
              </div>

              <div>
                <label className="label flex items-center">
                  Framework for Quality Objectives
                  <InfoTooltip content="ISO 5.2.1 requires the policy to provide a framework for establishing quality objectives (ISO 6.2). Describe how the policy drives goal-setting — e.g. annual objectives aligned to the policy commitments, reviewed at management review." />
                </label>
                <textarea
                  rows={2}
                  className="input"
                  placeholder={`Example: "Quality objectives are set annually, aligned to this policy, communicated to relevant staff, and reviewed at each Management Review meeting."`}
                  value={policyInfo.objectives}
                  onChange={e => set('objectives', e.target.value)}
                />
              </div>
            </FormSection>

            {/* ── 3. Key Commitments ───────────────── */}
            <FormSection
              icon={StarIcon}
              title="Key Commitments"
              hint="A bulleted summary — useful for staff notice boards and new starter induction packs."
            >
              <div>
                <label className="label flex items-center">
                  Key Commitments List
                  <InfoTooltip content="A simplified bullet-point version of your policy commitments. Staff read this on notice boards. Keep each commitment to one line. Extract the key promises from your policy statement above." />
                </label>
                <textarea
                  rows={4}
                  className="input"
                  placeholder={`List the commitments staff should remember:\n• Deliver products that meet customer specifications first time\n• Comply with all applicable statutory and regulatory requirements\n• Continually improve our processes, products and QMS\n• Investigate all non-conformances and implement corrective actions\n• Review this policy annually at Management Review`}
                  value={policyInfo.commitments}
                  onChange={e => set('commitments', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={policyInfo.commitments.length} max={2000} />
                </div>
              </div>
            </FormSection>

            {/* ── 4. Version & Approval ────────────── */}
            <FormSection
              icon={DocumentCheckIcon}
              title="Version & Approval"
              hint="Record who approved the policy and when it was last reviewed."
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label flex items-center">
                    Version
                    <InfoTooltip content="Start at 1.0. Increment to 2.0 (or 1.1 for minor changes) each time the policy is revised and re-approved. Include a revision history in your policy document if you have one." />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. 1.0"
                    value={policyInfo.version}
                    onChange={e => set('version', e.target.value)}
                  />
                </div>

                <div>
                  <label className="label flex items-center">
                    Approved By
                    <InfoTooltip content="The full name and job title of the person who signs off the policy. This must be a senior leader — typically the Managing Director or CEO. The policy has no authority without a named approver." />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. John Smith, Managing Director"
                    value={policyInfo.approvedBy}
                    onChange={e => set('approvedBy', e.target.value)}
                  />
                  {!policyInfo.approvedBy && (
                    <p className="text-xs text-amber-500 mt-1">Required to approve the policy.</p>
                  )}
                </div>

                <div>
                  <label className="label flex items-center">
                    Status
                    <InfoTooltip content="Set to 'Under Review' while the policy is being revised by multiple people. To formally approve it, save and then click the 'Approve Policy' button — this records today's date as the approval date." />
                  </label>
                  <select className="input" value={policyInfo.status} onChange={e => set('status', e.target.value)}>
                    <option value="draft">Draft</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Use "Approve Policy" button to formally approve and record the date.</p>
                </div>

                <div>
                  <label className="label flex items-center">
                    Last Review Date
                    <InfoTooltip content="The date this policy was last reviewed — even if no changes were made. Set this to today if you are reviewing/updating the policy now." />
                  </label>
                  <input type="date" className="input" value={policyInfo.reviewDate} onChange={e => set('reviewDate', e.target.value)} />
                </div>

                <div className="sm:col-span-2">
                  <label className="label flex items-center">
                    Next Review Date
                    <InfoTooltip content="ISO 9001 requires the policy to be reviewed at least annually. Set this to 12 months from today. Auditors will check this date — if it's in the past they will raise a finding." />
                  </label>
                  <input type="date" className="input" value={policyInfo.nextReviewDate} onChange={e => set('nextReviewDate', e.target.value)} />
                  <p className="text-xs text-gray-400 mt-1">Tip: set to 12 months from today. Review at each annual Management Review meeting.</p>
                </div>
              </div>
            </FormSection>

          </form>

          <div className="flex gap-3 mt-6 pt-5 border-t border-gray-100">
            <button disabled={saving} onClick={handleSubmit} className="btn btn-primary">
              {saving ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving…
                </>
              ) : 'Save Changes'}
            </button>
            <button type="button" onClick={handleCancel} disabled={saving} className="btn btn-secondary">Cancel</button>
            {policyInfo.approvedBy && policyInfo.policyStatement && (
              <button
                type="button"
                onClick={handleApprove}
                disabled={saving}
                className="btn btn-primary bg-green-600 hover:bg-green-700 ml-auto"
              >
                <CheckCircleIcon className="w-4 h-4" />
                Save & Approve
              </button>
            )}
          </div>
        </div>

      ) : (
        /* ══════════════════════════════════════════
           VIEW MODE
           ══════════════════════════════════════════ */
        <div className="space-y-4">

          {isEmpty ? (
            /* Empty state */
            <div className="card flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <ShieldCheckIcon className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-1">Quality Policy not yet written</h3>
              <p className="text-sm text-gray-400 max-w-sm mb-4">
                ISO 9001:2015 Clause 5.2 requires a documented Quality Policy signed by top management.
                This is one of the most important documents in your QMS.
              </p>
              <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                <PencilIcon className="w-4 h-4" />
                Write Quality Policy
              </button>
            </div>
          ) : (
            <>
              {/* Policy document card */}
              <div className={`card border-l-4 ${
                policyInfo.status === 'approved' ? 'border-l-green-500' :
                policyInfo.status === 'under_review' ? 'border-l-yellow-400' :
                'border-l-gray-300'
              }`}>
                {/* Document header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${policyInfo.status === 'approved' ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <ShieldCheckIcon className={`w-6 h-6 ${policyInfo.status === 'approved' ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-gray-900">Quality Policy</h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`badge ${statusConfig.badge}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                        <span className="text-xs text-gray-400">v{policyInfo.version}</span>
                        {policyInfo.approvedBy && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <UserCircleIcon className="w-3.5 h-3.5" />
                            {policyInfo.approvedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs flex-shrink-0">
                    <PencilIcon className="w-3.5 h-3.5" />
                    {policyInfo.status === 'approved' ? 'Revise' : 'Edit Draft'}
                  </button>
                </div>

                {/* Policy statement */}
                <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                  {policyInfo.policyStatement}
                </p>

                {/* Approval footer */}
                {(policyInfo.approvedBy || policyInfo.approvalDate) && (
                  <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Approved By',  value: policyInfo.approvedBy,  icon: UserCircleIcon   },
                      { label: 'Approval Date',value: policyInfo.approvalDate ? new Date(policyInfo.approvalDate).toLocaleDateString('en-GB') : null, icon: CalendarDaysIcon },
                      { label: 'Version',       value: `v${policyInfo.version}`, icon: DocumentCheckIcon },
                      { label: 'Next Review',   value: policyInfo.nextReviewDate ? new Date(policyInfo.nextReviewDate).toLocaleDateString('en-GB') : null, icon: ArrowPathIcon },
                    ].map(({ label, value, icon: Icon }) => (
                      <div key={label}>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                          <Icon className="w-3 h-3" />{label}
                        </p>
                        <p className={`text-xs mt-0.5 ${value ? 'text-gray-700 font-medium' : 'text-gray-300 italic'}`}>
                          {value || 'Not set'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ISO Commitment Elements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: 'Customer Focus', value: policyInfo.customerFocus,
                    icon: StarIcon, badge: 'badge-blue', required: true,
                    tooltip: 'ISO 5.2 required commitment',
                  },
                  {
                    label: 'Continual Improvement', value: policyInfo.continuousImprovement,
                    icon: ArrowPathIcon, badge: 'badge-green', required: true,
                    tooltip: 'ISO 5.2 required commitment',
                  },
                  {
                    label: 'Compliance', value: policyInfo.complianceCommitment,
                    icon: ShieldCheckIcon, badge: 'badge-purple', required: false,
                    tooltip: 'Optional but recommended',
                  },
                  {
                    label: 'Objectives Framework', value: policyInfo.objectives,
                    icon: DocumentCheckIcon, badge: 'badge-orange', required: false,
                    tooltip: 'Optional but recommended',
                  },
                ].map(({ label, value, icon: Icon, badge, required, tooltip }) => {
                  const empty = !value?.trim();
                  return (
                    <div key={label} className={`rounded-xl border p-4 ${empty && required ? 'border-amber-200 bg-amber-50/50' : 'border-gray-100 bg-gray-50/50'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-4 h-4 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-600">{label}</span>
                        </div>
                        <span className={`badge text-[10px] ${empty && required ? 'badge-yellow' : badge}`}>
                          {empty ? (required ? 'Missing' : 'Not set') : 'Set'}
                        </span>
                      </div>
                      {empty ? (
                        <button onClick={() => setIsEditing(true)} className="text-xs text-primary-500 hover:text-primary-600 italic">
                          {required ? 'Required by ISO 5.2 — add now →' : 'Add this commitment →'}
                        </button>
                      ) : (
                        <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">{value}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Key Commitments */}
              {policyInfo.commitments && (
                <div className="card">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1">
                    <StarIcon className="w-3.5 h-3.5" /> Key Commitments
                  </p>
                  <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{policyInfo.commitments}</p>
                </div>
              )}

              {/* Missing fields nudge */}
              {missing.length > 0 && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <ExclamationTriangleIcon className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-700 flex-1">
                    <span className="font-semibold">Incomplete.</span>{' '}
                    Missing: {missing.map(f => fieldLabels[f]).join(', ')}.
                  </p>
                  <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs py-1 px-3 flex-shrink-0">Complete</button>
                </div>
              )}

              {/* Approve nudge */}
              {policyInfo.status !== 'approved' && policyInfo.policyStatement && policyInfo.approvedBy && (
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                  <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <p className="text-xs text-green-700 flex-1">
                    Your policy is ready to approve. Click "Approve Policy" to formally activate it.
                  </p>
                  <button onClick={handleApprove} className="btn btn-primary text-xs py-1 px-3 flex-shrink-0">
                    Approve Policy
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </SectionContainer>
  );
}

export default Section3QualityPolicy;
