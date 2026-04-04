import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import { getNonConformances, getActions, getAudits } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  ChartBarIcon,
  ExclamationCircleIcon,
  ClipboardDocumentCheckIcon,
  BoltIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280'];

function Section10Trends() {
  const { showError } = useToast();
  const [ncrs, setNcrs] = useState([]);
  const [actions, setActions] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ncrRes, actionsRes, auditsRes] = await Promise.all([
        getNonConformances(),
        getActions(),
        getAudits(),
      ]);
      setNcrs(Array.isArray(ncrRes.data) ? ncrRes.data : []);
      setActions(Array.isArray(actionsRes.data) ? actionsRes.data : []);
      setAudits(Array.isArray(auditsRes.data) ? auditsRes.data : []);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load trend data');
    } finally {
      setLoading(false);
    }
  };

  // Compute statistics
  const totalNCRs = ncrs.length;
  const openNCRs = ncrs.filter(
    (n) => n.status && n.status.toLowerCase() !== 'closed'
  ).length;
  const closedNCRs = ncrs.filter(
    (n) => n.status && n.status.toLowerCase() === 'closed'
  ).length;

  const totalActions = actions.length;
  const overdueActions = actions.filter((a) => {
    if (!a.due_date && !a.target_date) return false;
    const dueDate = new Date(a.due_date || a.target_date);
    const status = (a.status || '').toLowerCase();
    return dueDate < new Date() && status !== 'closed' && status !== 'completed';
  }).length;

  const totalAudits = audits.length;

  // NCR status distribution for pie chart
  const ncrStatusCounts = ncrs.reduce((acc, n) => {
    const status = n.status || 'Unknown';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
  const ncrStatusData = Object.entries(ncrStatusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Actions status distribution for bar chart
  const actionStatusCounts = actions.reduce((acc, a) => {
    const status = a.status || 'Unknown';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
  const actionStatusData = Object.entries(actionStatusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  if (loading) {
    return <div className="text-center py-12">Loading trend data...</div>;
  }

  const hasData = totalNCRs > 0 || totalActions > 0 || totalAudits > 0;

  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Improvement Trends"
      description="Analysis of trends and continuous improvement opportunities"
      isoClause="10.3"
      breadcrumbs={[
        { label: 'Section 10: Improvement', path: '/section-10' },
        { label: 'Trends' },
      ]}
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Continual Improvement Trends</h2>
          <p className="text-sm text-gray-600 mt-1">
            Overview of non-conformances, corrective actions, and audit performance
          </p>
        </div>
      </div>

      {!hasData ? (
        <div className="card text-center py-12 text-gray-500">
          <ChartBarIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No data available for trend analysis</p>
          <p className="text-sm mt-1">
            Record non-conformances, actions, and audits to see trends here
          </p>
        </div>
      ) : (
        <>
          {/* Summary Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="card text-center">
              <ExclamationCircleIcon className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{totalNCRs}</p>
              <p className="text-xs text-gray-500">Total NCRs</p>
            </div>
            <div className="card text-center">
              <ExclamationTriangleIcon className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{openNCRs}</p>
              <p className="text-xs text-gray-500">Open NCRs</p>
            </div>
            <div className="card text-center">
              <ExclamationCircleIcon className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{closedNCRs}</p>
              <p className="text-xs text-gray-500">Closed NCRs</p>
            </div>
            <div className="card text-center">
              <BoltIcon className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{totalActions}</p>
              <p className="text-xs text-gray-500">Total Actions</p>
            </div>
            <div className="card text-center">
              <BoltIcon className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{overdueActions}</p>
              <p className="text-xs text-gray-500">Overdue Actions</p>
            </div>
            <div className="card text-center">
              <ClipboardDocumentCheckIcon className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{totalAudits}</p>
              <p className="text-xs text-gray-500">Total Audits</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* NCR Status Pie Chart */}
            {ncrStatusData.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">NCR Status Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={ncrStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, value }) => `${name} (${value})`}
                      >
                        {ncrStatusData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Action Status Bar Chart */}
            {actionStatusData.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Corrective Action Status
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={actionStatusData}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Key Metrics Summary */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">Key Performance Indicators</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">NCR Closure Rate:</span>
                <span className="ml-2 text-gray-600">
                  {totalNCRs > 0
                    ? `${Math.round((closedNCRs / totalNCRs) * 100)}%`
                    : 'N/A'}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Action Overdue Rate:</span>
                <span className="ml-2 text-gray-600">
                  {totalActions > 0
                    ? `${Math.round((overdueActions / totalActions) * 100)}%`
                    : 'N/A'}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Open NCRs Requiring Attention:</span>
                <span className="ml-2 text-gray-600">{openNCRs}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </SectionContainer>
  );
}

export default Section10Trends;
