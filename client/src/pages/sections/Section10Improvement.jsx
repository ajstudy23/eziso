import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  ExclamationCircleIcon,
  ClipboardDocumentCheckIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section10_improvement_guide_v1';

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);
  const tabs = ['What is Section 10?', 'What to Complete', 'Auditor Tips'];

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Section 10 — Improvement</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-4">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-100'}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <div className="text-sm text-gray-700 space-y-2">
          <p>ISO 9001:2015 §10 requires organisations to <strong>continually improve</strong> the suitability, adequacy and effectiveness of their QMS.</p>
          <p>This means systematically managing:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>Non-Conformances (§10.2)</strong> — Record and investigate when something doesn't meet requirements</li>
            <li><strong>Corrective Actions (§10.2)</strong> — Define, implement and verify actions to eliminate root causes</li>
            <li><strong>Continual Improvement (§10.3)</strong> — Use data and analysis to drive systematic improvements</li>
          </ul>
          <p>The PDCA cycle (Plan-Do-Check-Act) is the foundation of continual improvement in ISO 9001.</p>
        </div>
      )}
      {tab === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { icon: '🚨', title: 'Non-Conformances (NCR)', desc: 'Record when products, services or processes fail to meet requirements — with root cause analysis and corrective action' },
            { icon: '✅', title: 'Corrective Actions', desc: 'Track all improvement actions: corrective, preventive, and proactive. Assign owners and due dates.' },
            { icon: '📊', title: 'Improvement Trends', desc: 'View charts and KPIs showing NCR closure rates, action overdue rates, and audit performance trends' },
            { icon: '📄', title: 'Documents', desc: 'Upload NCR forms, CAPA reports, root cause analysis documents, and improvement project plans' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-lg p-3 border border-blue-100">
              <p className="text-base mb-1">{item.icon}</p>
              <p className="font-semibold text-xs text-gray-800 mb-0.5">{item.title}</p>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors look for <strong>evidence that non-conformances are investigated</strong> — not just noted and ignored</li>
          <li>Every NCR should have a <strong>root cause analysis</strong> (5 Whys, Fishbone, etc.) and a corrective action</li>
          <li><strong>Corrective actions must be verified effective</strong> — closing them without verification is a finding</li>
          <li>The same non-conformance <strong>recurring repeatedly</strong> suggests the root cause wasn't properly identified</li>
          <li>Trend data showing <strong>decreasing NCR rates over time</strong> is powerful evidence of continual improvement</li>
          <li>Auditors will check that <strong>actions have owners and due dates</strong> — open-ended actions are a concern</li>
        </ul>
      )}
    </div>
  );
}

const subSections = [
  {
    title: 'Non-Conformances',
    path: '/section-10/ncr',
    icon: ExclamationCircleIcon,
    clause: '§10.2',
    color: 'border-red-500',
    iconBg: 'bg-red-100 text-red-600',
    desc: 'Record, investigate and resolve non-conformances with root cause analysis',
  },
  {
    title: 'Corrective Actions',
    path: '/section-10/actions',
    icon: ClipboardDocumentCheckIcon,
    clause: '§10.2',
    color: 'border-blue-500',
    iconBg: 'bg-blue-100 text-blue-600',
    desc: 'Track corrective, preventive and improvement actions with owners and due dates',
  },
  {
    title: 'Improvement Trends',
    path: '/section-10/trends',
    icon: ChartBarIcon,
    clause: '§10.3',
    color: 'border-green-500',
    iconBg: 'bg-green-100 text-green-600',
    desc: 'Charts and KPIs showing NCR closure rates, action status and audit performance',
  },
  {
    title: 'Documents',
    path: '/section-10/documents',
    icon: DocumentTextIcon,
    clause: '§7.5',
    color: 'border-purple-500',
    iconBg: 'bg-purple-100 text-purple-600',
    desc: 'NCR forms, CAPA reports, root cause analysis records and improvement plans',
  },
];

function Section10Improvement() {
  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Improvement"
      description="Nonconformity, corrective action, and continual improvement"
      isoClause="10"
    >
      <GettingStartedGuide />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subSections.map((s) => (
          <Link
            key={s.path}
            to={s.path}
            className={`card border-t-4 ${s.color} hover:shadow-lg transition-all group`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${s.iconBg}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{s.clause}</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
            <p className="text-xs text-gray-500 mb-3">{s.desc}</p>
            <div className="flex items-center text-xs font-medium text-primary-600 group-hover:gap-2 transition-all gap-1">
              Open <ArrowRightIcon className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>
    </SectionContainer>
  );
}

export default Section10Improvement;
