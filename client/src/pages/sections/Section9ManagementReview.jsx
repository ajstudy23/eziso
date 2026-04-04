import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';

function Section9ManagementReview() {
  return (
    <SectionContainer
      sectionNumber="9"
      sectionTitle="Management Review"
      description="Management review meetings and records"
      isoClause="9.3"
      breadcrumbs={[{ label: 'Section 9: Performance', path: '/section-9' }, { label: 'Management Review' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />New Review</button>}
    >
      <div className="card text-center py-12">
        <ClipboardDocumentCheckIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Management Reviews</h3>
        <p className="text-gray-600">Conduct periodic management reviews of the QMS</p>
      </div>
    </SectionContainer>
  );
}

export default Section9ManagementReview;
