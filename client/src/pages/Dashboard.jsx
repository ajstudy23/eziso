import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDashboardStats, getRecentOrders, getDashboardAlerts } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  ClipboardDocumentListIcon,
  WrenchScrewdriverIcon,
  AcademicCapIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  ClipboardDocumentCheckIcon,
  BellAlertIcon,
} from '@heroicons/react/24/outline';

// Safe static color maps — never use dynamic template strings with Tailwind
const STAT_STYLES = {
  blue:   { ring: 'ring-blue-100',   bg: 'bg-blue-50',   icon: 'text-blue-600',   num: 'text-blue-700'   },
  red:    { ring: 'ring-red-100',    bg: 'bg-red-50',    icon: 'text-red-600',    num: 'text-red-700'    },
  amber:  { ring: 'ring-amber-100',  bg: 'bg-amber-50',  icon: 'text-amber-600',  num: 'text-amber-700'  },
  green:  { ring: 'ring-green-100',  bg: 'bg-green-50',  icon: 'text-green-600',  num: 'text-green-700'  },
  purple: { ring: 'ring-purple-100', bg: 'bg-purple-50', icon: 'text-purple-600', num: 'text-purple-700' },
};

const ORDER_STATUS_BADGE = {
  completed:   'badge-green',
  'in-progress': 'badge-blue',
  pending:     'badge-yellow',
  'on-hold':   'badge-gray',
  cancelled:   'badge-red',
};

function getGreeting(firstName) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return firstName ? `${greeting}, ${firstName}` : greeting;
}

