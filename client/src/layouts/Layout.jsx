import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  HomeIcon,
  FolderIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  ChartPieIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  UsersIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

const NAV_SECTIONS = [
  { id: 0, shortName: 'Document Control',        label: 'Section 0', icon: FolderIcon,              path: '/documents'  },
  { id: 1, shortName: 'Company Introduction',    label: 'Section 1', icon: BuildingOfficeIcon,      path: '/section-1'  },
  { id: 2, shortName: 'Definitions & References',label: 'Section 2', icon: DocumentTextIcon,        path: '/section-2'  },
  { id: 3, shortName: 'Certification & Policy',  label: 'Section 3', icon: ShieldCheckIcon,         path: '/section-3'  },
  {
    id: 4, shortName: 'Context of the Organisation', label: 'Section 4', icon: ChartPieIcon, path: '/section-4',
    subItems: [
      { name: 'Overview',           path: '/section-4'              },
      { name: 'SWOT Analysis',      path: '/section-4/swot'         },
      { name: 'PESTLE Analysis',    path: '/section-4/pestle'       },
      { name: 'Interested Parties', path: '/section-4/stakeholders' },
      { name: 'Documents',          path: '/section-4/documents'    },
    ],
  },
  {
    id: 5, shortName: 'Leadership', label: 'Section 5', icon: UserGroupIcon, path: '/section-5',
    subItems: [
      { name: 'Overview',       path: '/section-5'           },
      { name: 'Org Chart',      path: '/section-5/org-chart' },
      { name: 'Staff Register', path: '/section-5/staff'     },
      { name: 'Documents',      path: '/section-5/documents' },
    ],
  },
  {
    id: 6, shortName: 'Planning', label: 'Section 6', icon: ClipboardDocumentListIcon, path: '/section-6',
    subItems: [
      { name: 'Overview',        path: '/section-6'              },
      { name: 'Risks',           path: '/section-6/risks'        },
      { name: 'Opportunities',   path: '/section-6/opportunities'},
      { name: 'Objectives',      path: '/section-6/objectives'   },
      { name: 'Change Requests', path: '/section-6/changes'      },
      { name: 'Documents',       path: '/section-6/documents'    },
    ],
  },
  {
    id: 7, shortName: 'Support', label: 'Section 7', icon: WrenchScrewdriverIcon, path: '/section-7',
    subItems: [
      { name: 'Overview',       path: '/section-7'               },
      { name: 'Calibration',    path: '/section-7/calibration'   },
      { name: 'Training',       path: '/section-7/training'      },
      { name: 'Communication',  path: '/section-7/communication' },
      { name: 'Documents',      path: '/section-7/documents'     },
    ],
  },
  {
    id: 8, shortName: 'Operations', label: 'Section 8', icon: Cog6ToothIcon, path: '/section-8',
    subItems: [
      { name: 'Overview',           path: '/section-8'                    },
      { name: 'Workflows',          path: '/section-8/workflows'          },
      { name: 'Products',           path: '/section-8/products'           },
      { name: 'Orders',             path: '/section-8/orders'             },
      { name: 'Suppliers',          path: '/section-8/suppliers'          },
      { name: 'Purchase Orders',    path: '/section-8/purchase-orders'    },
      { name: 'Inspection Records', path: '/section-8/inspection-records' },
      { name: 'SCARs',              path: '/section-8/scars'              },
      { name: 'Documents',          path: '/section-8/documents'          },
    ],
  },
  {
    id: 9, shortName: 'Performance', label: 'Section 9', icon: ChartBarIcon, path: '/section-9',
    subItems: [
      { name: 'Overview',             path: '/section-9'                     },
      { name: 'Audits',               path: '/section-9/audits'              },
      { name: 'Audit Programme',      path: '/section-9/audit-programme'     },
      { name: 'Management Review',    path: '/section-9/management-review'   },
      { name: 'Customer Satisfaction',path: '/section-9/customer-feedback'   },
      { name: 'Documents',            path: '/section-9/documents'           },
    ],
  },
  {
    id: 10, shortName: 'Improvement', label: 'Section 10', icon: ArrowTrendingUpIcon, path: '/section-10',
    subItems: [
      { name: 'Overview',         path: '/section-10'          },
      { name: 'Non-Conformances', path: '/section-10/ncr'      },
      { name: 'Actions',          path: '/section-10/actions'  },
      { name: 'Trends',           path: '/section-10/trends'   },
      { name: 'Documents',        path: '/section-10/documents'},
    ],
  },
];

