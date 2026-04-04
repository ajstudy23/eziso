import { extractApiError } from '../utils/apiError';
import { validateField } from '../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../components/SectionContainer';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { InformationCircleIcon, XMarkIcon, PlusIcon } from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_suppliers_guide_v1';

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
      label: 'What is the Approved Supplier List?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            The <strong>Approved Supplier List (ASL)</strong> is a register of external providers that have been evaluated and approved to supply products or services to your organisation. Under ISO 9001:2015 §8.4, you must control externally provided processes, products, and services.
          </p>
          <p>The ASL demonstrates that your organisation:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Evaluates suppliers before approving them for use</li>
            <li>Monitors supplier performance (quality and delivery)</li>
            <li>Takes action when supplier performance falls below standards (via SCARs)</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'What to Record',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Key fields and what to capture:</p>
          <ul className="space-y-1.5 ml-2">
            <li><strong>Products/Services Supplied</strong> — List the specific items this supplier provides (e.g., "Steel bar stock, fasteners"). Used to assess scope of approval.</li>
            <li><strong>Quality Rating</strong> — Your assessment: Excellent (≥98% conformance), Good (95–97%), Fair (90–94%), Poor (&lt;90%). Update after each delivery.</li>
            <li><strong>On-Time Delivery %</strong> — Track delivery performance over the last 12 months or rolling period. Below 85% should trigger a review or SCAR.</li>
            <li><strong>Notes</strong> — Record evaluation activities, certifications held (e.g., ISO 9001), or any conditions of approval.</li>
          </ul>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.4):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Evidence that suppliers are <strong>evaluated before use</strong> — notes field should record this</li>
            <li>Performance is <strong>monitored and reviewed</strong> — quality rating and delivery % should be kept current</li>
            <li>Poor suppliers have associated <strong>SCARs or corrective actions</strong></li>
            <li>The ASL is <strong>maintained and up to date</strong> — inactive/unapproved suppliers should be clearly indicated</li>
            <li>Purchased products are <strong>verified on receipt</strong> — link to Inspection Records</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: ISO §8.4 also requires you to communicate requirements to suppliers clearly — use Purchase Orders for this.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Approved Supplier List</span>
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

