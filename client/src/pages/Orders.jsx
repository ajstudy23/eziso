import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionContainer from '../components/SectionContainer';
import { getOrders, getProducts, createOrder, updateOrder, deleteOrder } from '../services/api';
import { PlusIcon, PencilIcon, TrashIcon, InformationCircleIcon, XMarkIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section8_orders_guide_v1';

function InfoTooltip({ text }) {
  return (
    <span className="relative group/tip ml-1 inline-flex">
      <span className="cursor-help text-gray-400 hover:text-blue-500 text-xs font-bold bg-gray-100 hover:bg-blue-100 rounded-full w-4 h-4 inline-flex items-center justify-center transition-colors">?</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity z-50 shadow-lg">
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </span>
    </span>
  );
}

function GettingStartedGuide() {
  const [open, setOpen] = useState(() => localStorage.getItem(GUIDE_KEY) !== 'dismissed');
  const [tab, setTab] = useState(0);

  if (!open) return (
    <div className="mb-4 flex justify-end">
      <button onClick={() => setOpen(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
        <InformationCircleIcon className="w-4 h-4" /> Show guide
      </button>
    </div>
  );

  const tabs = [
    {
      label: 'What are Orders?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            <strong>Orders</strong> (Production Orders) represent customer requirements that have been accepted and are being processed. Under ISO 9001:2015 §8.2 and §8.5.1, your organisation must determine and review the requirements for products and services, and control production under planned conditions.
          </p>
          <p>Each Order links:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>A <strong>Customer</strong> and their Purchase Order reference</li>
            <li>A <strong>Product</strong> from your Product Register (§8.2)</li>
            <li>A <strong>Workflow</strong> defining how that product is manufactured (§8.5)</li>
          </ul>
          <p>This traceability chain is exactly what auditors look for under Clause 8.</p>
        </div>
      ),
    },
    {
      label: 'Order Lifecycle',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Orders move through these stages:</p>
          <div className="space-y-1.5">
            {[
              { status: 'Pending', color: 'bg-gray-100 text-gray-700', desc: 'Order received — awaiting production start' },
              { status: 'In Progress', color: 'bg-blue-100 text-blue-700', desc: 'Production underway — follow the workflow steps' },
              { status: 'On Hold', color: 'bg-red-100 text-red-700', desc: 'Production paused — document the reason in notes' },
              { status: 'Completed', color: 'bg-green-100 text-green-700', desc: 'Product manufactured and released to customer' },
              { status: 'Cancelled', color: 'bg-gray-100 text-gray-500', desc: 'Order cancelled — retain for traceability' },
            ].map((s) => (
              <div key={s.status} className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${s.color} min-w-[80px] text-center`}>{s.status}</span>
                <span className="text-xs text-gray-600">{s.desc}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.2 / §8.5):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Customer requirements (order details) are <strong>reviewed before acceptance</strong></li>
            <li>Each order is linked to a <strong>product and workflow</strong> — demonstrating controlled conditions</li>
            <li>Due dates are tracked and <strong>overdue orders</strong> are actively managed</li>
            <li>Completed orders have associated <strong>Inspection Records</strong> (§8.6) before release</li>
            <li>Priority levels are used appropriately — "Urgent" orders should have evidence of expedited processing</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Click "View" on an order to see its full detail page with linked workflow steps and inspection records.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Order Management</span>
        </div>
        <button onClick={() => { localStorage.setItem(GUIDE_KEY, 'dismissed'); setOpen(false); }} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2 mb-3 border-b border-blue-200">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} className={`pb-2 px-1 text-xs font-medium border-b-2 transition-colors ${tab === i ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs[tab].content}
    </div>
  );
}

const emptyForm = {
  order_number: '',
  customer_name: '',
  customer_po: '',
  product_id: '',
  workflow_id: '',
  quantity: 1,
  order_date: new Date().toISOString().split('T')[0],
  due_date: '',
  priority: 'normal',
  notes: ''
};

function Orders() {
  const { showSuccess, showError } = useToast();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, orderNumber }
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([getOrders(), getProducts()]);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      showError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleProductChange = (productId) => {
    const product = products.find((p) => p.id === productId);
    setFormData({ ...formData, product_id: productId, workflow_id: product?.workflow_id || '' });
  };

  const handleEdit = (order) => {
    setFormData({
      order_number: order.order_number || '',
      customer_name: order.customer_name || '',
      customer_po: order.customer_po || '',
      product_id: order.product_id || '',
      workflow_id: order.workflow_id || '',
      quantity: order.quantity || 1,
      order_date: typeof order.order_date === 'string' ? order.order_date.split('T')[0] : '',
      due_date: typeof order.due_date === 'string' ? order.due_date : '',
      priority: order.priority || 'normal',
      status: order.status || 'pending',
      notes: order.notes || '',
    });
    setEditingId(order.id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteOrder(deleteConfirm.id);
      showSuccess('Order deleted');
      setDeleteConfirm(null);
      loadData();
    } catch (error) {
      showError(extractApiError(error, 'Failed to delete order'));
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateOrder(editingId, formData);
        showSuccess('Order updated successfully');
      } else {
        await createOrder(formData);
        showSuccess('Order created successfully');
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      loadData();
    } catch (error) {
      showError(extractApiError(error, 'Failed to save order'));
    } finally {
      setSaving(false);
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setFieldErrors({});
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('order_number', formData.order_number);
    if (e1) errors.order_number = e1;
    const e2 = validateField('order_customer_name', formData.customer_name);
    if (e2) errors.order_customer_name = e2;
    const e3 = validateField('order_product_id', formData.product_id);
    if (e3) errors.order_product_id = e3;
    const e4 = validateField('order_quantity', formData.quantity);
    if (e4) errors.order_quantity = e4;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'completed': return 'badge-green';
      case 'in-progress': return 'badge-blue';
      case 'on-hold': return 'badge-red';
      case 'cancelled': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'badge-red';
      case 'high': return 'badge-yellow';
      default: return 'badge-gray';
    }
  };

  // Stats
  const total = orders.length;
  const inProgress = orders.filter((o) => o.status === 'in-progress').length;
  const pending = orders.filter((o) => o.status === 'pending').length;
  const completed = orders.filter((o) => o.status === 'completed').length;
  const urgent = orders.filter((o) => o.priority === 'urgent' || o.priority === 'high').length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Orders"
        description="Section 8: Operations — Order Management"
        isoClause="8.5.1"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Orders' },
        ]}
      >
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 bg-gray-200 rounded" />)}
          </div>
          <div className="space-y-3 mt-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Orders"
      description="Section 8: Operations — Order Management"
      isoClause="8.5.1"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Orders' },
      ]}
    >
      <GettingStartedGuide />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-900">{total}</div>
          <div className="text-sm text-gray-600">Total Orders</div>
        </div>
        <div className="card border-t-4 border-blue-500 text-center">
          <div className="text-2xl font-bold text-blue-700">{inProgress}</div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>
        <div className="card border-t-4 border-yellow-400 text-center">
          <div className="text-2xl font-bold text-yellow-700">{pending}</div>
          <div className="text-sm text-gray-600">Pending</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-700">{completed}</div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Order Register</h2>
          <p className="text-sm text-gray-600 mt-1">Customer production orders linked to products and workflows</p>
        </div>
        <button onClick={() => { setEditingId(null); setFormData({ ...emptyForm }); setShowModal(true); }} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          New Order
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <ClipboardDocumentListIcon className="w-8 h-8 text-gray-400" />
          </div>
          <p className="empty-state-title">No orders yet</p>
          <p className="empty-state-text">
            Create your first production order to start tracking customer requirements through your production workflows.
          </p>
          <button onClick={() => { setEditingId(null); setFormData({ ...emptyForm }); setShowModal(true); }} className="btn btn-primary mt-4">
            <PlusIcon className="w-4 h-4 mr-2" />
            Create First Order
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{order.order_number}</div>
                      {order.customer_po && <div className="text-xs text-gray-500">{order.customer_po}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customer_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.product_name || order.product_id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {typeof order.due_date === 'string' ? order.due_date : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getPriorityBadgeColor(order.priority)}`}>{order.priority}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusBadgeColor(order.status)}`}>{order.status}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <Link to={`/section-8/orders/${order.id}`} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                          View
                        </Link>
                        <button onClick={() => handleEdit(order)} className="text-blue-600 hover:text-blue-800" title="Edit">
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteConfirm({ id: order.id, orderNumber: order.order_number })} className="text-red-600 hover:text-red-800" title="Delete">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={resetModal}></div>
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full relative z-50">
              <h2 className="text-2xl font-bold mb-6">{editingId ? 'Edit Order' : 'Create New Order'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      Order Number *
                      <InfoTooltip text="A unique reference number for this order. Should match your internal job number or customer's purchase order reference." />
                    </label>
                    <input type="text" className={`input ${fieldErrors.order_number ? 'border-red-500' : ''}`} value={formData.order_number}
                      minLength={1} maxLength={100}
                      onChange={(e) => {
                        if (fieldErrors.order_number) setFieldErrors((prev) => ({ ...prev, order_number: null }));
                        setFormData({ ...formData, order_number: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('order_number', e.target.value)}
                      required />
                    {fieldErrors.order_number && <p className="text-red-600 text-xs mt-1">{fieldErrors.order_number}</p>}
                  </div>
                  <div>
                    <label className="label">
                      Customer PO
                      <InfoTooltip text="The customer's own purchase order number, if provided. Recording this supports traceability from your production records back to the customer's order." />
                    </label>
                    <input type="text" className="input" value={formData.customer_po}
                      onChange={(e) => setFormData({ ...formData, customer_po: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="label">Customer Name *</label>
                  <input type="text" className={`input ${fieldErrors.order_customer_name ? 'border-red-500' : ''}`} value={formData.customer_name}
                    minLength={2} maxLength={200}
                    onChange={(e) => {
                      if (fieldErrors.order_customer_name) setFieldErrors((prev) => ({ ...prev, order_customer_name: null }));
                      setFormData({ ...formData, customer_name: e.target.value });
                    }}
                    onBlur={(e) => handleBlur('order_customer_name', e.target.value)}
                    required />
                  {fieldErrors.order_customer_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.order_customer_name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      Product *
                      <InfoTooltip text="Select the product being manufactured. This automatically links the associated workflow so production follows the correct controlled process (ISO §8.5)." />
                    </label>
                    <select className={`input ${fieldErrors.order_product_id ? 'border-red-500' : ''}`} value={formData.product_id}
                      onChange={(e) => {
                        if (fieldErrors.order_product_id) setFieldErrors((prev) => ({ ...prev, order_product_id: null }));
                        handleProductChange(e.target.value);
                      }}
                      onBlur={(e) => handleBlur('order_product_id', e.target.value)}
                      required>
                      <option value="">Select product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.product_name}</option>
                      ))}
                    </select>
                    {fieldErrors.order_product_id && <p className="text-red-600 text-xs mt-1">{fieldErrors.order_product_id}</p>}
                  </div>
                  <div>
                    <label className="label">Quantity *</label>
                    <input type="number" className={`input ${fieldErrors.order_quantity ? 'border-red-500' : ''}`} value={formData.quantity}
                      onChange={(e) => {
                        if (fieldErrors.order_quantity) setFieldErrors((prev) => ({ ...prev, order_quantity: null }));
                        setFormData({ ...formData, quantity: e.target.value });
                      }}
                      onBlur={(e) => handleBlur('order_quantity', e.target.value)}
                      min="1" required />
                    {fieldErrors.order_quantity && <p className="text-red-600 text-xs mt-1">{fieldErrors.order_quantity}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label">Order Date *</label>
                    <input type="date" className="input" value={formData.order_date}
                      onChange={(e) => setFormData({ ...formData, order_date: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">Due Date *</label>
                    <input type="date" className="input" value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">Priority</label>
                    <select className="input" value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                {editingId && (
                  <div>
                    <label className="label">Status</label>
                    <select className="input" value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="label">Notes</label>
                  <textarea className="input" rows="3" maxLength={2000} value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={resetModal} className="btn btn-secondary">Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Order' : 'Create Order'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Order?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                Are you sure you want to delete order <strong>{deleteConfirm.orderNumber}</strong>? This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Orders;
