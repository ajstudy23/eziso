import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  WrenchScrewdriverIcon, AcademicCapIcon, ChatBubbleLeftRightIcon, DocumentTextIcon,
  InformationCircleIcon, XMarkIcon, ArrowRightIcon
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section7_support_guide_v1';

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  const tabs = [
    {
      label: 'What is Section 7?',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>Section 7 covers everything the organisation needs to <strong>support</strong> the operation of its QMS. ISO 9001:2015 §7 requires you to determine and provide the resources needed — people, infrastructure, environment, and documented information.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            {[
              { icon: '🔧', title: 'Calibration (§7.1.5)', desc: 'Track monitoring and measuring equipment — ensure it\'s fit for purpose and calibrated on schedule.' },
              { icon: '🎓', title: 'Training (§7.2 & §7.3)', desc: 'Record all training completed by staff. Demonstrate competence and awareness of quality requirements.' },
              { icon: '📢', title: 'Communication (§7.4)', desc: 'Define what gets communicated, when, to whom, how, and by whom — internally and externally.' },
              { icon: '📄', title: 'Documents (§7.5)', desc: 'Upload and manage documented information — procedures, work instructions, and records.' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-lg p-3 border border-blue-100">
                <p className="text-lg mb-1">{item.icon}</p>
                <p className="font-semibold text-xs text-gray-800 mb-1">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'What to Complete',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p className="font-medium text-gray-800">To fully satisfy Section 7, complete each sub-section:</p>
          <div className="space-y-3">
            {[
              { step: '1', title: 'Register all measuring equipment', desc: 'Any equipment used to verify product quality must be registered and calibrated — scales, gauges, calipers, pressure gauges, temperature sensors, etc.' },
              { step: '2', title: 'Log calibration records', desc: 'For each equipment item, record when it was last calibrated, who did it, the result, and when it\'s next due. Upload the calibration certificate.' },
              { step: '3', title: 'Record all staff training', desc: 'Every time a staff member completes training — whether internal, external, or a certification — log it here with the effectiveness rating.' },
              { step: '4', title: 'Define your communication matrix', desc: 'List every type of quality-related communication: quality policy updates, audit results, non-conformances, customer feedback, management review outputs.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{item.step}</div>
                <div>
                  <p className="font-semibold text-gray-800 text-xs">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">Common questions auditors ask about Section 7:</p>
          {[
            { q: '"Show me calibration certificates for equipment used to check product quality."', tip: 'Keep all calibration certificates uploaded against each equipment item. Auditors want to see the actual cert, not just a date.' },
            { q: '"How do you know this employee is competent to perform this task?"', tip: 'The Training register is your evidence. ISO 9001 requires proof of competence — training records, qualifications, on-the-job experience.' },
            { q: '"How is the quality policy communicated to staff?"', tip: 'Your Communication Matrix should have an entry showing the quality policy is communicated annually to all staff, with the method (meeting, email, notice board, etc.).' },
            { q: '"What training have you done since your last audit?"', tip: 'Filter your Training register by date. Effectiveness ratings show the training was assessed — not just attended.' },
          ].map((item, i) => (
            <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs italic text-amber-900 font-medium mb-1">{item.q}</p>
              <p className="text-xs text-gray-600">→ {item.tip}</p>
            </div>
          ))}
        </div>
      )
    }
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Section 7: Support</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-3 border-b border-blue-200">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={`pb-2 px-1 text-xs font-medium border-b-2 transition-colors ${tab === i ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

function Section7Support() {
  const subSections = [
    {
      title: 'Calibration',
      desc: 'Equipment register, calibration records & certificates',
      path: '/section-7/calibration',
      icon: WrenchScrewdriverIcon,
      clause: '§7.1.5',
      color: 'border-blue-500',
      iconBg: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Training & Competence',
      desc: 'Staff training records and competence evidence',
      path: '/section-7/training',
      icon: AcademicCapIcon,
      clause: '§7.2 & 7.3',
      color: 'border-green-500',
      iconBg: 'bg-green-100 text-green-700',
    },
    {
      title: 'Communication',
      desc: 'Internal and external communication matrix',
      path: '/section-7/communication',
      icon: ChatBubbleLeftRightIcon,
      clause: '§7.4',
      color: 'border-purple-500',
      iconBg: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Documents',
      desc: 'Procedures, work instructions, and records',
      path: '/section-7/documents',
      icon: DocumentTextIcon,
      clause: '§7.5',
      color: 'border-orange-500',
      iconBg: 'bg-orange-100 text-orange-700',
    },
  ];

  return (
    <SectionContainer
      sectionNumber="7"
      sectionTitle="Support"
      description="Resources, competence, awareness, communication, and documented information"
      isoClause="7"
    >
      <GettingStartedGuide />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subSections.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`card border-t-4 ${link.color} hover:shadow-lg transition-all duration-200 group`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-2.5 rounded-xl ${link.iconBg} shrink-0`}>
                <link.icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-semibold text-gray-900">{link.title}</h3>
                  <span className="text-xs text-gray-400 font-mono">{link.clause}</span>
                </div>
                <p className="text-sm text-gray-600">{link.desc}</p>
              </div>
              <ArrowRightIcon className="w-4 h-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-transform mt-1 shrink-0" />
            </div>
          </Link>
        ))}
      </div>

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-1">ISO 9001:2015 — Section 7 Requirements</h3>
        <p className="text-sm text-gray-700">
          Clause 7 requires the organisation to determine and provide the resources needed to establish, implement, maintain, and continually improve the QMS — including people, infrastructure, calibrated measurement equipment, and documented information (§7.5).
        </p>
      </div>
    </SectionContainer>
  );
}

export default Section7Support;
