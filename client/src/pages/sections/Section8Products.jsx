import { extractApiError } from '../../utils/apiError';
import { validateField } from '../../utils/formValidate';
import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getWorkflows,
} from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  CubeIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

const GUIDE_KEY = 'eziso_section8_products_guide_v1';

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
      label: 'What is the Product Register?',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            The <strong>Product Register</strong> is a catalog of every product or service your organisation provides to customers. Under ISO 9001:2015 §8.2, you must <em>determine, review, and retain</em> the requirements for your products and services.
          </p>
          <p>Each product entry captures:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>A unique <strong>Product Code</strong> for traceability</li>
            <li>A linked <strong>Workflow</strong> defining how it is produced</li>
            <li>A <strong>Status</strong> to distinguish active, draft, and discontinued items</li>
          </ul>
          <p>Customer Orders are then linked to products, creating a traceable chain from order to production.</p>
        </div>
      ),
    },
    {
      label: 'Product Code Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold">Best practices for Product Codes:</p>
          <ul className="list-disc list-inside space-y-1.5 ml-2">
            <li>Use a consistent format: <strong>PREFIX-NNN</strong> (e.g., WDG-001, SVC-002)</li>
            <li>Include a category prefix to group similar products (e.g., HW- for hardware, SW- for software)</li>
            <li>Never reuse a code — if a product is discontinued, archive it rather than delete</li>
            <li>Match codes to your drawings, BOMs, or customer part numbers where possible</li>
            <li>Keep codes short (under 20 characters) for easy reference on shop-floor documents</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Auditors may ask to trace a customer order back to a specific product code and its associated workflow.</p>
        </div>
      ),
    },
    {
      label: 'Auditor Tips',
      content: (
        <div className="text-sm text-gray-700 space-y-2">
          <p className="font-semibold text-amber-700">What auditors look for (ISO §8.2):</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Evidence that customer requirements are <strong>determined and reviewed</strong> before accepting an order</li>
            <li>Products have <strong>documented specifications</strong> (description field + linked documents)</li>
            <li>Active products have an associated <strong>Workflow</strong> defining how they are produced</li>
            <li>Discontinued products are retained in the register (not deleted) for historical traceability</li>
            <li>Product codes match those used on customer POs, delivery notes, and inspection records</li>
          </ul>
          <p className="text-xs text-gray-500 mt-2">Tip: §8.2 requires you to retain documented information on customer requirements. Link relevant documents in the Documents section.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="card mb-6 border border-blue-200 bg-blue-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <InformationCircleIcon className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-900 text-sm">Getting Started — Product Register</span>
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

const INITIAL_FORM = {
  product_name: '',
  product_code: '',
  description: '',
  workflow_id: '',
  status: 'draft',
};

function Section8Products() {
  const { showError, showSuccess } = useToast();
  const [products, setProducts] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, workflowsRes] = await Promise.all([
        getProducts(),
        getWorkflows(),
      ]);
      setProducts(productsRes.data);
      setWorkflows(workflowsRes.data);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errors = {};
    const e1 = validateField('product_name', formData.product_name);
    if (e1) errors.product_name = e1;
    const e2 = validateField('product_code', formData.product_code);
    if (e2) errors.product_code = e2;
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
      if (editingProduct) {
        const response = await updateProduct(editingProduct.id, formData);
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? response.data : p))
        );
      } else {
        const response = await createProduct(formData);
        setProducts((prev) => [...prev, response.data]);
      }
      showSuccess(editingProduct ? 'Product updated successfully' : 'Product added successfully');
      handleCancel();
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      product_name: product.product_name || product.name || '',
      product_code: product.product_code || product.code || '',
      description: product.description || '',
      workflow_id: product.workflow_id || '',
      status: product.status || 'draft',
    });
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteConfirm.id);
      showSuccess('Product deleted successfully');
      setProducts((prev) => prev.filter((p) => p.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    } catch (error) {
      showError(error.response?.data?.error?.message || error.message || 'Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
    setFormData(INITIAL_FORM);
    setFieldErrors({});
  };

  const getWorkflowName = (workflowId) => {
    if (!workflowId) return '-';
    const wf = workflows.find((w) => w.id === workflowId);
    return wf ? wf.name : '-';
  };

  const getStatusBadge = (status) => {
    if (!status) return 'badge-gray';
    switch (status.toLowerCase()) {
      case 'active':
        return 'badge-green';
      case 'draft':
        return 'badge-yellow';
      case 'discontinued':
      case 'inactive':
        return 'badge-red';
      default:
        return 'badge-blue';
    }
  };

  // Stats
  const total = products.length;
  const active = products.filter((p) => p.status === 'active').length;
  const draft = products.filter((p) => p.status === 'draft').length;
  const discontinued = products.filter((p) => p.status === 'discontinued' || p.status === 'inactive').length;

  if (loading) {
    return (
      <SectionContainer
        sectionNumber="8"
        sectionTitle="Products & Services"
        description="Product/service catalog and specifications"
        isoClause="8.2"
        breadcrumbs={[
          { label: 'Section 8: Operations', path: '/section-8' },
          { label: 'Products' },
        ]}
      >
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 bg-gray-200 rounded" />)}
          </div>
          <div className="h-8 bg-gray-200 rounded w-48 mt-6" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-200 rounded" />)}
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer
      sectionNumber="8"
      sectionTitle="Products & Services"
      description="Product/service catalog and specifications"
      isoClause="8.2"
      breadcrumbs={[
        { label: 'Section 8: Operations', path: '/section-8' },
        { label: 'Products' },
      ]}
    >
      <GettingStartedGuide />

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card border-t-4 border-gray-400 text-center">
          <div className="text-2xl font-bold text-gray-900">{total}</div>
          <div className="text-sm text-gray-600">Total Products</div>
        </div>
        <div className="card border-t-4 border-green-500 text-center">
          <div className="text-2xl font-bold text-green-700">{active}</div>
          <div className="text-sm text-gray-600">Active</div>
        </div>
        <div className="card border-t-4 border-yellow-400 text-center">
          <div className="text-2xl font-bold text-yellow-700">{draft}</div>
          <div className="text-sm text-gray-600">Draft</div>
        </div>
        <div className="card border-t-4 border-red-400 text-center">
          <div className="text-2xl font-bold text-red-700">{discontinued}</div>
          <div className="text-sm text-gray-600">Discontinued</div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Product & Service Register</h2>
          <p className="text-sm text-gray-600 mt-1">
            Catalog of products and services with linked production workflows
          </p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Product
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h3>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name *
                  <InfoTooltip text="The full descriptive name of the product or service as it would appear on a customer order or delivery note." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.product_name ? 'border-red-500' : ''}`}
                  value={formData.product_name}
                  onChange={(e) => {
                    if (fieldErrors.product_name) setFieldErrors((prev) => ({ ...prev, product_name: null }));
                    setFormData({ ...formData, product_name: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('product_name', e.target.value)}
                  required
                  minLength={2}
                  maxLength={200}
                  placeholder="e.g., Widget A, Service Package B"
                />
                {fieldErrors.product_name && <p className="text-red-600 text-xs mt-1">{fieldErrors.product_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Code *
                  <InfoTooltip text="A unique identifier for this product (e.g., WDG-001). Use a consistent format — this code should match drawings, BOMs, and customer part numbers." />
                </label>
                <input
                  type="text"
                  className={`input ${fieldErrors.product_code ? 'border-red-500' : ''}`}
                  value={formData.product_code}
                  onChange={(e) => {
                    if (fieldErrors.product_code) setFieldErrors((prev) => ({ ...prev, product_code: null }));
                    setFormData({ ...formData, product_code: e.target.value });
                  }}
                  onBlur={(e) => handleBlur('product_code', e.target.value)}
                  required
                  minLength={1}
                  maxLength={100}
                  placeholder="e.g., WDG-001, SVC-002"
                />
                {fieldErrors.product_code && <p className="text-red-600 text-xs mt-1">{fieldErrors.product_code}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
                <InfoTooltip text="Document key specifications, customer requirements, or standards this product must meet. This supports ISO §8.2 requirements for retaining documented customer requirements." />
              </label>
              <textarea
                className="input"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                maxLength={2000}
                placeholder="Product or service description"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workflow
                  <InfoTooltip text="Link a production workflow to this product. Orders for this product will follow the selected workflow's steps. Required for full ISO §8.5 traceability." />
                </label>
                <select
                  className="input"
                  value={formData.workflow_id}
                  onChange={(e) => setFormData({ ...formData, workflow_id: e.target.value })}
                >
                  <option value="">-- No workflow --</option>
                  {workflows.map((wf) => (
                    <option key={wf.id} value={wf.id}>
                      {wf.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                  <InfoTooltip text="Active = available for new orders. Draft = under development. Discontinued = no longer produced — retain for historical traceability, do not delete." />
                </label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <CubeIcon className="w-8 h-8 text-gray-400" />
          </div>
          <p className="empty-state-title">No products or services defined yet</p>
          <p className="empty-state-text">
            Add the products and services your organisation provides to customers. Each product can be linked to a production workflow for full ISO §8.2 traceability.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4">
            <PlusIcon className="w-4 h-4 mr-2" />
            Add First Product
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workflow
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900">
                      {product.product_name || product.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {product.product_code || product.code || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {product.description || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {product.workflow_name || getWorkflowName(product.workflow_id)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${getStatusBadge(product.status)}`}>
                      {product.status || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <PencilIcon className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ id: product.id, name: product.product_name || product.name })}
                        className="text-red-600 hover:text-red-800"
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
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-sm">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-gray-900">Delete Product?</h3>
            </div>
            <div className="modal-body">
              <p className="text-sm text-gray-600">
                Are you sure you want to delete <strong>"{deleteConfirm.name}"</strong>? This cannot be undone.
              </p>
              <p className="text-xs text-amber-700 mt-2 bg-amber-50 p-2 rounded">
                Consider changing the status to "Discontinued" instead, to retain historical records.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

export default Section8Products;
