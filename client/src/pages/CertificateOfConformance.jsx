import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder, getCompanyInfo } from '../services/api';
import { useToast } from '../contexts/ToastContext';

function CertificateOfConformance() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError } = useToast();
  const [order, setOrder] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [orderRes, companyRes] = await Promise.all([
        getOrder(id),
        getCompanyInfo(),
      ]);
      setOrder(orderRes.data);
      setCompany(companyRes.data);
    } catch (error) {
      showError('Failed to load certificate data');
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="text-center py-12">Loading certificate...</div>;
  }

  if (loadError || !order) {
    return <div className="text-center py-12 text-gray-500">{loadError ? 'Failed to load certificate data.' : 'Order not found.'}</div>;
  }

  const certificateNumber = `CoC-${order.order_number}`;
  const completedSteps = (order.steps || []).filter(s => s.status === 'completed');
  const inspectionSteps = (order.steps || []).filter(s => s.requires_inspection === 1);
  const completionDate = completedSteps.length > 0
    ? completedSteps.reduce((latest, step) => {
        const stepDate = new Date(step.completed_at);
        return stepDate > latest ? stepDate : latest;
      }, new Date(0))
    : null;

  return (
    <div>
      {/* Screen-only controls */}
      <div className="print:hidden mb-6 flex items-center gap-4">
        <button
          onClick={() => navigate(`/section-8/orders/${id}`)}
          className="text-primary-600 hover:text-primary-700"
        >
          &larr; Back to Order
        </button>
        <button
          onClick={handlePrint}
          className="btn-primary"
        >
          Print Certificate
        </button>
      </div>

      {/* Printable Certificate */}
      <div className="max-w-3xl mx-auto bg-white border-2 border-gray-300 p-10 print:border-0 print:p-8 print:max-w-none">
        {/* Header */}
        <div className="text-center border-b-2 border-gray-800 pb-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-wide">
            {company?.company_name || 'Company Name'}
          </h1>
          {company?.address && (
            <p className="text-sm text-gray-600 mt-1">{company.address}</p>
          )}
          {(company?.city || company?.state || company?.postcode) && (
            <p className="text-sm text-gray-600">
              {[company?.city, company?.state, company?.postcode].filter(Boolean).join(', ')}
            </p>
          )}
          {company?.phone && (
            <p className="text-sm text-gray-600">{company.phone}</p>
          )}
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 uppercase tracking-widest border-2 border-gray-800 inline-block px-8 py-2">
            Certificate of Conformance
          </h2>
          <p className="text-sm text-gray-600 mt-3">
            Certificate No: <span className="font-bold text-gray-900">{certificateNumber}</span>
          </p>
        </div>

        {/* Order Details */}
        <div className="mb-8">
          <h3 className="text-sm font-bold text-gray-700 uppercase mb-3 border-b border-gray-300 pb-1">
            Order Details
          </h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div className="flex">
              <span className="text-gray-600 w-36">Customer:</span>
              <span className="font-medium text-gray-900">{order.customer_name}</span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Customer PO:</span>
              <span className="font-medium text-gray-900">{order.customer_po || 'N/A'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Product:</span>
              <span className="font-medium text-gray-900">{order.product_name}</span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Quantity:</span>
              <span className="font-medium text-gray-900">{order.quantity}</span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Order Number:</span>
              <span className="font-medium text-gray-900">{order.order_number}</span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Order Date:</span>
              <span className="font-medium text-gray-900">
                {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex">
              <span className="text-gray-600 w-36">Completion Date:</span>
              <span className="font-medium text-gray-900">
                {completionDate ? completionDate.toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Conformance Statement */}
        <div className="mb-8 bg-gray-50 border border-gray-200 p-4 print:bg-white">
          <h3 className="text-sm font-bold text-gray-700 uppercase mb-3 border-b border-gray-300 pb-1">
            Declaration of Conformance
          </h3>
          <p className="text-sm text-gray-800 leading-relaxed">
            We hereby certify that the above product(s) have been manufactured, inspected, and
            tested in accordance with our ISO 9001:2015 Quality Management System and meet the
            specified requirements.
          </p>
        </div>

        {/* Workflow Steps Summary */}
        {completedSteps.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3 border-b border-gray-300 pb-1">
              Production Workflow Summary
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="text-left py-1 font-medium text-gray-600">Step</th>
                  <th className="text-left py-1 font-medium text-gray-600">Description</th>
                  <th className="text-left py-1 font-medium text-gray-600">Completed</th>
                </tr>
              </thead>
              <tbody>
                {completedSteps.map((step) => (
                  <tr key={step.id} className="border-b border-gray-100">
                    <td className="py-1 text-gray-900">{step.step_name}</td>
                    <td className="py-1 text-gray-700">{step.description || '-'}</td>
                    <td className="py-1 text-gray-900">
                      {step.completed_at ? new Date(step.completed_at).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Inspection Results */}
        {inspectionSteps.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3 border-b border-gray-300 pb-1">
              Inspection Results
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="text-left py-1 font-medium text-gray-600">Inspection Point</th>
                  <th className="text-left py-1 font-medium text-gray-600">Result</th>
                  <th className="text-left py-1 font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody>
                {inspectionSteps.map((step) => {
                  const formData = step.form_data ? (typeof step.form_data === 'string' ? JSON.parse(step.form_data) : step.form_data) : {};
                  const result = formData.result || (step.status === 'completed' ? 'pass' : 'pending');
                  return (
                    <tr key={step.id} className="border-b border-gray-100">
                      <td className="py-1 text-gray-900">{step.step_name}</td>
                      <td className="py-1">
                        <span className={`font-medium uppercase ${result === 'pass' ? 'text-green-700' : result === 'fail' ? 'text-red-700' : 'text-gray-500'}`}>
                          {result}
                        </span>
                      </td>
                      <td className="py-1 text-gray-900">
                        {step.completed_at ? new Date(step.completed_at).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Signature Block */}
        <div className="mt-12 pt-8 border-t border-gray-300">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="border-b border-gray-800 mb-1 h-10"></div>
              <p className="text-sm text-gray-600">Authorised by</p>
            </div>
            <div>
              <div className="border-b border-gray-800 mb-1 h-10"></div>
              <p className="text-sm text-gray-600">Date</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">Title: <span className="font-medium text-gray-800">Quality Manager</span></p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">
            Document Reference: REC004 | Generated: {new Date().toLocaleDateString()} | {company?.company_name || 'Company'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default CertificateOfConformance;
