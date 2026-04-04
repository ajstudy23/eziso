import { extractApiError } from '../utils/apiError';
import React, { useState, useEffect } from 'react';
import {
  getAuditProgramme,
  createAuditProgrammeEntry,
  updateAuditProgrammeEntry,
  deleteAuditProgrammeEntry,
} from '../services/api';
import { PlusIcon, CalendarDaysIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_audit_programme_guide_v1';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ISO_CLAUSES = [
  '4 — Context of the Organisation',
  '5 — Leadership',
  '6 — Planning',
  '7 — Support',
  '7.1 — Resources',
  '7.2 — Competence',
  '7.3 — Awareness',
  '7.4 — Communication',
  '7.5 — Documented Information',
  '8 — Operations',
  '8.1 — Operational Planning',
  '8.4 — External Providers',
  '8.5 — Production / Service Provision',
  '8.6 — Release of Products',
  '8.7 — Nonconforming Outputs',
  '9 — Performance Evaluation',
  '9.1 — Monitoring & Measurement',
  '9.2 — Internal Audit',
  '9.3 — Management Review',
  '10 — Improvement',
  '10.2 — Nonconformity & Corrective Action',
  'Full System Audit',
];

const STATUS_COLORS = {
  planned: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  deferred: 'bg-yellow-100 text-yellow-800',
  cancelled: 'bg-gray-100 text-gray-600',
};

const currentYear = new Date().getFullYear();

const emptyForm = {
  year: currentYear,
  clause: '',
  planned_month: '',
  planned_auditor: '',
  audit_scope: '',
  status: 'planned',
  notes: '',
};

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip inline-block ml-1 align-middle">
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-600 text-xs cursor-help font-bold">?</span>
      <span className="absolute bottom-full left-0 mb-1 hidden group-hover/tip:block w-60 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-800"></span>
      </span>
    </span>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);
  const tabs = ['What is an Audit Programme?', 'What to Record', 'Auditor Tips'];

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
          <span className="font-semibold text-blue-900 text-sm">Section 9.2.2 — Audit Programme</span>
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
        <p className="text-sm text-gray-700 leading-relaxed">
          ISO 9001:2015 §9.2.2 requires you to establish, implement and maintain an <strong>audit programme</strong> that defines frequency,
          methods, responsibilities and reporting for internal audits. The programme must ensure <strong>all ISO clauses are covered</strong>{' '}
          within a defined audit cycle (typically 1–3 years). Think of it as your master schedule for checking everything — planned in advance,
          not reactive.
        </p>
      )}
      {tab === 1 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li><strong>Year</strong> — Which year this audit entry belongs to. Use year-by-year planning.</li>
          <li><strong>Planned Month</strong> — The month you plan to conduct the audit. Planning in advance demonstrates a systematic approach.</li>
          <li><strong>Clause / Area</strong> — Which ISO clause or business process is being audited. Over the audit cycle, all clauses §4–§10 must be covered.</li>
          <li><strong>Planned Auditor</strong> — Who will conduct the audit. Auditors must be independent of the area being audited.</li>
          <li><strong>Audit Scope</strong> — Brief description of what will be examined, e.g. "Review training records and competence evidence for production staff"</li>
          <li><strong>Status</strong> — Planned → Completed (or Deferred/Cancelled if rescheduled)</li>
          <li><strong>Notes</strong> — Any relevant context, e.g. why an audit was deferred, or what documents to review</li>
        </ul>
      )}
      {tab === 2 && (
        <ul className="text-sm text-gray-700 space-y-1.5">
          <li>Auditors check the programme covers <strong>all ISO 9001:2015 clauses (§4–§10)</strong> within the audit cycle</li>
          <li>Evidence that audits were <strong>conducted as planned</strong> — deferred audits must be rescheduled, not just dropped</li>
          <li><strong>Auditor competence and independence</strong> records — auditors must not audit their own work</li>
          <li>Follow-up on <strong>previous audit findings</strong> — open findings must have corrective actions with due dates</li>
          <li>Appropriate <strong>audit frequency</strong> based on process importance and past performance — higher-risk areas should be audited more often</li>
        </ul>
      )}
    </div>
  );
}

