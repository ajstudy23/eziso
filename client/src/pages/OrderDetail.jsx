import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder, completeOrderStep } from '../services/api';
import { CheckCircleIcon, ClockIcon, PlayIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStep, setSelectedStep] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const res = await getOrder(id);
      setOrder(res.data);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteStep = async (stepRecord) => {
    try {
      await completeOrderStep(id, stepRecord.id, {
        form_data: formData,
        notes: formData.notes || '',
        attachments: []
      });
      showSuccess('Step completed successfully');
      setSelectedStep(null);
      setFormData({});
      loadOrder();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to complete step');
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading order...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  const getStepIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-6 h-6 text-green-600" />;
      case 'in_progress':
        return <PlayIcon className="w-6 h-6 text-blue-600" />;
      default:
        return <ClockIcon className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStepColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-300';
      case 'in_progress':
        return 'bg-blue-100 border-blue-300';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div>
      <button
        onClick={() => navigate('/section-8/orders')}
        className="text-primary-600 hover:text-primary-700 mb-6"
      >
        ← Back to Orders
      </button>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order {order.order_number}</h1>
          <p className="text-gray-600 mt-1">{order.customer_name} - {order.product_name}</p>
        </div>
        {order.status === 'completed' && (
          <button
            onClick={() => navigate(`/section-8/orders/${id}/certificate`)}
            className="btn-primary flex items-center gap-2"
          >
            <DocumentTextIcon className="w-5 h-5" />
            Generate CoC
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card sticky top-8">
            <h2 className="text-lg font-bold mb-4">Order Information</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-gray-500">Customer PO</dt>
                <dd className="text-sm font-medium">{order.customer_po}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Quantity</dt>
                <dd className="text-sm font-medium">{order.quantity}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Due Date</dt>
                <dd className="text-sm font-medium">{typeof order.due_date === 'string' ? order.due_date : '-'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Status</dt>
                <dd>
                  <span className="badge badge-blue">
                    {order.status}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-bold mb-6">Production Workflow - {order.workflow_name}</h2>

            <div className="space-y-4">
              {order.steps?.map((step, index) => (
                <div
                  key={step.id}
                  className={'border-2 rounded-lg p-4 ' + getStepColor(step.status)}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      {getStepIcon(step.status)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">
                          Step {step.step_order}: {step.step_name}
                        </h3>
                        {step.status === 'completed' && (
                          <span className="text-xs text-gray-600">
                            Completed {new Date(step.completed_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {step.description && (
                        <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                      )}

                      {step.requires_inspection === 1 && (
                        <span className="inline-block mt-2 text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded">
                          Requires Inspection
                        </span>
                      )}

                      {step.status === 'in_progress' && (
                        <div className="mt-4">
                          {selectedStep?.id === step.id ? (
                            <div className="bg-white p-4 rounded border">
                              <h4 className="font-medium mb-3">Complete Step</h4>
                              <div className="space-y-3">
                                {step.requires_inspection === 1 && (
                                  <>
                                    <div>
                                      <label className="label">Inspection Result</label>
                                      <select
                                        className="input"
                                        value={formData.result || ''}
                                        onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                                      >
                                        <option value="">Select...</option>
                                        <option value="pass">Pass</option>
                                        <option value="fail">Fail</option>
                                      </select>
                                    </div>
                                    <div>
                                      <label className="label">Measurements</label>
                                      <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g., 250.2mm x 100.1mm"
                                        value={formData.measurements || ''}
                                        onChange={(e) => setFormData({ ...formData, measurements: e.target.value })}
                                      />
                                    </div>
                                  </>
                                )}
                                <div>
                                  <label className="label">Notes</label>
                                  <textarea
                                    className="input"
                                    rows="3"
                                    value={formData.notes || ''}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                  />
                                </div>
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleCompleteStep(step)}
                                    className="btn-primary"
                                  >
                                    Complete Step
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedStep(null);
                                      setFormData({});
                                    }}
                                    className="btn-secondary"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setSelectedStep(step)}
                              className="btn-primary"
                            >
                              Complete This Step
                            </button>
                          )}
                        </div>
                      )}

                      {step.status === 'completed' && step.notes && (
                        <div className="mt-3 p-3 bg-white rounded border">
                          <p className="text-xs text-gray-500 mb-1">Notes:</p>
                          <p className="text-sm text-gray-700">{step.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
