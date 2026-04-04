import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon, WrenchScrewdriverIcon, InformationCircleIcon, XMarkIcon,
  ChevronDownIcon, ChevronUpIcon, DocumentArrowDownIcon, CheckCircleIcon,
  ExclamationTriangleIcon, ClockIcon
} from '@heroicons/react/24/outline';
import { getEquipment, createEquipment, getCalibrations, createCalibration, downloadCalibrationCertificate } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section7_calibration_guide_v1';

const EMPTY_EQUIPMENT = {
  name: '',
  model_number: '',
  serial_number: '',
  location: '',
  department: '',
  calibration_interval_months: '12',
  notes: ''
};

const EMPTY_CALIBRATION = {
  calibration_date: '',
  next_calibration_date: '',
  calibrated_by: '',
  result: 'pass',
  notes: '',
  certificate_file: null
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
      label: 'What is Calibration?',
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>ISO 9001:2015 §7.1.5 requires you to ensure that monitoring and measuring equipment is <strong>suitable for its purpose</strong> and is <strong>maintained to ensure fitness</strong> for use.</p>
          <p>If your process uses equipment to verify product quality — scales, gauges, thermometers, pressure gauges, calipers — it must be calibrated and the records kept here.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
            {[
              { icon: '🔧', title: 'What to Register', desc: 'Any equipment used to verify, monitor, or measure product or process quality. If it\'s used to make a quality decision — it needs calibration records.' },
              { icon: '📋', title: 'What to Record', desc: 'Date calibrated, who did it, result (pass/fail), next due date, and ideally the calibration certificate as a PDF upload.' },
              { icon: '🔴', title: 'Status Tracking', desc: 'The system automatically flags equipment as Calibrated (green), Due Soon (amber, within 30 days), or Overdue (red) based on the next calibration date.' },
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
              { eq: 'pH Meters', note: 'Chemical process — calibrate with certified buffer solutions' },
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
          <p className="font-medium text-gray-800">What auditors look for in §7.1.5:</p>
          {[
            { q: '"Show me the calibration certificate for this gauge."', tip: 'Upload the PDF certificate from the calibration body against each calibration record. Auditors want the actual cert, not just a date.' },
            { q: '"Is this calibration traceable to national standards?"', tip: 'Your calibration provider should state traceability on the certificate (e.g., UKAS accredited). Note this in the calibrated_by field.' },
            { q: '"What happens when equipment is found out of calibration?"', tip: 'You should have a process for quarantining and reassessing product made with out-of-calibration equipment. Document this in your NCR system (Section 10).' },
            { q: '"Do you have any equipment that is overdue for calibration?"', tip: 'The overdue badge here is your early warning. Respond before the audit — don\'t let auditors find it first.' },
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

function getCalibrationStatus(equipment, calibrations) {
  if (!calibrations || calibrations.length === 0) return 'unrecorded';
  const latest = calibrations.sort((a, b) => new Date(b.calibration_date) - new Date(a.calibration_date))[0];
  if (!latest.next_calibration_date) return 'unrecorded';
  const next = new Date(latest.next_calibration_date);
  const today = new Date();
  const daysUntil = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
  if (daysUntil < 0) return 'overdue';
  if (daysUntil <= 30) return 'due-soon';
  return 'calibrated';
}

function StatusBadge({ status }) {
  const map = {
    calibrated: { label: 'Calibrated', icon: CheckCircleIcon, cls: 'bg-green-100 text-green-700' },
    'due-soon': { label: 'Due Soon', icon: ClockIcon, cls: 'bg-amber-100 text-amber-700' },
    overdue: { label: 'Overdue', icon: ExclamationTriangleIcon, cls: 'bg-red-100 text-red-700' },
    unrecorded: { label: 'No Record', icon: WrenchScrewdriverIcon, cls: 'bg-gray-100 text-gray-600' },
  };
  const { label, icon: Icon, cls } = map[status] || map.unrecorded;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <SectionContainer sectionNumber="7" sectionTitle="Calibration Register" description="Equipment calibration, maintenance, and monitoring records" isoClause="7.1.5">
      <div className="animate-pulse space-y-4">
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
        </div>
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    </SectionContainer>
  );
}

function Section7Calibration() {
  const { showSuccess, showError } = useToast();
  const [equipment, setEquipment] = useState([]);
  const [calibrationsMap, setCalibrationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [showEquipForm, setShowEquipForm] = useState(false);
  const [showCalibForm, setShowCalibForm] = useState(null); // equipment id
  const [equipForm, setEquipForm] = useState(EMPTY_EQUIPMENT);
  const [calibForm, setCalibForm] = useState(EMPTY_CALIBRATION);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const res = await getEquipment();
      const items = res.data || [];
      setEquipment(items);
      // Load calibrations for all equipment in parallel
      const calResults = await Promise.all(
        items.map(eq => getCalibrations(eq.id).then(r => ({ id: eq.id, data: r.data || [] })).catch(() => ({ id: eq.id, data: [] })))
      );
      const map = {};
      calResults.forEach(({ id, data }) => { map[id] = data; });
      setCalibrationsMap(map);
    } catch (error) {
      showError('Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleExpandEquipment = async (eqId) => {
    if (expandedId === eqId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(eqId);
    if (!calibrationsMap[eqId]) {
      try {
        const res = await getCalibrations(eqId);
        setCalibrationsMap(prev => ({ ...prev, [eqId]: res.data || [] }));
      } catch {
        setCalibrationsMap(prev => ({ ...prev, [eqId]: [] }));
      }
    }
  };

  const handleAddEquipment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createEquipment({
        ...equipForm,
        calibration_interval_months: parseInt(equipForm.calibration_interval_months) || 12
      });
      showSuccess('Equipment registered successfully');
      setEquipForm(EMPTY_EQUIPMENT);
      setShowEquipForm(false);
      await loadEquipment();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to add equipment');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCalibration = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('equipment_id', showCalibForm);
      fd.append('calibration_date', calibForm.calibration_date);
      if (calibForm.next_calibration_date) fd.append('next_calibration_date', calibForm.next_calibration_date);
      fd.append('calibrated_by', calibForm.calibrated_by);
      fd.append('result', calibForm.result);
      if (calibForm.notes) fd.append('notes', calibForm.notes);
      if (calibForm.certificate_file) fd.append('certificate', calibForm.certificate_file);

      await createCalibration(fd);
      showSuccess('Calibration record added');
      setCalibForm(EMPTY_CALIBRATION);
      setShowCalibForm(null);
      // Refresh calibrations for this equipment
      const res = await getCalibrations(showCalibForm);
      setCalibrationsMap(prev => ({ ...prev, [showCalibForm]: res.data || [] }));
      await loadEquipment();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save calibration record');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCert = async (calibrationId, filename) => {
    try {
      const res = await downloadCalibrationCertificate(calibrationId);
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'calibration-certificate.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      showError('Failed to download certificate');
    }
  };

  if (loading) return <LoadingSkeleton />;

  // Compute stats
  const allStatuses = equipment.map(eq => getCalibrationStatus(eq, calibrationsMap[eq.id] || []));
  const calibratedCount = allStatuses.filter(s => s === 'calibrated').length;
  const dueSoonCount = allStatuses.filter(s => s === 'due-soon').length;
  const overdueCount = allStatuses.filter(s => s === 'overdue').length;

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
        !showEquipForm && (
          <button onClick={() => setShowEquipForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Equipment
          </button>
        )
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

      {/* Add Equipment Form */}
      {showEquipForm && (
        <div className="card mb-6 border border-blue-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Register New Equipment</h2>
            <button onClick={() => setShowEquipForm(false)} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleAddEquipment} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Equipment Name *
                  <InfoTooltip text="Descriptive name — e.g. 'Vernier Caliper — Workshop' or 'Digital Scale — Goods In'. Be specific enough to identify it uniquely." />
                </label>
                <input required type="text" className="input" placeholder="e.g., Vernier Caliper — Workshop A" value={equipForm.name} onChange={e => setEquipForm({ ...equipForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model Number
                  <InfoTooltip text="Manufacturer model number. Useful when ordering calibration services or replacement parts." />
                </label>
                <input type="text" className="input" placeholder="e.g., Mitutoyo 530-312" value={equipForm.model_number} onChange={e => setEquipForm({ ...equipForm, model_number: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Serial Number
                  <InfoTooltip text="Unique serial number from the equipment. This links calibration certificates to a specific instrument." />
                </label>
                <input type="text" className="input" placeholder="e.g., SN-1234567" value={equipForm.serial_number} onChange={e => setEquipForm({ ...equipForm, serial_number: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                  <InfoTooltip text="Where is this equipment kept? E.g. 'Workshop A', 'QC Lab', 'Goods Inward'." />
                </label>
                <input type="text" className="input" placeholder="e.g., QC Lab / Workshop A" value={equipForm.location} onChange={e => setEquipForm({ ...equipForm, location: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input type="text" className="input" placeholder="e.g., Production / Quality Control" value={equipForm.department} onChange={e => setEquipForm({ ...equipForm, department: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Calibration Interval (months)
                  <InfoTooltip text="How often does this equipment need calibration? Typically 6–12 months. Check manufacturer recommendations or your calibration provider's advice." />
                </label>
                <input type="number" min="1" max="120" className="input" placeholder="12" value={equipForm.calibration_interval_months} onChange={e => setEquipForm({ ...equipForm, calibration_interval_months: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea rows="2" className="input" placeholder="Any notes about this equipment — purpose, range, accuracy class..." value={equipForm.notes} onChange={e => setEquipForm({ ...equipForm, notes: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Register Equipment'}</button>
              <button type="button" onClick={() => setShowEquipForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Equipment list */}
      {equipment.length === 0 ? (
        <div className="card text-center py-16">
          <WrenchScrewdriverIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Equipment Registered</h3>
          <p className="text-gray-500 mb-2 text-sm max-w-sm mx-auto">
            Register all measuring and monitoring equipment used to verify product quality — scales, gauges, calipers, thermometers, pressure gauges.
          </p>
          <button onClick={() => setShowEquipForm(true)} className="btn btn-primary inline-flex items-center mt-4">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Equipment Item
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {equipment.map(eq => {
            const cals = calibrationsMap[eq.id] || [];
            const status = getCalibrationStatus(eq, cals);
            const latest = cals.length > 0 ? cals.sort((a, b) => new Date(b.calibration_date) - new Date(a.calibration_date))[0] : null;
            const isExpanded = expandedId === eq.id;

            return (
              <div key={eq.id} className={`card border-l-4 ${status === 'overdue' ? 'border-red-400' : status === 'due-soon' ? 'border-amber-400' : status === 'calibrated' ? 'border-green-400' : 'border-gray-300'}`}>
                {/* Equipment row */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{eq.name}</h3>
                      <StatusBadge status={status} />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1">
                      {eq.model_number && <span className="text-xs text-gray-500">Model: {eq.model_number}</span>}
                      {eq.serial_number && <span className="text-xs text-gray-500">S/N: {eq.serial_number}</span>}
                      {eq.location && <span className="text-xs text-gray-500">📍 {eq.location}</span>}
                      {eq.calibration_interval_months && <span className="text-xs text-gray-500">Interval: {eq.calibration_interval_months}mo</span>}
                    </div>
                    {latest && (
                      <p className="text-xs text-gray-500 mt-1">
                        Last calibrated: {new Date(latest.calibration_date).toLocaleDateString()} by {latest.calibrated_by}
                        {latest.next_calibration_date && ` · Next due: ${new Date(latest.next_calibration_date).toLocaleDateString()}`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => { setShowCalibForm(eq.id); setExpandedId(eq.id); }}
                      className="btn btn-secondary text-xs py-1 px-3"
                    >
                      <PlusIcon className="w-3 h-3 mr-1" />
                      Add Record
                    </button>
                    <button
                      onClick={() => handleExpandEquipment(eq.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {isExpanded ? <ChevronUpIcon className="w-5 h-5" /> : <ChevronDownIcon className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Add Calibration Record form */}
                {showCalibForm === eq.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-semibold text-gray-800 mb-3 text-sm">Add Calibration Record for: {eq.name}</h4>
                    <form onSubmit={handleAddCalibration} className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Date Calibrated *
                            <InfoTooltip text="The date the calibration was actually performed." />
                          </label>
                          <input required type="date" className="input" value={calibForm.calibration_date} onChange={e => setCalibForm({ ...calibForm, calibration_date: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Next Calibration Due
                            <InfoTooltip text="When does this equipment need to be calibrated again? Usually today + interval. The system will flag it when approaching." />
                          </label>
                          <input type="date" className="input" value={calibForm.next_calibration_date} onChange={e => setCalibForm({ ...calibForm, next_calibration_date: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Calibrated By *
                            <InfoTooltip text="Who performed the calibration? For external calibration, include the company name and whether they are UKAS accredited." />
                          </label>
                          <input required type="text" className="input" placeholder="e.g., UKAS Calibration Lab Ltd / Internal QM" value={calibForm.calibrated_by} onChange={e => setCalibForm({ ...calibForm, calibrated_by: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Result *
                            <InfoTooltip text="Pass = within specification. Fail = out of specification (equipment must be quarantined). Conditional = in-spec with limitations noted." />
                          </label>
                          <select required className="input" value={calibForm.result} onChange={e => setCalibForm({ ...calibForm, result: e.target.value })}>
                            <option value="pass">Pass — within specification</option>
                            <option value="fail">Fail — out of specification</option>
                            <option value="conditional">Conditional — in-spec with limitations</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Upload Certificate (PDF)
                          <InfoTooltip text="Upload the calibration certificate from the calibration body. Auditors will ask to see this." />
                        </label>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="input text-xs"
                          onChange={e => setCalibForm({ ...calibForm, certificate_file: e.target.files[0] || null })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                        <textarea rows="2" className="input text-xs" placeholder="Certificate reference, any anomalies, comments..." value={calibForm.notes} onChange={e => setCalibForm({ ...calibForm, notes: e.target.value })} />
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="btn btn-primary text-sm py-1.5" disabled={saving}>{saving ? 'Saving...' : 'Save Calibration Record'}</button>
                        <button type="button" onClick={() => setShowCalibForm(null)} className="btn btn-secondary text-sm py-1.5">Cancel</button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Calibration history */}
                {isExpanded && cals.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Calibration History</h4>
                    <div className="space-y-2">
                      {cals.sort((a, b) => new Date(b.calibration_date) - new Date(a.calibration_date)).map((cal, idx) => (
                        <div key={cal.id || idx} className="flex items-start justify-between gap-3 bg-gray-50 rounded-lg p-3 text-sm">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-gray-800">{new Date(cal.calibration_date).toLocaleDateString()}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${cal.result === 'pass' ? 'bg-green-100 text-green-700' : cal.result === 'fail' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'} capitalize`}>{cal.result}</span>
                              {idx === 0 && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Latest</span>}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">By: {cal.calibrated_by} {cal.next_calibration_date && `· Next due: ${new Date(cal.next_calibration_date).toLocaleDateString()}`}</p>
                            {cal.notes && <p className="text-xs text-gray-400 mt-0.5 italic">{cal.notes}</p>}
                          </div>
                          {cal.has_certificate && (
                            <button
                              onClick={() => handleDownloadCert(cal.id, `calibration-cert-${eq.serial_number || eq.name}-${cal.calibration_date}.pdf`)}
                              className="text-blue-600 hover:text-blue-800 shrink-0"
                              title="Download certificate"
                            >
                              <DocumentArrowDownIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {isExpanded && cals.length === 0 && showCalibForm !== eq.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                    <p className="text-xs text-gray-500">No calibration records yet. Click "Add Record" to log the first calibration.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-1">ISO 9001:2015 §7.1.5 — Monitoring & Measuring Resources</h3>
        <p className="text-sm text-gray-700">
          Equipment used to verify conformity of products and services must be calibrated against measurement standards traceable to national or international standards, and protected from damage or deterioration. Records must be retained as documented information.
        </p>
      </div>
    </SectionContainer>
  );
}

export default Section7Calibration;