function Suppliers() {
  const { showSuccess, showError } = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    supplier_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    products_supplied: '',
    quality_rating: 'good',
    on_time_delivery: 100,
    notes: ''
  });

  const emptyForm = {
    supplier_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    products_supplied: '',
    quality_rating: 'good',
    on_time_delivery: 100,
    notes: ''
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const res = await getSuppliers();
      setSuppliers(res.data);
    } catch (error) {
      showError('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
  };

  const handleEdit = (supplier) => {
    setEditingId(supplier.id);
    setFormData({
      supplier_name: supplier.supplier_name || '',
      contact_person: supplier.contact_person || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      products_supplied: supplier.products_supplied || '',
      quality_rating: supplier.quality_rating || 'good',
      on_time_delivery: supplier.on_time_delivery ?? 100,
      notes: supplier.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await deleteSupplier(id);
      showSuccess('Supplier deleted');
      setDeleteConfirmId(null);
      loadSuppliers();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to delete supplier');
      showError(msg);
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
        await updateSupplier(editingId, formData);
        showSuccess('Supplier updated successfully');
      } else {
        await createSupplier(formData);
        showSuccess('Supplier added successfully');
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      loadSuppliers();
    } catch (error) {
      const msg = extractApiError(error, 'Failed to save supplier');
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setFieldErrors({});
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('supplier_name', formData.supplier_name);
    if (e1) errors.supplier_name = e1;
    const e2 = validateField('supplier_email', formData.email);
    if (e2) errors.supplier_email = e2;
    return errors;
  };

  const handleBlur = (fieldKey, value) => {
    const error = validateField(fieldKey, value);
    setFieldErrors((prev) => ({ ...prev, [fieldKey]: error }));
  };

  const getQualityBadgeColor = (rating) => {
    switch (rating) {
      case 'excellent': return 'badge-green';
      case 'good': return 'badge-blue';
      case 'fair': return 'badge-yellow';
      case 'poor': return 'badge-red';
      default: return 'badge-gray';
    }
  };

  // Stats
  const total = suppliers.length;
  const excellent = suppliers.filter((s) => s.quality_rating === 'excellent').length;
  const good = suppliers.filter((s) => s.quality_rating === 'good').length;
  const poor = suppliers.filter((s) => s.quality_rating === 'poor' || s.quality_rating === 'fair').length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Supplier Management"
        description="Approved Supplier List — Control of externally provided processes, products, and services"
        isoClause="8.4"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Suppliers' },
        ]}
      >
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 bg-gray-200 rounded" />)}
          </div>
          <div className="space-y-3 mt-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Supplier Management"
      description="Approved Supplier List — Control of externally provided processes, products, and services"
      isoClause="8.4"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Suppliers' },
      ]}
    >
      <GettingStartedGuide />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-900">{total}</div>
          <div className="text-sm text-gray-600">Total Suppliers</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-700">{excellent}</div>
          <div className="text-sm text-gray-600">Excellent</div>
        </div>
        <div className="card border-t-4 border-blue-500 text-center">
          <div className="text-2xl font-bold text-blue-700">{good}</div>
          <div className="text-sm text-gray-600">Good</div>
        </div>
        <div className="card border-t-4 border-red-400 text-center">
          <div className="text-2xl font-bold text-red-700">{poor}</div>
          <div className="text-sm text-gray-600">Fair / Poor</div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Approved Supplier List</h2>
          <p className="text-sm text-gray-600 mt-1">Evaluated and approved external providers</p>
        </div>
        <button onClick={handleAdd} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Supplier
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {editingId ? 'Edit Supplier' : 'Add New Supplier'}
            </h2>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier Name *
                </label>
                <input
                  type="text"
                  required
                  className={`input ${fieldErrors.supplier_name ? 'border-red-500' : ''}`}
                  minLength={2}
                  maxLength={200}
                  value={formData.supplier_name}
                  onChange={(e) => {
                    if (fieldErrors.supplier_name) setFieldErrors((prev) => ({ ...prev, supplier_name: null }));
                    setFormData({...formData, supplier_name: e.target.value});
                  }}
                  onBlur={(e) => handleBlur('supplier_name', e.target.value)}
                />
                {fieldErrors.supplier_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.supplier_name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Person
                </label>
                <input
                  type="text"
                  className="input"
                  maxLength={200}
                  value={formData.contact_person}
                  onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.supplier_email ? 'border-red-500' : ''}`}
                  maxLength={200}
                  value={formData.email}
                  onChange={(e) => {
                    if (fieldErrors.supplier_email) setFieldErrors((prev) => ({ ...prev, supplier_email: null }));
                    setFormData({...formData, email: e.target.value});
                  }}
                  onBlur={(e) => handleBlur('supplier_email', e.target.value)}
                />
                {fieldErrors.supplier_email && <p className="text-red-600 text-xs mt-1">{fieldErrors.supplier_email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  className="input"
                  maxLength={50}
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  className="input"
                  maxLength={500}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Products/Services Supplied
                  <InfoTooltip text="List the specific items or services this supplier provides. This defines the scope of their approval — they should only supply what is listed here." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Monomer, Polymer"
                  maxLength={1000}
                  value={formData.products_supplied}
                  onChange={(e) => setFormData({...formData, products_supplied: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quality Rating
                  <InfoTooltip text="Your assessment of this supplier's quality performance. Excellent ≥98% conformance, Good 95–97%, Fair 90–94%, Poor &lt;90%. Update regularly based on incoming inspection results." />
                </label>
                <select
                  className="input"
                  value={formData.quality_rating}
                  onChange={(e) => setFormData({...formData, quality_rating: e.target.value})}
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  On-Time Delivery % (0-100)
                  <InfoTooltip text="Percentage of orders delivered on or before the agreed date. Below 85% is typically a concern requiring supplier review. Update this periodically based on actual delivery records." />
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input"
                  value={formData.on_time_delivery}
                  onChange={(e) => setFormData({...formData, on_time_delivery: parseInt(e.target.value)})}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  className="input"
                  rows="3"
                  maxLength={2000}
                  placeholder="Certifications held, evaluation date, approval conditions..."
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Supplier' : 'Add Supplier'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {suppliers.length === 0 && !showForm ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
          </div>
          <p className="empty-state-title">No suppliers added yet</p>
          <p className="empty-state-text">
            Build your Approved Supplier List to demonstrate ISO §8.4 compliance. Add each external provider with their quality rating and delivery performance.
          </p>
          <button onClick={handleAdd} className="btn btn-primary mt-4">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add First Supplier
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Products</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quality Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">On-Time Delivery</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {suppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{supplier.supplier_name}</div>
                      {supplier.address && (
                        <div className="text-xs text-gray-500">{supplier.address}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {supplier.contact_person && (
                        <div className="text-sm text-gray-900">{supplier.contact_person}</div>
                      )}
                      {supplier.email && (
                        <div className="text-xs text-gray-500">{supplier.email}</div>
                      )}
                      {supplier.phone && (
                        <div className="text-xs text-gray-500">{supplier.phone}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {supplier.products_supplied || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getQualityBadgeColor(supplier.quality_rating)}`}>
                        {supplier.quality_rating}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">{supplier.on_time_delivery}%</div>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              supplier.on_time_delivery >= 95 ? 'bg-green-500' :
                              supplier.on_time_delivery >= 85 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${supplier.on_time_delivery}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${supplier.status === 'approved' ? 'badge-green' : 'badge-gray'}`}>
                        {supplier.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(supplier)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(supplier.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Delete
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

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-900">Delete Supplier?</h3>
            </div>
            <div className="modal-body">
              <p className="text-gray-600 text-sm">
                Are you sure you want to delete this supplier? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="btn btn-danger"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Supplier'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Suppliers;
