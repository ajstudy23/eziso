import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PencilIcon,
  CheckCircleIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  StarIcon,
  Cog6ToothIcon,
  SparklesIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { getQMSScope, updateQMSScope } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

// ─────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────

const GUIDE_KEY = 'eziso_section2_guide_v1';

const SCOPE_FIELDS = [
  'qmsScope', 'certificationScope', 'applicableStandards',
  'inclusions', 'geographicScope', 'productServiceScope',
  'processesIncluded', 'boundariesLimitations',
];

const COMMON_EXCLUSIONS = [
  {
    clause: '8.3',
    title: 'Design & Development',
    when: 'You manufacture to customer-supplied drawings/specs and do no product design yourself.',
    example: 'Clause 8.3 (Design & Development) is excluded as the organisation manufactures to customer-approved drawings only and does not perform design activities.',
  },
  {
    clause: '8.5.4',
    title: 'Preservation',
    when: 'Your product is a service and there is nothing physical to preserve.',
    example: 'Clause 8.5.4 (Preservation) is excluded as the organisation provides a service and no physical product is handled or stored.',
  },
  {
    clause: '8.4',
    title: 'Externally Provided Processes',
    when: 'All your processes are performed in-house with no subcontracting.',
    example: 'Clause 8.4 (Control of Externally Provided Processes) is excluded as the organisation performs all processes in-house without any outsourced activities.',
  },
];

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
  const filled = SCOPE_FIELDS.filter(f => info[f] && String(info[f]).trim().length > 0).length;
  const pct    = Math.round((filled / SCOPE_FIELDS.length) * 100);
  const color  = pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-primary-500' : 'bg-amber-500';
  const label  = pct === 100 ? 'Complete' : pct >= 60 ? 'Good progress' : 'Incomplete';
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap font-medium">
        {filled}/{SCOPE_FIELDS.length} fields · {label}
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

