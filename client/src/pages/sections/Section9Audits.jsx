import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, DocumentMagnifyingGlassIcon } from '@heroicons/react/24/outline';

function Section9Audits() {
  return (
    <SectionContainer
      sectionNumber="9"
      sectionTitle="Internal Audits"
      description="Internal audit program, schedules, and reports"
      isoClause="9.2"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Audits' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />Schedule Audit</button>}
    >
      <div className="card text-center py-12">
        <DocumentMagnifyingGlassIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Audits Scheduled</h3>
        <p className="text-gray-600">Plan and conduct internal audits to verify QMS effectiveness</p>
      </div>
    </SectionContainer>
  );
}

export default Section9Audits;
