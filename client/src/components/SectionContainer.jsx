import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/24/outline';

function SectionContainer({
  sectionNumber,
  sectionTitle,
  description,
  isoClause,
  children,
  actions,
  breadcrumbs,
}) {
  return (
    <div className="space-y-6">

      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 text-xs text-gray-400">
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={i}>
              {i > 0 && <ChevronRightIcon className="w-3 h-3" />}
              {crumb.path ? (
                <Link to={crumb.path} className="hover:text-gray-600 transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-gray-600 font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 text-xs font-semibold ring-1 ring-inset ring-primary-200">
              Clause {isoClause || sectionNumber}
            </span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            {sectionTitle}
          </h1>
          {description && (
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {actions}
          </div>
        )}
      </div>

      {/* Page content */}
      <div>
        {children}
      </div>
    </div>
  );
}

export default SectionContainer;
