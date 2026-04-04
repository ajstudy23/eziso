import { extractApiError } from '../utils/apiError';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../components/SectionContainer';
import {
  getInspectionRecords,
  createInspectionRecord,
  updateInspectionRecord,
  deleteInspectionRecord,
  getOrders,
  getProducts,
} from '../services/api';
import { PlusIcon, ClipboardDocumentListIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

const GUIDE_KEY = 'eziso_section8_inspection_guide_v1';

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
      label: 'What are Inspection Records?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            <strong>Inspection Records</strong> are documented evidence that products have been verified against specified requirements before being released to the customer. ISO 9001:2015 §8.6 requires that you retain documented information to demonstrate conformity and identify the person authorising release.
          </p>
          <p>Four types of inspection are supported:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>Receiving</strong> — incoming goods from suppliers (links to Purchase Orders and supplier control)</li>
            <li><strong>In-Process</strong> — checks during production at workflow quality steps</li>
            <li><strong>Final</strong> — inspection before release to customer</li>
            <li><strong>Dispatch</strong> — verification at point of shipment</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Key Fields Explained',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Understanding the inspection form fields:</p>
          <ul className="space-y-1.5 ml-2">
            <li><strong>Inspection Criteria</strong> — The standard or specification used to judge conformity. Reference drawing numbers, revision levels, or acceptance criteria.</li>
            <li><strong>Result</strong> — Pass = all criteria met. Fail = criteria not met. Conditional Pass = minor deviations accepted with documented concession.</li>
            <li><strong>Disposition</strong> — Accept = release to next step. Reject = return/scrap. Rework = corrective action required. Hold = pending decision.</li>
            <li><strong>Findings</strong> — Document any observations, defects found, or deviations. Even on a pass, note anything notable for trending.</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.6):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Records show <strong>who inspected</strong> and when — inspector name and date are required</li>
            <li><strong>Acceptance criteria</strong> are documented — "visual inspection" alone is not sufficient</li>
            <li>Failed items have a <strong>disposition</strong> and don't get released without authorisation</li>
            <li>Pass rate trends are monitored — a declining pass rate should trigger corrective action</li>
            <li>Receiving inspections for critical components link back to <strong>Purchase Orders and supplier SCARs</strong></li>
            <li>Final inspection records exist for <strong>every completed order</strong> before delivery</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: Filter by type "Final" and check that every Completed order has an associated inspection record.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Inspection Records</span>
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

const INSPECTION_TYPES = ['receiving', 'in-process', 'final', 'dispatch'];
const RESULTS = ['pass', 'fail', 'conditional-pass'];
const DISPOSITIONS = ['accept', 'reject', 'rework', 'hold'];

const RESULT_COLORS = {
  pass: 'badge-green',
  fail: 'badge-red',
  'conditional-pass': 'badge-yellow',
};

const TYPE_COLORS = {
  receiving: 'bg-blue-50 text-blue-700',
  'in-process': 'bg-purple-50 text-purple-700',
  final: 'bg-green-50 text-green-700',
  dispatch: 'bg-orange-50 text-orange-700',
};

const emptyForm = {
  order_id: '',
  order_number: '',
  product_id: '',
  product_name: '',
  inspection_type: 'final',
  inspection_date: '',
  inspector: '',
  quantity_inspected: '',
  quantity_passed: '',
  quantity_failed: '0',
  result: 'pass',
  criteria: '',
  findings: '',
  disposition: 'accept',
  notes: '',
};

