import { extractApiError } from '../utils/apiError';
import React, { useState, useEffect, useRef } from 'react';
import SectionContainer from '../components/SectionContainer';
import { getDocuments, createDocument, updateDocument, deleteDocument } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  DocumentTextIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  CloudArrowUpIcon,
  XMarkIcon,
  DocumentArrowUpIcon,
  FolderOpenIcon,
  InformationCircleIcon,
  ChevronDownIcon,
  LightBulbIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

// ─────────────────────────────────────────────────────────
// Data constants
// ─────────────────────────────────────────────────────────

const DOCUMENT_TYPES = [
  {
    value: 'SOP', label: 'SOP', fullLabel: 'Standard Operating Procedure', color: 'badge-blue',
    hint: 'A step-by-step process document describing how a task is carried out. Example: "Procedure for Handling Customer Complaints" or "How We Inspect Finished Goods".',
    example: 'SOP-8A',
  },
  {
    value: 'WI', label: 'WI', fullLabel: 'Work Instruction', color: 'badge-purple',
    hint: 'Detailed, task-level instructions — more specific than an SOP. Usually written for a single machine or activity. Example: "How to Calibrate the pH Meter".',
    example: 'WI-7A',
  },
  {
    value: 'FORM', label: 'Form', fullLabel: 'Form / Template', color: 'badge-green',
    hint: 'A blank template designed to be filled in. Example: "Non-Conformance Report Form", "Inspection Checklist". Once completed it becomes a Record.',
    example: 'FORM-10A',
  },
  {
    value: 'POLICY', label: 'Policy', fullLabel: 'Policy', color: 'badge-red',
    hint: 'A management commitment statement setting out intent and direction. Example: "Quality Policy", "Health & Safety Policy". Usually signed by the MD.',
    example: 'POL-3A',
  },
  {
    value: 'PROCEDURE', label: 'Procedure', fullLabel: 'Procedure', color: 'badge-yellow',
    hint: 'A high-level description of a process, covering the what and who. Less detailed than an SOP. Example: "Document Control Procedure", "Internal Audit Procedure".',
    example: 'PROC-9A',
  },
  {
    value: 'FLOWCHART', label: 'Flowchart', fullLabel: 'Flowchart / Process Map', color: 'badge-orange',
    hint: 'A visual diagram showing the sequence and flow of a process. Useful for auditors and staff to see the big picture at a glance.',
    example: 'FC-8A',
  },
  {
    value: 'SPREADSHEET', label: 'Spreadsheet', fullLabel: 'Spreadsheet / Tracker', color: 'badge-purple',
    hint: 'An Excel or CSV-based tracking file. Examples: Training Matrix (SS-7A), Calibration Schedule (SS-7B), Risk Register (SS-6A).',
    example: 'SS-7A',
  },
  {
    value: 'RECORD', label: 'Record', fullLabel: 'Record', color: 'badge-gray',
    hint: 'Evidence that something happened — a completed form, a signed inspection sheet, an approved audit report. Records prove conformance to auditors.',
    example: 'REC-8A',
  },
  {
    value: 'TEMPLATE', label: 'Template', fullLabel: 'Template', color: 'badge-blue',
    hint: 'A reusable document skeleton. Like a Form but less structured — used for reports, meeting minutes, management reviews.',
    example: 'TPL-9A',
  },
  {
    value: 'DOC', label: 'Document', fullLabel: 'General Document', color: 'badge-orange',
    hint: 'Anything that does not fit another category — company profile, scope statement, technical spec, certificate of conformance.',
    example: 'DOC-1A',
  },
  {
    value: 'OTHER', label: 'Other', fullLabel: 'Other', color: 'badge-gray',
    hint: 'Use this only if none of the other types apply.',
    example: 'OTH-4A',
  },
];

const ISO_SECTIONS = [
  { value: '0',  label: '0 — Master Document Register',  short: '§0' },
  { value: '1',  label: '1 — Company Introduction',       short: '§1' },
  { value: '2',  label: '2 — Definitions & References',   short: '§2' },
  { value: '3',  label: '3 — Certification Information',  short: '§3' },
  { value: '4',  label: '4 — Organisational Context',     short: '§4' },
  { value: '5',  label: '5 — Leadership',                 short: '§5' },
  { value: '6',  label: '6 — Planning',                   short: '§6' },
  { value: '7',  label: '7 — Support',                    short: '§7' },
  { value: '8',  label: '8 — Operation',                  short: '§8' },
  { value: '9',  label: '9 — Performance Evaluation',     short: '§9' },
  { value: '10', label: '10 — Improvement',               short: '§10'},
];

