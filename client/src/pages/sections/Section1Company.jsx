import React, { useState, useEffect } from 'react';
import SectionContainer from '../../components/SectionContainer';
import {
  PencilIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  ShieldCheckIcon,
  StarIcon,
  WrenchScrewdriverIcon,
  InformationCircleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { getCompanyInfo, updateCompanyInfo } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

// ─────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────

const GUIDE_KEY = 'eziso_section1_guide_v1';

const PROFILE_FIELDS = [
  'companyName', 'industry', 'location', 'employees',
  'yearEstablished', 'productsServices', 'keyCustomers',
  'facilitiesDescription', 'certifications',
];

// ─────────────────────────────────────────────────────────
// Helper components
// ─────────────────────────────────────────────────────────

/** Hoverable ? tooltip — same pattern as Documents page */
function InfoTooltip({ content, wide = false }) {
  return (
    <span className="relative inline-flex items-center group/tip ml-1.5 cursor-help align-middle">
      <span className="w-4 h-4 rounded-full bg-gray-100 text-gray-400 text-[10px] font-bold flex items-center justify-center group-hover/tip:bg-blue-100 group-hover/tip:text-blue-600 transition-colors select-none leading-none">
        ?
      </span>
      <span className={`absolute left-6 top-0 z-[60] ${wide ? 'w-80' : 'w-64'} bg-gray-900 text-white text-xs rounded-xl p-3 shadow-2xl leading-relaxed pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150 whitespace-normal`}>
        {content}
        <span className="absolute right-full top-3 border-4 border-transparent border-r-gray-900" />
      </span>
    </span>
  );
}

/** Profile completion progress bar */
function CompletionBar({ info }) {
  const filled  = PROFILE_FIELDS.filter(f => info[f] && String(info[f]).trim().length > 0).length;
  const pct     = Math.round((filled / PROFILE_FIELDS.length) * 100);
  const color   = pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-primary-500' : 'bg-amber-500';
  const label   = pct === 100 ? 'Complete' : pct >= 60 ? 'Good progress' : 'Incomplete';

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap font-medium">
        {filled}/{PROFILE_FIELDS.length} fields · {label}
      </span>
    </div>
  );
}

/** Collapsible ISO guidance banner */
function GettingStartedGuide() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(GUIDE_KEY) === 'true'; } catch { return false; }
  });

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem(GUIDE_KEY, 'true'); } catch {}
  };
  const reopen = () => {
    setDismissed(false);
    try { localStorage.removeItem(GUIDE_KEY); } catch {}
  };

  if (dismissed) {
    return (
      <button onClick={reopen} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-primary-600 transition-colors mb-4">
        <InformationCircleIcon className="w-4 h-4" />
        Show Section 1 guidance
      </button>
    );
  }

  return (
    <div className="card mb-5 border-blue-100 bg-gradient-to-br from-blue-50/60 to-white">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
            <BuildingOfficeIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Section 1 — Company Introduction</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              This page gives auditors, customers and new staff an instant picture of your organisation.
            </p>
          </div>
        </div>
        <button onClick={dismiss} className="text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 ml-4">
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Why it matters */}
        <div className="bg-white rounded-xl border border-blue-100 p-3">
          <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
            <ShieldCheckIcon className="w-3.5 h-3.5" /> Why it matters
          </p>
          <p className="text-[11px] text-gray-500 leading-snug">
            ISO auditors read this first. It tells them the scale of your business, what you make or do, and whether your QMS scope is appropriate. A complete profile builds instant credibility.
          </p>
        </div>

        {/* What auditors check */}
        <div className="bg-white rounded-xl border border-blue-100 p-3">
          <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
            <StarIcon className="w-3.5 h-3.5" /> What auditors look for
          </p>
          <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
            <li>✓ Clear description of products/services</li>
            <li>✓ Number of employees and location</li>
            <li>✓ Existing certifications listed</li>
            <li>✓ Facilities and capabilities described</li>
          </ul>
        </div>

        {/* Tips */}
        <div className="bg-white rounded-xl border border-blue-100 p-3">
          <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
            <SparklesIcon className="w-3.5 h-3.5" /> Tips for a strong profile
          </p>
          <ul className="text-[11px] text-gray-500 leading-snug space-y-0.5">
            <li>• Write Products & Services in 2–3 sentences</li>
            <li>• Name your 3–5 largest customers</li>
            <li>• Include floor space and key equipment</li>
            <li>• List every certification by full name</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/** A single labelled info row in view mode */