function AuditProgramme() {
  const { showSuccess, showError } = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [formErrors, setFormErrors] = useState({});
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [viewMode, setViewMode] = useState('calendar');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getAuditProgramme();
      setEntries(res.data?.items || res.data || []);
    } catch { showError('Failed to load audit programme'); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errors = {};
    if (!form.clause?.trim()) errors.clause = 'Clause is required';
    if (!form.planned_month) errors.planned_month = 'Month is required';
    if (!form.year) errors.year = 'Year is required';
    return errors;
  };

  const openCreate = () => {
    setEditingEntry(null);
    setForm({ ...emptyForm, year: selectedYear });
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setForm({
      year: entry.year || currentYear,
      clause: entry.clause || '',
      planned_month: entry.planned_month || '',
      planned_auditor: entry.planned_auditor || '',
      audit_scope: entry.audit_scope || '',
      status: entry.status || 'planned',
      notes: entry.notes || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    setSaving(true);
    try {
      if (editingEntry) {
        await updateAuditProgrammeEntry(editingEntry.id, form);
        showSuccess('Entry updated');
      } else {
        await createAuditProgrammeEntry(form);
        showSuccess('Entry added');
      }
      setShowModal(false);
      load();
    } catch (err) { showError(extractApiError(err) || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteAuditProgrammeEntry(id);
      showSuccess('Entry deleted');
      setDeleteConfirmId(null);
      load();
    } catch (err) { showError(extractApiError(err) || 'Failed to delete'); }
    finally { setDeleting(false); }
  };

  const yearEntries = entries.filter((e) => Number(e.year) === selectedYear);
  const completedCount = yearEntries.filter((e) => e.status === 'completed').length;
  const plannedCount = yearEntries.filter((e) => e.status === 'planned').length;
  const years = [...new Set([currentYear - 1, currentYear, currentYear + 1, ...entries.map((e) => Number(e.year))])].sort();

  const byMonth = {};
  MONTHS.forEach((m) => { byMonth[m] = []; });
  yearEntries.forEach((e) => { if (byMonth[e.planned_month]) byMonth[e.planned_month].push(e); });

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="9"
        sectionTitle="Audit Programme"
        description="Section 9.2.2: Internal Audit Programme (ISO 9001:2015)"
        isoClause="9.2.2"
        breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Audit Programme' }]}
      >
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>)}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[...Array(12)].map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-lg"></div>)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="9"
      sectionTitle="Audit Programme"
      description="Section 9.2.2: Internal Audit Programme (ISO 9001:2015)"
      isoClause="9.2.2"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Audit Programme' }]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Audit Programme</h2>
        <button onClick={openCreate} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Entry
        </button>
      </div>

      {/* Year & view controls */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex gap-2">
          {years.map((y) => (
            <button key={y} onClick={() => setSelectedYear(y)}
              className={`px-4 py-1.5 rounded text-sm font-medium ${selectedYear === y ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {y}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setViewMode('calendar')} className={`px-3 py-1.5 rounded text-sm font-medium ${viewMode === 'calendar' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Calendar</button>
          <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded text-sm font-medium ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>List</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400">
          <div className="text-2xl font-bold text-gray-700">{yearEntries.length}</div>
          <div className="text-sm text-gray-500">Total {selectedYear}</div>
        </div>
        <div className="card border-t-4 border-blue-500">
          <div className="text-2xl font-bold text-blue-600">{plannedCount}</div>
          <div className="text-sm text-gray-500">Planned</div>
        </div>
        <div className="card border-t-4 border-green-500">
          <div className="text-2xl font-bold text-green-600">{completedCount}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
        <div className="card border-t-4 border-purple-500">
          <div className="text-2xl font-bold text-purple-600">
            {yearEntries.length ? Math.round((completedCount / yearEntries.length) * 100) : 0}%
          </div>
          <div className="text-sm text-gray-500">Completion Rate</div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="grid grid-cols-3 gap-4">
          {MONTHS.map((month, idx) => {
            const monthEntries = byMonth[month] || [];
            return (
              <div key={month} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">{MONTH_SHORT[idx]}</h3>
                  {monthEntries.length === 0 && <span className="text-xs text-gray-400">No audits</span>}
                </div>
                {monthEntries.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-200 rounded p-3 text-center">
                    <button onClick={() => { setForm({ ...emptyForm, year: selectedYear, planned_month: month }); setFormErrors({}); setEditingEntry(null); setShowModal(true); }}
                      className="text-xs text-gray-400 hover:text-primary-600">+ add audit</button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {monthEntries.map((entry) => (
                      <div key={entry.id} className="rounded p-2 bg-gray-50 text-xs">
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-medium text-gray-800 leading-tight">{entry.clause}</span>
                          <span className={`px-1.5 py-0.5 rounded text-xs font-medium shrink-0 ${STATUS_COLORS[entry.status] || 'bg-gray-100 text-gray-600'}`}>
                            {entry.status}
                          </span>
                        </div>
                        {entry.planned_auditor && <div className="text-gray-500 mt-0.5">{entry.planned_auditor}</div>}
                        <div className="flex gap-2 mt-1.5">
                          <button onClick={() => openEdit(entry)} className="text-primary-600 hover:underline">edit</button>
                          <button onClick={() => setDeleteConfirmId(entry.id)} className="text-red-500 hover:underline">del</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          {yearEntries.length === 0 ? (
            <div className="text-center py-12">
              <CalendarDaysIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No audit programme entries for {selectedYear}.</p>
              <p className="text-xs text-gray-400 mt-1">Add entries to plan which clauses to audit each month.</p>
              <button onClick={openCreate} className="btn btn-primary mt-4">Add First Entry</button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clause / Area</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auditor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scope</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {yearEntries.sort((a, b) => MONTHS.indexOf(a.planned_month) - MONTHS.indexOf(b.planned_month)).map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{entry.clause}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{entry.planned_month}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{entry.planned_auditor || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{entry.audit_scope || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_COLORS[entry.status] || 'bg-gray-100 text-gray-600'}`}>
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm space-x-3">
                      <button onClick={() => openEdit(entry)} className="text-primary-600 hover:text-primary-700 font-medium">Edit</button>
                      <button onClick={() => setDeleteConfirmId(entry.id)} className="text-red-600 hover:text-red-700 font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setShowModal(false)}></div>
            <div className="bg-white rounded-lg p-8 max-w-lg w-full relative z-50">
              <h2 className="text-2xl font-bold mb-6">{editingEntry ? 'Edit Entry' : 'Add Audit Programme Entry'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Year *
                      <InfoTooltip text="Which year this audit is planned for. Build the programme year by year." />
                    </label>
                    <select className="input" value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: Number(e.target.value) }))}>
                      {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Planned Month *
                      <InfoTooltip text="The month you plan to conduct this audit. Planning in advance demonstrates a systematic approach to auditors." />
                    </label>
                    <select className={`input ${formErrors.planned_month ? 'border-red-500' : ''}`} value={form.planned_month}
                      onChange={(e) => { setForm((p) => ({ ...p, planned_month: e.target.value })); if (formErrors.planned_month) setFormErrors((p) => ({ ...p, planned_month: null })); }}>
                      <option value="">Select month...</option>
                      {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    {formErrors.planned_month && <p className="text-red-600 text-xs mt-1">{formErrors.planned_month}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Clause / Area to Audit *
                    <InfoTooltip text="Which ISO clause or business area will be audited. Over a 1–3 year cycle, all clauses §4–§10 must be covered." />
                  </label>
                  <select className={`input ${formErrors.clause ? 'border-red-500' : ''}`} value={form.clause}
                    onChange={(e) => { setForm((p) => ({ ...p, clause: e.target.value })); if (formErrors.clause) setFormErrors((p) => ({ ...p, clause: null })); }}>
                    <option value="">Select clause...</option>
                    {ISO_CLAUSES.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="__custom__">Custom / Other</option>
                  </select>
                  {form.clause === '__custom__' && (
                    <input type="text" className="input mt-2" placeholder="Enter clause or area" maxLength={200}
                      onChange={(e) => setForm((p) => ({ ...p, clause: e.target.value }))} />
                  )}
                  {formErrors.clause && <p className="text-red-600 text-xs mt-1">{formErrors.clause}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Planned Auditor
                    <InfoTooltip text="Name of the person who will conduct the audit. They must be independent — cannot audit their own work or area." />
                  </label>
                  <input type="text" className="input" value={form.planned_auditor} maxLength={200}
                    onChange={(e) => setForm((p) => ({ ...p, planned_auditor: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Audit Scope
                    <InfoTooltip text="Brief description of what will be examined. E.g., 'Review training records and competence evidence for production operators'." />
                  </label>
                  <textarea className="input" rows="2" value={form.audit_scope} maxLength={1000}
                    onChange={(e) => setForm((p) => ({ ...p, audit_scope: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                    <InfoTooltip text="Planned = scheduled but not yet done. Completed = audit carried out. Deferred = postponed (reschedule, don't just cancel). Cancelled = no longer required." />
                  </label>
                  <select className="input" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                    <option value="planned">Planned</option>
                    <option value="completed">Completed</option>
                    <option value="deferred">Deferred</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                    <InfoTooltip text="Any relevant context — e.g., why this audit was deferred, specific documents to review, or findings from a previous audit of this area." />
                  </label>
                  <textarea className="input" rows="2" value={form.notes} maxLength={2000}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : editingEntry ? 'Save Changes' : 'Add Entry'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete audit programme entry?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">Consider setting the status to "Deferred" or "Cancelled" instead to preserve the audit trail.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirmId)} disabled={deleting}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default AuditProgramme;
