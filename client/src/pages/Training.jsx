import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import { getTrainingRecords, createTrainingRecord, updateTrainingRecord, deleteTrainingRecord, getStaffRegister, downloadTrainingCertificate } from '../services/api';
import { AcademicCapIcon, PlusIcon, PencilIcon, TrashIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_training_guide_v1';

const TRAINING_TYPES = ['internal', 'external', 'online', 'certification'];
const EFFECTIVENESS_OPTIONS = ['poor', 'fair', 'good', 'excellent'];

const EMPTY_FORM = {
  staff_id: '',
  training_name: '',
  training_type: 'internal',
  trainer: '',
  date: '',
  duration_hours: '',
  effectiveness: '',
  certificate_number: '',
  expiry_date: '',
  notes: '',
};

const getExpiryStatus = (expiryDate) => {
  if (!expiryDate) return null;
  const today = new Date().toISOString().split('T')[0];
  const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  if (expiryDate < today) return 'expired';
  if (expiryDate <= soon) return 'due';
  return 'valid';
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
          <p>ISO 9001:2015 §7.2 requires the organisation to <strong>determine the competence</strong> of persons doing work that affects quality — and to <strong>retain documented information</strong> as evidence. This register is your proof.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: '📋', title: 'Competence Evidence', desc: 'Training records prove staff are capable of performing their roles. Auditors will ask: "How do you know this employee can do this job?"' },
              { icon: '⚠️', title: 'Awareness (§7.3)', desc: 'Staff must be aware of the quality policy, their role in QMS objectives, and the implications of not following procedures.' },
              { icon: '✅', title: 'Effectiveness', desc: 'ISO requires you to evaluate whether training worked — not just that it happened. Rate each event: Poor → Excellent.' },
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
          <div className="space-y-1.5">
            {[
              { field: 'Employee', tip: 'Select from your Staff Register. Records must be linked to a specific person — not just a role.' },
              { field: 'Training Name', tip: 'Be specific: "ISO 9001:2015 Internal Auditor Training" is better than "Quality Training". Include course name or standard.' },
              { field: 'Type', tip: 'Internal = in-house. External = sent to provider. Online = e-learning. Certification = formal qualification with a certificate.' },
              { field: 'Trainer', tip: 'For external: the company name. For internal: the trainer\'s name. This helps auditors verify competence of the trainer too.' },
              { field: 'Date', tip: 'The date training was completed and the employee was signed off — not the date you\'re entering the record.' },
              { field: 'Duration', tip: 'In hours. Shows auditors the depth of training — a 30-minute induction is different from a 2-day course.' },
              { field: 'Effectiveness', tip: 'ISO §7.2(d) requires this. Poor = no change. Fair = some improvement. Good = meets expectations. Excellent = independently competent.' },
              { field: 'Expiry Date', tip: 'For certifications that expire (First Aid, IOSH, etc.). The system will flag it as Expiring Soon (30 days) or Expired.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-3 bg-white rounded-lg p-2.5 border border-blue-100">
                <span className="font-semibold text-blue-700 text-xs w-28 shrink-0">{item.field}</span>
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
        <div className="space-y-2 text-sm">
          <p className="font-medium text-gray-800">Examples of what to log:</p>
          {[
            { name: 'ISO 9001:2015 Awareness Training', type: 'Internal', trainer: 'Quality Manager', eff: 'Good', note: 'Annual for all staff — core ISO awareness requirement' },
            { name: 'Internal Auditor Training', type: 'External', trainer: 'BSI Training Ltd', eff: 'Excellent', note: 'For staff who conduct internal audits — log the cert number' },
            { name: 'First Aid at Work', type: 'Certification', trainer: 'St John Ambulance', eff: 'Excellent', note: 'Expires — set expiry date so it shows when renewal is due' },
            { name: 'New Starter Induction', type: 'Internal', trainer: 'HR Manager', eff: 'Good', note: 'Log every induction — covers quality policy awareness' },
            { name: 'CNC Lathe Operation', type: 'Internal', trainer: 'Senior Operator', eff: 'Good', note: 'On-the-job training counts — log it to prove competence' },
          ].map((item, i) => (
            <div key={i} className="bg-white border border-blue-100 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-xs text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.type} · {item.trainer}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${item.eff === 'Excellent' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{item.eff}</span>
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
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Training & Competence (§7.2 & §7.3)</span>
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

function Training() {
  const { showSuccess, showError } = useToast();
  const [records, setRecords] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [certFile, setCertFile] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    Promise.all([loadRecords(), loadStaff()]).finally(() => setLoading(false));
  }, []);

  const loadRecords = async () => {
    try {
      const res = await getTrainingRecords();
      setRecords(res.data?.items || res.data || []);
    } catch (error) {
      showError('Failed to load training records');
    }
  };

  const loadStaff = async () => {
    try {
      const res = await getStaffRegister();
      setStaff(res.data?.items || res.data || []);
    } catch (error) {
      showError('Failed to load staff list');
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowModal(false);
    setFieldErrors({});
    setCertFile(null);
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('training_staff_id', formData.staff_id);
    if (e1) errors.training_staff_id = e1;
    const e2 = validateField('training_name', formData.training_name);
    if (e2) errors.training_name = e2;
    const e3 = validateField('training_date', formData.date);
    if (e3) errors.training_date = e3;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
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
      certificate_number: record.certificate_number || '',
      expiry_date: record.expiry_date || '',
      notes: record.notes || '',
    });
    setEditingId(record.id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTrainingRecord(deleteConfirm);
      showSuccess('Training record deleted');
      loadRecords();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete training record'));
    } finally {
      setDeleteConfirm(null);
    }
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
      let payload;
      if (certFile) {
        payload = new FormData();
        Object.entries(formData).forEach(([k, v]) => { if (v !== '') payload.append(k, v); });
        payload.append('certificate', certFile);
      } else {
        payload = { ...formData };
        if (!payload.duration_hours) delete payload.duration_hours;
        if (!payload.effectiveness) delete payload.effectiveness;
      }

      if (editingId) {
        await updateTrainingRecord(editingId, payload);
        showSuccess('Training record updated successfully');
      } else {
        await createTrainingRecord(payload);
        showSuccess('Training record added successfully');
      }
      resetForm();
      loadRecords();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save training record'));
    } finally {
      setSaving(false);
    }
  };

  const getStaffName = (staffId) => {
    const member = staff.find((s) => s.id === staffId);
    return member ? (member.name || member.employee_name || staffId) : staffId;
  };

  const formatDate = (val) => {
    if (!val || typeof val !== 'string') return '—';
    const d = new Date(val);
    return isNaN(d.getTime()) ? val : d.toLocaleDateString();
  };

  const effectivenessColor = (val) => {
    switch (val) {
      case 'excellent': return 'badge-green';
      case 'good': return 'badge-blue';
      case 'fair': return 'badge-yellow';
      case 'poor': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const typeColor = (t) => {
    if (t === 'certification') return 'bg-purple-100 text-purple-700';
    if (t === 'external') return 'bg-orange-100 text-orange-700';
    if (t === 'online') return 'bg-teal-100 text-teal-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="7" sectionTitle="Training Records" description="Competence, training, and awareness records" isoClause="7.2, 7.3">
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="space-y-2">
            {[1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  // Stats
  const thisYear = new Date().getFullYear().toString();
  const thisYearCount = records.filter(r => r.date && r.date.startsWith(thisYear)).length;
  const uniqueStaff = new Set(records.map(r => r.staff_id)).size;
  const expiredCount = records.filter(r => getExpiryStatus(r.expiry_date) === 'expired').length;
  const dueSoonCount = records.filter(r => getExpiryStatus(r.expiry_date) === 'due').length;

  return (
    <SectionContainer
      sectionNumber="7"
      sectionTitle="Training Records"
      description="Competence, training, and awareness records"
      isoClause="7.2, 7.3"
      breadcrumbs={[
        { label: 'Section 7: Support', path: '/section-7' },
        { label: 'Training' }
      ]}
      actions={
        <button onClick={() => { setEditingId(null); setFormData(EMPTY_FORM); setShowModal(true); }} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Training Record
        </button>
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      {records.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Records', value: records.length, color: 'border-blue-500', text: 'text-blue-600' },
            { label: 'Staff Trained', value: uniqueStaff, color: 'border-green-500', text: 'text-green-600' },
            { label: `Records ${thisYear}`, value: thisYearCount, color: 'border-purple-500', text: 'text-purple-600' },
            { label: 'Expired / Due Soon', value: expiredCount + dueSoonCount, color: expiredCount > 0 ? 'border-red-500' : 'border-amber-500', text: expiredCount > 0 ? 'text-red-600' : 'text-amber-600' },
          ].map((stat, i) => (
            <div key={i} className={`card border-t-4 ${stat.color} py-3 px-4`}>
              <p className={`text-2xl font-bold ${stat.text}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Expired warning */}
      {expiredCount > 0 && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm mb-4">
          <span className="text-red-500 text-lg shrink-0">⚠️</span>
          <div>
            <p className="font-semibold text-red-800">{expiredCount} expired certification{expiredCount !== 1 ? 's' : ''}</p>
            <p className="text-red-700 text-xs mt-0.5">Expired certifications are a finding in ISO audits. Schedule renewal training as soon as possible.</p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {records.length === 0 ? (
        <div className="card text-center py-16">
          <AcademicCapIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Training Records Yet</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
            ISO §7.2 requires evidence of competence. Log every training event — inductions, certifications, in-house training, and refreshers.
          </p>
          <button onClick={() => { setEditingId(null); setFormData(EMPTY_FORM); setShowModal(true); }} className="btn btn-primary inline-flex items-center">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Training Record
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Employee', 'Training', 'Type', 'Date', 'Expiry', 'Status', 'Cert #', 'Effectiveness', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {records.map((record) => {
                  const expiryStatus = getExpiryStatus(record.expiry_date);
                  return (
                    <tr key={record.id} className={`hover:bg-gray-50 ${expiryStatus === 'expired' ? 'bg-red-50/30' : expiryStatus === 'due' ? 'bg-amber-50/30' : ''}`}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <AcademicCapIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{getStaffName(record.staff_id)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-[180px]">
                        <p className="font-medium truncate">{record.training_name}</p>
                        {record.trainer && <p className="text-xs text-gray-400 mt-0.5">{record.trainer}</p>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs capitalize ${typeColor(record.training_type)}`}>{record.training_type}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatDate(record.date)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{record.expiry_date ? formatDate(record.expiry_date) : '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {(() => {
                          if (!expiryStatus) return <span className="text-xs text-gray-400">—</span>;
                          const map = { valid: 'badge-green', due: 'badge-yellow', expired: 'badge-red' };
                          const label = { valid: 'Valid', due: 'Expiring Soon', expired: 'Expired' };
                          return <span className={`badge ${map[expiryStatus]}`}>{label[expiryStatus]}</span>;
                        })()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {record.certificate_number
                          ? <span>{record.certificate_number}</span>
                          : <span className="text-gray-400">—</span>}
                        {record.s3_key && (
                          <button
                            className="ml-2 text-blue-600 hover:text-blue-800 text-xs font-medium"
                            onClick={async () => {
                              try {
                                const res = await downloadTrainingCertificate(record.id);
                                if (res.data?.url) window.open(res.data.url, '_blank');
                              } catch { showError('Certificate not available'); }
                            }}
                          >↓ cert</button>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {record.effectiveness ? (
                          <span className={`badge ${effectivenessColor(record.effectiveness)} capitalize`}>{record.effectiveness}</span>
                        ) : (
                          <span className="text-xs text-gray-400">Not assessed</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(record)} className="text-blue-600 hover:text-blue-800" title="Edit">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteConfirm(record.id)} className="text-red-500 hover:text-red-700" title="Delete">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
              <p className="text-sm text-gray-600">This training record will be permanently deleted. ISO §7.2 requires you to retain evidence of competence — consider whether this record is needed for audit purposes.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Keep Record</button>
              <button onClick={confirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={resetForm} />
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full relative z-50 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{editingId ? 'Edit Training Record' : 'Add Training Record'}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Log a training event for competence evidence</p>
                </div>
                <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employee *
                      <InfoTooltip text="Select the staff member who completed this training. Only staff in your Staff Register can be selected." />
                    </label>
                    <select
                      className={`input ${fieldErrors.training_staff_id ? 'border-red-500' : ''}`}
                      value={formData.staff_id}
                      onChange={(e) => {
                        if (fieldErrors.training_staff_id) setFieldErrors((prev) => ({ ...prev, training_staff_id: null }));
                        setFormData({ ...formData, staff_id: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('training_staff_id', e.target.value)}
                      required
                    >
                      <option value="">Select employee...</option>
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>{s.name || s.employee_name || s.id}</option>
                      ))}
                    </select>
                    {fieldErrors.training_staff_id && <p className="text-red-600 text-xs mt-1">{fieldErrors.training_staff_id}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Training Name *
                      <InfoTooltip text="Be specific — include the course name or standard. 'ISO 9001:2015 Internal Auditor Training' is better than 'Quality Training'." />
                    </label>
                    <input
                      type="text"
                      className={`input ${fieldErrors.training_name ? 'border-red-500' : ''}`}
                      placeholder="e.g., ISO 9001:2015 Internal Auditor Training"
                      value={formData.training_name}
                      onChange={(e) => {
                        if (fieldErrors.training_name) setFieldErrors((prev) => ({ ...prev, training_name: null }));
                        setFormData({ ...formData, training_name: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('training_name', e.target.value)}
                      minLength={3}
                      maxLength={200}
                      required
                    />
                    {fieldErrors.training_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.training_name}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Training Type *
                      <InfoTooltip text="Internal = in-house. External = sent to training provider. Online = e-learning. Certification = formal qualification with a certificate." />
                    </label>
                    <select
                      className="input"
                      value={formData.training_type}
                      onChange={(e) => setFormData({ ...formData, training_type: e.target.value })}
                      required
                    >
                      {TRAINING_TYPES.map((t) => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trainer / Provider
                      <InfoTooltip text="For external: the company name (e.g. BSI, IOSH). For internal: the trainer's name. This helps auditors verify competence of the trainer." />
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., Quality Manager / BSI Training Ltd"
                      value={formData.trainer}
                      onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
                      maxLength={200}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date Completed *
                      <InfoTooltip text="The date training was finished and the employee was signed off — not the date you're entering this record." />
                    </label>
                    <input
                      type="date"
                      className={`input ${fieldErrors.training_date ? 'border-red-500' : ''}`}
                      value={formData.date}
                      onChange={(e) => {
                        if (fieldErrors.training_date) setFieldErrors((prev) => ({ ...prev, training_date: null }));
                        setFormData({ ...formData, date: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('training_date', e.target.value)}
                      required
                    />
                    {fieldErrors.training_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.training_date}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration (hours)
                      <InfoTooltip text="Total hours of training. Helps auditors see the depth — a 30-minute induction differs from a 2-day course." />
                    </label>
                    <input
                      type="number"
                      className="input"
                      min="0.5"
                      step="0.5"
                      placeholder="e.g., 4"
                      value={formData.duration_hours}
                      onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Effectiveness
                      <InfoTooltip text="ISO §7.2(d) requires evaluation of training effectiveness. Poor = no observable improvement. Excellent = independently competent and performs to standard." />
                    </label>
                    <select
                      className="input"
                      value={formData.effectiveness}
                      onChange={(e) => setFormData({ ...formData, effectiveness: e.target.value })}
                    >
                      <option value="">-- Not assessed yet --</option>
                      {EFFECTIVENESS_OPTIONS.map((o) => (
                        <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Certificate Number
                      <InfoTooltip text="The reference number on the certificate issued after the training. For certifications, this is the unique cert ID (e.g. CERT-2025-001)." />
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., CERT-2025-001"
                      maxLength={200}
                      value={formData.certificate_number}
                      onChange={(e) => setFormData({ ...formData, certificate_number: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expiry Date
                    <InfoTooltip text="For certifications that expire — First Aid, IOSH, NEBOSH, forklift licence etc. The system will flag Expiring Soon (30 days) and Expired so renewals aren't missed." />
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  />
                  <p className="text-xs text-gray-400 mt-1">Leave blank for training with no expiry (e.g. one-off awareness courses)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload Certificate (PDF)
                    <InfoTooltip text="Upload the training certificate or attendance record. Auditors may ask to see the original — having it here saves time during audits." />
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    onChange={(e) => setCertFile(e.target.files[0] || null)}
                  />
                  {certFile && <p className="text-xs text-gray-500 mt-1">{certFile.name} ({(certFile.size / 1024).toFixed(1)} KB)</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    className="input"
                    rows="2"
                    maxLength={1000}
                    placeholder="Additional context — e.g. on-the-job training, refresher, required for certification audit..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Record' : 'Add Training Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Training;
