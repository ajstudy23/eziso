import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import DocumentList from '../../components/DocumentList';
import { getDocuments } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

function Section10Documents() {
  const { showError } = useToast();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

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

  const handleUpload = () => {
    console.log('Upload document for Section 10');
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

  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Improvement Documents"
      description="Document repository for Section 10 - Improvement"
      isoClause="10"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Documents' }]}
    >
      <DocumentList
        sectionNumber="10"
        documents={documents}
        onUpload={handleUpload}
        onView={handleView}
        onDownload={handleDownload}
      />

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">Section 10 Document Types</h3>
        <p className="text-sm text-gray-700 mb-3">
          Common documents for Improvement:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>Non-conformance reports (NCR)</li>
          <li>Corrective action reports (CAR)</li>
          <li>Preventive action records</li>
          <li>Root cause analysis documentation</li>
          <li>Continuous improvement project plans</li>
          <li>Effectiveness verification records</li>
          <li>Trend analysis and improvement metrics</li>
        </ul>
      </div>
    </SectionContainer>
  );
}

export default Section10Documents;