function StatCard({ name, value, description, icon: Icon, color, link }) {
  const styles = STAT_STYLES[color] || STAT_STYLES.blue;
  return (
    <Link to={link} className="card-hover group block">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{name}</p>
          <p className={`text-3xl font-bold mt-1 ${styles.num}`}>{value}</p>
          {description && (
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl ring-1 ${styles.bg} ${styles.ring}`}>
          <Icon className={`w-5 h-5 ${styles.icon}`} />
        </div>
      </div>
    </Link>
  );
}

function QuickLinkCard({ title, description, path, icon: Icon, color }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-700 group-hover:bg-blue-100',
    green:  'bg-green-50 text-green-700 group-hover:bg-green-100',
    purple: 'bg-purple-50 text-purple-700 group-hover:bg-purple-100',
    amber:  'bg-amber-50 text-amber-700 group-hover:bg-amber-100',
  };
  return (
    <Link to={path} className="card group flex items-center gap-4 hover:shadow-md hover:-translate-y-px transition-all duration-200">
      <div className={`p-2.5 rounded-xl transition-colors ${colors[color] || colors.blue}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs text-gray-500 truncate mt-0.5">{description}</p>
      </div>
      <ArrowRightIcon className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" />
    </Link>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div>
        <div className="h-7 bg-gray-200 rounded-lg w-64 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-96" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card h-28 bg-gray-100" />
        ))}
      </div>
      <div className="card h-64 bg-gray-100" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { showError } = useToast();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, ordersRes, alertsRes] = await Promise.all([
          getDashboardStats(),
          getRecentOrders(),
          getDashboardAlerts().catch(() => ({ data: [] })),
        ]);
        setStats(statsRes.data);
        setRecentOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
        setAlerts(Array.isArray(alertsRes.data) ? alertsRes.data : []);
      } catch (err) {
        showError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingSkeleton />;

  const totalOrders = stats?.totalOrders ?? stats?.activeOrders ?? 0;
  const totalRisks = stats?.totalRisks ?? stats?.overdueCalibrations ?? 0;
  const totalActions = stats?.totalActions ?? stats?.openActions ?? 0;
  const totalAudits = stats?.totalAudits ?? stats?.trainingDue ?? 0;

  const statCards = [
    {
      name: 'Orders',
      value: totalOrders,
      description: 'total purchase orders',
      icon: ClipboardDocumentListIcon,
      color: 'blue',
      link: '/section-8/orders',
    },
    {
      name: 'Risks',
      value: totalRisks,
      description: 'risks & opportunities logged',
      icon: ShieldCheckIcon,
      color: totalRisks > 0 ? 'amber' : 'green',
      link: '/section-6/risks',
    },
    {
      name: 'Actions',
      value: totalActions,
      description: totalActions > 0 ? 'actions requiring attention' : 'no open actions',
      icon: ExclamationCircleIcon,
      color: totalActions > 0 ? 'amber' : 'green',
      link: '/section-10/actions',
    },
    {
      name: 'Audits',
      value: totalAudits,
      description: 'audits conducted',
      icon: ChartBarIcon,
      color: 'purple',
      link: '/section-9/audits',
    },
  ];

  const quickLinks = [
    {
      title: 'Risks & Opportunities',
      description: 'Section 6 — Planning',
      path: '/section-6/risks',
      icon: ShieldCheckIcon,
      color: 'blue',
    },
    {
      title: 'Calibration & Equipment',
      description: 'Section 7 — Support',
      path: '/section-7/calibration',
      icon: WrenchScrewdriverIcon,
      color: 'green',
    },
    {
      title: 'Audits & Reviews',
      description: 'Section 9 — Performance',
      path: '/section-9/audits',
      icon: ChartBarIcon,
      color: 'purple',
    },
    {
      title: 'Non-Conformances',
      description: 'Section 10 — Improvement',
      path: '/section-10/ncr',
      icon: ClipboardDocumentCheckIcon,
      color: 'amber',
    },
  ];

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-8">

      {/* ── Page header ──────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          {getGreeting(user?.firstName)}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {user?.companyName && <span className="font-medium text-gray-600">{user.companyName}</span>}
          {user?.companyName && ' · '}
          {today}
        </p>
      </div>

      {/* ── KPI stat cards ────────────────────────── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.name} {...card} />
        ))}
      </div>

      {/* ── Attention Required ───────────────────── */}
      {alerts.length > 0 && (
        <div className="card border-l-4 border-l-red-500">
          <div className="flex items-center gap-2 mb-4">
            <BellAlertIcon className="w-5 h-5 text-red-500" />
            <h2 className="text-base font-semibold text-gray-900">Attention Required</h2>
            <span className="ml-auto bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full">{alerts.length}</span>
          </div>
          <div className="space-y-2">
            {alerts.map((alert, idx) => (
              <Link key={idx} to={alert.link} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                <span className={`w-2 h-2 rounded-full shrink-0 ${alert.severity === 'high' ? 'bg-red-500' : 'bg-yellow-400'}`} />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 flex-1">{alert.message}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── Recent orders ─────────────────────────── */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
            <p className="text-xs text-gray-500 mt-0.5">Latest production orders</p>
          </div>
          <Link
            to="/section-8/orders"
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
          >
            View all
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="empty-state">
            <ClipboardDocumentListIcon className="empty-state-icon" />
            <p className="empty-state-title">No orders yet</p>
            <p className="empty-state-text">
              <Link to="/section-8/orders" className="text-primary-600 hover:text-primary-700">
                Create your first production order
              </Link>
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr>
                  <th className="table-th">Order #</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th hidden md:table-cell">Product</th>
                  <th className="table-th hidden lg:table-cell">Current Step</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="table-row-hover">
                    <td className="table-td">
                      <Link
                        to={`/section-8/orders/${order.id}`}
                        className="font-medium text-primary-600 hover:text-primary-700 transition-colors"
                      >
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="table-td text-gray-700">{order.customer_name}</td>
                    <td className="table-td text-gray-500 hidden md:table-cell">
                      {order.product_name || '—'}
                    </td>
                    <td className="table-td text-gray-500 hidden lg:table-cell">
                      {order.current_step || 'Not started'}
                    </td>
                    <td className="table-td">
                      <span className={`badge ${ORDER_STATUS_BADGE[order.status] || 'badge-gray'}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Quick links ───────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Quick Access
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => (
            <QuickLinkCard key={link.path} {...link} />
          ))}
        </div>
      </div>

    </div>
  );
}
