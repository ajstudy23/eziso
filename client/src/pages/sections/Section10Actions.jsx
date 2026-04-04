import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';

function Section10Actions() {
  return (
    <SectionContainer
      sectionNumber="10"
      sectionTitle="Corrective Actions"
      description="Corrective and preventive actions to eliminate causes of non-conformities"
      isoClause="10.2"
      breadcrumbs={[{ label: 'Section 10: Improvement', path: '/section-10' }, { label: 'Actions' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />Create Action</button>}
    >
      <div className="card text-center py-12">
        <ClipboardDocumentCheckIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Corrective Actions</h3>
        <p className="text-gray-600">Track corrective actions to address root causes</p>
      </div>
    </SectionContainer>
  );
}

export default Section10Actions;
