import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

function Section10NCR() {
  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Non-Conformance Reports (NCR)"
      description="Track and manage non-conforming products, processes, and services"
      isoClause="10.2"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'NCR' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />Raise NCR</button>}
    >
      <div className="card text-center py-12">
        <ExclamationCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Non-Conformances</h3>
        <p className="text-gray-600">Record and track non-conforming outputs and processes</p>
      </div>
    </SectionContainer>
  );
}

export default Section10NCR;
