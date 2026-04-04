import React, { useState, useEffect } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import SectionContainer from '../../components/SectionContainer';
import { BuildingOfficeIcon, UserGroupIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { getStaffRegister } from '../../services/api';
import { Link } from 'react-router-dom';
import { useToast } from '../../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section5_orgchart_guide_v1';

function OrgChartTip() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show tips
      </button>
    </div>
  );
  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">About this Chart — FC-5A</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { icon: '🔄', title: 'Auto-generated', desc: 'This chart is built automatically from your Staff Register. Edit staff or their "Reports To" field to update it.' },
          { icon: '🏗️', title: 'Build the hierarchy', desc: 'Set the "Reports To" field for each employee in the Staff Register. Leave the MD/CEO with no manager.' },
          { icon: '📋', title: 'ISO evidence', desc: 'Clause 5.3 requires you to define reporting structure. This chart, saved as FC-5A, satisfies that requirement.' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-lg p-3 border border-blue-100">
            <p className="text-lg mb-1">{item.icon}</p>
            <p className="font-semibold text-xs text-gray-800 mb-1">{item.title}</p>
            <p className="text-xs text-gray-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-6 w-40 bg-gray-200 rounded" />
      <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl border border-slate-200 p-10 flex justify-center">
        <div className="space-y-4 flex flex-col items-center">
          <div className="h-28 w-52 bg-gray-200 rounded-2xl" />
          <div className="flex gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-28 w-52 bg-gray-200 rounded-2xl" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

const LEVEL_STYLES = [
  { ring: 'ring-blue-500',   avatar: 'bg-blue-600',   badge: 'bg-blue-50 text-blue-700 ring-blue-200',   label: 'Top Management' },
  { ring: 'ring-violet-500', avatar: 'bg-violet-600', badge: 'bg-violet-50 text-violet-700 ring-violet-200', label: 'Senior Management' },
  { ring: 'ring-emerald-500',avatar: 'bg-emerald-600',badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', label: 'Middle Management' },
  { ring: 'ring-orange-500', avatar: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 ring-orange-200', label: 'Supervisor' },
  { ring: 'ring-slate-400',  avatar: 'bg-slate-500',  badge: 'bg-slate-50 text-slate-700 ring-slate-200',  label: 'Staff' },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
}

function EmployeeCard({ employee, level }) {
  const style = LEVEL_STYLES[Math.min(level, LEVEL_STYLES.length - 1)];
  const initials = getInitials(employee.employee_name);
  const reportCount = employee.directReports?.length ?? 0;

  return (
    <div
      className={`
        inline-flex flex-col items-center w-52 bg-white rounded-2xl shadow-md
        ring-2 ${style.ring} hover:shadow-xl hover:-translate-y-0.5
        transition-all duration-200 overflow-hidden select-none
      `}
    >
      {/* Avatar strip */}
      <div className={`w-full flex justify-center pt-5 pb-3 ${style.avatar.replace('bg-', 'bg-').split(' ')[0]}`}
        style={{ background: 'transparent' }}>
        <div className={`w-12 h-12 rounded-full ${style.avatar} flex items-center justify-center text-white text-base font-bold shadow-sm ring-4 ring-white`}>
          {initials}
        </div>
      </div>

      {/* Info */}
      <div className="px-4 pb-4 text-center w-full">
        <p className="text-sm font-bold text-gray-900 leading-snug mt-1 truncate">
          {employee.employee_name}
        </p>
        <p className="text-xs text-gray-500 mt-0.5 leading-snug line-clamp-2">
          {employee.position}
        </p>

        {reportCount > 0 && (
          <span className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ${style.badge}`}>
            {reportCount} report{reportCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}

function OrgNode({ employee, level }) {
  if (!employee.directReports || employee.directReports.length === 0) {
    return (
      <TreeNode label={<div className="flex justify-center py-2"><EmployeeCard employee={employee} level={level} /></div>} />
    );
  }

  return (
    <TreeNode label={<div className="flex justify-center py-2"><EmployeeCard employee={employee} level={level} /></div>}>
      {employee.directReports.map(report => (
        <OrgNode key={report.id} employee={report} level={level + 1} />
      ))}
    </TreeNode>
  );
}

function Section5OrgChart() {
  const { showError } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const staffRes = await getStaffRegister();
      setStaff(staffRes.data || []);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load staff register');
    } finally {
      setLoading(false);
    }
  };

  const buildOrgTree = () => {
    const map = {};
    const roots = [];

    staff.forEach(emp => { map[emp.id] = { ...emp, directReports: [] }; });

    staff.forEach(emp => {
      if (emp.reports_to_staff_id && map[emp.reports_to_staff_id]) {
        map[emp.reports_to_staff_id].directReports.push(map[emp.id]);
      } else {
        roots.push(map[emp.id]);
      }
    });

    const sortNode = (node) => {
      node.directReports.sort((a, b) => (a.position || '').localeCompare(b.position || ''));
      node.directReports.forEach(sortNode);
    };

    roots.sort((a, b) => {
      const isTopA = /managing director|ceo|president/i.test(a.position || '');
      const isTopB = /managing director|ceo|president/i.test(b.position || '');
      if (isTopA && !isTopB) return -1;
      if (!isTopA && isTopB) return 1;
      return (a.position || '').localeCompare(b.position || '');
    });
    roots.forEach(sortNode);

    return roots;
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="5" sectionTitle="Organisation Chart — FC-5A" description="Organizational structure automatically generated from Staff Register" isoClause="5.3">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const orgTree = buildOrgTree();
  const totalEmployees = staff.length;
  const topLevel = orgTree.length;
  const allTopLevel = topLevel === totalEmployees && totalEmployees > 1;

  return (
    <SectionContainer
      sectionNumber="5"
      sectionTitle="Organisation Chart - FC-5A"
      description="Organizational structure automatically generated from Staff Register"
      isoClause="5.3"
      breadcrumbs={[
        { label: 'Section 5: Leadership', path: '/section-5' },
        { label: 'Organisation Chart' }
      ]}
    >
      <OrgChartTip />

      {staff.length === 0 ? (
        <div className="card text-center py-16">
          <BuildingOfficeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Organisation Structure Yet</h3>
          <p className="text-gray-500 mb-6 text-sm max-w-sm mx-auto">
            The chart is auto-generated from your Staff Register. Add employees and define reporting relationships to build the hierarchy.
          </p>
          <Link to="/section-5/staff" className="btn btn-primary inline-flex items-center">
            <UserGroupIcon className="w-5 h-5 mr-2" />
            Go to Staff Register
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Warning banner */}
          {allTopLevel && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm">
              <svg className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-semibold text-amber-800">No reporting hierarchy defined</p>
                <p className="text-amber-700 mt-0.5">
                  All {totalEmployees} employees are at top level. <Link to="/section-5/staff" className="underline font-medium">Edit employees</Link> and set "Reports To" to build the hierarchy.
                </p>
              </div>
            </div>
          )}

          {/* Stats row */}
          <div className="flex items-center gap-6 px-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900">{totalEmployees}</span>
              <span className="text-sm text-gray-500">employees</span>
            </div>
            <div className="w-px h-6 bg-gray-200" />
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900">{topLevel}</span>
              <span className="text-sm text-gray-500">top-level position{topLevel !== 1 ? 's' : ''}</span>
            </div>
            <div className="ml-auto">
              <Link to="/section-5/staff" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                Manage employees →
              </Link>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl border border-slate-200 overflow-x-auto">
            <div className="p-10 min-w-max">
              {orgTree.length === 1 ? (
                /* Single root — render as full Tree */
                <Tree
                  lineWidth="2px"
                  lineColor="#cbd5e1"
                  lineBorderRadius="8px"
                  label={<div className="flex justify-center py-2"><EmployeeCard employee={orgTree[0]} level={0} /></div>}
                >
                  {orgTree[0].directReports.map(report => (
                    <OrgNode key={report.id} employee={report} level={1} />
                  ))}
                </Tree>
              ) : (
                /* Multiple roots — create virtual root */
                <Tree
                  lineWidth="2px"
                  lineColor="#cbd5e1"
                  lineBorderRadius="8px"
                  label={
                    <div className="flex justify-center py-2">
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-full shadow-md">
                        <BuildingOfficeIcon className="w-4 h-4" />
                        Organisation
                      </div>
                    </div>
                  }
                >
                  {orgTree.map(emp => (
                    <OrgNode key={emp.id} employee={emp} level={0} />
                  ))}
                </Tree>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3">
            {LEVEL_STYLES.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${s.avatar}`} />
                <span className="text-xs text-gray-600">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-1">FC-5A — Company Organisation Chart</h3>
        <p className="text-sm text-gray-700">
          Auto-generated from the Staff Register (DOC-5B). Reflects reporting relationships and authorities as required by ISO 9001:2015 §5.3. Updates automatically when staff changes are made.
        </p>
      </div>
    </SectionContainer>
  );
}

export default Section5OrgChart;
