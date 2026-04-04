import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../../components/SectionContainer';
import {
  Cog6ToothIcon,
  CubeIcon,
  ClipboardDocumentListIcon,
  TruckIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { XMarkIcon } from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_operations_guide_v1';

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
      label: 'What is Section 8?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            <strong>Section 8 — Operations</strong> is the largest and most practical section of ISO 9001:2015. It covers everything your organisation actually <em>does</em> to deliver products and services to customers.
          </p>
          <p>Key requirements include:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>§8.1</strong> — Plan and control operational processes</li>
            <li><strong>§8.2</strong> — Determine and review requirements for products/services</li>
            <li><strong>§8.4</strong> — Control externally provided processes, products, and services (suppliers, POs, SCARs)</li>
            <li><strong>§8.5</strong> — Define and control production and service provision (workflows, orders)</li>
            <li><strong>§8.6</strong> — Release of products and services (inspection records)</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Sub-sections',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>Each sub-section maps to a specific ISO clause:</p>
          <ul className="space-y-1.5 ml-2">
            <li><span className="font-mono text-xs bg-blue-100 text-blue-700 px-1 rounded">§8.5</span> <strong>Workflows</strong> — Step-by-step production process definitions</li>
            <li><span className="font-mono text-xs bg-green-100 text-green-700 px-1 rounded">§8.2</span> <strong>Products</strong> — Product/service register with customer requirements</li>
            <li><span className="font-mono text-xs bg-purple-100 text-purple-700 px-1 rounded">§8.5.1</span> <strong>Orders</strong> — Customer order tracking linked to products and workflows</li>
            <li><span className="font-mono text-xs bg-yellow-100 text-yellow-700 px-1 rounded">§8.4</span> <strong>Suppliers</strong> — Approved Supplier List (ASL) with evaluation records</li>
            <li><span className="font-mono text-xs bg-orange-100 text-orange-700 px-1 rounded">§8.4</span> <strong>Purchase Orders</strong> — Documented requirements communicated to external providers</li>
            <li><span className="font-mono text-xs bg-red-100 text-red-700 px-1 rounded">§8.4</span> <strong>SCARs</strong> — Supplier Corrective Action Requests for non-conformances</li>
            <li><span className="font-mono text-xs bg-teal-100 text-teal-700 px-1 rounded">§8.6</span> <strong>Inspection Records</strong> — Evidence of product conformity before release</li>
            <li><span className="font-mono text-xs bg-gray-100 text-gray-700 px-1 rounded">§7.5</span> <strong>Documents</strong> — Operations document repository</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for in Section 8:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Evidence that production processes are <strong>planned and controlled</strong> — use Workflows</li>
            <li>Customer requirements are <strong>determined, reviewed, and retained</strong> — use Orders and Products</li>
            <li>Suppliers are <strong>evaluated and monitored</strong> — use the Approved Supplier List and SCARs</li>
            <li>Purchase orders contain <strong>adequate specifications</strong> for what is being procured (§8.4.3)</li>
            <li>Inspection records show products were <strong>verified before release</strong> (§8.6)</li>
            <li>Non-conforming outputs are identified and <strong>controlled</strong> — link to SCARs and corrective actions</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Ensure traceability — link Orders to Products to Workflows to Inspection Records.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Section 8: Operations</span>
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

function Section8Operations() {
  const links = [
    {
      title: 'Workflows',
      path: '/section-8/workflows',
      icon: Cog6ToothIcon,
      color: 'border-blue-500',
      iconBg: 'bg-blue-100 text-blue-600',
      clause: '§8.5',
      desc: 'Define step-by-step production and service delivery processes',
    },
    {
      title: 'Products',
      path: '/section-8/products',
      icon: CubeIcon,
      color: 'border-green-500',
      iconBg: 'bg-green-100 text-green-600',
      clause: '§8.2',
      desc: 'Product and service register with specifications and workflow links',
    },
    {
      title: 'Orders',
      path: '/section-8/orders',
      icon: ClipboardDocumentListIcon,
      color: 'border-purple-500',
      iconBg: 'bg-purple-100 text-purple-600',
      clause: '§8.5.1',
      desc: 'Customer order management linked to products and production workflows',
    },
    {
      title: 'Suppliers',
      path: '/section-8/suppliers',
      icon: TruckIcon,
      color: 'border-yellow-500',
      iconBg: 'bg-yellow-100 text-yellow-600',
      clause: '§8.4',
      desc: 'Approved Supplier List with quality ratings and evaluation records',
    },
    {
      title: 'Purchase Orders',
      path: '/section-8/purchase-orders',
      icon: DocumentTextIcon,
      color: 'border-orange-500',
      iconBg: 'bg-orange-100 text-orange-600',
      clause: '§8.4',
      desc: 'Track purchases and communicate requirements to external providers',
    },
    {
      title: 'SCARs',
      path: '/section-8/scars',
      icon: ExclamationTriangleIcon,
      color: 'border-red-500',
      iconBg: 'bg-red-100 text-red-600',
      clause: '§8.4',
      desc: 'Supplier Corrective Action Requests for quality non-conformances',
    },
    {
      title: 'Inspection Records',
      path: '/section-8/inspection-records',
      icon: ShieldCheckIcon,
      color: 'border-teal-500',
      iconBg: 'bg-teal-100 text-teal-600',
      clause: '§8.6',
      desc: 'Receiving, in-process, and final inspection records with pass/fail results',
    },
    {
      title: 'Documents',
      path: '/section-8/documents',
      icon: DocumentTextIcon,
      color: 'border-gray-400',
      iconBg: 'bg-gray-100 text-gray-600',
      clause: '§7.5',
      desc: 'Operations document repository — work instructions, SOPs, and forms',
    },
  ];

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Operations"
      description="Operational planning, control, requirements, design, production, and release of products/services"
      isoClause="8"
    >
      <GettingStartedGuide />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map((link) => (
          <Link key={link.path} to={link.path} className={`card border-t-4 ${link.color} hover:shadow-lg transition-all duration-200 group`}>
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
    </SectionContainer>
  );
}

export default Section8Operations;
