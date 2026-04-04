import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  PencilIcon,
  ChartPieIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  InformationCircleIcon,
  XMarkIcon,
  BuildingStorefrontIcon,
  GlobeAltIcon,
  Squares2X2Icon,
  CogIcon
} from '@heroicons/react/24/outline';
import { getContextInformation, updateContextInformation } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section4_context_guide_v1';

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
        <span>Section 4 completion</span>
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
      <div className="h-6 w-48 bg-gray-200 rounded mb-6" />
      <div className="h-28 bg-gray-200 rounded-lg" />
      <div className="h-28 bg-gray-200 rounded-lg" />
      <div className="h-28 bg-gray-200 rounded-lg" />
      <div className="h-28 bg-gray-200 rounded-lg" />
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
      label: 'What is Section 4?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            Section 4 is the <strong>foundation of your QMS</strong>. Before managing quality, ISO 9001 requires you to understand <em>who you are</em>, <em>what influences you</em>, and <em>who cares about your quality</em>.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-semibold text-xs text-blue-800 mb-1">Clause 4.1 — Organisational Context</p>
              <p className="text-xs text-gray-600">What internal and external factors influence your ability to deliver quality products/services? Use SWOT and PESTLE tools here.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-semibold text-xs text-blue-800 mb-1">Clause 4.2 — Interested Parties</p>
              <p className="text-xs text-gray-600">Who has a stake in your QMS? Customers, suppliers, regulators, employees — and what do they need from you?</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-semibold text-xs text-blue-800 mb-1">Clause 4.3 — QMS Scope</p>
              <p className="text-xs text-gray-600">Define the boundaries of your QMS. What products/services, locations, and processes does it cover?</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-semibold text-xs text-blue-800 mb-1">Clause 4.4 — QMS Processes</p>
              <p className="text-xs text-gray-600">Describe your core processes and how they connect. A process interaction diagram (flowchart) is ideal evidence here.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      label: 'What to Write',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">This page is a high-level summary. The detail lives in sub-sections (SWOT, PESTLE, Interested Parties). Write a brief overview for each clause:</p>
          <div className="space-y-2">
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">4.1 — Internal & External Issues</p>
              <p className="text-xs text-gray-500 italic">"Internal issues include our workforce skills, equipment reliability, and product range. External issues include regulatory changes (ISO, HSE), market competition, and supply chain pricing. A SWOT and PESTLE analysis is carried out annually to identify and monitor these factors."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">4.2 — Interested Parties</p>
              <p className="text-xs text-gray-500 italic">"Key interested parties include customers (product quality and on-time delivery), suppliers (clear specifications and timely payment), employees (safe working environment), and regulatory bodies (compliance with health &amp; safety and environmental regulations)."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">4.3 — Scope</p>
              <p className="text-xs text-gray-500 italic">"The QMS covers the design, manufacture, and supply of [products] from our [location] site. See Section 2 for the full scope statement."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">4.4 — Processes</p>
              <p className="text-xs text-gray-500 italic">"The QMS is built around core processes including: quoting, procurement, production planning, manufacturing, inspection, dispatch, and customer feedback. See the system interaction diagram (FC-4A)."</p>
            </div>
          </div>
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">When auditing Section 4, assessors typically ask:</p>
          <ul className="space-y-2">
            {[
              { q: '"How did you identify your internal and external issues?"', a: 'Point to your SWOT and PESTLE analysis, and explain how they\'re reviewed at management review.' },
              { q: '"Who are your interested parties and what do they need?"', a: 'Point to your Interested Parties register. Auditors look for customers, regulators, employees at minimum.' },
              { q: '"Show me your QMS scope — what does it cover?"', a: 'Refer to Section 2 for the detailed scope statement and this page for the summary.' },
              { q: '"How do your processes interact with each other?"', a: 'A system interaction diagram or process map is ideal. Your Workflows section can help demonstrate this.' },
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
          <span className="font-semibold text-blue-900">Getting Started — Section 4: Context</span>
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

function Section4Context() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [contextInfo, setContextInfo] = useState({
    internalIssues: '',
    interestedParties: '',
    qmsScope: '',
    processes: ''
  });

  useEffect(() => {
    loadContextInfo();
  }, []);

  const loadContextInfo = async () => {
    try {
      const response = await getContextInformation();
      if (response.data && response.data.company_id) {
        setContextInfo({
          internalIssues: response.data.internal_issues || '',
          interestedParties: response.data.interested_parties || '',
          qmsScope: response.data.qms_scope || '',
          processes: response.data.processes || ''
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load context information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateContextInformation({
        internal_issues: contextInfo.internalIssues,
        interested_parties: contextInfo.interestedParties,
        qms_scope: contextInfo.qmsScope,
        processes: contextInfo.processes
      });
      showSuccess('Context information saved successfully');
      setIsEditing(false);
      loadContextInfo();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save context information');
    } finally {
      setSaving(false);
    }
  };

  const filledCount = [contextInfo.internalIssues, contextInfo.interestedParties, contextInfo.qmsScope, contextInfo.processes].filter(Boolean).length;

  const quickLinks = [
    {
      title: 'SWOT Analysis',
      description: '4.1 — Internal & external issues (SS-4A)',
      path: '/section-4/swot',
      icon: ChartPieIcon,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-700'
    },
    {
      title: 'PESTLE Analysis',
      description: '4.1 — External macro-environment (SS-4B)',
      path: '/section-4/pestle',
      icon: GlobeAltIcon,
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-500',
      textColor: 'text-purple-700'
    },
    {
      title: 'Interested Parties',
      description: '4.2 — Needs & expectations (SS-4C)',
      path: '/section-4/stakeholders',
      icon: UserGroupIcon,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-700'
    },
    {
      title: 'Documents',
      description: 'Section 4 document repository',
      path: '/section-4/documents',
      icon: DocumentTextIcon,
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-500',
      textColor: 'text-orange-700'
    }
  ];

  const clauses = [
    {
      key: 'internalIssues',
      number: '4.1',
      title: 'Understanding the organisation and its context',
      icon: BuildingStorefrontIcon,
      color: 'border-indigo-400',
      iconColor: 'text-indigo-600',
      link: null,
      linkLabel: null,
      placeholder: 'Internal issues: employee capability, equipment reliability, product range, company policies and resources.\n\nExternal issues: market competition, customer expectations, regulatory requirements (ISO, HSE, Environment Agency), technology changes, supply chain pressures.\n\nA SWOT Analysis (SS-4A) and PESTLE Analysis (SS-4B) are carried out annually to identify and monitor these factors.'
    },
    {
      key: 'interestedParties',
      number: '4.2',
      title: 'Understanding the needs and expectations of interested parties',
      icon: UserGroupIcon,
      color: 'border-blue-400',
      iconColor: 'text-blue-600',
      link: '/section-4/stakeholders',
      linkLabel: 'View Interested Parties Register →',
      placeholder: 'Customers — require conforming products, on-time delivery, responsive communication.\nSuppliers/Subcontractors — require clear specifications, timely payment, fair terms.\nEmployees — require safe working environment, training, and career development.\nRegulatory bodies (HSE, EA) — require compliance with health & safety and environmental laws.\n\nFull register maintained in SS-4C — Needs and expectations of interested parties.'
    },
    {
      key: 'qmsScope',
      number: '4.3',
      title: 'Determining the scope of the quality management system',
      icon: Squares2X2Icon,
      color: 'border-green-400',
      iconColor: 'text-green-600',
      link: '/section-2',
      linkLabel: 'View full scope in Section 2 →',
      placeholder: 'The QMS covers the design, manufacture, and supply of [your products] from our [location] facility.\n\nApplicable standard: ISO 9001:2015.\n\nExclusions: Clause 8.3 (Design and Development) is excluded as products are manufactured to customer specifications. See Section 2 for full justification.'
    },
    {
      key: 'processes',
      number: '4.4',
      title: 'Quality management system and its processes',
      icon: CogIcon,
      color: 'border-amber-400',
      iconColor: 'text-amber-600',
      link: null,
      linkLabel: null,
      placeholder: 'Core QMS processes and their sequence:\n1. Sales & Quoting → 2. Procurement → 3. Production Planning → 4. Manufacturing → 5. Inspection & Testing → 6. Despatch & Delivery → 7. Customer Feedback & Complaints → 8. Management Review & Continual Improvement.\n\nProcess interactions are documented in FC-4A — System Interaction Diagram. Outsourced processes are controlled via the purchasing process (Section 8).'
    }
  ];

  if (loading) {
    return (
      <SectionContainer sectionNumber="4" sectionTitle="Context of the Organisation" description="Understanding the organisation and its context, interested parties, and QMS scope" isoClause="4">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="4"
      sectionTitle="Context of the Organisation"
      description="Understanding the organisation and its context, interested parties, and QMS scope"
      isoClause="4"
      actions={
        !isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn btn-primary">
            <PencilIcon className="w-5 h-5 mr-2" />
            Edit Context
          </button>
        )
      }
    >
      <GettingStartedGuide />
      <CompletionBar filled={filledCount} total={4} />

      {isEditing ? (
        <div className="card">
          <h2 className="text-lg font-bold mb-6">Edit Context Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="space-y-8">
              {clauses.map((clause) => {
                const Icon = clause.icon;
                return (
                  <FormSection
                    key={clause.key}
                    icon={Icon}
                    title={`${clause.number} — ${clause.title}`}
                    hint={clause.number === '4.1' ? 'Cover both internal issues (staff, equipment, culture) and external issues (market, legal, technology)' :
                          clause.number === '4.2' ? 'List who has a stake in your QMS and what they need. Detail lives in the Interested Parties register.' :
                          clause.number === '4.3' ? 'Define what your QMS covers. Be specific about products, locations, and any exclusions.' :
                          'Describe your main processes and how they connect to each other.'}
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {clause.number === '4.1' ? 'Internal & External Issues' :
                         clause.number === '4.2' ? 'Interested Parties Overview' :
                         clause.number === '4.3' ? 'Scope Summary' :
                         'Process Overview'}
                        {clause.key === 'internalIssues' && <span className="text-red-500 ml-1">*</span>}
                        <InfoTooltip text={
                          clause.number === '4.1' ? 'Internal issues: things within your control (people, equipment, culture). External issues: things outside your control (market, regulations, competition).' :
                          clause.number === '4.2' ? 'This is a summary — the detailed register is in the Interested Parties sub-section. Keep this brief and high-level.' :
                          clause.number === '4.3' ? 'This should match or reference your Section 2 scope. If your certification covers specific sites or product lines, say so here.' :
                          'List your key processes in sequence. Auditors want to see that you understand how activities flow from order to delivery.'
                        } />
                      </label>
                      <textarea
                        rows={clause.key === 'qmsScope' ? 4 : 6}
                        required={clause.key === 'internalIssues'}
                        className="input"
                        placeholder={clause.placeholder}
                        value={contextInfo[clause.key]}
                        onChange={(e) => setContextInfo({ ...contextInfo, [clause.key]: e.target.value })}
                      />
                      {clause.link && (
                        <p className="text-xs text-gray-500 mt-1">
                          Full detail in{' '}
                          <Link to={clause.link} className="text-blue-600 hover:underline">{clause.linkLabel}</Link>
                        </p>
                      )}
                    </div>
                  </FormSection>
                );
              })}
            </div>
            <div className="flex gap-2 mt-8 pt-4 border-t border-gray-200">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => { setIsEditing(false); loadContextInfo(); }}
                className="btn btn-secondary"
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {clauses.map((clause) => {
            const Icon = clause.icon;
            const value = contextInfo[clause.key];
            return (
              <div key={clause.key} className={`card border-l-4 ${clause.color}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${clause.iconColor}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-500 mb-0.5">ISO {clause.number}</p>
                      <h3 className="font-semibold text-gray-800 text-sm mb-2">{clause.title}</h3>
                      {value ? (
                        <>
                          <p className="text-sm text-gray-700 whitespace-pre-line">{value}</p>
                          {clause.link && (
                            <Link to={clause.link} className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-2">
                              {clause.linkLabel} <ArrowRightIcon className="w-3 h-3" />
                            </Link>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-gray-400 italic">Not filled in yet.</p>
                          <button onClick={() => setIsEditing(true)} className="text-xs text-blue-600 hover:underline">Add now →</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Quick Navigation */}
          <div className="mt-6">
            <h2 className="text-base font-bold text-gray-800 mb-3">Section 4 Sub-sections</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`card border-l-4 ${link.borderColor} ${link.bgColor} flex items-center gap-3 hover:shadow-md transition-shadow py-3`}
                >
                  <link.icon className={`w-6 h-6 flex-shrink-0 ${link.textColor}`} />
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-sm ${link.textColor}`}>{link.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{link.description}</p>
                  </div>
                  <ArrowRightIcon className="w-4 h-4 flex-shrink-0 text-gray-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section4Context;
