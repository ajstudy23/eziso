import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import DocumentList from '../../components/DocumentList';
import { getDocuments } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section10_documents_guide_v1';

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');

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
          <span className="font-semibold text-blue-900 text-sm">Section 10 — Improvement Document Repository</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <p className="text-sm text-gray-700 mb-3">
        ISO 9001:2015 §7.5 requires documented information as evidence of improvement activities. Upload your Section 10 supporting documents here.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { icon: '🚨', title: 'NCR Forms & Reports', examples: 'Non-conformance report templates, completed NCR forms, CAPA reports' },
          { icon: '🔍', title: 'Root Cause Analysis', examples: '5 Why worksheets, Fishbone diagrams, fault tree analysis records' },
          { icon: '✅', title: 'Corrective Action Records', examples: 'Corrective action reports, preventive action records, effectiveness verification evidence' },
          { icon: '📈', title: 'Improvement Plans', examples: 'Continuous improvement project plans, lessons learned reports, trend analysis documents' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-lg p-3 border border-blue-100">
            <p className="text-base mb-1">{item.icon}</p>
            <p className="font-semibold text-xs text-gray-800 mb-0.5">{item.title}</p>
            <p className="text-xs text-gray-500">{item.examples}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section10Documents() {
  const { showError } = useToast();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDocuments(); }, []);

  const loadDocuments = async () => {
    try {
      const response = await getDocuments({ section: '10' });
      setDocuments(response.data);
    } catch (error) {
      showError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = () => { console.log('Upload document for Section 10'); };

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

  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Improvement Documents"
      description="Document repository for Section 10 — Improvement (§7.5)"
      isoClause="10"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Documents' }]}
    >
      <GettingStartedGuide />

      <DocumentList
        sectionNumber="10"
        documents={documents}
        onUpload={handleUpload}
        onView={handleView}
        onDownload={handleDownload}
      />
    </SectionContainer>
  );
}

export default Section10Documents;
