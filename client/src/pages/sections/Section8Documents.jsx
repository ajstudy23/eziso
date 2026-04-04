import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import DocumentList from '../../components/DocumentList';
import { getDocuments } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_documents_guide_v1';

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
      label: 'What are Section 8 Documents?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            <strong>Section 8 Documents</strong> are the controlled documents that support your Operations processes. Under ISO 9001:2015 §7.5, your organisation must maintain documented information required to support the operation of processes.
          </p>
          <p>Common Section 8 documents include:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Work instructions and Standard Operating Procedures (SOPs)</li>
            <li>Process maps and workflow definitions</li>
            <li>Inspection and test procedures</li>
            <li>Product specifications and acceptance criteria</li>
            <li>Supplier evaluation forms and questionnaires</li>
            <li>Non-conformance reporting procedures</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Document Control Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Best practices for Operations documents:</p>
          <ul className="list-disc list-inside space-y-1.5 ml-2">
            <li>Include a <strong>revision number and date</strong> on every document</li>
            <li>Work instructions should reference the <strong>specific Workflow</strong> they support</li>
            <li>Inspection procedures should define <strong>acceptance criteria</strong> — not just the inspection method</li>
            <li>Keep product specifications <strong>in sync with the Product Register</strong> — cross-reference Product Codes</li>
            <li>Ensure staff have access to the <strong>current revision</strong> — remove or archive superseded documents</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Link documents to specific Workflows and Products wherever possible for full traceability.</p>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §7.5 / §8.1):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Documents are <strong>available at point of use</strong> — operators should be able to access SOPs during production</li>
            <li>Documents are <strong>legible and identifiable</strong> — title, revision, and date must be present</li>
            <li>External documents (standards, customer specs) are <strong>controlled and identified</strong></li>
            <li>Obsolete documents are <strong>removed from use</strong> or clearly marked superseded</li>
            <li>There is evidence that staff are working to the <strong>current revision</strong> of work instructions</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Auditors may interview operators and ask to see the work instruction they are currently following. Ensure it is the current version stored here.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Section 8 Documents</span>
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

function Section8Documents() {
  const { showError } = useToast();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await getDocuments({ section: '8' });
      setDocuments(response.data);
    } catch (error) {
      showError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = () => {
    console.log('Upload document for Section 8');
  };

  const handleView = async (doc) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/v1/support/documents/${doc.id}/download`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch document');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (error) {
      showError(error.message || 'Failed to view document');
    }
  };

  const handleDownload = async (doc) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/v1/support/documents/${doc.id}/download`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to download document');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.original_filename || doc.name || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showError(error.message || 'Failed to download document');
    }
  };

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Operations Documents"
        description="Document repository for Section 8 - Operations"
        isoClause="8"
        breadcrumbs={[{ label: 'Section 8: Operations', path: '/section-8' }, { label: 'Documents' }]}
      >
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-blue-100 rounded" />
          <div className="space-y-3 mt-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Operations Documents"
      description="Document repository for Section 8 - Operations"
      isoClause="8"
      breadcrumbs={[{ label: 'Section 8: Operations', path: '/section-8' }, { label: 'Documents' }]}
    >
      <GettingStartedGuide />

      <DocumentList
        sectionNumber="8"
        documents={documents}
        onUpload={handleUpload}
        onView={handleView}
        onDownload={handleDownload}
      />

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">Section 8 Document Types</h3>
        <p className="text-sm text-gray-700 mb-3">
          Common documents for Operations:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>Production work instructions and SOPs</li>
          <li>Order processing procedures</li>
          <li>Inspection and testing procedures</li>
          <li>Workflow definitions and process maps</li>
          <li>Supplier evaluation forms</li>
          <li>Product specifications and drawings</li>
          <li>Non-conformance reporting procedures</li>
        </ul>
      </div>
    </SectionContainer>
  );
}

export default Section8Documents;