function ViewField({ label, value, icon: Icon, accent = false, multiline = false }) {
  const empty = !value || String(value).trim().length === 0;
  return (
    <div className={`rounded-xl border p-4 ${accent ? 'border-primary-100 bg-primary-50/50' : 'border-gray-100 bg-gray-50/50'}`}>
      <dt className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide mb-2 ${accent ? 'text-primary-600' : 'text-gray-400'}`}>
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {label}
      </dt>
      <dd className={`text-sm leading-relaxed ${empty ? 'text-gray-300 italic' : 'text-gray-800'} ${multiline ? 'whitespace-pre-wrap' : ''}`}>
        {empty ? 'Not provided' : String(value)}
      </dd>
    </div>
  );
}

function GettingStartedGuide() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(GUIDE_KEY) === 'true'; } catch { return false; }
  });
  const [tab, setTab] = useState('scope');

  const dismiss = () => { setDismissed(true); try { localStorage.setItem(GUIDE_KEY, 'true'); } catch {} };
  const reopen  = () => { setDismissed(false); try { localStorage.removeItem(GUIDE_KEY); } catch {} };

  if (dismissed) {
    return (
      <button onClick={reopen} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-primary-600 transition-colors mb-4">
        <InformationCircleIcon className="w-4 h-4" />
        Show Section 2 guidance
      </button>
    );
  }

  return (
    <div className="card mb-5 border-blue-100 bg-gradient-to-br from-blue-50/60 to-white">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
            <DocumentTextIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Section 2 — QMS Scope & Exclusions (ISO 4.3)</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Define exactly what your Quality Management System covers — and what it doesn't.
            </p>
          </div>
        </div>
        <button onClick={dismiss} className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 ml-4">
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-blue-100 mb-4">
        {[
          { id: 'scope',      label: 'Scope Statement'    },
          { id: 'cert',       label: 'Cert Scope'         },
          { id: 'exclusions', label: 'Exclusions'         },
          { id: 'examples',   label: 'Example Scopes'     },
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

      {/* Tab: Scope Statement */}
      {tab === 'scope' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <ShieldCheckIcon className="w-3.5 h-3.5" /> What is QMS Scope?
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              ISO 9001:2015 Clause 4.3 requires you to define the boundaries of your QMS in a documented scope statement. It answers: <em>"What does your quality system cover?"</em>
            </p>
          </div>
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <StarIcon className="w-3.5 h-3.5" /> What to include
            </p>
            <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
              <li>✓ Products and/or services covered</li>
              <li>✓ Key processes (design, manufacturing, delivery)</li>
              <li>✓ Site location(s)</li>
              <li>✓ Any applicable statutory or regulatory context</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
              <SparklesIcon className="w-3.5 h-3.5" /> What auditors check
            </p>
            <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
              <li>• Scope is documented (not just verbal)</li>
              <li>• Scope matches actual business activities</li>
              <li>• Any exclusions are justified</li>
              <li>• Scope is available to interested parties</li>
            </ul>
          </div>
        </div>
      )}

      {/* Tab: Cert Scope */}
      {tab === 'cert' && (
        <div className="space-y-3">
          <p className="text-xs text-gray-600">
            Your <strong>Certification Scope Statement</strong> is the exact wording that will be printed on your ISO 9001:2015 certificate. It is agreed with your certification body and must accurately reflect what your QMS covers.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-gray-100 p-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">QMS Scope vs Cert Scope</p>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <span className="badge badge-blue flex-shrink-0">QMS Scope</span>
                  <p className="text-[11px] text-gray-500">Your internal working definition — detailed, can include processes, sites, procedures. Used inside your QMS.</p>
                </div>
                <div className="flex gap-2">
                  <span className="badge badge-green flex-shrink-0">Cert Scope</span>
                  <p className="text-[11px] text-gray-500">The short statement printed on your certificate. Agreed with your CB. Typically 1–2 sentences. Seen by your customers.</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Typical format</p>
              <div className="bg-gray-50 rounded-lg p-2 border border-gray-200 text-[11px] text-gray-600 italic leading-snug">
                "The [design and] manufacture of [products] for the [industry] sector, from [site address]."
              </div>
              <p className="text-[11px] text-gray-400 mt-2">The certification body may suggest wording — but you propose it first.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Exclusions */}
      {tab === 'exclusions' && (
        <div className="space-y-3">
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
            <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
              <ExclamationTriangleIcon className="w-3.5 h-3.5" /> ISO 9001:2015 Exclusions — the rule
            </p>
            <p className="text-[11px] text-amber-700 leading-snug">
              You may only exclude requirements from <strong>Clause 8 (Operations)</strong>. You <strong>cannot</strong> exclude requirements from any other clause (4, 5, 6, 7, 9, 10). Any exclusion must be justified — you must explain <em>why</em> the clause does not apply to your business.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {COMMON_EXCLUSIONS.map(ex => (
              <div key={ex.clause} className="bg-white rounded-xl border border-gray-100 p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="badge badge-yellow">{ex.clause}</span>
                  <span className="text-xs font-semibold text-gray-700">{ex.title}</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-snug mb-1.5">{ex.when}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Examples */}
      {tab === 'examples' && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500 mb-3">Adapt one of these to fit your business:</p>
          {[
            {
              industry: 'Precision Manufacturing',
              scope: 'The manufacture and supply of precision-machined components and sub-assemblies for the aerospace and defence sectors, from our facility in Birmingham, UK.',
            },
            {
              industry: 'Food Production',
              scope: 'The production, packaging and distribution of ambient grocery products to UK retailers, from our manufacturing facility in Leeds, UK.',
            },
            {
              industry: 'IT Services',
              scope: 'The provision of managed IT support services, software development and cloud infrastructure management to SME clients across the United Kingdom.',
            },
            {
              industry: 'Construction',
              scope: 'The design and construction of commercial and residential building projects, including project management and site supervision, operating nationally.',
            },
          ].map(ex => (
            <div key={ex.industry} className="bg-white rounded-lg border border-gray-100 p-3">
              <span className="badge badge-blue mb-1.5">{ex.industry}</span>
              <p className="text-[11px] text-gray-600 leading-snug italic">"{ex.scope}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-5 bg-gray-100 rounded-lg w-full" />
      <div className="h-28 bg-gray-100 rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-20 bg-gray-100 rounded-xl" />
        <div className="h-20 bg-gray-100 rounded-xl" />
      </div>
      <div className="h-40 bg-gray-100 rounded-xl" />
      <div className="h-32 bg-gray-100 rounded-xl" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────

function Section2Scope() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [loading, setLoading]     = useState(true);
  const [formError, setFormError] = useState('');
  const [scopeInfo, setScopeInfo] = useState({
    qmsScope: '', applicableStandards: '', certificationScope: '',
    inclusions: '', exclusions: '', exclusionJustification: '',
    geographicScope: '', productServiceScope: '',
    processesIncluded: '', boundariesLimitations: '',
  });

  useEffect(() => { loadScopeInfo(); }, []);

  const loadScopeInfo = async () => {
    try {
      const response = await getQMSScope();
      if (response.data) {
        setScopeInfo({
          qmsScope:             response.data.qmsScope             || '',
          applicableStandards:  response.data.applicableStandards  || '',
          certificationScope:   response.data.certificationScope   || '',
          inclusions:           response.data.inclusions           || '',
          exclusions:           response.data.exclusions           || '',
          exclusionJustification: response.data.exclusionJustification || '',
          geographicScope:      response.data.geographicScope      || '',
          productServiceScope:  response.data.productServiceScope  || '',
          processesIncluded:    response.data.processesIncluded    || '',
          boundariesLimitations:response.data.boundariesLimitations|| '',
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to load QMS scope');
    } finally {
      setLoading(false);
    }
  };

  const set = (field, value) => setScopeInfo(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!scopeInfo.qmsScope?.trim()) { setFormError('Scope Statement is required'); return; }
    if (!scopeInfo.certificationScope?.trim()) { setFormError('Certification Scope Statement is required'); return; }
    if (!scopeInfo.inclusions?.trim()) { setFormError('Inclusions field is required'); return; }
    if (scopeInfo.exclusions?.trim() && !scopeInfo.exclusionJustification?.trim()) {
      setFormError('You have added exclusions — please provide a justification explaining why each clause does not apply.');
      return;
    }
    setSaving(true);
    try {
      await updateQMSScope(scopeInfo);
      showSuccess('QMS scope saved');
      setIsEditing(false);
      loadScopeInfo();
    } catch (error) {
      const msg = error.response?.data?.error?.message || 'Failed to save QMS scope';
      showError(msg);
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => { setIsEditing(false); setFormError(''); loadScopeInfo(); };

  if (loading) {
    return (
      <SectionContainer sectionNumber="2" sectionTitle="Definitions & Scope" description="Loading…">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const isEmpty = SCOPE_FIELDS.every(f => !scopeInfo[f] || String(scopeInfo[f]).trim().length === 0);
  const hasExclusions = !!(scopeInfo.exclusions?.trim());
  const missingJustification = hasExclusions && !scopeInfo.exclusionJustification?.trim();
  const missing = SCOPE_FIELDS.filter(f => !scopeInfo[f] || String(scopeInfo[f]).trim().length === 0);
  const fieldLabels = {
    qmsScope: 'Scope Statement', certificationScope: 'Cert Scope',
    applicableStandards: 'Applicable Standards', inclusions: 'Inclusions',
    geographicScope: 'Geographic Scope', productServiceScope: 'Product/Service Scope',
    processesIncluded: 'Processes Included', boundariesLimitations: 'Boundaries',
  };

  return (
    <SectionContainer
      sectionNumber="2"
      sectionTitle="QMS Scope & Definitions"
      description="Define the boundaries of your Quality Management System in accordance with ISO 9001:2015 Clause 4.3"
      isoClause="4.3"
      actions={
        !isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn btn-primary">
            <PencilIcon className="w-4 h-4" />
            {isEmpty ? 'Define Scope' : 'Edit Scope'}
          </button>
        )
      }
    >
      {/* ── Guidance ────────────────────────────── */}
      <GettingStartedGuide />

      {/* ── Completion bar ──────────────────────── */}
      <div className="mb-5">
        <CompletionBar info={scopeInfo} />
      </div>

      {isEditing ? (
        /* ══════════════════════════════════════════
           EDIT MODE
           ══════════════════════════════════════════ */
        <div className="card">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Edit QMS Scope</h2>
              <p className="text-xs text-gray-400 mt-0.5">The scope statement is one of the most important documents in your QMS — auditors verify your business activities match it.</p>
            </div>
            <button onClick={handleCancel} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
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

            {/* ── Group 1: Core Scope Statements ── */}
            <FormSection
              icon={DocumentTextIcon}
              title="Core Scope Statements"
              hint="These two statements are the foundation of your QMS. Both are required."
            >
              {/* QMS Scope */}
              <div>
                <label className="label flex items-center">
                  Scope Statement <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">Your working definition of what the QMS covers.</p>
                      <p className="mb-1">This is used internally and should describe your products/services, key processes and location(s). It can be detailed — more specific is better.</p>
                      <p className="text-gray-300">Example: "The provision of precision CNC machining and fabrication services for the aerospace sector from our Birmingham facility, including design, manufacture, inspection and delivery."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={4}
                  className="input"
                  placeholder={`Write in one clear paragraph. Include:\n• What you make or do\n• Who you make/do it for (industry or customer type)\n• Key processes covered (design, manufacture, delivery etc.)\n• Where (site location)`}
                  value={scopeInfo.qmsScope}
                  onChange={e => set('qmsScope', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-400">This is your internal scope — it can be longer and more detailed than the certificate scope.</p>
                  <CharCount current={scopeInfo.qmsScope.length} max={2000} />
                </div>
              </div>

              {/* Certification Scope */}
              <div>
                <label className="label flex items-center">
                  Certification Scope Statement <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">The exact wording printed on your ISO 9001:2015 certificate.</p>
                      <p className="mb-1">Keep this to 1–2 sentences. It will be seen by your customers when they check your certificate. Your certification body will approve the final wording.</p>
                      <p className="text-gray-300">Typical format: "The [design and] manufacture of [products] for the [industry] sector from [site], [town], [country]."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={'Short, precise statement for your certificate.\ne.g. "The manufacture and supply of stainless steel precision components for the oil & gas sector from [your address]."'}
                  value={scopeInfo.certificationScope}
                  onChange={e => set('certificationScope', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-400">Keep it concise — this appears on your public certificate. Agree the final wording with your certification body.</p>
                  <CharCount current={scopeInfo.certificationScope.length} max={500} />
                </div>
              </div>

              {/* Applicable Standards */}
              <div>
                <label className="label flex items-center">
                  Applicable Standards
                  <InfoTooltip content="List all quality standards your QMS must comply with. Always include ISO 9001:2015. Add any sector-specific standards (AS9100 for aerospace, IATF 16949 for automotive, ISO 13485 for medical devices, etc.)." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. ISO 9001:2015, AS9100 Rev D, AQAP 2110"
                  value={scopeInfo.applicableStandards}
                  onChange={e => set('applicableStandards', e.target.value)}
                />
              </div>
            </FormSection>

            {/* ── Group 2: Scope Boundaries ─────── */}
            <FormSection
              icon={GlobeAltIcon}
              title="Scope Boundaries"
              hint="Define the geographic and product/service boundaries of the QMS."
            >
              <div>
                <label className="label flex items-center">
                  Geographic Scope
                  <InfoTooltip content="Where the QMS applies. Usually your site address(es). If you operate from multiple sites, list each one. If you work nationally or internationally, describe the coverage." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Single site — Unit 5, Acme Business Park, Birmingham, B1 1AA"
                  value={scopeInfo.geographicScope}
                  onChange={e => set('geographicScope', e.target.value)}
                />
              </div>

              <div>
                <label className="label flex items-center">
                  Product / Service Scope
                  <InfoTooltip content="A concise summary of the specific products or services covered by the QMS. If you have multiple product lines, list each category. Any product/service you supply to customers should appear here." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. CNC machined aluminium components, welded fabrications, surface treatment"
                  value={scopeInfo.productServiceScope}
                  onChange={e => set('productServiceScope', e.target.value)}
                />
              </div>
            </FormSection>

            {/* ── Group 3: Inclusions & Processes ── */}
            <FormSection
              icon={CheckCircleIcon}
              title="Inclusions & Processes"
              hint="List everything that is within scope — activities, processes, departments."
            >
              <div>
                <label className="label flex items-center">
                  Inclusions <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">What activities and areas are covered by the QMS?</p>
                      <p className="mb-1">Include every department, function or activity that directly affects product/service quality. This makes the scope tangible for auditors.</p>
                      <p className="text-gray-300">Example: "Sales enquiry &amp; order processing, procurement, goods-in inspection, CNC machining, quality inspection, packaging and dispatch."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={`List all included activities, processes or departments:\ne.g. Sales, Design (if applicable), Procurement, Production, Quality Control, Dispatch`}
                  value={scopeInfo.inclusions}
                  onChange={e => set('inclusions', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-400">List each process or activity. You can use bullet points or comma-separated values.</p>
                  <CharCount current={scopeInfo.inclusions.length} max={1000} />
                </div>
              </div>

              <div>
                <label className="label flex items-center">
                  Processes Included
                  <InfoTooltip content="List the specific QMS processes by name — these map to your ISO clauses. Examples: Strategic planning (ISO 6), Resource management (ISO 7), Operational control (ISO 8), Performance evaluation (ISO 9), Continual improvement (ISO 10)." />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={`List your key QMS processes:\ne.g.\n• Context review and strategic planning (ISO 4–6)\n• Calibration and equipment management (ISO 7.1.5)\n• Customer order processing and production (ISO 8)\n• Internal audits and management review (ISO 9)`}
                  value={scopeInfo.processesIncluded}
                  onChange={e => set('processesIncluded', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={scopeInfo.processesIncluded.length} max={2000} />
                </div>
              </div>
            </FormSection>

            {/* ── Group 4: Exclusions ──────────────── */}
            <FormSection
              icon={ExclamationTriangleIcon}
              title="Exclusions"
              hint="Only Clause 8 requirements may be excluded — and each must be justified."
            >
              <div>
                <label className="label flex items-center">
                  Exclusions from ISO 9001:2015
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">You may ONLY exclude requirements from Clause 8 (Operations).</p>
                      <p className="mb-1">Common exclusion: Clause 8.3 (Design &amp; Development) — if you manufacture to customer-supplied drawings only and do not design products.</p>
                      <p className="text-gray-300">Leave blank if all clauses apply to your business. Every exclusion must be justified below.</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={3}
                  className="input"
                  placeholder={`Only complete this if a Clause 8 requirement genuinely does not apply to your business.\n\nExample: "Clause 8.3 (Design & Development) is excluded as the organisation manufactures to customer-approved drawings only."`}
                  value={scopeInfo.exclusions}
                  onChange={e => set('exclusions', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-400">See the "Exclusions" tab in the guide above for common examples.</p>
                  <CharCount current={scopeInfo.exclusions.length} max={1000} />
                </div>
              </div>

              {/* Exclusion Justification — shows when exclusions are filled */}
              {hasExclusions && (
                <div>
                  <label className="label flex items-center">
                    Exclusion Justification <span className="text-red-500 ml-0.5">*</span>
                    <InfoTooltip content="ISO 9001:2015 requires you to explain WHY each excluded clause does not apply. State what your business does (or doesn't do) that makes the clause irrelevant. 'We don't do this' is not sufficient — explain why it doesn't affect your ability to deliver conforming products/services." />
                  </label>
                  {missingJustification && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-2 rounded-lg text-xs mb-2">
                      <ExclamationTriangleIcon className="w-3.5 h-3.5 flex-shrink-0" />
                      You must justify each exclusion. Auditors will ask for this.
                    </div>
                  )}
                  <textarea
                    rows={3}
                    className={`input ${missingJustification ? 'border-amber-300 focus:ring-amber-400' : ''}`}
                    placeholder={`Explain why each excluded clause does not affect your ability to deliver conforming products/services.\n\nExample: "Clause 8.3 is excluded because all products are manufactured to customer-supplied engineering drawings. No design or development activities are undertaken by the organisation, therefore this clause is not applicable."`}
                    value={scopeInfo.exclusionJustification}
                    onChange={e => set('exclusionJustification', e.target.value)}
                  />
                  <div className="flex justify-end mt-1">
                    <CharCount current={scopeInfo.exclusionJustification.length} max={1000} />
                  </div>
                </div>
              )}

              {/* Boundaries */}
              <div>
                <label className="label flex items-center">
                  Boundaries & Limitations
                  <InfoTooltip content="Describe anything that limits the scope of your QMS — outsourced processes, subcontractors, activities performed at client sites, or products/services deliberately excluded from certification." />
                </label>
                <textarea
                  rows={2}
                  className="input"
                  placeholder="e.g. Heat treatment is subcontracted to approved suppliers and managed under the externally provided processes procedure. Office administration is excluded from the QMS scope."
                  value={scopeInfo.boundariesLimitations}
                  onChange={e => set('boundariesLimitations', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={scopeInfo.boundariesLimitations.length} max={1000} />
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
          </div>
        </div>

      ) : (
        /* ══════════════════════════════════════════
           VIEW MODE
           ══════════════════════════════════════════ */
        <div className="space-y-4">

          {/* Empty state */}
          {isEmpty ? (
            <div className="card flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <DocumentTextIcon className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-1">QMS Scope not yet defined</h3>
              <p className="text-sm text-gray-400 max-w-sm mb-4">
                Your scope statement tells auditors exactly what your quality system covers. ISO 9001:2015 Clause 4.3 requires this to be documented.
              </p>
              <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                <PencilIcon className="w-4 h-4" />
                Define Your Scope
              </button>
            </div>
          ) : (
            <>
              {/* Scope statement hero */}
              <div className="card border-l-4 border-l-primary-500">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-primary-600 uppercase tracking-wide mb-2">QMS Scope — ISO 9001:2015 Clause 4.3</p>
                    {scopeInfo.qmsScope
                      ? <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{scopeInfo.qmsScope}</p>
                      : <p className="text-gray-300 italic text-sm">Scope statement not yet defined</p>
                    }
                  </div>
                  <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs flex-shrink-0">
                    <PencilIcon className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              </div>

              {/* Certification scope */}
              <div className="card bg-green-50 border border-green-100">
                <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  Certification Scope — as printed on your certificate
                </p>
                {scopeInfo.certificationScope
                  ? <p className="text-gray-800 font-medium text-sm">{scopeInfo.certificationScope}</p>
                  : <p className="text-gray-400 italic text-sm">Certification scope not yet defined</p>
                }
                {scopeInfo.applicableStandards && (
                  <p className="text-xs text-green-700 mt-2 font-medium">Standard: {scopeInfo.applicableStandards}</p>
                )}
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ViewField icon={GlobeAltIcon}    label="Geographic Scope"      value={scopeInfo.geographicScope}     />
                <ViewField icon={StarIcon}         label="Product / Service Scope" value={scopeInfo.productServiceScope} />
              </div>

              {/* Inclusions */}
              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  <h3 className="text-sm font-semibold text-gray-900">Inclusions</h3>
                </div>
                {scopeInfo.inclusions
                  ? <p className="text-sm text-gray-700 whitespace-pre-wrap">{scopeInfo.inclusions}</p>
                  : <p className="text-gray-300 italic text-sm">No inclusions defined</p>
                }
                {scopeInfo.processesIncluded && (
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <Cog6ToothIcon className="w-3.5 h-3.5" /> Processes Included
                    </p>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{scopeInfo.processesIncluded}</p>
                  </div>
                )}
              </div>

              {/* Exclusions — only show if populated */}
              {hasExclusions ? (
                <div className="card border border-amber-200 bg-amber-50">
                  <div className="flex items-center gap-2 mb-3">
                    <ExclamationTriangleIcon className="w-5 h-5 text-amber-500" />
                    <h3 className="text-sm font-semibold text-amber-900">Exclusions from ISO 9001:2015</h3>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap mb-3">{scopeInfo.exclusions}</p>
                  {scopeInfo.exclusionJustification ? (
                    <div className="pt-3 border-t border-amber-200">
                      <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Justification</p>
                      <p className="text-sm text-gray-600">{scopeInfo.exclusionJustification}</p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-amber-100 rounded-lg px-3 py-2">
                      <ExclamationTriangleIcon className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <p className="text-xs text-amber-700">
                        <span className="font-semibold">Justification required.</span> ISO 9001 requires you to justify every exclusion.{' '}
                        <button onClick={() => setIsEditing(true)} className="underline hover:no-underline">Add justification →</button>
                      </p>
                    </div>
                  )}
                  <div className="mt-3 bg-amber-100 rounded-lg px-3 py-2">
                    <p className="text-[11px] text-amber-700">
                      <strong>Note:</strong> Exclusions are only permitted for Clause 8 requirements that do not affect the organisation's ability to deliver conforming products or services.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                  <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <p className="text-xs text-green-700">
                    <span className="font-semibold">No exclusions.</span> All ISO 9001:2015 clauses apply to this QMS.
                  </p>
                </div>
              )}

              {/* Boundaries */}
              {scopeInfo.boundariesLimitations && (
                <div className="card">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Boundaries & Limitations</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{scopeInfo.boundariesLimitations}</p>
                </div>
              )}

              {/* Missing fields nudge */}
              {missing.length > 0 && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <ExclamationTriangleIcon className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-700 flex-1">
                    <span className="font-semibold">Incomplete.</span> Missing: {missing.map(f => fieldLabels[f]).join(', ')}.
                  </p>
                  <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs py-1 px-3 flex-shrink-0">Complete</button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </SectionContainer>
  );
}

export default Section2Scope;
