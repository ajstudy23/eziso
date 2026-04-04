import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  getCommunications,
  createCommunication,
  updateCommunication,
  deleteCommunication,
} from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  PlusIcon,
  ChatBubbleLeftRightIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section7_communication_guide_v1';

const INITIAL_FORM = {
  what: '',
  when: '',
  with_whom: '',
  how: '',
  who: '',
  type: 'Internal',
};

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
      label: 'What is This?',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>ISO 9001:2015 §7.4 requires the organisation to determine the <strong>internal and external communications</strong> relevant to the QMS. This Communication Matrix is your documented evidence.</p>
          <p>Think of it as a schedule of every type of quality-related communication that happens in your organisation — who says what, when, to whom, and how.</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3">
            {[
              { col: 'What', desc: 'The subject or content being communicated', color: 'bg-blue-50 border-blue-200 text-blue-800' },
              { col: 'When', desc: 'The frequency or trigger for the communication', color: 'bg-green-50 border-green-200 text-green-800' },
              { col: 'With Whom', desc: 'The audience — who receives it', color: 'bg-purple-50 border-purple-200 text-purple-800' },
              { col: 'How', desc: 'The medium or channel used', color: 'bg-orange-50 border-orange-200 text-orange-800' },
              { col: 'Who', desc: 'The person responsible for communicating it', color: 'bg-red-50 border-red-200 text-red-800' },
            ].map((item, i) => (
              <div key={i} className={`rounded-lg p-2.5 border text-center ${item.color}`}>
                <p className="font-bold text-sm mb-1">{item.col}</p>
                <p className="text-xs opacity-80">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Example Entries',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">Common communication entries for ISO 9001:</p>
          {[
            { what: 'Quality Policy', when: 'Annually & on update', with_whom: 'All staff', how: 'Team meeting + notice board', who: 'Managing Director', type: 'Internal' },
            { what: 'Internal Audit Results', when: 'After each audit', with_whom: 'Department Managers', how: 'Written audit report', who: 'Quality Manager', type: 'Internal' },
            { what: 'Customer Feedback & Complaints', when: 'As received', with_whom: 'Management team', how: 'Email notification + management review', who: 'Customer Service', type: 'External' },
            { what: 'Non-Conformance Reports', when: 'As raised', with_whom: 'Relevant department manager', how: 'NCR form via QMS system', who: 'Quality Manager', type: 'Internal' },
            { what: 'Management Review Outputs', when: 'Annually', with_whom: 'All staff', how: 'Written summary + team briefing', who: 'Quality Manager', type: 'Internal' },
            { what: 'Supplier Performance Updates', when: 'Quarterly', with_whom: 'Key suppliers', how: 'Scorecard email', who: 'Procurement Manager', type: 'External' },
          ].map((item, i) => (
            <div key={i} className="bg-white border border-blue-100 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-xs text-gray-800">{item.what}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${item.type === 'Internal' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{item.type}</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{item.when} · To: {item.with_whom} · Via: {item.how} · By: {item.who}</p>
            </div>
          ))}
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">What auditors check for in §7.4:</p>
          {[
            { q: '"How is the quality policy communicated to staff?"', tip: 'You need an entry showing the quality policy is communicated to all staff, with frequency and method.' },
            { q: '"How do customers know about changes that affect them?"', tip: 'Add an external entry for customer change notification — e.g., product or process changes communicated by email from Sales.' },
            { q: '"How are audit findings communicated to management?"', tip: 'Audit results should be in the matrix as an internal communication from the Quality Manager to management after each audit.' },
            { q: '"How do you communicate externally about your QMS?"', tip: 'External entries might include communicating your quality policy to customers on request, or publishing your ISO certification status.' },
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
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Communication Matrix (§7.4)</span>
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

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip ml-1 inline-flex">
      <span className="cursor-help text-gray-400 hover:text-blue-500 text-xs font-bold bg-gray-100 hover:bg-blue-100 rounded-full w-4 h-4 inline-flex items-center justify-center transition-colors">?</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </span>
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <SectionContainer sectionNumber="7" sectionTitle="Communication" description="Internal and external communication processes" isoClause="7.4">
      <div className="animate-pulse space-y-4">
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
        </div>
        <div className="h-8 w-48 bg-gray-200 rounded" />
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-200 rounded" />)}
        </div>
      </div>
    </SectionContainer>
  );
}

function Section7Communication() {
  const { showError, showSuccess } = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadCommunications();
  }, []);

  const loadCommunications = async () => {
    try {
      const response = await getCommunications();
      setEntries(response.data);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load communications');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errors = {};
    const fields = ['comm_what', 'comm_when', 'comm_with_whom', 'comm_how', 'comm_who'];
    const keys = ['what', 'when', 'with_whom', 'how', 'who'];
    fields.forEach((f, i) => {
      const err = validateField(f, formData[keys[i]]);
      if (err) errors[f] = err;
    });
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setSaving(true);
    try {
      if (editingEntry) {
        const response = await updateCommunication(editingEntry.id, formData);
        setEntries((prev) => prev.map((entry) => entry.id === editingEntry.id ? response.data : entry));
      } else {
        const response = await createCommunication(formData);
        setEntries((prev) => [...prev, response.data]);
      }
      showSuccess(editingEntry ? 'Communication entry updated successfully' : 'Communication entry added successfully');
      handleCancel();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save communication entry');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setFormData({
      what: entry.what,
      when: entry.when,
      with_whom: entry.with_whom,
      how: entry.how,
      who: entry.who,
      type: entry.type || 'Internal',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteCommunication(deleteConfirm);
      showSuccess('Communication entry removed successfully');
      setEntries((prev) => prev.filter((entry) => entry.id !== deleteConfirm));
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to delete communication entry');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEntry(null);
    setFormData(INITIAL_FORM);
    setFieldErrors({});
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'Internal': return 'badge-blue';
      case 'External': return 'badge-green';
      case 'Both': return 'badge-yellow';
      default: return 'badge-gray';
    }
  };

  if (loading) return <LoadingSkeleton />;

  const internalCount = entries.filter(e => e.type === 'Internal').length;
  const externalCount = entries.filter(e => e.type === 'External').length;
  const bothCount = entries.filter(e => e.type === 'Both').length;

  return (
    <SectionContainer
      sectionNumber="7"
      sectionTitle="Communication"
      description="Internal and external communication processes (ISO 9001 Clause 7.4)"
      isoClause="7.4"
      breadcrumbs={[
        { label: 'Section 7: Support', path: '/section-7' },
        { label: 'Communication' },
      ]}
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      {entries.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Entries', value: entries.length, color: 'border-purple-500', text: 'text-purple-600' },
            { label: 'Internal', value: internalCount, color: 'border-blue-500', text: 'text-blue-600' },
            { label: 'External', value: externalCount, color: 'border-green-500', text: 'text-green-600' },
            { label: 'Both', value: bothCount, color: 'border-amber-500', text: 'text-amber-600' },
          ].map((stat, i) => (
            <div key={i} className={`card border-t-4 ${stat.color} py-3 px-4`}>
              <p className={`text-2xl font-bold ${stat.text}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Communication Matrix</h2>
          <p className="text-sm text-gray-500 mt-0.5">Define what, when, with whom, how, and who communicates QMS-relevant information</p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Entry
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6 border border-blue-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingEntry ? 'Edit Communication Entry' : 'Add Communication Entry'}
            </h3>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  What to Communicate *
                  <InfoTooltip text="The subject or content — e.g. 'Quality Policy', 'Internal Audit Results', 'Customer Complaints'. Be specific about what information is being shared." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.comm_what ? 'border-red-500' : ''}`}
                  value={formData.what}
                  onChange={(e) => {
                    if (fieldErrors.comm_what) setFieldErrors((prev) => ({ ...prev, comm_what: null }));
                    setFormData({ ...formData, what: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('comm_what', e.target.value)}
                  placeholder="e.g., Quality Policy, Internal Audit Results, NCR Notifications"
                  maxLength={500}
                />
                {fieldErrors.comm_what && <p className="text-red-600 text-xs mt-1">{fieldErrors.comm_what}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  When *
                  <InfoTooltip text="The frequency or trigger — e.g. 'Annually', 'As raised', 'After each audit', 'Quarterly'. Be specific about timing." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.comm_when ? 'border-red-500' : ''}`}
                  value={formData.when}
                  onChange={(e) => {
                    if (fieldErrors.comm_when) setFieldErrors((prev) => ({ ...prev, comm_when: null }));
                    setFormData({ ...formData, when: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('comm_when', e.target.value)}
                  placeholder="e.g., Annually, As needed, After each audit, Quarterly"
                  maxLength={500}
                />
                {fieldErrors.comm_when && <p className="text-red-600 text-xs mt-1">{fieldErrors.comm_when}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  With Whom *
                  <InfoTooltip text="The audience — who receives this communication? E.g. 'All staff', 'Management team', 'Customers', 'Key suppliers'." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.comm_with_whom ? 'border-red-500' : ''}`}
                  value={formData.with_whom}
                  onChange={(e) => {
                    if (fieldErrors.comm_with_whom) setFieldErrors((prev) => ({ ...prev, comm_with_whom: null }));
                    setFormData({ ...formData, with_whom: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('comm_with_whom', e.target.value)}
                  placeholder="e.g., All staff, Management team, Customers, Suppliers"
                  maxLength={500}
                />
                {fieldErrors.comm_with_whom && <p className="text-red-600 text-xs mt-1">{fieldErrors.comm_with_whom}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  How *
                  <InfoTooltip text="The method or channel — e.g. 'Email', 'Team meeting', 'Notice board', 'Written report', 'Intranet post'. Be specific about the medium." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.comm_how ? 'border-red-500' : ''}`}
                  value={formData.how}
                  onChange={(e) => {
                    if (fieldErrors.comm_how) setFieldErrors((prev) => ({ ...prev, comm_how: null }));
                    setFormData({ ...formData, how: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('comm_how', e.target.value)}
                  placeholder="e.g., Email, Team meeting, Notice board, Written report"
                  maxLength={500}
                />
                {fieldErrors.comm_how && <p className="text-red-600 text-xs mt-1">{fieldErrors.comm_how}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Who Communicates *
                  <InfoTooltip text="The person responsible for initiating or delivering this communication — e.g. 'Quality Manager', 'Managing Director', 'Sales Manager'." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.comm_who ? 'border-red-500' : ''}`}
                  value={formData.who}
                  onChange={(e) => {
                    if (fieldErrors.comm_who) setFieldErrors((prev) => ({ ...prev, comm_who: null }));
                    setFormData({ ...formData, who: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('comm_who', e.target.value)}
                  placeholder="e.g., Quality Manager, Managing Director, Department Head"
                  maxLength={500}
                />
                {fieldErrors.comm_who && <p className="text-red-600 text-xs mt-1">{fieldErrors.comm_who}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                  <InfoTooltip text="Internal = communication within the organisation. External = communication to/from customers, suppliers, regulators. Both = applies to both audiences." />
                </label>
                <select className="input" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                  <option value="Internal">Internal — within the organisation</option>
                  <option value="External">External — customers, suppliers, regulators</option>
                  <option value="Both">Both — internal and external</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingEntry ? 'Update Entry' : 'Add Entry'}
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Empty state */}
      {entries.length === 0 ? (
        <div className="card text-center py-16">
          <ChatBubbleLeftRightIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Communication Entries Yet</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
            ISO §7.4 requires you to define how quality-related information is communicated. Start with the quality policy communication to all staff.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary inline-flex items-center">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Entry
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['What', 'When', 'With Whom', 'How', 'Who', 'Type', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 max-w-[180px]">{entry.what}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{entry.when}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{entry.with_whom}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{entry.how}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{entry.who}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`badge ${getTypeBadge(entry.type)}`}>{entry.type}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(entry)} className="text-blue-600 hover:text-blue-800" title="Edit">
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(entry.id)} className="text-red-500 hover:text-red-700" title="Delete">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Communication Entry?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This communication entry will be permanently deleted from the matrix.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={confirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section7Communication;
