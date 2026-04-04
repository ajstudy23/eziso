import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import DocumentList from '../../components/DocumentList';
import { getDocuments } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

function Section4Documents() {
  const { showError } = useToast();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      // Fetch documents filtered by section 4
      const response = await getDocuments({ section: '4' });
      setDocuments(response.data);
    } catch (error) {
      showError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = () => {
    // Handle document upload
    console.log('Upload document for Section 4');
  };

  const handleView = async (doc) => {
    try {
      // Fetch the document with authentication header
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/v1/support/documents/${doc.id}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch document');
      }

      // Create blob from response
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Open in new tab
      window.open(url, '_blank');

      // Clean up the URL after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (error) {
      showError(error.message || 'Failed to view document');
    }
  };

  const handleDownload = async (doc) => {
    try {
      // Fetch the document with authentication header
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/v1/support/documents/${doc.id}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to download document');
      }

      // Create blob from response
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Create temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.original_filename || doc.name || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the URL
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showError(error.message || 'Failed to download document');
    }
  };

  return (
    <SectionContainer
      sectionNumber="4"
      sectionTitle="Context Documents"
      description="Document repository for Section 4 - Context of the Organization"
      isoClause="4"
      breadcrumbs={[
        { label: 'Section 4: Context', path: '/section-4' },
        { label: 'Documents' }
      ]}
    >
      <DocumentList
        sectionNumber="4"
        documents={documents}
        onUpload={handleUpload}
        onView={handleView}
        onDownload={handleDownload}
      />

      {/* Guidance */}
      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">Section 4 Document Types</h3>
        <p className="text-sm text-gray-700 mb-3">
          Common documents for Context of the Organization:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>SWOT Analysis reports and updates</li>
          <li>PESTLE Analysis documentation</li>
          <li>Stakeholder analysis and communication plans</li>
          <li>Context review meeting minutes</li>
          <li>Process maps and interaction diagrams</li>
          <li>Strategic plans and objectives</li>
          <li>Market research and competitor analysis</li>
          <li>Environmental scanning reports</li>
        </ul>
      </div>
    </SectionContainer>
  );
}

export default Section4Documents;