function InspectionRecords() {
  const { showSuccess, showError } = useToast();
  const [records, setRecords] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [createForm, setCreateForm] = useState({ ...emptyForm });
  const [createErrors, setCreateErrors] = useState({});
  const [editForm, setEditForm] = useState({ ...emptyForm });
  const [filterType, setFilterType] = useState('all');
  const [filterResult, setFilterResult] = useState('all');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [recRes, ordRes, prodRes] = await Promise.all([
        getInspectionRecords(),
        getOrders(),
        getProducts(),
      ]);
      setRecords(recRes.data?.items || recRes.data || []);
      setOrders(ordRes.data?.items || ordRes.data || []);
      setProducts(prodRes.data?.items || prodRes.data || []);
    } catch {
      showError('Failed to load inspection records');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (form) => {
    const errors = {};
    if (!form.order_id) errors.order_id = 'Order is required';
    if (!form.inspection_date) errors.inspection_date = 'Inspection date is required';
    if (!form.inspector?.trim()) errors.inspector = 'Inspector name is required';
    if (!form.quantity_inspected || Number(form.quantity_inspected) <= 0)
      errors.quantity_inspected = 'Must be a positive number';
    if (form.quantity_passed === '' || Number(form.quantity_passed) < 0)
      errors.quantity_passed = 'Required (0 or more)';
    return errors;
  };

  const handleOrderChange = (orderId, form, setForm) => {
    const order = orders.find((o) => o.id === orderId);
    setForm((p) => ({
      ...p,
      order_id: orderId,
      order_number: order ? (order.order_number || '') : '',
      product_id: order ? (order.product_id || '') : p.product_id,
      product_name: order && order.product_id
        ? (products.find((pr) => pr.id === order.product_id)?.product_name || '')
        : p.product_name,
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(createForm);
    if (Object.keys(errors).length > 0) { setCreateErrors(errors); return; }
    setSaving(true);
    try {
      await createInspectionRecord({
        ...createForm,
        quantity_inspected: Number(createForm.quantity_inspected),
        quantity_passed: Number(createForm.quantity_passed),
        quantity_failed: Number(createForm.quantity_failed || 0),
      });
      showSuccess('Inspection record created');
      setShowCreateModal(false);
      setCreateForm({ ...emptyForm });
      setCreateErrors({});
      loadAll();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to create record');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    setEditForm({
      order_id: record.order_id || '',
      order_number: record.order_number || '',
      product_id: record.product_id || '',
      product_name: record.product_name || '',
      inspection_type: record.inspection_type || 'final',
      inspection_date: record.inspection_date || '',
      inspector: record.inspector || '',
      quantity_inspected: String(record.quantity_inspected || ''),
      quantity_passed: String(record.quantity_passed || ''),
      quantity_failed: String(record.quantity_failed || '0'),
      result: record.result || 'pass',
      criteria: record.criteria || '',
      findings: record.findings || '',
      disposition: record.disposition || 'accept',
      notes: record.notes || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateInspectionRecord(editingRecord.id, {
        ...editForm,
        quantity_inspected: Number(editForm.quantity_inspected),
        quantity_passed: Number(editForm.quantity_passed),
        quantity_failed: Number(editForm.quantity_failed || 0),
      });
      showSuccess('Record updated');
      setEditingRecord(null);
      loadAll();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to update record');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteInspectionRecord(id);
      showSuccess('Record deleted');
      setDeleteConfirmId(null);
      loadAll();
    } catch (err) {
      showError(extractApiError(err) || 'Failed to delete record');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = records.filter((r) => {
    if (filterType !== 'all' && r.inspection_type !== filterType) return false;
    if (filterResult !== 'all' && r.result !== filterResult) return false;
    return true;
  });

  const passRate = records.length
    ? Math.round((records.filter((r) => r.result === 'pass').length / records.length) * 100)
    : 0;

  const RecordForm = ({ form, setForm, errors, setErrors, onSubmit, title }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Production Order *</label>
          <select
            className={`input ${errors.order_id ? 'border-red-500' : ''}`}
            value={form.order_id}
            onChange={(e) => {
              handleOrderChange(e.target.value, form, setForm);
              if (errors.order_id) setErrors((p) => ({ ...p, order_id: null }));
            }}
          >
            <option value="">Select order...</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>{o.order_number} — {o.customer_name}</option>
            ))}
          </select>
          {errors.order_id && <p className="text-red-600 text-xs mt-1">{errors.order_id}</p>}
        </div>
        <div>
          <label className="label">
            Inspection Type *
            <InfoTooltip text="Receiving = incoming goods from suppliers. In-Process = mid-production quality check. Final = before release to customer. Dispatch = at point of shipment." />
          </label>
          <select
            className="input"
            value={form.inspection_type}
            onChange={(e) => setForm((p) => ({ ...p, inspection_type: e.target.value }))}
          >
            {INSPECTION_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      {form.product_name && (
        <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded text-sm">
          Product: <span className="font-medium">{form.product_name}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Inspection Date *</label>
          <input
            type="date"
            className={`input ${errors.inspection_date ? 'border-red-500' : ''}`}
            value={form.inspection_date}
            onChange={(e) => {
              setForm((p) => ({ ...p, inspection_date: e.target.value }));
              if (errors.inspection_date) setErrors((p) => ({ ...p, inspection_date: null }));
            }}
          />
          {errors.inspection_date && <p className="text-red-600 text-xs mt-1">{errors.inspection_date}</p>}
        </div>
        <div>
          <label className="label">
            Inspector *
            <InfoTooltip text="The name of the person who performed the inspection. ISO §8.6 requires you to retain evidence of conformity and identify the person authorising release." />
          </label>
          <input
            type="text"
            className={`input ${errors.inspector ? 'border-red-500' : ''}`}
            placeholder="Inspector name"
            value={form.inspector}
            maxLength={200}
            onChange={(e) => {
              setForm((p) => ({ ...p, inspector: e.target.value }));
              if (errors.inspector) setErrors((p) => ({ ...p, inspector: null }));
            }}
          />
          {errors.inspector && <p className="text-red-600 text-xs mt-1">{errors.inspector}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label">Qty Inspected *</label>
          <input
            type="number"
            min="1"
            className={`input ${errors.quantity_inspected ? 'border-red-500' : ''}`}
            value={form.quantity_inspected}
            onChange={(e) => {
              setForm((p) => ({ ...p, quantity_inspected: e.target.value }));
              if (errors.quantity_inspected) setErrors((p) => ({ ...p, quantity_inspected: null }));
            }}
          />
          {errors.quantity_inspected && <p className="text-red-600 text-xs mt-1">{errors.quantity_inspected}</p>}
        </div>
        <div>
          <label className="label">Qty Passed *</label>
          <input
            type="number"
            min="0"
            className={`input ${errors.quantity_passed ? 'border-red-500' : ''}`}
            value={form.quantity_passed}
            onChange={(e) => {
              const passed = e.target.value;
              const failed = form.quantity_inspected ? Math.max(0, Number(form.quantity_inspected) - Number(passed)) : 0;
              setForm((p) => ({ ...p, quantity_passed: passed, quantity_failed: String(failed) }));
              if (errors.quantity_passed) setErrors((p) => ({ ...p, quantity_passed: null }));
            }}
          />
          {errors.quantity_passed && <p className="text-red-600 text-xs mt-1">{errors.quantity_passed}</p>}
        </div>
        <div>
          <label className="label">Qty Failed</label>
          <input
            type="number"
            min="0"
            className="input bg-gray-50"
            value={form.quantity_failed}
            readOnly
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Result *</label>
          <select
            className="input"
            value={form.result}
            onChange={(e) => setForm((p) => ({ ...p, result: e.target.value }))}
          >
            {RESULTS.map((r) => (
              <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1).replace('-', ' ')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">
            Disposition
            <InfoTooltip text="Accept = release product. Reject = do not use, return or scrap. Rework = correct and re-inspect. Hold = quarantine pending decision." />
          </label>
          <select
            className="input"
            value={form.disposition}
            onChange={(e) => setForm((p) => ({ ...p, disposition: e.target.value }))}
          >
            {DISPOSITIONS.map((d) => (
              <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label">
          Inspection Criteria / Acceptance Criteria
          <InfoTooltip text="Reference the standard, drawing, or specification used to judge conformity (e.g., 'Drawing REV-B dimensional check', 'ISO 9001 visual standard'). This is required evidence for ISO §8.6." />
        </label>
        <textarea
          className="input"
          rows="2"
          placeholder="e.g. Visual inspection per drawing rev. B, dimensional check per spec..."
          value={form.criteria}
          maxLength={2000}
          onChange={(e) => setForm((p) => ({ ...p, criteria: e.target.value }))}
        />
      </div>

      <div>
        <label className="label">Findings</label>
        <textarea
          className="input"
          rows="3"
          placeholder="Describe any defects, observations, or deviations found..."
          value={form.findings}
          maxLength={5000}
          onChange={(e) => setForm((p) => ({ ...p, findings: e.target.value }))}
        />
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea
          className="input"
          rows="2"
          value={form.notes}
          maxLength={2000}
          onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
        />
      </div>

      <div className="flex justify-end space-x-3 mt-6">
        <button
          type="button"
          onClick={() => {
            if (title === 'New Inspection Record') { setShowCreateModal(false); setCreateErrors({}); }
            else setEditingRecord(null);
          }}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? 'Saving...' : title === 'New Inspection Record' ? 'Create Record' : 'Save Changes'}
        </button>
      </div>
    </form>
  );

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Inspection Records"
        description="Section 8.6: Control of Externally Provided / Production Inspection Records"
        isoClause="8.6"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Inspection Records' },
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
      sectionTitle="Inspection Records"
      description="Section 8.6: Control of Externally Provided / Production Inspection Records"
      isoClause="8.6"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Inspection Records' },
      ]}
    >
      <GettingStartedGuide />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Inspection Record Register</h2>
          <p className="text-sm text-gray-600 mt-1">Documented evidence of product conformity and release authorisation</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary flex items-center">
          <PlusIcon className="w-5 h-5 mr-2" />
          New Record
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-700">{records.length}</div>
          <div className="text-sm font-medium text-gray-600">Total Records</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-700">{records.filter((r) => r.result === 'pass').length}</div>
          <div className="text-sm font-medium text-gray-600">Passed</div>
        </div>
        <div className="card border-t-4 border-red-500 text-center">
          <div className="text-2xl font-bold text-red-700">{records.filter((r) => r.result === 'fail').length}</div>
          <div className="text-sm font-medium text-gray-600">Failed</div>
        </div>
        <div className="card border-t-4 border-blue-500 text-center">
          <div className="text-2xl font-bold text-blue-700">{passRate}%</div>
          <div className="text-sm font-medium text-gray-600">Pass Rate</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex gap-1">
          <span className="text-xs font-medium text-gray-500 self-center mr-1">Type:</span>
          {['all', ...INSPECTION_TYPES].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded text-sm font-medium ${filterType === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {t === 'all' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-1 ml-4">
          <span className="text-xs font-medium text-gray-500 self-center mr-1">Result:</span>
          {['all', 'pass', 'fail', 'conditional-pass'].map((r) => (
            <button
              key={r}
              onClick={() => setFilterResult(r)}
              className={`px-3 py-1.5 rounded text-sm font-medium ${filterResult === r ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {r === 'all' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1).replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ClipboardDocumentListIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="empty-state-title">No inspection records found</p>
            <p className="empty-state-text">
              Create inspection records to document product conformity. ISO §8.6 requires retained evidence that products meet requirements before release.
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary mt-4">Create First Record</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inspector</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Result</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Disposition</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{record.order_number || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{record.product_name || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLORS[record.inspection_type] || 'bg-gray-100 text-gray-700'}`}>
                        {record.inspection_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{record.inspection_date || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.inspector}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="text-green-700 font-medium">{record.quantity_passed}</span>
                      <span className="text-gray-400">/{record.quantity_inspected}</span>
                      {record.quantity_failed > 0 && (
                        <span className="text-red-600 ml-1">({record.quantity_failed} fail)</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${RESULT_COLORS[record.result] || 'badge-gray'}`}>
                        {record.result}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 capitalize">{record.disposition || '-'}</td>
                    <td className="px-6 py-4 text-sm space-x-3">
                      <button onClick={() => openEdit(record)} className="text-primary-600 hover:text-primary-700 font-medium">Edit</button>
                      <button onClick={() => setDeleteConfirmId(record.id)} className="text-red-600 hover:text-red-700 font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => { setShowCreateModal(false); setCreateErrors({}); }}></div>
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full relative z-50">
              <h2 className="text-2xl font-bold mb-6">New Inspection Record</h2>
              <RecordForm
                form={createForm}
                setForm={setCreateForm}
                errors={createErrors}
                setErrors={setCreateErrors}
                onSubmit={handleCreateSubmit}
                title="New Inspection Record"
              />
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setEditingRecord(null)}></div>
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full relative z-50">
              <h2 className="text-2xl font-bold mb-2">Edit Inspection Record</h2>
              <p className="text-gray-600 mb-6">{editingRecord.order_number} — {editingRecord.inspection_type}</p>
              <RecordForm
                form={editForm}
                setForm={setEditForm}
                errors={{}}
                setErrors={() => {}}
                onSubmit={handleEditSubmit}
                title="Edit Inspection Record"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Record?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary">Cancel</button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                disabled={deleting}
                className="btn btn-danger"
              >
                {deleting ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default InspectionRecords;