function UserAvatar({ user, size = 'md' }) {
  const initials = [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() || '?';
  const sz = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-8 h-8 text-xs';
  return (
    <div className={`${sz} rounded-full bg-primary-600 text-white font-semibold flex items-center justify-center flex-shrink-0 select-none`}>
      {initials}
    </div>
  );
}

// Tooltip wrapper for collapsed icon-only mode
function NavTooltip({ label, children }) {
  return (
    <div className="relative group/tip">
      {children}
      <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50
                      opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150">
        <div className="bg-gray-900 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
          {label}
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
        </div>
      </div>
    </div>
  );
}

function SidebarContent({ user, logout, onNavClick, collapsed, onToggleCollapse, navigate }) {
  const location = useLocation();

  const [expanded, setExpanded] = useState(
    () => NAV_SECTIONS.filter((s) => s.subItems?.length).map((s) => s.id)
  );

  const toggle = (id) =>
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const isExact = (path) => location.pathname === path;
  const isActive = (section) =>
    isExact(section.path) ||
    section.subItems?.some((s) => location.pathname.startsWith(s.path));

  return (
    <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200 overflow-hidden transition-all duration-300">

      {/* ── Brand header ─────────────────────────── */}
      <div className={`flex items-center h-16 border-b border-gray-100 flex-shrink-0 ${collapsed ? 'justify-center px-0' : 'gap-3 px-5'}`}>
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center flex-shrink-0">
          <ShieldCheckIcon className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-gray-900 tracking-tight leading-none">EZISO</div>
            <div className="text-xs text-gray-500 mt-0.5 leading-none">ISO 9001:2015</div>
          </div>
        )}
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0"
            title="Collapse sidebar"
          >
            <ChevronDoubleLeftIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── Navigation ────────────────────────────── */}
      <nav className={`flex-1 overflow-y-auto py-3 space-y-0.5 ${collapsed ? 'px-2' : 'px-3'}`}>

        {/* Dashboard */}
        {collapsed ? (
          <NavTooltip label="Dashboard">
            <Link
              to="/dashboard"
              onClick={onNavClick}
              className={`flex items-center justify-center w-10 h-10 mx-auto rounded-lg transition-colors duration-100 ${
                isExact('/dashboard') ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200'
              }`}
            >
              <HomeIcon className="w-5 h-5" />
            </Link>
          </NavTooltip>
        ) : (
          <Link
            to="/dashboard"
            onClick={onNavClick}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-100 ${
              isExact('/dashboard') ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <HomeIcon className="w-[18px] h-[18px] flex-shrink-0" />
            <span>Dashboard</span>
          </Link>
        )}

        {/* Section label */}
        {!collapsed && (
          <div className="pt-4 pb-1 px-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">QMS Sections</span>
          </div>
        )}
        {collapsed && <div className="my-3 border-t border-gray-100" />}

        {/* Admin section — visible only to admins */}
        {user?.role === 'admin' && (
          <>
            {!collapsed && (
              <div className="pt-4 pb-1 px-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</span>
              </div>
            )}
            {collapsed && <div className="my-3 border-t border-gray-100" />}

            {collapsed ? (
              <NavTooltip label="User Management">
                <Link
                  to="/admin/users"
                  onClick={onNavClick}
                  className={`flex items-center justify-center w-10 h-10 mx-auto rounded-lg transition-colors duration-100 ${
                    location.pathname.startsWith('/admin') ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <UsersIcon className="w-5 h-5" />
                </Link>
              </NavTooltip>
            ) : (
              <Link
                to="/admin/users"
                onClick={onNavClick}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-100 ${
                  location.pathname.startsWith('/admin') ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-200'
                }`}
              >
                <UsersIcon className="w-[18px] h-[18px] flex-shrink-0 text-gray-500" />
                <span>User Management</span>
              </Link>
            )}
          </>
        )}

        {NAV_SECTIONS.map((section) => {
          const Icon = section.icon;
          const hasSubItems = !!section.subItems?.length;
          const isExpanded = expanded.includes(section.id);
          const active = isActive(section);

          if (collapsed) {
            return (
              <NavTooltip key={section.id} label={section.shortName}>
                <Link
                  to={section.path}
                  onClick={onNavClick}
                  className={`flex items-center justify-center w-10 h-10 mx-auto rounded-lg transition-colors duration-100 ${
                    active ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              </NavTooltip>
            );
          }

          return (
            <div key={section.id}>
              <div className="flex items-center">
                <Link
                  to={section.path}
                  onClick={() => !hasSubItems && onNavClick?.()}
                  className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors duration-100 ${
                    active && !hasSubItems
                      ? 'bg-primary-100 text-primary-700'
                      : active
                      ? 'text-gray-900'
                      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] flex-shrink-0 mt-0.5 ${active ? 'text-primary-600' : 'text-gray-500'}`} />
                  <div className="min-w-0">
                    <div className={`text-sm leading-tight truncate ${active ? 'font-semibold' : 'font-medium'}`}>
                      {section.shortName}
                    </div>
                    {section.label && (
                      <div className="text-xs text-gray-400 leading-tight mt-0.5">{section.label}</div>
                    )}
                  </div>
                </Link>

                {hasSubItems && (
                  <button
                    onClick={() => toggle(section.id)}
                    className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0"
                  >
                    {isExpanded
                      ? <ChevronDownIcon className="w-3.5 h-3.5" />
                      : <ChevronRightIcon className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {hasSubItems && isExpanded && (
                <div className="ml-[30px] pl-3 border-l border-gray-200 mt-0.5 mb-1 space-y-0.5">
                  {section.subItems.map((sub) => (
                    <Link
                      key={sub.path}
                      to={sub.path}
                      onClick={onNavClick}
                      className={`flex items-center px-2.5 py-1.5 text-xs rounded-md transition-colors duration-100 ${
                        isExact(sub.path)
                          ? 'bg-primary-100 text-primary-700 font-semibold'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── Expand button (collapsed state) ─────── */}
      {collapsed && (
        <div className="px-2 pb-3 flex-shrink-0">
          <NavTooltip label="Expand sidebar">
            <button
              onClick={onToggleCollapse}
              className="flex items-center justify-center w-10 h-10 mx-auto rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <ChevronDoubleRightIcon className="w-4 h-4" />
            </button>
          </NavTooltip>
        </div>
      )}

      {/* ── User footer ───────────────────────────── */}
      <div className={`border-t border-gray-200 flex-shrink-0 ${collapsed ? 'p-2' : 'p-4'}`}>
        {collapsed ? (
          <NavTooltip label={`${user?.firstName} ${user?.lastName} · ${user?.companyName}`}>
            <div className="flex justify-center mb-2">
              <UserAvatar user={user} />
            </div>
          </NavTooltip>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-3">
              <UserAvatar user={user} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate leading-tight">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 truncate mt-0.5">{user?.companyName}</p>
              </div>
            </div>
          </>
        )}
        {collapsed ? (
          <>
            <NavTooltip label="My Profile">
              <Link
                to="/profile"
                onClick={onNavClick}
                className="flex items-center justify-center w-10 h-10 mx-auto rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors mb-1"
              >
                <UserCircleIcon className="w-4 h-4" />
              </Link>
            </NavTooltip>
            <NavTooltip label="Sign out">
              <button
                onClick={logout}
                className="flex items-center justify-center w-10 h-10 mx-auto rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
              </button>
            </NavTooltip>
          </>
        ) : (
          <div className="space-y-0.5">
            <Link
              to="/profile"
              onClick={onNavClick}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-600 rounded-lg hover:bg-gray-200 hover:text-gray-900 transition-colors"
            >
              <UserCircleIcon className="w-4 h-4" />
              My Profile
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-600 rounded-lg hover:bg-gray-200 hover:text-gray-900 transition-colors"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const COLLAPSED_KEY = 'eziso_sidebar_collapsed';

export default function Layout({ children }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSED_KEY) === 'true'; } catch { return false; }
  });
  const { user, logout } = useAuth();
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => { setMobileSidebarOpen(false); }, [location.pathname]);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem(COLLAPSED_KEY, String(next)); } catch {}
      return next;
    });
  };

  const sidebarW = collapsed ? 'lg:w-[72px]' : 'lg:w-72';
  const contentPl = collapsed ? 'lg:pl-[72px]' : 'lg:pl-72';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Mobile overlay sidebar ─────────────── */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 shadow-2xl z-50">
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 z-10"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
            <SidebarContent
              user={user}
              logout={logout}
              onNavClick={() => setMobileSidebarOpen(false)}
              collapsed={false}
              onToggleCollapse={() => {}}
            />
          </div>
        </div>
      )}

      {/* ── Desktop sidebar ────────────────────── */}
      <div className={`hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col transition-all duration-300 ${sidebarW}`}>
        <SidebarContent
          user={user}
          logout={logout}
          onNavClick={null}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
        />
      </div>

      {/* ── Main content ───────────────────────── */}
      <div className={`flex flex-col min-h-screen transition-all duration-300 ${contentPl}`}>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center h-14 bg-white border-b border-gray-200 px-4 lg:hidden">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <Bars3Icon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-6 h-6 rounded bg-primary-600 flex items-center justify-center">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-900">EZISO</span>
          </div>
          <div className="ml-auto">
            <UserAvatar user={user} size="sm" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
