import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon, AcademicCapIcon, PencilIcon, TrashIcon, XMarkIcon, InformationCircleIcon
} from '@heroicons/react/24/outline';
import { getTrainingRecords, createTrainingRecord, updateTrainingRecord, deleteTrainingRecord, getStaffRegister } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section7_training_guide_v1';

const EMPTY_FORM = {
  staff_id: '',
  training_name: '',
  training_type: 'internal',
  trainer: '',
  date: '',
  duration_hours: '',
  effectiveness: '',
  notes: ''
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
      label: 'Why Record Training?',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>ISO 9001:2015 §7.2 requires the organisation to <strong>determine the competence</strong> of persons doing work that affects quality — and to <strong>retain documented information</strong> as evidence.</p>
          <p>This register is your proof. Auditors will ask: "How do you know this employee can do this job?" Your answer is this Training Register.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            {[
              { icon: '📋', title: 'Competence Evidence', desc: 'Training records prove staff are capable of performing their roles to the required standard.' },
              { icon: '⚠️', title: 'Awareness (§7.3)', desc: 'Staff must be aware of the quality policy, their contribution to QMS objectives, and implications of non-conformance.' },
              { icon: '✅', title: 'Effectiveness', desc: 'ISO requires you to evaluate whether training was effective — not just that it happened. Rate each training event.' },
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
      label: 'What to Record',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">Each training record should capture:</p>
          <div className="space-y-2">
            {[
              { field: 'Staff Member', tip: 'Link the record to a specific person — not just a role. Select from your Staff Register.' },
              { field: 'Training Name', tip: 'Be specific: "ISO 9001:2015 Internal Auditor Training" is better than "Quality Training". Include the course name or standard.' },
              { field: 'Type', tip: 'Internal = delivered in-house by your team. External = sent to a training provider. Online = e-learning. Certification = formal qualification with a certificate.' },
              { field: 'Trainer / Provider', tip: 'Who delivered the training? For external, record the company name. For internal, record the trainer\'s name.' },
              { field: 'Date Completed', tip: 'The date the training was finished and the employee was assessed/signed off.' },
              { field: 'Duration', tip: 'In hours — helps auditors see the depth of training, not just attendance.' },
              { field: 'Effectiveness', tip: 'Required by ISO §7.2(d). Did the training work? Poor = no observable change. Excellent = employee can now independently perform the task.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-3 bg-white rounded-lg p-2.5 border border-blue-100">
                <span className="font-semibold text-blue-700 text-xs w-32 shrink-0">{item.field}</span>
                <span className="text-xs text-gray-600">{item.tip}</span>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Example Records',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">Examples of training records to log:</p>
          {[
            { name: 'ISO 9001:2015 Awareness Training', type: 'Internal', trainer: 'Quality Manager', duration: '2h', effectiveness: 'Good', note: 'All staff, annual requirement for ISO awareness' },
            { name: 'Internal Auditor Training', type: 'External', trainer: 'BSI Training', duration: '8h', effectiveness: 'Excellent', note: 'Required for staff conducting internal audits' },
            { name: 'Safe Handling of Chemicals', type: 'Certification', trainer: 'IOSH', duration: '16h', effectiveness: 'Excellent', note: 'Log certifications here — attach the cert in Documents' },
            { name: 'Customer Complaint Handling Procedure', type: 'Internal', trainer: 'QM', duration: '1h', effectiveness: 'Good', note: 'Log procedure walk-throughs and inductions too' },
            { name: 'New Equipment Operation — CNC Lathe', type: 'Internal', trainer: 'Senior Operator', duration: '4h', effectiveness: 'Good', note: 'On-the-job training counts — log it here' },
          ].map((item, i) => (
            <div key={i} className="bg-white border border-blue-100 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-xs text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.trainer} · {item.type} · {item.duration}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${item.effectiveness === 'Excellent' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{item.effectiveness}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1 italic">{item.note}</p>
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
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Training & Competence (SS-7A)</span>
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
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </span>
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <SectionContainer sectionNumber="7" sectionTitle="Training & Competence" description="Training records, competence assessment, and awareness" isoClause="7.2, 7.3">
      <div className="animate-pulse space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
        </div>
        <div className="h-8 w-48 bg-gray-200 rounded" />
        <div className="space-y-2">
          {[1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-200 rounded" />)}
        </div>
      </div>
    </SectionContainer>
  );
}

function Section7Training() {
  const { showSuccess, showError } = useToast();
  const [records, setRecords] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // record id to delete

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [recordsRes, staffRes] = await Promise.all([
        getTrainingRecords(),
        getStaffRegister()
      ]);
      setRecords(recordsRes.data || []);
      setStaffList(staffRes.data || []);
    } catch (error) {
      showError('Failed to load training records');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (record) => {
    setFormData({
      staff_id: record.staff_id || '',
      training_name: record.training_name || '',
      training_type: record.training_type || 'internal',
      trainer: record.trainer || '',
      date: record.date || '',
      duration_hours: record.duration_hours || '',
      effectiveness: record.effectiveness || '',
      notes: record.notes || ''
    });
    setEditingId(record.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTrainingRecord(deleteConfirm);
      showSuccess('Training record deleted');
      await loadData();
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to delete training record';
      showError(msg);
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const submitData = {
      ...formData,
      duration_hours: formData.duration_hours ? parseFloat(formData.duration_hours) : undefined
    };

    try {
      if (editingId) {
        await updateTrainingRecord(editingId, submitData);
        showSuccess('Training record updated successfully');
      } else {
        await createTrainingRecord(submitData);
        showSuccess('Training record added successfully');
      }
      await loadData();
      resetForm();
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to save training record';
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const getStaffName = (staffId) => {
    const member = staffList.find(s => s.id === staffId);
    return member ? (member.name || member.employee_name || staffId) : staffId;
  };

  const effectivenessColour = (e) => {
    if (!e) return 'bg-gray-100 text-gray-600';
    if (e === 'excellent') return 'bg-green-100 text-green-800';
    if (e === 'good') return 'bg-blue-100 text-blue-800';
    if (e === 'fair') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const typeColour = (t) => {
    if (t === 'certification') return 'bg-purple-100 text-purple-700';
    if (t === 'external') return 'bg-orange-100 text-orange-700';
    if (t === 'online') return 'bg-teal-100 text-teal-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) return <LoadingSkeleton />;

  const thisYear = new Date().getFullYear().toString();
  const thisYearCount = records.filter(r => r.date && r.date.startsWith(thisYear)).length;
  const uniqueStaff = new Set(records.map(r => r.staff_id)).size;
  const certCount = records.filter(r => r.training_type === 'certification').length;

  return (
    <SectionContainer
      sectionNumber="7"
      sectionTitle="Training & Competence"
      description="Training records, competence assessment, and awareness"
      isoClause="7.2, 7.3"
      breadcrumbs={[
        { label: 'Section 7: Support', path: '/section-7' },
        { label: 'Training' }
      ]}
      actions={
        !showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Training Record
          </button>
        )
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      {records.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Records', value: records.length, color: 'border-blue-500', text: 'text-blue-600' },
            { label: 'Staff Trained', value: uniqueStaff, color: 'border-green-500', text: 'text-green-600' },
            { label: 'Certifications', value: certCount, color: 'border-purple-500', text: 'text-purple-600' },
            { label: `Records ${thisYear}`, value: thisYearCount, color: 'border-orange-500', text: 'text-orange-600' },
          ].map((stat, i) => (
            <div key={i} className={`card border-t-4 ${stat.color} py-3 px-4`}>
              <p className={`text-2xl font-bold ${stat.text}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card mb-6 border border-blue-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId ? 'Edit Training Record' : 'Add Training Record'}
            </h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Section: Who & What */}
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                <AcademicCapIcon className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-gray-700">Training Details</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Staff Member *
                    <InfoTooltip text="Select the employee who completed this training. Only staff in your Staff Register can be linked." />
                  </label>
                  <select
                    required
                    className="input"
                    value={formData.staff_id}
                    onChange={(e) => setFormData({ ...formData, staff_id: e.target.value })}
                  >
                    <option value="">-- Select Staff Member --</option>
                    {staffList.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name || s.employee_name} — {s.job_title || s.position}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Training Name *
                    <InfoTooltip text="Be specific — include the course name or standard. E.g. 'ISO 9001:2015 Internal Auditor' not just 'Quality Training'." />
                  </label>
                  <input
                    required
                    type="text"
                    className="input"
                    placeholder="e.g., ISO 9001:2015 Internal Auditor Training"
                    value={formData.training_name}
                    onChange={(e) => setFormData({ ...formData, training_name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Training Type *
                    <InfoTooltip text="Internal = in-house. External = sent to provider. Online = e-learning. Certification = formal qualification with certificate." />
                  </label>
                  <select
                    required
                    className="input"
                    value={formData.training_type}
                    onChange={(e) => setFormData({ ...formData, training_type: e.target.value })}
                  >
                    <option value="internal">Internal</option>
                    <option value="external">External</option>
                    <option value="online">Online</option>
                    <option value="certification">Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trainer / Provider
                    <InfoTooltip text="Who delivered the training? For external training, record the company name (e.g. BSI, IOSH). For internal, the trainer's name." />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Quality Manager / BSI Training Ltd"
                    value={formData.trainer}
                    onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Section: When & How Long */}
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                <span className="text-sm font-semibold text-gray-700">Completion & Assessment</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date Completed *
                    <InfoTooltip text="The date the training was finished and the employee was signed off as competent." />
                  </label>
                  <input
                    required
                    type="date"
                    className="input"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (hours)
                    <InfoTooltip text="Total hours of training. This helps auditors gauge the depth of training, not just whether it happened." />
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="input"
                    placeholder="e.g., 4"
                    value={formData.duration_hours}
                    onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Effectiveness
                    <InfoTooltip text="ISO §7.2(d) requires evaluation of training effectiveness. Poor = no change. Fair = some improvement. Good = meets expectations. Excellent = independently competent." />
                  </label>
                  <select
                    className="input"
                    value={formData.effectiveness}
                    onChange={(e) => setFormData({ ...formData, effectiveness: e.target.value })}
                  >
                    <option value="">-- Not assessed yet --</option>
                    <option value="poor">Poor — no observable improvement</option>
                    <option value="fair">Fair — some improvement</option>
                    <option value="good">Good — meets expectations</option>
                    <option value="excellent">Excellent — independently competent</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                rows="2"
                className="input"
                placeholder="Any additional context — e.g., on-the-job training, refresher, required for certification audit..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Record' : 'Add Training Record'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Empty state */}
      {records.length === 0 ? (
        <div className="card text-center py-16">
          <AcademicCapIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Training Records Yet</h3>
          <p className="text-gray-500 mb-2 text-sm max-w-sm mx-auto">
            ISO §7.2 requires evidence of competence. Log every training event — inductions, certifications, in-house training, and refreshers.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary inline-flex items-center mt-4">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Training Record
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left bg-gray-50">
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Staff Member</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Training</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Type</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Date</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Duration</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Effectiveness</th>
                <th className="pb-2 pt-2 px-3 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-3 font-medium text-gray-900">
                    {getStaffName(record.staff_id)}
                  </td>
                  <td className="py-3 px-3 text-gray-700">
                    <div className="font-medium">{record.training_name}</div>
                    {record.trainer && <div className="text-xs text-gray-400 mt-0.5">{record.trainer}</div>}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs capitalize ${typeColour(record.training_type)}`}>
                      {record.training_type}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-gray-600 whitespace-nowrap">
                    {record.date ? new Date(record.date).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3 px-3 text-gray-600">
                    {record.duration_hours ? `${record.duration_hours}h` : '—'}
                  </td>
                  <td className="py-3 px-3">
                    {record.effectiveness ? (
                      <span className={`inline-block px-2 py-0.5 rounded text-xs capitalize ${effectivenessColour(record.effectiveness)}`}>
                        {record.effectiveness}
                      </span>
                    ) : <span className="text-gray-400 text-xs">Not assessed</span>}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(record)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(record.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Delete"
                      >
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
              <h3 className="text-lg font-semibold text-gray-900">Delete Training Record?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This training record will be permanently deleted. ISO §7.2 requires you to retain evidence of competence — consider whether this record should be kept.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Keep Record</button>
              <button onClick={confirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section7Training;
