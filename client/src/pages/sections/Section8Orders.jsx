import React from 'react';
import SectionContainer from '../../components/SectionContainer';
import { PlusIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';

function Section8Orders() {
  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Customer Orders"
      description="Customer orders and contract review"
      isoClause="8.2"
      breadcrumbs={[{ label: 'Section 8: Operations', path: '/section-8' }, { label: 'Orders' }]}
      actions={<button className="btn btn-primary"><PlusIcon className="w-5 h-5 mr-2" />New Order</button>}
    >
      <div className="card text-center py-12">
        <ClipboardDocumentListIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700">No Orders</h3>
        <p className="text-gray-600">Manage customer orders and requirements</p>
      </div>
    </SectionContainer>
  );
}

export default Section8Orders;
