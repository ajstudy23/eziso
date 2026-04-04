import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, TruckIcon } from '@heroicons/react/24/outline';

function Section8Suppliers() {
  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Supplier Management"
      description="Approved suppliers and external provider control"
      isoClause="8.4"
      breadcrumbs={[{ label: 'Section 8: Operations', path: '/section-8' }, { label: 'Suppliers' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />Add Supplier</button>}
    >
      <div className="card text-center py-12">
        <TruckIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Suppliers</h3>
        <p className="text-gray-600">Manage approved suppliers and external providers</p>
      </div>
    </SectionContainer>
  );
}

export default Section8Suppliers;
