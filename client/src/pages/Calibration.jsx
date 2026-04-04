import React, { useState, useEffect } from 'react';
import { validateField } from '../utils/formValidate';
import { getEquipment, createEquipment, getCalibrations, createCalibration, downloadCalibrationCertificate } from '../services/api';
import { WrenchScrewdriverIcon, PlusIcon, ChevronDownIcon, ChevronRightIcon, InformationCircleIcon, XMarkIcon, CheckCircleIcon, ExclamationTriangleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';
import SectionContainer from '../components/SectionContainer';

const GUIDE_KEY = 'eziso_calibration_guide_v1';

const safeDate = (val) => (val && typeof val === 'string' ? val : '-');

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
      label: 'What is Calibration?',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>ISO 9001:2015 §7.1.5 requires you to ensure that monitoring and measuring equipment is <strong>suitable for its purpose</strong> and maintained to ensure fitness for use. Calibration is your evidence.</p>
          <p>If your process uses equipment to make quality decisions — scales, gauges, thermometers, pressure gauges, calipers — it must be calibrated and the records kept here.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
            {[
              { icon: '🔧', title: 'Register Equipment', desc: 'Add every instrument used to verify product quality. Give it a unique Equipment ID (e.g. VC-001) so it can be referenced on calibration certificates.' },
              { icon: '📋', title: 'Log Calibration Records', desc: 'For each equipment item, record the calibration date, who did it, the result, and the next due date. Upload the certificate PDF.' },
              { icon: '🚦', title: 'Status Tracking', desc: 'The system automatically shows Calibrated (green), Due Soon (amber, within 30 days), or Overdue (red). Keep everything green before your audit.' },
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
      label: 'Common Equipment',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">Equipment typically requiring calibration in manufacturing:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              { eq: 'Vernier Calipers / Micrometers', note: 'Dimensional measurement — calibrate annually or per use frequency' },
              { eq: 'Weighing Scales / Balances', note: 'Mass measurement — calibrate against certified weights' },
              { eq: 'Pressure Gauges', note: 'Process monitoring — check traceability to national standard' },
              { eq: 'Temperature Probes / Thermometers', note: 'Process and storage temperature — critical for food/pharma' },
              { eq: 'Torque Wrenches', note: 'Assembly critical torque values — calibrate to manufacturer spec' },
              { eq: 'pH Meters / Conductivity Meters', note: 'Chemical process — calibrate with certified buffer solutions' },
              { eq: 'Flow Meters', note: 'Fluid process control — link to production quality decision' },
              { eq: 'Hardness Testers', note: 'Material verification — calibrate with certified test blocks' },
            ].map((item, i) => (
              <div key={i} className="flex gap-2 bg-white border border-blue-100 rounded-lg p-2.5">
                <WrenchScrewdriverIcon className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs text-gray-800">{item.eq}</p>
                  <p className="text-xs text-gray-500">{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="space-y-2 text-sm text-gray-700">
          <p className="font-medium text-gray-800">What auditors ask about §7.1.5:</p>
          {[
            { q: '"Show me the calibration certificate for this gauge."', tip: 'Upload the PDF certificate from the calibration body against each record. Auditors want to see the actual cert, not just a date.' },
            { q: '"Is this calibration traceable to national standards?"', tip: 'Your calibration provider should state traceability on the certificate (e.g. UKAS accredited in the UK). Note the provider name in Calibrated By.' },
            { q: '"What happens when equipment is found out of calibration?"', tip: 'You should have a process for quarantining and reassessing product made with out-of-calibration equipment. Raise an NCR (Section 10) if this happens.' },
            { q: '"Do you have any equipment that is overdue for calibration?"', tip: 'The Overdue status here is your early warning. Respond before the audit — don\'t let auditors find it first.' },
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
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Calibration Register (§7.1.5)</span>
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

function getStatusFromDates(nextDate) {
  if (!nextDate || nextDate === '-') return 'no-record';
  const today = new Date();
  const next = new Date(nextDate);
  const daysUntil = Math.floor((next - today) / (1000 * 60 * 60 * 24));
  if (daysUntil < 0) return 'overdue';
  if (daysUntil <= 30) return 'due';
  return 'calibrated';
}

function StatusBadge({ status }) {
  const map = {
    calibrated: { label: 'Calibrated', cls: 'badge-green' },
    due: { label: 'Due Soon', cls: 'badge-yellow' },
    overdue: { label: 'Overdue', cls: 'badge-red' },
    'no-record': { label: 'No Record', cls: 'badge-gray' },
  };
  const { label, cls } = map[status] || map['no-record'];
  return <span className={`badge ${cls}`}>{label}</span>;
}

function Calibration() {
  const { showSuccess, showError } = useToast();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingEquipment, setSavingEquipment] = useState(false);
  const [savingCalibration, setSavingCalibration] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [showCalibrationModal, setShowCalibrationModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [calibrationHistory, setCalibrationHistory] = useState({});
  const [equipmentFieldErrors, setEquipmentFieldErrors] = useState({});
  const [calibrationFieldErrors, setCalibrationFieldErrors] = useState({});

  const [equipmentForm, setEquipmentForm] = useState({
    equipment_id: '',
    name: '',
    type: '',
    location: '',
    calibration_frequency: '',
    last_calibration_date: '',
    next_calibration_date: ''
  });

  const [calibrationForm, setCalibrationForm] = useState({
    calibration_date: '',
    calibrated_by: '',
    result: 'pass',
    certificate_number: '',
    next_calibration_date: '',
    notes: ''
  });
  const [certificateFile, setCertificateFile] = useState(null);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const res = await getEquipment();
      setEquipment(res.data);
    } catch (error) {
      showError('Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  const validateEquipment = () => {
    const errors = {};
    const e1 = validateField('equipment_id_code', equipmentForm.equipment_id);
    if (e1) errors.equipment_id_code = e1;
    const e2 = validateField('equipment_name', equipmentForm.name);
    if (e2) errors.equipment_name = e2;
    return errors;
  };

  const validateCalibration = () => {
    const errors = {};
    const e1 = validateField('calibration_date', calibrationForm.calibration_date);
    if (e1) errors.calibration_date = e1;
    const e2 = validateField('calibrated_by', calibrationForm.calibrated_by);
    if (e2) errors.calibrated_by = e2;
    return errors;
  };

  const handleCreateEquipment = async (e) => {
    e.preventDefault();
    const errors = validateEquipment();
    if (Object.keys(errors).length > 0) {
      setEquipmentFieldErrors(errors);
      return;
    }
    setSavingEquipment(true);
    try {
      await createEquipment(equipmentForm);
      showSuccess('Equipment added successfully');
      setShowEquipmentModal(false);
      setEquipmentForm({ equipment_id: '', name: '', type: '', location: '', calibration_frequency: '', last_calibration_date: '', next_calibration_date: '' });
      setEquipmentFieldErrors({});
      loadEquipment();
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to create equipment';
      showError(msg);
    } finally {
      setSavingEquipment(false);
    }
  };

  const handleCreateCalibration = async (e) => {
    e.preventDefault();
    const errors = validateCalibration();
    if (Object.keys(errors).length > 0) {
      setCalibrationFieldErrors(errors);
      return;
    }
    setSavingCalibration(true);
    try {
      let payload;
      if (certificateFile) {
        payload = new FormData();
        payload.append('equipment_id', selectedEquipment.id);
        Object.entries(calibrationForm).forEach(([k, v]) => { if (v !== '') payload.append(k, v); });
        payload.append('certificate', certificateFile);
      } else {
        payload = { ...calibrationForm, equipment_id: selectedEquipment.id };
      }
      await createCalibration(payload);
      showSuccess('Calibration record added');
      setShowCalibrationModal(false);
      setCalibrationFieldErrors({});
      setCertificateFile(null);
      setCalibrationForm({ calibration_date: '', calibrated_by: '', result: 'pass', certificate_number: '', next_calibration_date: '', notes: '' });
      loadEquipment();
      if (expandedRows[selectedEquipment.id]) {
        loadCalibrationHistory(selectedEquipment.id);
      }
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Failed to create calibration record';
      showError(msg);
    } finally {
      setSavingCalibration(false);
    }
  };

  const toggleRow = async (equipmentId) => {
    const isExpanded = expandedRows[equipmentId];
    setExpandedRows({ ...expandedRows, [equipmentId]: !isExpanded });
    if (!isExpanded && !calibrationHistory[equipmentId]) {
      await loadCalibrationHistory(equipmentId);
    }
  };

  const loadCalibrationHistory = async (equipmentId) => {
    try {
      const res = await getCalibrations(equipmentId);
      setCalibrationHistory((prev) => ({ ...prev, [equipmentId]: res.data }));
    } catch (error) {
      showError('Failed to load calibration history');
    }
  };

  const openCalibrationModal = (eq) => {
    setSelectedEquipment(eq);
    setShowCalibrationModal(true);
  };

  const handleDownloadCertificate = async (calId) => {
    try {
      const res = await downloadCalibrationCertificate(calId);
      if (res.data?.url) {
        window.open(res.data.url, '_blank');
      } else if (res.data?.fileName) {
        showSuccess('Certificate download started');
      }
    } catch {
      showError('Certificate not available');
    }
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="7" sectionTitle="Calibration Register" description="Equipment calibration, maintenance, and monitoring records" isoClause="7.1.5">
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="h-10 bg-gray-200 rounded" />
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="h-14 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  // Stats
  const statuses = equipment.map(eq => getStatusFromDates(safeDate(eq.next_calibration_date)));
  const calibratedCount = statuses.filter(s => s === 'calibrated').length;
  const dueSoonCount = statuses.filter(s => s === 'due').length;
  const overdueCount = statuses.filter(s => s === 'overdue').length;

  return (
    <SectionContainer
      sectionNumber="7"
      sectionTitle="Calibration Register"
      description="Equipment calibration, maintenance, and monitoring records"
      isoClause="7.1.5"
      breadcrumbs={[
        { label: 'Section 7: Support', path: '/section-7' },
        { label: 'Calibration' }
      ]}
      actions={
        <button onClick={() => setShowEquipmentModal(true)} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Equipment
        </button>
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      {equipment.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Equipment', value: equipment.length, color: 'border-blue-500', text: 'text-blue-600' },
            { label: 'Calibrated', value: calibratedCount, color: 'border-green-500', text: 'text-green-600' },
            { label: 'Due Soon', value: dueSoonCount, color: 'border-amber-500', text: 'text-amber-600' },
            { label: 'Overdue', value: overdueCount, color: 'border-red-500', text: 'text-red-600' },
          ].map((stat, i) => (
            <div key={i} className={`card border-t-4 ${stat.color} py-3 px-4`}>
              <p className={`text-2xl font-bold ${stat.text}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Overdue warning banner */}
      {overdueCount > 0 && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm mb-4">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-red-800">{overdueCount} equipment item{overdueCount !== 1 ? 's' : ''} overdue for calibration</p>
            <p className="text-red-700 text-xs mt-0.5">Overdue calibration is a major non-conformance under ISO §7.1.5. Schedule calibration immediately and raise an NCR if product quality may have been affected.</p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {equipment.length === 0 ? (
        <div className="card text-center py-16">
          <WrenchScrewdriverIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Equipment Registered</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
            Register all measuring and monitoring equipment used to verify product quality — scales, gauges, calipers, thermometers, pressure gauges.
          </p>
          <button onClick={() => setShowEquipmentModal(true)} className="btn btn-primary inline-flex items-center">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Equipment Item
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-8"></th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Equipment ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Calibration</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Next Due</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {equipment.map((eq) => {
                  const status = getStatusFromDates(safeDate(eq.next_calibration_date));
                  return (
                    <React.Fragment key={eq.id}>
                      <tr
                        className={`hover:bg-gray-50 cursor-pointer ${status === 'overdue' ? 'bg-red-50/30' : status === 'due' ? 'bg-amber-50/30' : ''}`}
                        onClick={() => toggleRow(eq.id)}
                      >
                        <td className="px-4 py-4 whitespace-nowrap">
                          {expandedRows[eq.id]
                            ? <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                            : <ChevronRightIcon className="w-4 h-4 text-gray-400" />}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <WrenchScrewdriverIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-semibold text-gray-900">{eq.equipment_id}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{eq.name}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">{eq.type}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{safeDate(eq.last_calibration_date)}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{safeDate(eq.next_calibration_date)}</td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <StatusBadge status={status} />
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{eq.location || '—'}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={(e) => { e.stopPropagation(); openCalibrationModal(eq); }}
                            className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                          >
                            + Add Calibration
                          </button>
                        </td>
                      </tr>
                      {expandedRows[eq.id] && (
                        <tr>
                          <td colSpan="9" className="px-4 py-4 bg-gray-50 border-b border-gray-200">
                            <div className="ml-8">
                              <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Calibration History — {eq.name}</h4>
                              {calibrationHistory[eq.id] && calibrationHistory[eq.id].length > 0 ? (
                                <table className="min-w-full divide-y divide-gray-200 bg-white rounded-lg shadow-sm">
                                  <thead className="bg-gray-50">
                                    <tr>
                                      {['Date', 'Calibrated By', 'Result', 'Certificate #', 'Next Due', 'Notes', 'File'].map(h => (
                                        <th key={h} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                    {calibrationHistory[eq.id].map((cal) => (
                                      <tr key={cal.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 text-sm text-gray-900">{safeDate(cal.calibration_date)}</td>
                                        <td className="px-4 py-2 text-sm text-gray-700">{cal.calibrated_by}</td>
                                        <td className="px-4 py-2">
                                          <span className={`badge ${cal.result === 'pass' ? 'badge-green' : cal.result === 'conditional' ? 'badge-yellow' : 'badge-red'} capitalize`}>
                                            {cal.result}
                                          </span>
                                        </td>
                                        <td className="px-4 py-2 text-sm text-gray-600">{cal.certificate_number || '—'}</td>
                                        <td className="px-4 py-2 text-sm text-gray-700">{safeDate(cal.next_calibration_date)}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500 max-w-[180px] truncate">{cal.notes || '—'}</td>
                                        <td className="px-4 py-2 text-sm">
                                          {cal.s3_key || cal.file_name ? (
                                            <button onClick={() => handleDownloadCertificate(cal.id)} className="text-blue-600 hover:text-blue-800 font-medium text-xs">
                                              ↓ Cert
                                            </button>
                                          ) : '—'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <p className="text-sm text-gray-500 py-2">No calibration records yet. Click "+ Add Calibration" to log the first record.</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-1">ISO 9001:2015 §7.1.5 — Monitoring & Measuring Resources</h3>
        <p className="text-sm text-gray-700">
          Equipment used to verify conformity of products must be calibrated against standards traceable to national or international measurement standards. Records must be retained as documented information.
        </p>
      </div>

      {/* Add Equipment Modal */}
      {showEquipmentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => { setShowEquipmentModal(false); setEquipmentFieldErrors({}); }} />
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full relative z-50 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Register New Equipment</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Add measuring equipment to the calibration register</p>
                </div>
                <button onClick={() => { setShowEquipmentModal(false); setEquipmentFieldErrors({}); }} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreateEquipment} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Equipment ID *
                      <InfoTooltip text="A unique reference code — e.g. VC-001, SC-002. This will appear on your calibration certificates and must match." />
                    </label>
                    <input
                      type="text"
                      className={`input ${equipmentFieldErrors.equipment_id_code ? 'border-red-500' : ''}`}
                      placeholder="e.g., VC-001"
                      value={equipmentForm.equipment_id}
                      onChange={(e) => {
                        if (equipmentFieldErrors.equipment_id_code) setEquipmentFieldErrors((prev) => ({ ...prev, equipment_id_code: null }));
                        setEquipmentForm({ ...equipmentForm, equipment_id: e.target.value });
                      }}
                      onBlur={(e) => {
                        const err = validateField('equipment_id_code', e.target.value);
                        setEquipmentFieldErrors((prev) => ({ ...prev, equipment_id_code: err }));
                      }}
                      maxLength={100}
                    />
                    {equipmentFieldErrors.equipment_id_code && <p className="text-red-600 text-xs mt-1">{equipmentFieldErrors.equipment_id_code}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Equipment Name *
                      <InfoTooltip text="Descriptive name — e.g. 'Vernier Caliper — Workshop A'. Be specific enough to identify this individual instrument." />
                    </label>
                    <input
                      type="text"
                      className={`input ${equipmentFieldErrors.equipment_name ? 'border-red-500' : ''}`}
                      placeholder="e.g., Vernier Caliper — Workshop A"
                      value={equipmentForm.name}
                      onChange={(e) => {
                        if (equipmentFieldErrors.equipment_name) setEquipmentFieldErrors((prev) => ({ ...prev, equipment_name: null }));
                        setEquipmentForm({ ...equipmentForm, name: e.target.value });
                      }}
                      onBlur={(e) => {
                        const err = validateField('equipment_name', e.target.value);
                        setEquipmentFieldErrors((prev) => ({ ...prev, equipment_name: err }));
                      }}
                      maxLength={200}
                    />
                    {equipmentFieldErrors.equipment_name && <p className="text-red-600 text-xs mt-1">{equipmentFieldErrors.equipment_name}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                      <InfoTooltip text="What the equipment measures — e.g. 'measurement', 'pressure', 'temperature', 'weight'. Helps group equipment by category." />
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., measurement, pressure, temperature"
                      value={equipmentForm.type}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, type: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                      <InfoTooltip text="Where this equipment is kept — e.g. 'Workshop A', 'QC Lab', 'Goods Inward'. Auditors may ask to physically see the equipment." />
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., QC Lab / Workshop A"
                      value={equipmentForm.location}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, location: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Calibration Frequency
                    <InfoTooltip text="How often this equipment needs calibration — e.g. 'Annual', '6 months'. Check the manufacturer's recommendation or your calibration provider's advice." />
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Annual, 6 months, 2 years"
                    value={equipmentForm.calibration_frequency}
                    onChange={(e) => setEquipmentForm({ ...equipmentForm, calibration_frequency: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Calibration Date
                      <InfoTooltip text="When was this equipment last calibrated? You can update this field or add a full calibration record below." />
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={equipmentForm.last_calibration_date}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, last_calibration_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Next Calibration Due
                      <InfoTooltip text="When is this equipment next due for calibration? The system will flag it as Due Soon (30 days before) and Overdue (past this date)." />
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={equipmentForm.next_calibration_date}
                      onChange={(e) => setEquipmentForm({ ...equipmentForm, next_calibration_date: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => { setShowEquipmentModal(false); setEquipmentFieldErrors({}); }} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={savingEquipment} className="btn btn-primary">
                    {savingEquipment ? 'Saving...' : 'Register Equipment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Calibration Record Modal */}
      {showCalibrationModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => { setShowCalibrationModal(false); setCalibrationFieldErrors({}); setCertificateFile(null); }} />
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full relative z-50 shadow-2xl">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-2xl font-bold text-gray-900">Add Calibration Record</h2>
                <button onClick={() => { setShowCalibrationModal(false); setCalibrationFieldErrors({}); setCertificateFile(null); }} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-6">
                Equipment: <strong>{selectedEquipment?.name}</strong> ({selectedEquipment?.equipment_id})
              </p>

              <form onSubmit={handleCreateCalibration} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Calibration Date *
                      <InfoTooltip text="The date the calibration was actually performed — not the date you're entering this record." />
                    </label>
                    <input
                      type="date"
                      className={`input ${calibrationFieldErrors.calibration_date ? 'border-red-500' : ''}`}
                      value={calibrationForm.calibration_date}
                      onChange={(e) => {
                        if (calibrationFieldErrors.calibration_date) setCalibrationFieldErrors((prev) => ({ ...prev, calibration_date: null }));
                        setCalibrationForm({ ...calibrationForm, calibration_date: e.target.value });
                      }}
                      onBlur={(e) => {
                        const err = validateField('calibration_date', e.target.value);
                        setCalibrationFieldErrors((prev) => ({ ...prev, calibration_date: err }));
                      }}
                    />
                    {calibrationFieldErrors.calibration_date && <p className="text-red-600 text-xs mt-1">{calibrationFieldErrors.calibration_date}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Calibrated By *
                      <InfoTooltip text="Who performed the calibration? For external: include the company name and whether UKAS accredited. For internal: the calibrator's name and qualification." />
                    </label>
                    <input
                      type="text"
                      className={`input ${calibrationFieldErrors.calibrated_by ? 'border-red-500' : ''}`}
                      placeholder="e.g., UKAS Calibration Ltd / Internal QM — J. Smith"
                      value={calibrationForm.calibrated_by}
                      onChange={(e) => {
                        if (calibrationFieldErrors.calibrated_by) setCalibrationFieldErrors((prev) => ({ ...prev, calibrated_by: null }));
                        setCalibrationForm({ ...calibrationForm, calibrated_by: e.target.value });
                      }}
                      onBlur={(e) => {
                        const err = validateField('calibrated_by', e.target.value);
                        setCalibrationFieldErrors((prev) => ({ ...prev, calibrated_by: err }));
                      }}
                      maxLength={200}
                    />
                    {calibrationFieldErrors.calibrated_by && <p className="text-red-600 text-xs mt-1">{calibrationFieldErrors.calibrated_by}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Result
                      <InfoTooltip text="Pass = within specification and fit for use. Fail = out of specification — equipment must be quarantined and product made with it re-assessed. Conditional = in-spec with limitations." />
                    </label>
                    <select
                      className="input"
                      value={calibrationForm.result}
                      onChange={(e) => setCalibrationForm({ ...calibrationForm, result: e.target.value })}
                    >
                      <option value="pass">Pass — within specification</option>
                      <option value="fail">Fail — out of specification</option>
                      <option value="conditional">Conditional — in-spec with limitations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Certificate Number
                      <InfoTooltip text="The reference number from the calibration certificate issued by the calibration body. This helps you cross-reference records with physical certificates." />
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., CAL-2025-0042"
                      value={calibrationForm.certificate_number}
                      onChange={(e) => setCalibrationForm({ ...calibrationForm, certificate_number: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Next Calibration Due
                    <InfoTooltip text="When does this equipment need calibrating again? Typically calibration date + your frequency. The system will update the equipment status automatically." />
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={calibrationForm.next_calibration_date}
                    onChange={(e) => setCalibrationForm({ ...calibrationForm, next_calibration_date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    className="input"
                    rows="2"
                    placeholder="Any anomalies noted, limitations, or additional context..."
                    value={calibrationForm.notes}
                    onChange={(e) => setCalibrationForm({ ...calibrationForm, notes: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload Calibration Certificate (PDF)
                    <InfoTooltip text="Auditors will ask to see the actual certificate. Upload it here so it's permanently linked to this calibration record." />
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    onChange={(e) => setCertificateFile(e.target.files[0] || null)}
                  />
                  {certificateFile && (
                    <p className="text-xs text-gray-500 mt-1">{certificateFile.name} ({(certificateFile.size / 1024).toFixed(1)} KB)</p>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => { setShowCalibrationModal(false); setCalibrationFieldErrors({}); setCertificateFile(null); }} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={savingCalibration} className="btn btn-primary">
                    {savingCalibration ? 'Saving...' : 'Save Calibration Record'}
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

export default Calibration;
