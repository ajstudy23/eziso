import React, { useState } from 'react';
import {
  DocumentTextIcon,
  FolderIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

/**
 * Reusable document list component for section document repositories
 */
function DocumentList({ sectionNumber, documents = [], onUpload, onView, onDownload }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const documentTypes = [
    { value: 'all', label: 'All Documents' },
    { value: 'SOP', label: 'SOPs' },
    { value: 'SS', label: 'Spreadsheets' },
    { value: 'REC', label: 'Records' },
    { value: 'FC', label: 'Flowcharts' },
    { value: 'DOC', label: 'Documents' },
    { value: 'POR', label: 'Purchase Orders' }
  ];

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.doc_reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || doc.doc_type === filterType;
    return matchesSearch && matchesType;
  });

  const getDocTypeColor = (type) => {
    const colors = {
      SOP: 'badge-blue',
      SS: 'badge-green',
      REC: 'badge-yellow',
      FC: 'badge-purple',
      DOC: 'badge-gray',
      POR: 'badge-red'
    };
    return colors[type] || 'badge-gray';
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <FolderIcon className="w-6 h-6 text-gray-600 mr-2" />
          <h2 className="text-xl font-bold">Section {sectionNumber} Documents</h2>
        </div>
        {onUpload && (
          <button onClick={onUpload} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Upload Document
          </button>
        )}
      </div>

      {/* Search and Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="relative">
          <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents..."
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <FunnelIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <select
            className="input pl-10"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            {documentTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Document Count */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Showing {filteredDocs.length} of {documents.length} documents
        </p>
      </div>

      {/* Documents Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Document ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Version
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                  <DocumentTextIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>No documents found</p>
                  {onUpload && (
                    <button onClick={onUpload} className="btn btn-primary mt-4">
                      Upload First Document
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span className="text-sm font-medium text-gray-900">
                        {doc.doc_reference}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{doc.title}</div>
                    {doc.description && (
                      <div className="text-sm text-gray-500">{doc.description}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${getDocTypeColor(doc.doc_type)}`}>
                      {doc.doc_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {doc.version}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${
                      doc.status === 'approved' ? 'badge-green' :
                      doc.status === 'draft' ? 'badge-yellow' :
                      'badge-gray'
                    }`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(doc.updated_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex gap-2">
                      {onView && (
                        <button
                          onClick={() => onView(doc)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <EyeIcon className="w-5 h-5" />
                        </button>
                      )}
                      {onDownload && (
                        <button
                          onClick={() => onDownload(doc)}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <ArrowDownTrayIcon className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DocumentList;