const STATUS_OPTIONS = [
  {
    value: 'draft', label: 'Draft', badge: 'badge-gray', icon: ClockIcon,
    hint: 'Document is being written. Not yet reviewed or approved. Do not use for live operations.',
  },
  {
    value: 'under-review', label: 'Under Review', badge: 'badge-yellow', icon: ExclamationTriangleIcon,
    hint: 'Document has been submitted for review. Awaiting approval from the nominated approver.',
  },
  {
    value: 'approved', label: 'Approved', badge: 'badge-green', icon: CheckCircleIcon,
    hint: 'Document has been formally approved and is the current controlled version. This is the version staff should be using.',
  },
  {
    value: 'obsolete', label: 'Obsolete', badge: 'badge-red', icon: XCircleIcon,
    hint: 'Superseded by a newer version. Keep it for historical reference but it must not be used in day-to-day operations.',
  },
  {
    value: 'archived', label: 'Archived', badge: 'badge-gray', icon: XCircleIcon,
    hint: 'Retired from active use. Retained only to satisfy retention period requirements.',
  },
];

const STATUS_WORKFLOW = ['draft', 'under-review', 'approved', 'obsolete'];

const EMPTY_FORM = {
  docReference: '', docType: 'SOP', section: '4', sections: ['4'],
  title: '', description: '', version: '1.0',
  author: '', owner: '', approver: '',
  status: 'draft', approvalDate: '', reviewDate: '', nextReviewDate: '',
  category: '', tags: [], notes: '',
};

const GUIDE_KEY = 'eziso_docs_guide_v2';

// ─────────────────────────────────────────────────────────
// Helper components
// ─────────────────────────────────────────────────────────

/** Hoverable ? badge showing a tooltip to the right */
function InfoTooltip({ content, wide = false }) {
  return (
    <span className="relative inline-flex items-center group/tip ml-1.5 cursor-help align-middle">
      <span className="w-4 h-4 rounded-full bg-gray-100 text-gray-400 text-[10px] font-bold flex items-center justify-center group-hover/tip:bg-blue-100 group-hover/tip:text-blue-600 transition-colors select-none leading-none">
        ?
      </span>
      <span className={`absolute left-6 top-0 z-[60] ${wide ? 'w-80' : 'w-64'} bg-gray-900 text-white text-xs rounded-xl p-3 shadow-2xl leading-relaxed pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150 whitespace-normal`}>
        {content}
        <span className="absolute right-full top-3 border-4 border-transparent border-r-gray-900" />
      </span>
    </span>
  );
}

/** Status badge pill */
function StatusBadge({ status }) {
  const info = STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];
  const Icon = info.icon;
  return (
    <span className={`badge ${info.badge}`}>
      <Icon className="w-3 h-3" />
      {info.label}
    </span>
  );
}

