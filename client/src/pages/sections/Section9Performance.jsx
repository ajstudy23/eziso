import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  CalendarDaysIcon,
  DocumentMagnifyingGlassIcon,
  ClipboardDocumentCheckIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section9_performance_guide_v1';

const GUIDE_TABS = [
  {
    id: 'what',
    label: 'What is Section 9?',
    content: (
      <p className="text-sm text-gray-700 leading-relaxed">
        ISO 9001:2015 §9 requires organisations to monitor, measure, analyse and evaluate QMS performance. It covers
        3 core activities: <strong>internal audits</strong> (planned checks of your own processes),{' '}
        <strong>management reviews</strong> (top management formally reviewing QMS effectiveness), and{' '}
        <strong>customer satisfaction monitoring</strong> (tracking whether customers' needs are being met).
        Together, these activities provide the evidence auditors need to confirm your QMS is working and improving.
      </p>
    ),
  },
  {
    id: 'record',
    label: 'What to Complete',
    content: (
      <ul className="text-sm text-gray-700 space-y-2">
        <li><strong>Audit Programme</strong> — Plan which ISO clauses to audit and when across the audit cycle.</li>
        <li><strong>Audits</strong> — Schedule individual audit events and record findings (non-conformities, observations, OFIs).</li>
        <li><strong>Management Review</strong> — Annual or bi-annual top management review covering all 19 mandatory agenda items.</li>
        <li><strong>Customer Feedback</strong> — Log complaints, compliments, satisfaction ratings, enquiries and returns.</li>
        <li><strong>Documents</strong> — Upload audit reports, management review minutes, and KPI dashboards for evidence.</li>
      </ul>
    ),
  },
  {
    id: 'tips',
    label: 'Auditor Tips',
    content: (
      <ul className="text-sm text-gray-700 space-y-2">
        <li>Auditors will look for evidence of a planned audit programme covering <strong>all ISO clauses</strong>.</li>
        <li>The management review must address <strong>all 19 agenda items</strong> — partial coverage is a common finding.</li>
        <li>Customer satisfaction records must show complaints are <strong>tracked through to resolution</strong>.</li>
        <li>Trend data is key — auditors want to see continual improvement, not just snapshots.</li>
      </ul>
    ),
  },
];

const SUB_SECTIONS = [
  {
    title: 'Audit Programme',
    clause: '§9.2.2',
    description: 'Plan which ISO clauses to audit and when',
    path: '/section-9/audit-programme',
    icon: CalendarDaysIcon,
    borderColor: 'border-blue-500',
    iconBg: 'bg-blue-100',
    iconText: 'text-blue-600',
    textColor: 'text-blue-600',
  },
  {
    title: 'Audits',
    clause: '§9.2',
    description: 'Schedule, conduct and record internal audit findings',
    path: '/section-9/audits',
    icon: DocumentMagnifyingGlassIcon,
    borderColor: 'border-indigo-500',
    iconBg: 'bg-indigo-100',
    iconText: 'text-indigo-600',
    textColor: 'text-indigo-600',
  },
  {
    title: 'Management Review',
    clause: '§9.3',
    description: 'Annual top management review of QMS effectiveness',
    path: '/section-9/management-review',
    icon: ClipboardDocumentCheckIcon,
    borderColor: 'border-green-500',
    iconBg: 'bg-green-100',
    iconText: 'text-green-600',
    textColor: 'text-green-600',
  },
  {
    title: 'Customer Feedback',
    clause: '§9.1.2',
    description: 'Track complaints, compliments and satisfaction ratings',
    path: '/section-9/customer-feedback',
    icon: ChatBubbleLeftRightIcon,
    borderColor: 'border-orange-500',
    iconBg: 'bg-orange-100',
    iconText: 'text-orange-600',
    textColor: 'text-orange-600',
  },
  {
    title: 'Documents',
    clause: '§7.5',
    description: 'Audit reports, review minutes, KPI dashboards',
    path: '/section-9/documents',
    icon: DocumentTextIcon,
    borderColor: 'border-purple-500',
    iconBg: 'bg-purple-100',
    iconText: 'text-purple-600',
    textColor: 'text-purple-600',
  },
];

function Section9Performance() {
  const [guideOpen, setGuideOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [activeTab, setActiveTab] = useState('what');

  const dismissGuide = () => {
    localStorage.setItem(GUIDE_KEY, 'dismissed');
    setGuideOpen(false);
  };

  const showGuide = () => {
    localStorage.removeItem(GUIDE_KEY);
    setGuideOpen(true);
  };

  return (
    <SectionContainer
      sectionNumber="9"
      sectionTitle="Performance Evaluation"
      description="Monitoring, measurement, analysis, evaluation, internal audit, and management review"
      isoClause="9"
    >
      {/* Guide dismiss button */}
      {!guideOpen && (
        <div className="flex justify-end mb-4">
          <button
            onClick={showGuide}
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            <InformationCircleIcon className="w-4 h-4" />
            Show guide
          </button>
        </div>
      )}

      {/* Getting Started Guide */}
      {guideOpen && (
        <div className="border border-blue-200 bg-blue-50 rounded-xl mb-6">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div className="flex items-center gap-2">
              <InformationCircleIcon className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900 text-sm">Getting Started Guide</span>
            </div>
            <button onClick={dismissGuide} className="text-blue-400 hover:text-blue-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-1 px-4 border-b border-blue-200">
            {GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-blue-500 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="px-4 py-4">
            {GUIDE_TABS.find((t) => t.id === activeTab)?.content}
          </div>
        </div>
      )}

      {/* Sub-section cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SUB_SECTIONS.map((section) => (
          <Link
            key={section.path}
            to={section.path}
            className={`card border-t-4 ${section.borderColor} hover:shadow-lg transition-shadow group`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${section.iconBg} shrink-0`}>
                <section.icon className={`w-6 h-6 ${section.iconText}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 group-hover:text-gray-700">{section.title}</h3>
                  <span className={`text-xs font-medium ${section.textColor}`}>{section.clause}</span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5 leading-snug">{section.description}</p>
              </div>
            </div>
            <div className="flex justify-end mt-3">
              <ArrowRightIcon className={`w-4 h-4 ${section.textColor} group-hover:translate-x-0.5 transition-transform`} />
            </div>
          </Link>
        ))}
      </div>
    </SectionContainer>
  );
}

export default Section9Performance;