function InfoRow({ icon: Icon, label, value, span = false }) {
  const empty = !value || String(value).trim().length === 0;
  return (
    <div className={span ? 'col-span-full' : ''}>
      <dt className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {label}
      </dt>
      <dd className={`text-sm leading-relaxed ${empty ? 'text-gray-300 italic' : 'text-gray-800'}`}>
        {empty ? 'Not provided yet' : String(value)}
      </dd>
    </div>
  );
}

/** Character counter for textareas */
function CharCount({ current, max }) {
  const pct = current / max;
  return (
    <span className={`text-[11px] ${pct > 0.9 ? 'text-amber-500 font-medium' : 'text-gray-400'}`}>
      {current}/{max}
    </span>
  );
}

/** Form section divider */
function FormSection({ icon: Icon, title, hint, children }) {
  return (
    <div className="pt-5 first:pt-0">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
        <div className="p-1.5 bg-gray-100 rounded-lg">
          <Icon className="w-4 h-4 text-gray-500" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
          {hint && <p className="text-xs text-gray-400 leading-snug">{hint}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

/** Loading skeleton */
function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl" />)}
      </div>
      <div className="h-8 bg-gray-100 rounded-lg w-3/4" />
      <div className="h-40 bg-gray-100 rounded-xl" />
      <div className="h-32 bg-gray-100 rounded-xl" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────

function Section1Company() {
  const { showError, showSuccess } = useToast();
  const [isEditing, setIsEditing]   = useState(false);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [errors, setErrors]         = useState({});
  const [formError, setFormError]   = useState('');
  const [companyInfo, setCompanyInfo] = useState({
    companyName: '', industry: '', location: '', employees: '',
    yearEstablished: '', productsServices: '', keyCustomers: '',
    facilitiesDescription: '', certifications: '',
  });

  useEffect(() => { loadCompanyInfo(); }, []);

  const loadCompanyInfo = async () => {
    try {
      setLoading(true);
      const response = await getCompanyInfo();
      if (response.data) {
        setCompanyInfo({
          companyName:          response.data.companyName          || '',
          industry:             response.data.industry             || '',
          location:             response.data.location             || '',
          employees:            response.data.employees            || '',
          yearEstablished:      response.data.yearEstablished      || '',
          productsServices:     response.data.productsServices     || '',
          keyCustomers:         response.data.keyCustomers         || '',
          facilitiesDescription:response.data.facilitiesDescription|| '',
          certifications:       response.data.certifications       || '',
        });
      }
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to load company information');
    } finally {
      setLoading(false);
    }
  };

  const set = (field, value) => {
    setCompanyInfo(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateForm = () => {
    const e = {};
    if (!companyInfo.companyName || companyInfo.companyName.trim().length < 2)
      e.companyName = 'Company name must be at least 2 characters';
    if (!companyInfo.industry || companyInfo.industry.trim().length < 2)
      e.industry = 'Industry sector must be at least 2 characters';
    if (companyInfo.employees && (isNaN(companyInfo.employees) || companyInfo.employees < 1))
      e.employees = 'Must be a positive number';
    if (companyInfo.yearEstablished) {
      const y = parseInt(companyInfo.yearEstablished);
      if (isNaN(y) || y < 1800 || y > new Date().getFullYear())
        e.yearEstablished = `Year must be 1800–${new Date().getFullYear()}`;
    }
    if (companyInfo.productsServices?.length > 1000)
      e.productsServices = 'Exceeds 1000 character limit';
    if (companyInfo.keyCustomers?.length > 1000)
      e.keyCustomers = 'Exceeds 1000 character limit';
    if (companyInfo.facilitiesDescription?.length > 2000)
      e.facilitiesDescription = 'Exceeds 2000 character limit';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateForm()) { setFormError('Please correct the errors below'); return; }
    try {
      setSaving(true);
      await updateCompanyInfo({
        ...companyInfo,
        employees:       companyInfo.employees       ? parseInt(companyInfo.employees)       : null,
        yearEstablished: companyInfo.yearEstablished ? parseInt(companyInfo.yearEstablished) : null,
      });
      setIsEditing(false);
      setErrors({});
      showSuccess('Company information saved');
      await loadCompanyInfo();
    } catch (error) {
      const msg = error.response?.data?.error?.message || 'Failed to save company information';
      showError(msg);
      setFormError(msg);
      const details = error.response?.data?.error?.details;
      if (Array.isArray(details)) {
        const fe = {};
        details.forEach(d => { fe[d.field] = d.message; });
        setErrors(fe);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setErrors({});
    setFormError('');
    loadCompanyInfo();
  };

  if (loading) {
    return (
      <SectionContainer sectionNumber="1" sectionTitle="Company Introduction" description="Loading…">
        <LoadingSkeleton />
      </SectionContainer>
    );
  }

  const isEmpty = PROFILE_FIELDS.every(f => !companyInfo[f] || String(companyInfo[f]).trim().length === 0);

  return (
    <SectionContainer
      sectionNumber="1"
      sectionTitle="Company Introduction"
      description="Organisational background, products, services and key information for auditors and stakeholders"
      isoClause="Context"
      actions={
        !isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn btn-primary">
            <PencilIcon className="w-4 h-4" />
            {isEmpty ? 'Complete Profile' : 'Edit Profile'}
          </button>
        )
      }
    >

      {/* ── Guidance banner ─────────────────────── */}
      <GettingStartedGuide />

      {/* ── Profile completion bar ──────────────── */}
      <div className="mb-5">
        <CompletionBar info={companyInfo} />
      </div>

      {isEditing ? (
        /* ══════════════════════════════════════════
           EDIT MODE
           ══════════════════════════════════════════ */
        <div className="card">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Edit Company Profile</h2>
              <p className="text-xs text-gray-400 mt-0.5">Fill in as many fields as possible — auditors use this page as a quick reference.</p>
            </div>
            <button onClick={handleCancel} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-5">
              <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-0 divide-y divide-gray-100">

            {/* ── Group 1: Organisation ─────────── */}
            <FormSection
              icon={BuildingOfficeIcon}
              title="Organisation"
              hint="Basic facts about your company — the first thing an auditor reads."
            >
              {/* Company Name */}
              <div>
                <label className="label flex items-center">
                  Company Name <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip content="Your full registered trading name. Use the legal name as it appears on your certification documents, not an abbreviation." />
                </label>
                <input
                  type="text"
                  className={`input ${errors.companyName ? 'border-red-400' : ''}`}
                  placeholder="e.g. Acme Manufacturing Ltd"
                  value={companyInfo.companyName}
                  onChange={e => set('companyName', e.target.value)}
                />
                {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>}
              </div>

              {/* Industry */}
              <div>
                <label className="label flex items-center">
                  Industry / Sector <span className="text-red-500 ml-0.5">*</span>
                  <InfoTooltip content="The primary sector your business operates in. This helps auditors understand your operational context. Be specific — 'Precision Engineering' is better than just 'Manufacturing'." />
                </label>
                <input
                  type="text"
                  className={`input ${errors.industry ? 'border-red-400' : ''}`}
                  placeholder="e.g. Precision Engineering, Food Manufacturing, IT Services"
                  value={companyInfo.industry}
                  onChange={e => set('industry', e.target.value)}
                />
                {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
              </div>

              {/* Location */}
              <div>
                <label className="label flex items-center">
                  Location
                  <InfoTooltip content="Primary site address or city/country. If you have multiple sites, list the main one here — additional sites can be described in Facilities below." />
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Birmingham, UK"
                  value={companyInfo.location}
                  onChange={e => set('location', e.target.value)}
                />
              </div>

              {/* Year Established */}
              <div>
                <label className="label flex items-center">
                  Year Established
                  <InfoTooltip content="The year the company was founded or began trading. Auditors use this to understand your organisation's maturity and history." />
                </label>
                <input
                  type="number"
                  min="1800"
                  max={new Date().getFullYear()}
                  className={`input ${errors.yearEstablished ? 'border-red-400' : ''}`}
                  placeholder={`e.g. ${new Date().getFullYear() - 10}`}
                  value={companyInfo.yearEstablished}
                  onChange={e => set('yearEstablished', e.target.value)}
                />
                {errors.yearEstablished && <p className="text-red-500 text-xs mt-1">{errors.yearEstablished}</p>}
              </div>

              {/* Employees */}
              <div>
                <label className="label flex items-center">
                  Number of Employees
                  <InfoTooltip content="Total headcount including full-time and part-time staff. ISO auditors use this to calibrate the scale and complexity of your QMS — a 10-person company and a 500-person company will have very different systems." />
                </label>
                <input
                  type="number"
                  min="1"
                  className={`input ${errors.employees ? 'border-red-400' : ''}`}
                  placeholder="e.g. 25"
                  value={companyInfo.employees}
                  onChange={e => set('employees', e.target.value)}
                />
                {errors.employees && <p className="text-red-500 text-xs mt-1">{errors.employees}</p>}
              </div>

              {/* Certifications */}
              <div>
                <label className="label flex items-center">
                  Certifications Held
                  <InfoTooltip content="List all quality and management system certifications your company currently holds. Include the standard number and year, e.g. 'ISO 9001:2015'. This is especially important if you're applying for or renewing certification." />
                </label>
                <input
                  type="text"
                  maxLength={500}
                  className="input"
                  placeholder="e.g. ISO 9001:2015, ISO 14001:2015, AS9100"
                  value={companyInfo.certifications}
                  onChange={e => set('certifications', e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <CharCount current={companyInfo.certifications.length} max={500} />
                </div>
              </div>
            </FormSection>

            {/* ── Group 2: Products & Services ───── */}
            <FormSection
              icon={StarIcon}
              title="Products & Services"
              hint="What your company makes or does — this defines the scope of your QMS."
            >
              <div className="md:col-span-2">
                <label className="label flex items-center">
                  Products & Services Description
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">Describe what your company makes or delivers.</p>
                      <p className="mb-1">This directly informs the <strong>scope</strong> of your ISO certification. Auditors will check that your QMS covers everything listed here.</p>
                      <p className="text-gray-300">Good example: "We manufacture stainless steel precision valves and fittings for the oil &amp; gas industry, supplied to ATEX-rated specifications."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={4}
                  className={`input ${errors.productsServices ? 'border-red-400' : ''}`}
                  placeholder={`Describe what your company makes, provides or does. Include:\n• Main product lines or service types\n• Key materials, processes, or technologies\n• Industry standards or specs you work to (e.g. ATEX, FDA, BRC)`}
                  value={companyInfo.productsServices}
                  onChange={e => set('productsServices', e.target.value)}
                />
                <div className="flex items-start justify-between mt-1 gap-2">
                  {errors.productsServices
                    ? <p className="text-red-500 text-xs">{errors.productsServices}</p>
                    : <p className="text-xs text-gray-400">Aim for 2–4 sentences. This text may appear on your certification scope statement.</p>
                  }
                  <CharCount current={companyInfo.productsServices.length} max={1000} />
                </div>
              </div>
            </FormSection>

            {/* ── Group 3: Key Customers ─────────── */}
            <FormSection
              icon={UserGroupIcon}
              title="Key Customers"
              hint="Who you sell to — demonstrates the commercial context of your quality system."
            >
              <div className="md:col-span-2">
                <label className="label flex items-center">
                  Key Customers / Markets Served
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">List your most significant customers or market sectors.</p>
                      <p className="mb-1">This shows auditors the customer requirements your QMS must satisfy. If you supply large OEMs or regulated industries (aerospace, pharma, food), say so — it demonstrates why your QMS matters.</p>
                      <p className="text-gray-300">Example: "Tier 1 suppliers to the automotive sector including BMW, Jaguar Land Rover. Also supply the MoD under AQAP requirements."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={3}
                  className={`input ${errors.keyCustomers ? 'border-red-400' : ''}`}
                  placeholder={`List your 3–5 most significant customers or market sectors:\ne.g. Siemens, Rolls-Royce, NHS Supply Chain\nor: Tier 1 automotive suppliers, NHS trusts, local authorities`}
                  value={companyInfo.keyCustomers}
                  onChange={e => set('keyCustomers', e.target.value)}
                />
                <div className="flex items-start justify-between mt-1 gap-2">
                  {errors.keyCustomers
                    ? <p className="text-red-500 text-xs">{errors.keyCustomers}</p>
                    : <p className="text-xs text-gray-400">Include sectors if you can't name specific customers (e.g. "Aerospace, Defence, Oil &amp; Gas").</p>
                  }
                  <CharCount current={companyInfo.keyCustomers.length} max={1000} />
                </div>
              </div>
            </FormSection>

            {/* ── Group 4: Facilities ────────────── */}
            <FormSection
              icon={WrenchScrewdriverIcon}
              title="Facilities & Capabilities"
              hint="Your physical environment and equipment — helps auditors plan a site visit."
            >
              <div className="md:col-span-2">
                <label className="label flex items-center">
                  Facilities Description
                  <InfoTooltip wide content={
                    <>
                      <p className="font-semibold mb-1">Describe your premises, equipment and capabilities.</p>
                      <p className="mb-1">Auditors use this to understand your operational footprint before arriving on site. Include anything that directly affects product quality.</p>
                      <p className="text-gray-300">Example: "3,500 sq ft manufacturing facility in Birmingham. CNC machining centre (3-axis), MIG/TIG welding bays, temperature-controlled quality lab with CMM and hardness tester."</p>
                    </>
                  } />
                </label>
                <textarea
                  rows={4}
                  className={`input ${errors.facilitiesDescription ? 'border-red-400' : ''}`}
                  placeholder={`Describe your facility. Include:\n• Floor space and location(s)\n• Key plant, machinery or equipment\n• Specialist capabilities (clean room, temperature control, etc.)\n• Any quality lab or inspection equipment`}
                  value={companyInfo.facilitiesDescription}
                  onChange={e => set('facilitiesDescription', e.target.value)}
                />
                <div className="flex items-start justify-between mt-1 gap-2">
                  {errors.facilitiesDescription
                    ? <p className="text-red-500 text-xs">{errors.facilitiesDescription}</p>
                    : <p className="text-xs text-gray-400">Include multiple sites if applicable. Mention any equipment used in calibration or inspection.</p>
                  }
                  <CharCount current={companyInfo.facilitiesDescription.length} max={2000} />
                </div>
              </div>
            </FormSection>

          </form>

          {/* Sticky footer */}
          <div className="flex gap-3 mt-6 pt-5 border-t border-gray-100">
            <button type="submit" disabled={saving} onClick={handleSubmit} className="btn btn-primary">
              {saving ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving…
                </>
              ) : 'Save Changes'}
            </button>
            <button type="button" onClick={handleCancel} disabled={saving} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </div>

      ) : (
        /* ══════════════════════════════════════════
           VIEW MODE
           ══════════════════════════════════════════ */
        <div className="space-y-4">

          {/* ── Hero profile card ─────────────────── */}
          <div className="card">
            {/* Company name + edit nudge if empty */}
            {isEmpty ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                  <BuildingOfficeIcon className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-base font-semibold text-gray-700 mb-1">Your company profile is empty</h3>
                <p className="text-sm text-gray-400 max-w-sm mb-4">
                  Add your company details so auditors and staff can understand your organisation at a glance.
                </p>
                <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                  <PencilIcon className="w-4 h-4" />
                  Complete Profile
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <BuildingOfficeIcon className="w-7 h-7 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-bold text-gray-900">
                      {companyInfo.companyName || <span className="text-gray-300 italic font-normal">Company name not set</span>}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {companyInfo.industry || <span className="italic">Industry not set</span>}
                      {companyInfo.location && ` · ${companyInfo.location}`}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn btn-secondary text-xs flex-shrink-0"
                  >
                    <PencilIcon className="w-3.5 h-3.5" />
                    Edit
                  </button>
                </div>

                {/* Key stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  {[
                    { icon: UserGroupIcon,     label: 'Employees',    value: companyInfo.employees     ? `${companyInfo.employees} staff` : null },
                    { icon: CalendarDaysIcon,  label: 'Established',  value: companyInfo.yearEstablished ? String(companyInfo.yearEstablished) : null },
                    { icon: MapPinIcon,        label: 'Location',     value: companyInfo.location      || null },
                    { icon: ShieldCheckIcon,   label: 'Certifications', value: companyInfo.certifications || null },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="w-3.5 h-3.5 text-gray-400" />
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
                      </div>
                      {value
                        ? <p className="text-sm font-medium text-gray-800 leading-snug truncate" title={value}>{value}</p>
                        : <button onClick={() => setIsEditing(true)} className="text-xs text-primary-500 hover:text-primary-600 italic">Add →</button>
                      }
                    </div>
                  ))}
                </div>

                {/* Products & Services */}
                {companyInfo.productsServices ? (
                  <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-primary-600 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <StarIcon className="w-3.5 h-3.5" /> Products & Services
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{companyInfo.productsServices}</p>
                  </div>
                ) : (
                  <div className="border border-dashed border-gray-200 rounded-xl p-4 mb-4 text-center">
                    <p className="text-xs text-gray-400">No products & services description yet —
                      <button onClick={() => setIsEditing(true)} className="text-primary-500 hover:text-primary-600 ml-1">Add now →</button>
                    </p>
                  </div>
                )}

                {/* Key info grid */}
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  <InfoRow icon={UserGroupIcon}     label="Key Customers"    value={companyInfo.keyCustomers} />
                  <InfoRow icon={ShieldCheckIcon}   label="Certifications"   value={companyInfo.certifications} />
                  <InfoRow icon={WrenchScrewdriverIcon} label="Facilities & Capabilities" value={companyInfo.facilitiesDescription} span />
                </dl>
              </>
            )}
          </div>

          {/* ── Completion nudge ──────────────────── */}
          {!isEmpty && (() => {
            const missing = PROFILE_FIELDS.filter(f => !companyInfo[f] || String(companyInfo[f]).trim().length === 0);
            if (missing.length === 0) return null;
            const labels = {
              companyName: 'Company Name', industry: 'Industry', location: 'Location',
              employees: 'Employees', yearEstablished: 'Year Established',
              productsServices: 'Products & Services', keyCustomers: 'Key Customers',
              facilitiesDescription: 'Facilities', certifications: 'Certifications',
            };
            return (
              <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                <ExclamationTriangleIcon className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <p className="text-xs text-amber-700 flex-1">
                  <span className="font-semibold">Profile incomplete.</span> Missing: {missing.map(f => labels[f]).join(', ')}.
                </p>
                <button onClick={() => setIsEditing(true)} className="btn btn-secondary text-xs py-1 px-3 flex-shrink-0">
                  Complete
                </button>
              </div>
            );
          })()}

        </div>
      )}
    </SectionContainer>
  );
}

export default Section1Company;