/** Horizontal status workflow stepper shown in the modal */
function StatusWorkflow({ current }) {
  const steps = STATUS_WORKFLOW;
  const currentIdx = steps.indexOf(current);
  return (
    <div className="flex items-center gap-1 w-full">
      {steps.map((s, i) => {
        const info  = STATUS_OPTIONS.find(o => o.value === s);
        const done  = i < currentIdx;
        const active = i === currentIdx;
        return (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
              active ? 'bg-primary-600 text-white' :
              done   ? 'bg-green-100 text-green-700' :
                       'bg-gray-100 text-gray-400'
            }`}>
              {done && <CheckCircleIcon className="w-3 h-3" />}
              {info.label}
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px ${done ? 'bg-green-300' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** Getting Started guide — shown by default, dismissible */
function GettingStartedGuide() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(GUIDE_KEY) === 'true'; } catch { return false; }
  });
  const [tab, setTab] = useState('reference');

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem(GUIDE_KEY, 'true'); } catch {}
  };
  const reopen = () => {
    setDismissed(false);
    try { localStorage.removeItem(GUIDE_KEY); } catch {}
  };

  if (dismissed) {
    return (
      <button
        onClick={reopen}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-primary-600 transition-colors mb-4"
      >
        <InformationCircleIcon className="w-4 h-4" />
        Show Document Control guide
      </button>
    );
  }

  return (
    <div className="card mb-5 border-blue-100 bg-gradient-to-br from-blue-50/60 to-white">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg">
            <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Document Control — ISO 9001:2015 Clause 7.5</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Your QMS must maintain documented information as evidence of conformity. This register is your master list.
            </p>
          </div>
        </div>
        <button onClick={dismiss} className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 ml-4">
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-blue-100 mb-4">
        {[
          { id: 'reference', label: 'Reference Format' },
          { id: 'types',     label: 'Document Types'   },
          { id: 'workflow',  label: 'Status Workflow'  },
          { id: 'start',     label: 'Where to Start'   },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-t-lg transition-colors border-b-2 -mb-px ${
              tab === t.id
                ? 'text-primary-700 border-primary-500 bg-white'
                : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-blue-50/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Reference Format */}
      {tab === 'reference' && (
        <div className="space-y-3">
          <p className="text-xs text-gray-600">
            Every document needs a unique reference code so auditors and staff can find it instantly.
            Use this format:
          </p>
          <div className="bg-white rounded-xl border border-blue-100 p-4">
            <div className="flex items-end gap-0 font-mono text-lg font-bold justify-center mb-2">
              <span className="text-blue-700 bg-blue-50 px-2 py-1 rounded-l-lg border border-blue-200">SOP</span>
              <span className="text-gray-400 px-1 self-center text-base">-</span>
              <span className="text-purple-700 bg-purple-50 px-2 py-1 border border-purple-200">8</span>
              <span className="text-gray-400 px-1 self-center text-base">-</span>
              <span className="text-green-700 bg-green-50 px-2 py-1 rounded-r-lg border border-green-200">A</span>
            </div>
            <div className="flex justify-center gap-6 text-xs text-gray-500 text-center">
              <span><span className="font-semibold text-blue-700">SOP</span><br />Doc type</span>
              <span><span className="font-semibold text-purple-700">8</span><br />ISO section</span>
              <span><span className="font-semibold text-green-700">A</span><br />Sequence (A, B, C…)</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['SOP-8A', 'POL-3A', 'FC-6A', 'FORM-10A', 'SS-7A', 'REC-8B'].map(ex => (
              <div key={ex} className="bg-white border border-gray-100 rounded-lg px-3 py-1.5 text-center">
                <code className="text-xs font-mono font-semibold text-gray-700">{ex}</code>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {ex === 'SOP-8A'   ? 'First SOP, Section 8'        :
                   ex === 'POL-3A'   ? 'First Policy, Section 3'     :
                   ex === 'FC-6A'    ? 'First Flowchart, Section 6'  :
                   ex === 'FORM-10A' ? 'First Form, Section 10'      :
                   ex === 'SS-7A'    ? 'First Spreadsheet, Section 7':
                                      'Second Record, Section 8'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Document Types */}
      {tab === 'types' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DOCUMENT_TYPES.filter(t => t.value !== 'OTHER').map(t => (
            <div key={t.value} className="flex items-start gap-2.5 bg-white rounded-lg border border-gray-100 p-3">
              <span className={`badge ${t.color} flex-shrink-0 mt-0.5`}>{t.label}</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-700">{t.fullLabel}</p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{t.hint.split('.')[0]}.</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Status Workflow */}
      {tab === 'workflow' && (
        <div className="space-y-3">
          <p className="text-xs text-gray-600">
            Documents move through a controlled lifecycle. ISO 9001 requires that only <strong>Approved</strong> documents are used in operations.
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-white rounded-xl border border-gray-100 p-4">
            {['draft', 'under-review', 'approved'].map((s, i) => {
              const info = STATUS_OPTIONS.find(o => o.value === s);
              return (
                <React.Fragment key={s}>
                  <div className={`flex-1 rounded-lg p-3 border ${
                    s === 'draft'        ? 'border-gray-200 bg-gray-50'   :
                    s === 'under-review' ? 'border-yellow-200 bg-yellow-50' :
                                          'border-green-200 bg-green-50'
                  }`}>
                    <span className={`badge ${info.badge} mb-1.5`}>{info.label}</span>
                    <p className="text-[11px] text-gray-500 leading-snug">{info.hint}</p>
                  </div>
                  {i < 2 && <div className="text-gray-300 font-bold hidden sm:block">→</div>}
                </React.Fragment>
              );
            })}
          </div>
          <div className="flex gap-2">
            {['obsolete', 'archived'].map(s => {
              const info = STATUS_OPTIONS.find(o => o.value === s);
              return (
                <div key={s} className="flex-1 bg-white rounded-lg border border-gray-100 p-3">
                  <span className={`badge ${info.badge} mb-1.5`}>{info.label}</span>
                  <p className="text-[11px] text-gray-500 leading-snug">{info.hint}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Where to Start */}
      {tab === 'start' && (
        <div className="space-y-2">
          <p className="text-xs text-gray-600 mb-3">
            New to this register? Here are the core documents every ISO 9001 QMS needs. Create these first.
          </p>
          {[
            { ref: 'POL-3A',  type: 'POLICY',    title: 'Quality Policy',                  note: 'Signed statement from management. ISO 5.2.' },
            { ref: 'PROC-4A', type: 'PROCEDURE',  title: 'Context & Interested Parties',    note: 'SWOT, PESTLE, stakeholder review. ISO 4.1–4.2.' },
            { ref: 'SOP-8A',  type: 'SOP',        title: 'Core Manufacturing / Service SOP',note: 'How you deliver your product/service. ISO 8.1.' },
            { ref: 'PROC-7A', type: 'PROCEDURE',  title: 'Document Control Procedure',      note: 'How documents are created, reviewed, approved. ISO 7.5.' },
            { ref: 'PROC-9A', type: 'PROCEDURE',  title: 'Internal Audit Procedure',        note: 'How audits are planned and conducted. ISO 9.2.' },
            { ref: 'PROC-10A',type: 'PROCEDURE',  title: 'Corrective Action Procedure',     note: 'How non-conformances are managed. ISO 10.2.' },
          ].map(item => {
            const typeInfo = DOCUMENT_TYPES.find(t => t.value === item.type);
            return (
              <div key={item.ref} className="flex items-center gap-3 bg-white rounded-lg border border-gray-100 px-3 py-2.5">
                <code className="text-xs font-mono font-semibold text-gray-500 w-20 flex-shrink-0">{item.ref}</code>
                <span className={`badge ${typeInfo.color} flex-shrink-0`}>{typeInfo.label}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800">{item.title}</p>
                  <p className="text-[11px] text-gray-400">{item.note}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Loading skeleton */
function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
      <div className="h-16 bg-gray-100 rounded-xl" />
      <div className="h-64 bg-gray-100 rounded-xl" />
    </div>
  );
}

function getTypeInfo(type) {
  return DOCUMENT_TYPES.find(t => t.value === type) || DOCUMENT_TYPES[DOCUMENT_TYPES.length - 1];
}

// Generates a suggested reference from current form state, e.g. "SOP-8A"
function suggestReference(docType, section) {
  if (!docType || !section) return null;
  const prefixMap = {
    SOP: 'SOP', WI: 'WI', FORM: 'FORM', POLICY: 'POL',
    PROCEDURE: 'PROC', FLOWCHART: 'FC', SPREADSHEET: 'SS',
    RECORD: 'REC', TEMPLATE: 'TPL', DOC: 'DOC', OTHER: 'OTH',
  };
  const prefix = prefixMap[docType] || docType;
  return `${prefix}-${section}A`;
}

// ─────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────

function Documents() {
  const { showError, showSuccess } = useToast();
  const [documents, setDocuments]         = useState([]);
  const [filteredDocuments, setFiltered]  = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showModal, setShowModal]         = useState(false);
  const [modalMode, setModalMode]         = useState('create');
  const [currentDocument, setCurrentDoc] = useState(null);
  const [uploading, setUploading]         = useState(false);
  const [deleteTarget, setDeleteTarget]   = useState(null);

  const [searchTerm, setSearchTerm]       = useState('');
  const [filterType, setFilterType]       = useState('all');
  const [filterSection, setFilterSection] = useState('all');
  const [filterStatus, setFilterStatus]   = useState('all');

  const [formData, setFormData]           = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile]   = useState(null);
  const [fieldErrors, setFieldErrors]     = useState({});
  const [formError, setFormError]         = useState('');

  useEffect(() => { loadDocuments(); }, []);

  useEffect(() => {
    let filtered = documents;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        d.title?.toLowerCase().includes(q) ||
        d.docReference?.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q)
      );
    }
    if (filterType !== 'all')    filtered = filtered.filter(d => d.docType === filterType);
    if (filterSection !== 'all') filtered = filtered.filter(d => d.section === filterSection || d.sections?.includes(filterSection));
    if (filterStatus !== 'all')  filtered = filtered.filter(d => d.status === filterStatus);
    setFiltered(filtered);
  }, [documents, searchTerm, filterType, filterSection, filterStatus]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const res = await getDocuments();
      setDocuments(res.data || []);
    } catch {
      showError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setFormData(EMPTY_FORM);
    setSelectedFile(null);
    setFieldErrors({});
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (doc) => {
    setModalMode('edit');
    setCurrentDoc(doc);
    setFormData({
      docReference:   doc.docReference   || '',
      docType:        doc.docType        || 'SOP',
      section:        doc.section        || '4',
      sections:       doc.sections       || [doc.section],
      title:          doc.title          || '',
      description:    doc.description    || '',
      version:        doc.version        || '1.0',
      author:         doc.author         || '',
      owner:          doc.owner          || '',
      approver:       doc.approver       || '',
      status:         doc.status         || 'draft',
      approvalDate:   doc.approvalDate   || '',
      reviewDate:     doc.reviewDate     || '',
      nextReviewDate: doc.nextReviewDate || '',
      category:       doc.category       || '',
      tags:           doc.tags           || [],
      notes:          doc.notes          || '',
    });
    setSelectedFile(null);
    setFieldErrors({});
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setFormError(''); };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setFieldErrors(prev => ({ ...prev, file: 'File must be under 50 MB' }));
      return;
    }
    setSelectedFile(file);
    setFieldErrors(prev => ({ ...prev, file: null }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: null }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.docReference) {
      errors.docReference = 'Document reference is required';
    } else if (!/^[A-Z]{2,4}-\d{1,2}[A-Z]?-?.*$/.test(formData.docReference)) {
      errors.docReference = 'Format: SOP-4A, DOC-5B, FC-6A';
    }
    if (!formData.title || formData.title.length < 3) errors.title   = 'Title must be at least 3 characters';
    if (!formData.version)                             errors.version = 'Version is required';
    else if (!/^\d+(\.\d+)?$/.test(formData.version)) errors.version = 'Use format: 1.0, 2.5';
    if (!formData.author)                              errors.author  = 'Author is required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Please fix the errors below');
      return;
    }
    setUploading(true);
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== null && v !== undefined)
          payload.append(k, Array.isArray(v) ? JSON.stringify(v) : v);
      });
      if (selectedFile) payload.append('file', selectedFile);

      if (modalMode === 'create') {
        await createDocument(payload);
        showSuccess('Document created');
      } else {
        await updateDocument(currentDocument.id, payload);
        showSuccess('Document updated');
      }
      await loadDocuments();
      closeModal();
    } catch (err) {
      setFormError(extractApiError(err, 'Operation failed'));
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDocument(deleteTarget.id);
      showSuccess('Document deleted');
      await loadDocuments();
    } catch {
      showError('Failed to delete document');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleDownload = async (doc) => {
    if (!doc.s3Key && !doc.downloadUrl) { showError('No file available for download'); return; }
    try {
      const token = localStorage.getItem('token');
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const url = `${API_BASE_URL}/v1/support/documents/${doc.id}/download`;
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) {
        const json = await response.json().catch(() => null);
        if (json?.data?.downloadUrl) { window.open(json.data.downloadUrl, '_blank'); return; }
        throw new Error('Download failed');
      }
      const contentType = response.headers.get('Content-Type') || '';
      if (contentType.includes('application/json')) {
        const json = await response.json();
        const presignedUrl = json?.data?.downloadUrl || json?.downloadUrl;
        if (presignedUrl) { window.open(presignedUrl, '_blank'); return; }
        throw new Error('No download URL');
      }
      const blob    = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = doc.fileName || doc.s3Key?.split('/').pop() || 'download';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      showError('Failed to download file');
    }
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="0" sectionTitle="Master Document Register" description="ISO 9001:2015 Document Control">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const approved    = documents.filter(d => d.status === 'approved').length;
  const underReview = documents.filter(d => d.status === 'under-review').length;
  const drafts      = documents.filter(d => d.status === 'draft').length;
  const activeFilters = filterType !== 'all' || filterSection !== 'all' || filterStatus !== 'all' || searchTerm;

  // Live reference suggestion for the create form
  const suggestedRef = suggestReference(formData.docType, formData.section);
  const refMatchesSuggestion = formData.docReference === suggestedRef;

  return (
    <SectionContainer
      sectionNumber="0"
      sectionTitle="Master Document Register"
      description="ISO 9001:2015 Document Control System"
      isoClause="4.2.3, 7.5"
      actions={
        <button onClick={openCreateModal} className="btn btn-primary">
          <PlusIcon className="w-4 h-4" />
          Add Document
        </button>
      }
    >

      {/* ── Getting Started guide ───────────────── */}
      <GettingStartedGuide />

      {/* ── Stats ──────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[
          { label: 'Total',        value: documents.length, color: 'blue',  Icon: DocumentTextIcon       },
          { label: 'Approved',     value: approved,         color: 'green', Icon: CheckCircleIcon        },
          { label: 'Under Review', value: underReview,      color: 'amber', Icon: ExclamationTriangleIcon },
          { label: 'Draft',        value: drafts,           color: 'gray',  Icon: ClockIcon              },
        ].map(({ label, value, color, Icon }) => {
          const styles = {
            blue:  { bg: 'bg-blue-50',  ring: 'ring-blue-100',  icon: 'text-blue-600',  num: 'text-blue-700'  },
            green: { bg: 'bg-green-50', ring: 'ring-green-100', icon: 'text-green-600', num: 'text-green-700' },
            amber: { bg: 'bg-amber-50', ring: 'ring-amber-100', icon: 'text-amber-600', num: 'text-amber-700' },
            gray:  { bg: 'bg-gray-100', ring: 'ring-gray-200',  icon: 'text-gray-500',  num: 'text-gray-700'  },
          }[color];
          return (
            <div key={label} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
                  <p className={`text-3xl font-bold mt-1 ${styles.num}`}>{value}</p>
                </div>
                <div className={`p-2.5 rounded-xl ring-1 ${styles.bg} ${styles.ring}`}>
                  <Icon className={`w-5 h-5 ${styles.icon}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Filter bar ─────────────────────────── */}
      <div className="card mb-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              className="input pl-9 pr-8"
              placeholder="Search by title, reference or description…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}
          </div>
          <select className="input sm:w-44" value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            {DOCUMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label} — {t.fullLabel}</option>)}
          </select>
          <select className="input sm:w-52" value={filterSection} onChange={e => setFilterSection(e.target.value)}>
            <option value="all">All Sections</option>
            {ISO_SECTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-gray-500 mr-1">Status:</span>
          {['all', ...STATUS_OPTIONS.map(s => s.value)].map(val => (
            <button
              key={val}
              onClick={() => setFilterStatus(val)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filterStatus === val ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {val === 'all' ? 'All' : STATUS_OPTIONS.find(s => s.value === val)?.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-gray-400 whitespace-nowrap">
            {filteredDocuments.length === documents.length
              ? `${documents.length} document${documents.length !== 1 ? 's' : ''}`
              : `${filteredDocuments.length} of ${documents.length}`}
          </span>
          {activeFilters && (
            <button
              onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterSection('all'); setFilterStatus('all'); }}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ── Table ──────────────────────────────── */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Reference</th>
                <th className="table-th">Title</th>
                <th className="table-th">Type</th>
                <th className="table-th hidden md:table-cell">Section</th>
                <th className="table-th hidden lg:table-cell">Version</th>
                <th className="table-th">Status</th>
                <th className="table-th hidden lg:table-cell">File</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    {activeFilters ? (
                      <div className="empty-state">
                        <MagnifyingGlassIcon className="empty-state-icon" />
                        <p className="empty-state-title">No documents match your filters</p>
                        <p className="empty-state-text">
                          <button onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterSection('all'); setFilterStatus('all'); }} className="text-primary-600 hover:text-primary-700">
                            Clear all filters
                          </button>
                        </p>
                      </div>
                    ) : (
                      <div className="empty-state">
                        <FolderOpenIcon className="empty-state-icon" />
                        <p className="empty-state-title">No documents yet</p>
                        <p className="empty-state-text mb-4">Start building your document register. Add your Quality Policy first.</p>
                        <div className="flex flex-col items-center gap-2 text-xs text-gray-500 mb-4">
                          <p className="font-medium text-gray-600">Suggested first documents:</p>
                          {[
                            ['POL-3A', 'Quality Policy'],
                            ['PROC-7A', 'Document Control Procedure'],
                            ['SOP-8A', 'Core Operations SOP'],
                          ].map(([ref, title]) => (
                            <div key={ref} className="flex items-center gap-2">
                              <code className="font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{ref}</code>
                              <span>{title}</span>
                            </div>
                          ))}
                        </div>
                        <button onClick={openCreateModal} className="btn btn-primary">
                          <PlusIcon className="w-4 h-4" />
                          Add your first document
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredDocuments.map(doc => {
                  const typeInfo = getTypeInfo(doc.docType);
                  const hasFile  = !!(doc.s3Key || doc.downloadUrl);
                  return (
                    <tr key={doc.id} className="table-row-hover">
                      <td className="table-td">
                        <span className="font-mono text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          {doc.docReference}
                        </span>
                      </td>
                      <td className="table-td max-w-xs">
                        <div className="font-medium text-gray-900 truncate">{doc.title}</div>
                        {doc.description && (
                          <div className="text-xs text-gray-400 mt-0.5 truncate">{doc.description}</div>
                        )}
                      </td>
                      <td className="table-td">
                        <span className={`badge ${typeInfo.color}`} title={typeInfo.fullLabel}>{typeInfo.label}</span>
                      </td>
                      <td className="table-td hidden md:table-cell text-gray-500">§{doc.section}</td>
                      <td className="table-td hidden lg:table-cell text-gray-500">v{doc.version}</td>
                      <td className="table-td"><StatusBadge status={doc.status} /></td>
                      <td className="table-td hidden lg:table-cell">
                        {hasFile ? (
                          <span className="text-xs text-green-700 font-medium flex items-center gap-1">
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                            {doc.fileName
                              ? <span className="truncate max-w-[120px]" title={doc.fileName}>{doc.fileName}</span>
                              : 'Attached'}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">No file</span>
                        )}
                      </td>
                      <td className="table-td">
                        <div className="flex items-center justify-end gap-1">
                          {hasFile && (
                            <button onClick={() => handleDownload(doc)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Download file">
                              <ArrowDownTrayIcon className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => openEditModal(doc)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors" title="Edit">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(doc)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Create / Edit Modal ─────────────────── */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-3xl w-full">

            {/* Header */}
            <div className="modal-header sticky top-0 bg-white z-10">
              <div>
                <h2 className="modal-title">
                  {modalMode === 'create' ? 'Add Document' : 'Edit Document'}
                </h2>
                {modalMode === 'edit' && currentDocument && (
                  <p className="text-xs text-gray-400 mt-0.5">{currentDocument.docReference} — {currentDocument.title}</p>
                )}
              </div>
              <button onClick={closeModal} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body space-y-5">

                {/* Error banner */}
                {formError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
                    {formError}
                  </div>
                )}

                {/* ── Status workflow (edit only) ─ */}
                {modalMode === 'edit' && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Document Status</p>
                    <StatusWorkflow current={formData.status} />
                  </div>
                )}

                {/* ── Reference + Type ─────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label flex items-center">
                      Document Reference <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content={
                        <>
                          <p className="font-semibold mb-1">Unique code for this document.</p>
                          <p className="mb-1">Format: <code className="bg-gray-700 px-1 rounded">TYPE-SECTION-LETTER</code></p>
                          <p>Examples: SOP-8A, POL-3A, FC-6A, FORM-10A</p>
                        </>
                      } />
                    </label>
                    <input
                      type="text"
                      name="docReference"
                      value={formData.docReference}
                      onChange={handleChange}
                      className={`input ${fieldErrors.docReference ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder={suggestedRef || 'e.g. SOP-4A'}
                    />
                    {fieldErrors.docReference
                      ? <p className="text-red-500 text-xs mt-1">{fieldErrors.docReference}</p>
                      : suggestedRef && !formData.docReference && (
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, docReference: suggestedRef }))}
                          className="mt-1 flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
                        >
                          <LightBulbIcon className="w-3.5 h-3.5" />
                          Use suggested: <code className="font-mono ml-0.5">{suggestedRef}</code>
                        </button>
                      )
                    }
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Document Type <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content={
                        <>
                          <p className="font-semibold mb-1">What kind of document is this?</p>
                          <p>SOP = step-by-step process. Policy = management commitment. Form = blank template. Record = completed evidence. See the "Document Types" tab in the guide above.</p>
                        </>
                      } />
                    </label>
                    <select name="docType" value={formData.docType} onChange={handleChange} className="input">
                      {DOCUMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label} — {t.fullLabel}</option>)}
                    </select>
                    {/* Contextual type hint */}
                    {formData.docType && (
                      <p className="text-xs text-gray-400 mt-1 leading-snug">
                        {getTypeInfo(formData.docType).hint?.split('.')[0]}.
                      </p>
                    )}
                  </div>
                </div>

                {/* ── Title ────────────────────── */}
                <div>
                  <label className="label flex items-center">
                    Title <span className="text-red-500 ml-0.5">*</span>
                    <InfoTooltip content="Use a clear, descriptive name that tells an auditor exactly what this document covers. Avoid vague names like 'Procedure 1'. Good examples: 'Procedure for Handling Customer Complaints', 'Final Goods Inspection SOP'." />
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`input ${fieldErrors.title ? 'border-red-400 focus:ring-red-400' : ''}`}
                    placeholder="e.g. Procedure for Handling Customer Complaints"
                    maxLength={500}
                  />
                  {fieldErrors.title && <p className="text-red-500 text-xs mt-1">{fieldErrors.title}</p>}
                </div>

                {/* ── Section + Version + Status ─ */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label flex items-center">
                      ISO Section <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content="Which ISO 9001:2015 clause this document supports. Section 8 (Operation) covers most SOPs and work instructions. Section 3 covers your Quality Policy. Section 9 covers audits and management review." />
                    </label>
                    <select name="section" value={formData.section} onChange={handleChange} className="input">
                      {ISO_SECTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Version <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content="Start new documents at 1.0. Increment to 2.0 (or 1.1 for minor changes) whenever the document is revised and re-approved. Never delete old versions — change the status to 'Obsolete' instead." />
                    </label>
                    <input
                      type="text"
                      name="version"
                      value={formData.version}
                      onChange={handleChange}
                      className={`input ${fieldErrors.version ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="1.0"
                    />
                    {fieldErrors.version && <p className="text-red-500 text-xs mt-1">{fieldErrors.version}</p>}
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Status <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content="Only 'Approved' documents should be used in live operations. New documents start as 'Draft'. When submitted for sign-off, set to 'Under Review'. Once approved, set to 'Approved'. Old versions become 'Obsolete'." />
                    </label>
                    <select name="status" value={formData.status} onChange={handleChange} className="input">
                      {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <p className="text-xs text-gray-400 mt-1 leading-snug">
                      {STATUS_OPTIONS.find(s => s.value === formData.status)?.hint?.split('.')[0]}.
                    </p>
                  </div>
                </div>

                {/* ── Author + Owner + Approver ─ */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label flex items-center">
                      Author <span className="text-red-500 ml-0.5">*</span>
                      <InfoTooltip content="The person who wrote this document. This is the person an auditor will ask if there are questions about the content." />
                    </label>
                    <input
                      type="text"
                      name="author"
                      value={formData.author}
                      onChange={handleChange}
                      className={`input ${fieldErrors.author ? 'border-red-400 focus:ring-red-400' : ''}`}
                      placeholder="e.g. Jane Smith"
                    />
                    {fieldErrors.author && <p className="text-red-500 text-xs mt-1">{fieldErrors.author}</p>}
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Owner
                      <InfoTooltip content="The person responsible for keeping this document up to date. Usually the department manager or process owner. They are notified when the next review date is approaching." />
                    </label>
                    <input type="text" name="owner" value={formData.owner} onChange={handleChange} className="input" placeholder="e.g. Operations Manager" />
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Approver
                      <InfoTooltip content="The person who formally authorised this document. Usually the Quality Manager or Managing Director. Their name is the 'signature' on the controlled copy." />
                    </label>
                    <input type="text" name="approver" value={formData.approver} onChange={handleChange} className="input" placeholder="e.g. Quality Manager" />
                  </div>
                </div>

                {/* ── Dates ────────────────────── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label flex items-center">
                      Approval Date
                      <InfoTooltip content="The date this version was formally signed off by the approver. Leave blank while the document is still in Draft or Under Review." />
                    </label>
                    <input type="date" name="approvalDate" value={formData.approvalDate} onChange={handleChange} className="input" />
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Last Review Date
                      <InfoTooltip content="The date this document was last reviewed (even if no changes were made). ISO 9001 requires that documents are reviewed periodically to ensure they remain accurate." />
                    </label>
                    <input type="date" name="reviewDate" value={formData.reviewDate} onChange={handleChange} className="input" />
                  </div>
                  <div>
                    <label className="label flex items-center">
                      Next Review Date
                      <InfoTooltip content="Set this to 12 months from the approval date for most documents. High-risk SOPs may need 6-monthly review. Auditors will check that your documents are not overdue for review." />
                    </label>
                    <input type="date" name="nextReviewDate" value={formData.nextReviewDate} onChange={handleChange} className="input" />
                    <p className="text-xs text-gray-400 mt-1">Tip: set to 12 months from approval</p>
                  </div>
                </div>

                {/* ── Description ──────────────── */}
                <div>
                  <label className="label flex items-center">
                    Description
                    <InfoTooltip content="A 1–2 sentence summary of what this document covers and why it exists. Helps staff and auditors quickly understand the document's purpose without opening it." />
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input"
                    rows={2}
                    maxLength={2000}
                    placeholder="Briefly describe what this document covers and its purpose within the QMS…"
                  />
                </div>

                {/* ── File Upload ───────────────── */}
                <div>
                  <label className="label flex items-center">
                    {modalMode === 'edit' && currentDocument?.fileName ? 'Replace File' : 'Upload File'}
                    <InfoTooltip content="Attach the actual document file (PDF, Word, Excel, PowerPoint). This creates a digital controlled copy that staff can download. Auditors expect to see the current approved version on demand." />
                  </label>
                  <label className="block cursor-pointer">
                    <div className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
                      selectedFile ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-primary-400 hover:bg-gray-50'
                    }`}>
                      {selectedFile ? (
                        <div className="flex items-center justify-center gap-3">
                          <DocumentArrowUpIcon className="w-6 h-6 text-primary-600 flex-shrink-0" />
                          <div className="text-left">
                            <p className="text-sm font-medium text-primary-700 truncate max-w-xs">{selectedFile.name}</p>
                            <p className="text-xs text-primary-500">{(selectedFile.size / 1024).toFixed(0)} KB — ready to upload</p>
                          </div>
                          <button type="button" onClick={e => { e.preventDefault(); setSelectedFile(null); }} className="ml-2 text-gray-400 hover:text-gray-600">
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <CloudArrowUpIcon className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                          <p className="text-sm text-gray-600 font-medium">Click to attach the document file</p>
                          <p className="text-xs text-gray-400 mt-0.5">PDF, Word, Excel, PowerPoint, Images — max 50 MB</p>
                          {modalMode === 'edit' && currentDocument?.fileName && (
                            <p className="text-xs text-gray-400 mt-2 italic">Current file: {currentDocument.fileName}</p>
                          )}
                        </>
                      )}
                    </div>
                    <input type="file" onChange={handleFileChange} className="hidden"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.txt,.csv" />
                  </label>
                  {fieldErrors.file && <p className="text-red-500 text-xs mt-1">{fieldErrors.file}</p>}
                </div>

                {/* ── Notes ────────────────────── */}
                <div>
                  <label className="label flex items-center">
                    Notes
                    <InfoTooltip content="Internal notes about this document — revision history, reason for changes, links to related documents. Not visible to customers or used in audits directly, but useful for your team." />
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="input"
                    rows={2}
                    maxLength={5000}
                    placeholder="e.g. Updated following customer audit finding in March 2025. Next review due annually."
                  />
                </div>

              </div>{/* end modal-body */}

              <div className="modal-footer">
                <button type="button" onClick={closeModal} className="btn btn-secondary" disabled={uploading}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      {modalMode === 'create' ? 'Creating…' : 'Saving…'}
                    </>
                  ) : (
                    modalMode === 'create' ? 'Create Document' : 'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ───────────── */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-md w-full">
            <div className="modal-header">
              <h2 className="modal-title">Delete Document</h2>
              <button onClick={() => setDeleteTarget(null)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                Are you sure you want to delete <span className="font-semibold text-gray-900">{deleteTarget.title}</span>?
              </p>
              {deleteTarget.s3Key && (
                <p className="text-sm text-amber-600 mt-2 flex items-center gap-1.5">
                  <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
                  This will also delete the attached file.
                </p>
              )}
              <p className="text-sm text-gray-400 mt-1">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteTarget(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={confirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}

    </SectionContainer>
  );
}

export default Documents;
