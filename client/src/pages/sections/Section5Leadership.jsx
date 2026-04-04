import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  PencilIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  BuildingOfficeIcon,
  InformationCircleIcon,
  XMarkIcon,
  StarIcon,
  ShieldCheckIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { getLeadershipInformation, updateLeadershipInformation } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section5_leadership_guide_v1';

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
        <span>Section 5 completion</span>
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
      <div className="grid grid-cols-3 gap-4">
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
      label: 'What is Section 5?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            Section 5 is about <strong>Leadership</strong>. ISO 9001:2015 requires top management to be visibly involved in the QMS — not just delegate it to a quality manager. There are three sub-clauses:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-bold text-xs text-blue-800 mb-1">5.1 — Leadership & Commitment</p>
              <p className="text-xs text-gray-600">How does top management demonstrate personal commitment to the QMS? This isn't about policies — it's about actions: chairing reviews, setting objectives, allocating resources.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-bold text-xs text-blue-800 mb-1">5.2 — Quality Policy</p>
              <p className="text-xs text-gray-600">A brief statement of your quality commitments, approved by top management, communicated to all staff, and reviewed annually. Full detail is in Section 3.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="font-bold text-xs text-blue-800 mb-1">5.3 — Roles & Responsibilities</p>
              <p className="text-xs text-gray-600">How do you define who is responsible for what? Job descriptions, org charts, and the staff register are your evidence here.</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">This page is the overview summary. The detailed registers live in Staff Register and Org Chart sub-sections.</p>
        </div>
      )
    },
    {
      label: 'What to Write',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">This page needs three text blocks. Here are examples you can adapt:</p>
          <div className="space-y-2">
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">5.1 — Leadership Commitment</p>
              <p className="text-xs text-gray-500 italic">"The Managing Director has ultimate responsibility for the QMS and demonstrates commitment by: chairing quarterly management reviews, approving quality objectives, ensuring adequate resources are provided, and conducting regular site walkabouts to assess QMS performance. Customer satisfaction is a primary business objective and is monitored through customer feedback scores reviewed monthly."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">5.2 — Quality Policy</p>
              <p className="text-xs text-gray-500 italic">"A Quality Policy has been established (DOC-5A) which is communicated to all employees during induction and is displayed throughout the facility. It is reviewed annually at management review for continued suitability. See Section 3 for the full policy statement."</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">5.3 — Roles & Responsibilities</p>
              <p className="text-xs text-gray-500 italic">"Roles, responsibilities and authorities are defined through job descriptions, the Company Organisation Chart (FC-5A), and the Staff Register (DOC-5B). These are communicated to employees during induction and reviewed annually. The Quality Manager has specific responsibility for maintaining the QMS and reporting performance to top management."</p>
            </div>
          </div>
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">ISO auditors pay close attention to Section 5. Common questions include:</p>
          <ul className="space-y-2">
            {[
              { q: '"How does top management demonstrate commitment to the QMS?"', a: 'Point to management review records, quality objectives they approved, resources they allocated. Auditors want concrete actions, not just a statement.' },
              { q: '"Is the Quality Policy communicated to all staff?"', a: 'Be prepared to show how staff are made aware — induction records, noticeboards, toolbox talks. Auditors sometimes ask front-line staff if they know the policy.' },
              { q: '"Who is responsible for QMS performance?"', a: 'Point to your org chart and staff register. There should be a named person with QMS authority (often titled Quality Manager or Management Representative).' },
              { q: '"How are roles and authorities defined?"', a: 'Job descriptions, org chart, and this staff register are your evidence. Staff should be able to describe their QMS responsibilities.' },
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
          <span className="font-semibold text-blue-900">Getting Started — Section 5: Leadership</span>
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

function Section5Leadership() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [leadershipInfo, setLeadershipInfo] = useState({
    leadershipCommitment: '',
    qualityPolicyRef: '',
    rolesResponsibilities: ''
  });

  useEffect(() => {
    loadLeadershipInfo();
  }, []);

  const loadLeadershipInfo = async () => {
    try {
      const response = await getLeadershipInformation();
      if (response.data) {
        setLeadershipInfo({
          leadershipCommitment: response.data.leadership_commitment || '',
          qualityPolicyRef: response.data.quality_policy_ref || '',
          rolesResponsibilities: response.data.roles_responsibilities || ''
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load leadership information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateLeadershipInformation({
        leadership_commitment: leadershipInfo.leadershipCommitment,
        quality_policy_ref: leadershipInfo.qualityPolicyRef,
        roles_responsibilities: leadershipInfo.rolesResponsibilities
      });
      showSuccess('Leadership information saved successfully');
      setIsEditing(false);
      loadLeadershipInfo();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save leadership information');
    } finally {
      setSaving(false);
    }
  };

  const filledCount = [leadershipInfo.leadershipCommitment, leadershipInfo.qualityPolicyRef, leadershipInfo.rolesResponsibilities].filter(Boolean).length;

  const clauses = [
    {
      key: 'leadershipCommitment',
      number: '5.1',
      title: 'Leadership, commitment and customer focus',
      icon: StarIcon,
      borderColor: 'border-blue-400',
      iconColor: 'text-blue-600',
      required: true,
      tooltip: 'Describe specific actions top management takes to demonstrate commitment — chairing reviews, approving objectives, allocating resources. Auditors want evidence of actions, not just statements.',
      hint: 'Focus on actions: chairing reviews, approving objectives, allocating resources, conducting walkarounds.',
      placeholder: 'The Managing Director has ultimate responsibility for the QMS and demonstrates commitment by:\n\n• Chairing quarterly management review meetings\n• Approving quality objectives and ensuring adequate resources are available\n• Conducting regular site walkabouts to assess QMS performance and staff engagement\n• Monitoring customer satisfaction scores monthly\n\nCustomer focus: Customer satisfaction is a primary business objective. Complaints are reviewed personally by the MD and corrective actions tracked to closure. Customer requirements are communicated to all relevant staff at the start of each order.'
    },
    {
      key: 'qualityPolicyRef',
      number: '5.2',
      title: 'Quality Policy',
      icon: ShieldCheckIcon,
      borderColor: 'border-green-400',
      iconColor: 'text-green-600',
      required: false,
      tooltip: 'This is a reference/summary. The full policy is in Section 3. Describe how the policy is communicated to staff and how often it is reviewed.',
      hint: 'A brief reference — full policy is in Section 3.',
      placeholder: 'A Quality Policy has been established (DOC-5A) which states our commitment to consistently meeting customer and regulatory requirements and continually improving the effectiveness of our QMS.\n\nThe policy is:\n• Approved and signed by the Managing Director\n• Communicated to all employees during induction and displayed throughout the facility\n• Reviewed annually at management review for continued suitability and relevance\n\nSee Section 3 for the full Quality Policy statement.',
      link: '/section-3',
      linkLabel: 'View Full Quality Policy (Section 3) →'
    },
    {
      key: 'rolesResponsibilities',
      number: '5.3',
      title: 'Organisational roles, responsibilities and authorities',
      icon: UsersIcon,
      borderColor: 'border-purple-400',
      iconColor: 'text-purple-600',
      required: true,
      tooltip: 'Explain how roles and responsibilities are defined and communicated. Reference your Org Chart (FC-5A) and Staff Register (DOC-5B). Auditors look for a named QMS representative.',
      hint: 'Reference the Org Chart and Staff Register for supporting evidence.',
      placeholder: 'Roles, responsibilities and authorities within the QMS are defined and communicated via:\n\n• Job descriptions issued to each employee at induction\n• Company Organisation Chart FC-5A — shows reporting structure and seniority\n• Staff Register DOC-5B — documents each individual\'s specific QMS responsibilities\n\nThe Quality Manager is appointed as the Management Representative with responsibility for:\n• Maintaining the QMS and ensuring conformance to ISO 9001:2015\n• Reporting QMS performance and improvement opportunities to top management\n• Ensuring customer focus is maintained throughout the organisation\n\nAll staff are made aware of their responsibilities through induction training and annual performance reviews.',
      links: [
        { path: '/section-5/org-chart', label: 'View Organisation Chart (FC-5A) →' },
        { path: '/section-5/staff', label: 'View Staff Register (DOC-5B) →' }
      ]
    }
  ];

  const quickLinks = [
    {
      title: 'Organisation Chart',
      description: 'Auto-generated from Staff Register (FC-5A)',
      path: '/section-5/org-chart',
      icon: BuildingOfficeIcon,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-700'
    },
    {
      title: 'Staff Register',
      description: 'Employee records and responsibilities (DOC-5B)',
      path: '/section-5/staff',
      icon: UserGroupIcon,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-700'
    },
    {
      title: 'Documents',
      description: 'Section 5 document repository',
      path: '/section-5/documents',
      icon: DocumentTextIcon,
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-500',
      textColor: 'text-purple-700'
    }
  ];

  if (loading) {
    return (
      <SectionContainer sectionNumber="5" sectionTitle="Leadership" description="Leadership and commitment, customer focus, policy, and organisational roles" isoClause="5">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="5"
      sectionTitle="Leadership"
      description="Leadership and commitment, customer focus, policy, and organisational roles"
      isoClause="5"
      actions={
        !isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn btn-primary">
            <PencilIcon className="w-5 h-5 mr-2" />
            Edit Leadership Info
          </button>
        )
      }
    >
      <GettingStartedGuide />
      <CompletionBar filled={filledCount} total={3} />

      {/* Sub-section quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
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

      {isEditing ? (
        <div className="card">
          <h2 className="text-lg font-bold mb-6">Edit Leadership Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="space-y-8">
              {clauses.map((clause) => {
                const Icon = clause.icon;
                return (
                  <FormSection
                    key={clause.key}
                    icon={Icon}
                    title={`${clause.number} — ${clause.title}`}
                    hint={clause.hint}
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {clause.number === '5.1' ? 'Leadership Commitment Statement' :
                         clause.number === '5.2' ? 'Quality Policy Reference' :
                         'Roles & Responsibilities Overview'}
                        {clause.required && <span className="text-red-500 ml-1">*</span>}
                        <InfoTooltip text={clause.tooltip} />
                      </label>
                      <textarea
                        rows={7}
                        required={clause.required}
                        className="input"
                        placeholder={clause.placeholder}
                        value={leadershipInfo[clause.key]}
                        onChange={(e) => setLeadershipInfo({ ...leadershipInfo, [clause.key]: e.target.value })}
                      />
                      {clause.link && (
                        <p className="text-xs text-gray-400 mt-1">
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
                onClick={() => { setIsEditing(false); loadLeadershipInfo(); }}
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
            const value = leadershipInfo[clause.key];
            return (
              <div key={clause.key} className={`card border-l-4 ${clause.borderColor}`}>
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${clause.iconColor}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-400 mb-0.5">ISO {clause.number}</p>
                    <h3 className="font-semibold text-gray-800 text-sm mb-2">{clause.title}</h3>
                    {value ? (
                      <>
                        <p className="text-sm text-gray-700 whitespace-pre-line">{value}</p>
                        {clause.link && (
                          <Link to={clause.link} className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-3">
                            {clause.linkLabel} <ArrowRightIcon className="w-3 h-3" />
                          </Link>
                        )}
                        {clause.links && (
                          <div className="flex flex-wrap gap-3 mt-3">
                            {clause.links.map(l => (
                              <Link key={l.path} to={l.path} className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                                {l.label} <ArrowRightIcon className="w-3 h-3" />
                              </Link>
                            ))}
                          </div>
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
            );
          })}
        </div>
      )}
    </SectionContainer>
  );
}

export default Section5Leadership;
