import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PlusIcon,
  UserIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon,
  UsersIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';
import { getStaffRegister, createStaffMember, updateStaffMember, deleteStaffMember } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section5_staff_guide_v1';

function InfoTooltip({ text }) {
  return (
    <span className="relative inline-flex items-center group/tip ml-1">
      <span className="cursor-help text-xs text-gray-400 bg-gray-100 hover:bg-blue-100 hover:text-blue-600 rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none transition-colors">?</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 rounded-lg bg-gray-900 text-white text-xs px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-xl whitespace-normal">
        {text}
      </span>
    </span>
  );
}

function FormSection({ icon: Icon, title, hint, children }) {
  return (
    <div className="space-y-3">
      <div className="border-b border-gray-200 pb-2 flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        <div>
          <h3 className="font-semibold text-gray-700 text-sm">{title}</h3>
          {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-lg" />)}
      </div>
      {[1, 2, 3].map(i => <div key={i} className="h-28 bg-gray-200 rounded-lg" />)}
    </div>
  );
}

function getInitials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);

  const dismiss = () => {
    localStorage.setItem(GUIDE_KEY, 'dismissed');
    setOpen(false);
  };

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  const tabs = [
    {
      label: 'Why a Staff Register?',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700">
            ISO 9001:2015 Clause 5.3 requires that <strong>roles, responsibilities and authorities</strong> are assigned, communicated, and understood. The Staff Register (DOC-5B) is your primary evidence for this.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 border border-blue-100 text-center">
              <p className="text-2xl mb-1">🏗️</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Defines who does what</p>
              <p className="text-xs text-gray-500">Every person's QMS responsibilities are documented, preventing gaps and confusion.</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100 text-center">
              <p className="text-2xl mb-1">📊</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Builds the Org Chart</p>
              <p className="text-xs text-gray-500">The "Reports To" field automatically generates the Organisation Chart (FC-5A).</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-100 text-center">
              <p className="text-2xl mb-1">📋</p>
              <p className="font-semibold text-xs text-gray-800 mb-1">Auditor evidence</p>
              <p className="text-xs text-gray-500">Auditors check that staff know their QMS responsibilities. This register is your proof.</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">Add all employees, including part-time and contracted staff who have QMS responsibilities.</p>
        </div>
      )
    },
    {
      label: 'What to Include',
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-700 mb-2">Tips for filling each field:</p>
          <div className="space-y-2">
            {[
              { field: 'Position / Job Title', tip: 'Use the formal job title. Multiple people can share a title (e.g. "Production Operator"). Be consistent — this appears in the Org Chart.' },
              { field: 'Reports To', tip: 'This field builds your hierarchy. Set the Managing Director to "No direct manager". Everyone else should report to someone. Even if flat, at least have staff report to the MD.' },
              { field: 'Duties Description', tip: 'A brief 2–3 sentence summary of daily tasks. Keep it high-level: "Responsible for the day-to-day management of the production team, ensuring work orders are completed to specification and on time."' },
              { field: 'Responsibilities (QMS)', tip: 'This is the ISO-critical field. List their specific QMS responsibilities: "Completing inspection records REC-001 for each production run", "Raising NCRs when product defects are found", "Maintaining calibration schedule for CMM equipment."' },
              { field: 'Leadership Responsibilities', tip: 'Only for MD/Directors/Senior Management. Include ISO 5.1 commitments: demonstrating QMS commitment, ensuring customer focus, promoting continual improvement. Leave blank for operational staff.' },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-800 mb-1">{item.field}</p>
                <p className="text-xs text-gray-500">{item.tip}</p>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      label: 'Example Entries',
      content: (
        <div className="space-y-3">
          <div className="space-y-3">
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">JB</div>
                <div>
                  <p className="text-xs font-bold text-gray-900">Jane Brown</p>
                  <p className="text-xs text-gray-500">Managing Director · No direct manager</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mb-1"><span className="font-medium">Duties:</span> Overall management and strategic direction of the business.</p>
              <p className="text-xs text-gray-600 mb-1"><span className="font-medium">QMS responsibilities:</span> Chairing management reviews, approving quality objectives, ensuring QMS resources, reviewing customer satisfaction data.</p>
              <p className="text-xs text-blue-700"><span className="font-medium">Leadership:</span> Accountable for QMS effectiveness and improvement. Promotes customer focus throughout the organisation.</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold">MS</div>
                <div>
                  <p className="text-xs font-bold text-gray-900">Mark Smith</p>
                  <p className="text-xs text-gray-500">Quality Manager · Reports to: Jane Brown</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mb-1"><span className="font-medium">Duties:</span> Managing the QMS, conducting internal audits, managing NCRs and CAPAs.</p>
              <p className="text-xs text-gray-600"><span className="font-medium">QMS responsibilities:</span> Maintaining ISO 9001:2015 certification, scheduling and conducting internal audits, managing the NCR/CAPA process, reporting QMS performance to MD, managing calibration programme.</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900">Getting Started — Staff Register (DOC-5B)</span>
        </div>
        <button onClick={dismiss} className="text-gray-400 hover:text-gray-600" title="Dismiss guide">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setTab(i)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === i ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

function Section5Staff() {
  const { showSuccess, showError } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    employee_name: '',
    position: '',
    reports_to_staff_id: '',
    start_date: '',
    end_date: '',
    duties_description: '',
    responsibilities: '',
    leadership_responsibilities: ''
  });

  useEffect(() => { loadStaffRegister(); }, []);

  const loadStaffRegister = async () => {
    try {
      const staffRes = await getStaffRegister();
      setStaff(staffRes.data || []);
    } catch (error) {
      showError('Failed to load staff register');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ employee_name: '', position: '', reports_to_staff_id: '', start_date: '', end_date: '', duties_description: '', responsibilities: '', leadership_responsibilities: '' });
    setEditingId(null);
    setShowForm(false);
    setFieldErrors({});
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('employee_name', formData.employee_name);
    if (e1) errors.employee_name = e1;
    const e2 = validateField('employee_position', formData.position);
    if (e2) errors.employee_position = e2;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors(prev => ({ ...prev, [fieldKey]: error }));
  };

  const handleEdit = (member) => {
    setFormData({
      employee_name: member.employee_name,
      position: member.position,
      reports_to_staff_id: member.reports_to_staff_id || '',
      start_date: member.start_date || '',
      end_date: member.end_date || '',
      duties_description: member.duties_description || '',
      responsibilities: member.responsibilities || '',
      leadership_responsibilities: member.leadership_responsibilities || ''
    });
    setEditingId(member.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => setDeleteConfirm(id);

  const handleConfirmDelete = async () => {
    const id = deleteConfirm;
    setDeleteConfirm(null);
    try {
      await deleteStaffMember(id);
      showSuccess('Staff member deleted');
      await loadStaffRegister();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete staff member'));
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
    const submitData = { ...formData, reports_to_staff_id: formData.reports_to_staff_id ? parseInt(formData.reports_to_staff_id) : null };
    try {
      if (editingId) {
        await updateStaffMember(editingId, submitData);
        showSuccess('Staff member updated successfully');
      } else {
        await createStaffMember(submitData);
        showSuccess('Staff member added successfully');
      }
      await loadStaffRegister();
      resetForm();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save staff member'));
    } finally {
      setSaving(false);
    }
  };

  const isActive = (member) => !member.end_date || new Date(member.end_date) >= new Date();

  if (loading) {
    return (
      <SectionContainer sectionNumber="5" sectionTitle="Staff Register — DOC-5B" description="Employee records, roles, responsibilities, and authorities" isoClause="5.3">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const activeStaff = staff.filter(isActive);
  const leadershipStaff = staff.filter(m => m.leadership_responsibilities);

  return (
    <SectionContainer
      sectionNumber="5"
      sectionTitle="Staff Register — DOC-5B"
      description="Employee records, roles, responsibilities, and authorities"
      isoClause="5.3"
      breadcrumbs={[
        { label: 'Section 5: Leadership', path: '/section-5' },
        { label: 'Staff Register' }
      ]}
      actions={
        !showForm && (
          <button onClick={() => { resetForm(); setShowForm(true); }} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Employee
          </button>
        )
      }
    >
      <GettingStartedGuide />

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card bg-blue-50 border-t-4 border-blue-500 text-center py-3">
          <div className="text-2xl font-bold text-blue-600">{staff.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total Staff</div>
        </div>
        <div className="card bg-green-50 border-t-4 border-green-500 text-center py-3">
          <div className="text-2xl font-bold text-green-600">{activeStaff.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Active</div>
        </div>
        <div className="card bg-purple-50 border-t-4 border-purple-500 text-center py-3">
          <div className="text-2xl font-bold text-purple-600">{leadershipStaff.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Leadership Roles</div>
        </div>
      </div>

      {showForm && (
        <div className="card mb-6 bg-gray-50 border border-gray-200">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-base font-bold">{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <FormSection icon={UsersIcon} title="Identity & Position" hint="Who is this person and what is their role?">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                      <InfoTooltip text="Enter the employee's full name as it should appear on official documents and the org chart." />
                    </label>
                    <input
                      required
                      type="text"
                      className={`input ${fieldErrors.employee_name ? 'border-red-500' : ''}`}
                      placeholder="e.g. Jane Brown"
                      minLength={2}
                      maxLength={200}
                      value={formData.employee_name}
                      onChange={(e) => {
                        if (fieldErrors.employee_name) setFieldErrors(prev => ({ ...prev, employee_name: null }));
                        setFormData({ ...formData, employee_name: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('employee_name', e.target.value)}
                    />
                    {fieldErrors.employee_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.employee_name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Job Title *
                      <InfoTooltip text="Use the formal job title. This appears in the Organisation Chart. Multiple employees can share the same title (e.g. Production Operator)." />
                    </label>
                    <input
                      required
                      type="text"
                      className={`input ${fieldErrors.employee_position ? 'border-red-500' : ''}`}
                      placeholder="e.g. Managing Director, Quality Manager, Production Operator"
                      maxLength={200}
                      value={formData.position}
                      onChange={(e) => {
                        if (fieldErrors.employee_position) setFieldErrors(prev => ({ ...prev, employee_position: null }));
                        setFormData({ ...formData, position: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('employee_position', e.target.value)}
                    />
                    {fieldErrors.employee_position && <p className="text-red-600 text-xs mt-1">{fieldErrors.employee_position}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reports To
                      <InfoTooltip text="Select their direct manager. This builds the Organisation Chart automatically. Leave blank for the top-level person (Managing Director / CEO). Everyone else should have a manager." />
                    </label>
                    <select
                      className="input"
                      value={formData.reports_to_staff_id}
                      onChange={(e) => setFormData({ ...formData, reports_to_staff_id: e.target.value })}
                    >
                      <option value="">— No direct manager (top level, e.g. MD/CEO) —</option>
                      {staff.filter(s => s.id !== editingId).map(s => (
                        <option key={s.id} value={s.id}>{s.employee_name} — {s.position}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400 mt-1">Setting this field builds the hierarchy in the Organisation Chart</p>
                  </div>
                </div>
              </FormSection>

              <FormSection icon={CalendarIcon} title="Employment Dates" hint="For record-keeping and when generating historical reports.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                      <InfoTooltip text="When did this person start with the company? Used to calculate length of service and for audit trail purposes." />
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                      <InfoTooltip text="Only fill this if the employee has left. Leave blank for current employees. This marks them as former staff in the register." />
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                    {formData.end_date && (
                      <p className="text-xs text-amber-600 mt-1">This employee will be marked as a former employee</p>
                    )}
                  </div>
                </div>
              </FormSection>

              <FormSection icon={BriefcaseIcon} title="Roles & Responsibilities" hint="This is the ISO-critical section — be specific about QMS duties.">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Brief Description of Duties
                      <InfoTooltip text="A 2–3 sentence overview of what this person does day-to-day. Keep it high-level — detail goes in the Responsibilities field." />
                    </label>
                    <textarea
                      rows="3"
                      className="input"
                      placeholder="e.g. Responsible for the day-to-day management of the production team, ensuring work orders are completed to specification and on time. Coordinates with the Quality Manager on non-conformances and production issues."
                      maxLength={2000}
                      value={formData.duties_description}
                      onChange={(e) => setFormData({ ...formData, duties_description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      QMS Responsibilities
                      <InfoTooltip text="List their specific Quality Management System responsibilities. ISO auditors look here. Include: which records they complete, what they're authorised to sign off, which processes they own. One per line is clearest." />
                    </label>
                    <textarea
                      rows="5"
                      className="input"
                      placeholder="e.g. Completing inspection records (REC-001, REC-003) for each production run&#10;e.g. Raising non-conformance reports when product defects are identified&#10;e.g. Authorised to release finished goods after final inspection&#10;e.g. Maintaining the equipment calibration schedule&#10;e.g. Participating in internal audits as an auditee"
                      maxLength={2000}
                      value={formData.responsibilities}
                      onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                    />
                    <p className="text-xs text-gray-400 mt-1">Enter one responsibility per line for clarity</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leadership Responsibilities
                      <span className="ml-1 text-xs text-gray-400 font-normal">(Senior management only)</span>
                      <InfoTooltip text="Only complete this for Managing Director, Directors, or Senior Managers. Include ISO 5.1 requirements: demonstrating QMS commitment, ensuring customer focus, promoting continual improvement. Leave blank for operational staff." />
                    </label>
                    <textarea
                      rows="3"
                      className="input"
                      placeholder="e.g. Accountable for the effectiveness of the QMS and approving all quality objectives&#10;e.g. Chairs quarterly management review meetings and monitors KPI performance&#10;e.g. Ensures customer focus is maintained and satisfaction data is reviewed monthly&#10;e.g. Promotes continual improvement culture throughout the organisation"
                      maxLength={2000}
                      value={formData.leadership_responsibilities}
                      onChange={(e) => setFormData({ ...formData, leadership_responsibilities: e.target.value })}
                    />
                    <p className="text-xs text-gray-400 mt-1">Leave blank for non-management staff</p>
                  </div>
                </div>
              </FormSection>
            </div>

            <div className="flex gap-2 mt-6 pt-4 border-t border-gray-200">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Employee' : 'Add Employee'}
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {staff.length === 0 ? (
        <div className="empty-state">
          <UserIcon className="empty-state-icon" />
          <h3 className="empty-state-title">No employees added yet</h3>
          <p className="empty-state-text">
            Start with your Managing Director, then add your senior management team, then operational staff. The Organisation Chart builds automatically from the "Reports To" field.
          </p>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="btn btn-primary mt-4">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add First Employee
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {staff.map((member) => {
            const active = isActive(member);
            const initials = getInitials(member.employee_name);
            const reportsToMember = member.reports_to_staff_id ? staff.find(s => s.id === member.reports_to_staff_id) : null;

            return (
              <div key={member.id} className={`card transition-shadow hover:shadow-md ${!active ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-bold ${member.leadership_responsibilities ? 'bg-blue-600' : 'bg-gray-500'}`}>
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* Header */}
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900">{member.employee_name}</h3>
                        <span className="badge badge-blue text-xs">{member.position}</span>
                        {member.leadership_responsibilities && (
                          <span className="badge badge-purple text-xs">Leadership</span>
                        )}
                        {!active && <span className="badge badge-gray text-xs">Former employee</span>}
                      </div>

                      {/* Meta info */}
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                        {reportsToMember ? (
                          <span>Reports to: <span className="font-medium text-gray-700">{reportsToMember.employee_name}</span> ({reportsToMember.position})</span>
                        ) : (
                          <span className="text-blue-600 font-medium">Top-level position</span>
                        )}
                        {member.start_date && (
                          <span>Started: {new Date(member.start_date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short' })}</span>
                        )}
                        {member.end_date && (
                          <span>Left: {new Date(member.end_date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short' })}</span>
                        )}
                      </div>

                      {/* Content sections */}
                      <div className="space-y-2">
                        {member.duties_description && (
                          <div>
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Duties</span>
                            <p className="text-sm text-gray-700 mt-0.5">{member.duties_description}</p>
                          </div>
                        )}
                        {member.responsibilities && (
                          <div>
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">QMS Responsibilities</span>
                            <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{member.responsibilities}</p>
                          </div>
                        )}
                        {member.leadership_responsibilities && (
                          <div className="bg-blue-50 rounded-lg p-3 border border-blue-100 mt-2">
                            <span className="text-xs font-semibold text-blue-800 uppercase tracking-wide">Leadership Responsibilities (ISO 5.1)</span>
                            <p className="text-sm text-blue-700 mt-0.5 whitespace-pre-line">{member.leadership_responsibilities}</p>
                          </div>
                        )}

                        {/* Empty state nudge */}
                        {!member.duties_description && !member.responsibilities && (
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-gray-400 italic">No responsibilities documented yet.</p>
                            <button onClick={() => handleEdit(member)} className="text-xs text-blue-600 hover:underline">Add details →</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50" title="Edit">
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(member.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50" title="Delete">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {staff.length > 0 && (
        <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
          <p className="text-xs font-semibold text-blue-900 mb-1">DOC-5B — Staff Register · ISO 9001:2015 Clause 5.3</p>
          <p className="text-xs text-blue-700">
            This register documents roles and responsibilities as required by Clause 5.3. The Organisation Chart (FC-5A) is auto-generated from this data. Remember to add Leadership Responsibilities for the MD and any senior management.
          </p>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="font-semibold text-gray-900">Delete Employee</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">Are you sure you want to delete this employee record? This will also remove them from the Organisation Chart. This cannot be undone.</p>
              <p className="text-xs text-amber-600 mt-2">If they have left the company, consider setting an End Date instead to keep the record.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleConfirmDelete} className="btn btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section5Staff;
