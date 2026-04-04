import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  getPurchaseOrders,
  createPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  getSuppliers,
} from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  PlusIcon,
  DocumentTextIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  ArrowRightIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_purchaseorders_guide_v1';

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
      label: 'What is a PO?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            A <strong>Purchase Order (PO)</strong> is a formal document that communicates your requirements to an external provider (supplier). Under ISO 9001:2015 §8.4.3, you must ensure that externally provided products and services meet your specified requirements.
          </p>
          <p>Purchase Orders in EZISO provide:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>A traceable record of what was ordered, from whom, and when</li>
            <li>Documented evidence that requirements were communicated to suppliers</li>
            <li>A delivery tracking trail linked to your Approved Supplier List</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'PO Workflow',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">A Purchase Order moves through these stages:</p>
          <div className="space-y-1.5">
            {[
              { status: 'Draft', color: 'bg-gray-100 text-gray-700', desc: 'PO is being prepared — not yet sent to supplier' },
              { status: 'Submitted', color: 'bg-blue-100 text-blue-700', desc: 'PO has been sent to the supplier' },
              { status: 'Acknowledged', color: 'bg-yellow-100 text-yellow-700', desc: 'Supplier has confirmed the order' },
              { status: 'Delivered', color: 'bg-green-100 text-green-700', desc: 'Goods/services received — awaiting inspection' },
              { status: 'Completed', color: 'bg-green-100 text-green-700', desc: 'Goods inspected and accepted' },
              { status: 'Cancelled', color: 'bg-red-100 text-red-700', desc: 'PO was cancelled before completion' },
            ].map((s) => (
              <div key={s.status} className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${s.color} min-w-[90px] text-center`}>{s.status}</span>
                <span className="text-xs text-gray-600">{s.desc}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">Use the arrow button in the Actions column to advance a PO to the next stage.</p>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.4):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>POs contain <strong>adequate description</strong> of what is being procured (Items/Description field)</li>
            <li>POs are linked to suppliers in the <strong>Approved Supplier List</strong></li>
            <li>Delivery dates are tracked and late deliveries are followed up</li>
            <li>Delivered goods have an associated <strong>Inspection Record</strong> before use in production</li>
            <li>Where applicable, POs reference relevant <strong>standards, specifications, or drawings</strong></li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: ISO §8.4.3 requires that you communicate to external providers requirements for approval of products, methods, processes, and equipment.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Purchase Orders</span>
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

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_COLORS = {
  draft: 'badge-gray',
  submitted: 'badge-blue',
  acknowledged: 'badge-yellow',
  delivered: 'badge-green',
  completed: 'badge-green',
  cancelled: 'badge-red',
};

const STATUS_FLOW = {
  draft: 'submitted',
  submitted: 'acknowledged',
  acknowledged: 'delivered',
  delivered: 'completed',
};

const EMPTY_FORM = {
  po_number: '',
  supplier_id: '',
  supplier_name: '',
  order_date: new Date().toISOString().split('T')[0],
  expected_delivery_date: '',
  items: '',
  total_value: '',
  currency: 'GBP',
  status: 'draft',
  notes: '',
  delivery_notes: '',
  received_date: '',
  received_by: '',
};

function formatCurrency(value, currency) {
  if (value === null || value === undefined || value === '') return '-';
  const num = parseFloat(value);
  if (isNaN(num)) return '-';
  if (currency === 'GBP') return `\u00A3${num.toFixed(2)}`;
  if (currency === 'USD') return `$${num.toFixed(2)}`;
  if (currency === 'EUR') return `\u20AC${num.toFixed(2)}`;
  return `${num.toFixed(2)} ${currency}`;
}

function Section8PurchaseOrders() {
  const { showError, showSuccess } = useToast();
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPO, setEditingPO] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, poNumber }
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [poResponse, supplierResponse] = await Promise.all([
        getPurchaseOrders(),
        getSuppliers(),
      ]);
      setPurchaseOrders(Array.isArray(poResponse.data) ? poResponse.data : []);
      setSuppliers(Array.isArray(supplierResponse.data) ? supplierResponse.data : []);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('po_number', formData.po_number);
    if (e1) errors.po_number = e1;
    const e2 = validateField('po_supplier_name', formData.supplier_name);
    if (e2) errors.po_supplier_name = e2;
    const e3 = validateField('po_order_date', formData.order_date);
    if (e3) errors.po_order_date = e3;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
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
      const dataToSend = {
        ...formData,
        total_value: formData.total_value === '' ? null : parseFloat(formData.total_value),
        expected_delivery_date: formData.expected_delivery_date || null,
        received_date: formData.received_date || null,
      };
      if (editingPO) {
        await updatePurchaseOrder(editingPO.id, dataToSend);
        showSuccess('Purchase order updated successfully');
      } else {
        await createPurchaseOrder(dataToSend);
        showSuccess('Purchase order created successfully');
      }
      setShowForm(false);
      setEditingPO(null);
      setFormData({ ...EMPTY_FORM });
      loadData();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save purchase order');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (po) => {
    setEditingPO(po);
    setFormData({
      po_number: po.po_number || '',
      supplier_id: po.supplier_id || '',
      supplier_name: po.supplier_name || '',
      order_date: po.order_date ? po.order_date.split('T')[0] : '',
      expected_delivery_date: po.expected_delivery_date ? po.expected_delivery_date.split('T')[0] : '',
      items: po.items || '',
      total_value: po.total_value !== null && po.total_value !== undefined ? po.total_value : '',
      currency: po.currency || 'GBP',
      status: po.status || 'draft',
      notes: po.notes || '',
      delivery_notes: po.delivery_notes || '',
      received_date: po.received_date ? po.received_date.split('T')[0] : '',
      received_by: po.received_by || '',
    });
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deletePurchaseOrder(deleteConfirm.id);
      showSuccess('Purchase order deleted successfully');
      setDeleteConfirm(null);
      loadData();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to delete purchase order');
    } finally {
      setDeleting(false);
    }
  };

  const handleAdvanceStatus = async (po) => {
    const nextStatus = STATUS_FLOW[po.status];
    if (!nextStatus) return;
    try {
      const updateData = { status: nextStatus };
      if (nextStatus === 'delivered') {
        updateData.received_date = new Date().toISOString().split('T')[0];
      }
      await updatePurchaseOrder(po.id, updateData);
      showSuccess(`Status updated to ${nextStatus}`);
      loadData();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to update status');
    }
  };

  const handleSupplierChange = (supplierId) => {
    const supplier = suppliers.find((s) => s.id === supplierId);
    setFormData({
      ...formData,
      supplier_id: supplierId,
      supplier_name: supplier ? (supplier.supplier_name || '') : formData.supplier_name,
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPO(null);
    setFormData({ ...EMPTY_FORM });
    setFieldErrors({});
  };

  // Statistics
  const totalPOs = purchaseOrders.length;
  const draftCount = purchaseOrders.filter((po) => po.status === 'draft').length;
  const submittedCount = purchaseOrders.filter((po) => po.status === 'submitted').length;
  const deliveredCount = purchaseOrders.filter((po) => po.status === 'delivered' || po.status === 'completed').length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Purchase Orders"
        description="Control of externally provided processes, products, and services (ISO 9001 Clause 8.4)"
        isoClause="8.4"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Purchase Orders' },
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
      sectionTitle="Purchase Orders"
      description="Control of externally provided processes, products, and services (ISO 9001 Clause 8.4)"
      isoClause="8.4"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Purchase Orders' },
      ]}
      actions={
        !showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Create PO
          </button>
        )
      }
    >
      <GettingStartedGuide />

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-900">{totalPOs}</div>
          <div className="text-sm text-gray-600">Total POs</div>
        </div>
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-500">{draftCount}</div>
          <div className="text-sm text-gray-600">Draft</div>
        </div>
        <div className="card border-t-4 border-blue-500 text-center">
          <div className="text-2xl font-bold text-blue-600">{submittedCount}</div>
          <div className="text-sm text-gray-600">Submitted</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-600">{deliveredCount}</div>
          <div className="text-sm text-gray-600">Delivered</div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {editingPO ? `Edit Purchase Order ${editingPO.po_number}` : 'New Purchase Order'}
            </h2>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  PO Number *
                  <InfoTooltip text="A unique reference number for this purchase order (e.g., PO-2026-001). Use a consistent format for easy retrieval during audits." />
                </label>
                <input
                  required
                  type="text"
                  className={`input ${fieldErrors.po_number ? 'border-red-500' : ''}`}
                  placeholder="e.g., PO-2026-001"
                  maxLength={100}
                  value={formData.po_number}
                  onChange={(e) => {
                    if (fieldErrors.po_number) setFieldErrors((prev) => ({ ...prev, po_number: null }));
                    setFormData({ ...formData, po_number: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('po_number', e.target.value)}
                />
                {fieldErrors.po_number && <p className="text-red-600 text-xs mt-1">{fieldErrors.po_number}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Date *
                </label>
                <input
                  required
                  type="date"
                  className={`input ${fieldErrors.po_order_date ? 'border-red-500' : ''}`}
                  value={formData.order_date}
                  onChange={(e) => {
                    if (fieldErrors.po_order_date) setFieldErrors((prev) => ({ ...prev, po_order_date: null }));
                    setFormData({ ...formData, order_date: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('po_order_date', e.target.value)}
                />
                {fieldErrors.po_order_date && <p className="text-red-600 text-xs mt-1">{fieldErrors.po_order_date}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier
                  <InfoTooltip text="Select from your Approved Supplier List. ISO §8.4 requires you to use evaluated and approved external providers." />
                </label>
                <select
                  className="input"
                  value={formData.supplier_id}
                  onChange={(e) => handleSupplierChange(e.target.value)}
                >
                  <option value="">-- Select supplier or type below --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.supplier_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier Name *
                </label>
                <input
                  required
                  type="text"
                  className={`input ${fieldErrors.po_supplier_name ? 'border-red-500' : ''}`}
                  placeholder="Supplier company name"
                  maxLength={200}
                  value={formData.supplier_name}
                  onChange={(e) => {
                    if (fieldErrors.po_supplier_name) setFieldErrors((prev) => ({ ...prev, po_supplier_name: null }));
                    setFormData({ ...formData, supplier_name: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('po_supplier_name', e.target.value)}
                />
                {fieldErrors.po_supplier_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.po_supplier_name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Delivery Date
                  <InfoTooltip text="Record the agreed delivery date. Late deliveries should be followed up and may require a SCAR if they impact quality." />
                </label>
                <input
                  type="date"
                  className="input"
                  value={formData.expected_delivery_date}
                  onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Track the PO through its lifecycle: Draft → Submitted → Acknowledged → Delivered → Completed. Use the arrow button in the table to advance status quickly." />
                </label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Value
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="input"
                  placeholder="0.00"
                  value={formData.total_value}
                  onChange={(e) => setFormData({ ...formData, total_value: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  className="input"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                >
                  <option value="GBP">GBP</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Items / Description
                  <InfoTooltip text="ISO §8.4.3 requires adequate description of what is being procured. Include part numbers, quantities, specifications, standards, or drawings referenced." />
                </label>
                <textarea
                  rows="3"
                  className="input"
                  placeholder="Description of items or services ordered..."
                  maxLength={5000}
                  value={formData.items}
                  onChange={(e) => setFormData({ ...formData, items: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  rows="2"
                  className="input"
                  placeholder="Any additional notes..."
                  maxLength={2000}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              {(editingPO || formData.status === 'delivered' || formData.status === 'completed') && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Notes
                    </label>
                    <textarea
                      rows="2"
                      className="input"
                      placeholder="Notes about the delivery..."
                      maxLength={2000}
                      value={formData.delivery_notes}
                      onChange={(e) => setFormData({ ...formData, delivery_notes: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Received Date
                    </label>
                    <input
                      type="date"
                      className="input"
                      value={formData.received_date}
                      onChange={(e) => setFormData({ ...formData, received_date: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Received By
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Name of person who received the goods"
                      maxLength={200}
                      value={formData.received_by}
                      onChange={(e) => setFormData({ ...formData, received_by: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingPO ? 'Update Purchase Order' : 'Create Purchase Order'}
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Purchase Orders Table */}
      {purchaseOrders.length === 0 && !showForm ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <DocumentTextIcon className="w-8 h-8 text-gray-400" />
          </div>
          <p className="empty-state-title">No Purchase Orders</p>
          <p className="empty-state-text">
            Create purchase orders to track externally provided products and services. ISO §8.4 requires documented evidence that requirements are communicated to suppliers.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4">
            <PlusIcon className="w-5 h-5 mr-2" />
            Create First Purchase Order
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PO #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Delivery</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                      {po.po_number}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                      {po.supplier_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate" title={po.items}>
                      {po.items || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                      {po.order_date ? new Date(po.order_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                      {po.expected_delivery_date ? new Date(po.expected_delivery_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                      {formatCurrency(po.total_value, po.currency)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge ${STATUS_COLORS[po.status] || 'badge-gray'} text-xs`}>
                        {po.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex gap-2">
                        {STATUS_FLOW[po.status] && (
                          <button
                            onClick={() => handleAdvanceStatus(po)}
                            className="text-green-600 hover:text-green-800"
                            title={`Advance to ${STATUS_FLOW[po.status]}`}
                          >
                            <ArrowRightIcon className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(po)}
                          className="text-indigo-600 hover:text-indigo-800"
                          title="Edit purchase order"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({ id: po.id, poNumber: po.po_number })}
                          className="text-red-600 hover:text-red-800"
                          title="Delete purchase order"
                        >
                          <TrashIcon className="w-5 h-5" />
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

      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">ISO 9001:2015 Clause 8.4 - External Providers</h3>
        <p className="text-sm text-gray-700 mb-2">
          The organization shall ensure that externally provided processes, products, and services conform to requirements.
          Purchase orders provide documented evidence of requirements communicated to external providers.
        </p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>Define requirements for products, processes, or services to be provided</li>
          <li>Ensure external providers meet specified purchasing requirements</li>
          <li>Verify received products and services against purchase order specifications</li>
        </ul>
      </div>

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Purchase Order?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                Are you sure you want to delete <strong>{deleteConfirm.poNumber}</strong>? This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete PO'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section8PurchaseOrders;
