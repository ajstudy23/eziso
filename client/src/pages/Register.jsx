import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { CheckIcon, XMarkIcon, ExclamationTriangleIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

function Register() {
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
    score: 0
  });
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Calculate password strength on password change
  useEffect(() => {
    if (formData.password) {
      const strength = {
        hasMinLength: formData.password.length >= 8,
        hasUpperCase: /[A-Z]/.test(formData.password),
        hasLowerCase: /[a-z]/.test(formData.password),
        hasNumber: /\d/.test(formData.password),
        hasSpecialChar: /[@$!%*?&]/.test(formData.password),
      };

      const score = Object.values(strength).filter(Boolean).length;
      setPasswordStrength({ ...strength, score });
    } else {
      setPasswordStrength({
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
        score: 0
      });
    }
  }, [formData.password]);

  const validateField = (name, value) => {
    const errors = {};

    switch (name) {
      case 'companyName':
        if (value.length < 2) errors.companyName = 'Company name must be at least 2 characters';
        else if (value.length > 100) errors.companyName = 'Company name cannot exceed 100 characters';
        else if (!/^[a-zA-Z0-9\s\-&.,()]+$/.test(value)) errors.companyName = 'Company name contains invalid characters';
        break;

      case 'firstName':
        if (value.length < 2) errors.firstName = 'First name must be at least 2 characters';
        else if (value.length > 50) errors.firstName = 'First name cannot exceed 50 characters';
        else if (!/^[a-zA-Z\s\-']+$/.test(value)) errors.firstName = 'First name can only contain letters, spaces, hyphens, and apostrophes';
        break;

      case 'lastName':
        if (value.length < 2) errors.lastName = 'Last name must be at least 2 characters';
        else if (value.length > 50) errors.lastName = 'Last name cannot exceed 50 characters';
        else if (!/^[a-zA-Z\s\-']+$/.test(value)) errors.lastName = 'Last name can only contain letters, spaces, hyphens, and apostrophes';
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) errors.email = 'Please provide a valid email address';
        else if (value.length > 255) errors.email = 'Email cannot exceed 255 characters';
        break;

      case 'password':
        if (passwordStrength.score < 5) {
          errors.password = 'Password does not meet all requirements';
        }
        break;

      case 'confirmPassword':
        if (value !== formData.password) {
          errors.confirmPassword = 'Passwords do not match';
        }
        break;

      default:
        break;
    }

    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    // Clear field error on change
    if (fieldErrors[name]) {
      setFieldErrors({
        ...fieldErrors,
        [name]: null
      });
    }

    // Clear general error
    if (error) setError('');
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const errors = validateField(name, value);

    setFieldErrors({
      ...fieldErrors,
      ...errors
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    // Validate all fields
    const allFieldErrors = {};
    Object.keys(formData).forEach(key => {
      const errors = validateField(key, formData[key]);
      Object.assign(allFieldErrors, errors);
    });

    // Check for validation errors
    if (Object.keys(allFieldErrors).length > 0) {
      setFieldErrors(allFieldErrors);
      setError('Please fix the errors below');
      return;
    }

    // Final validation
    if (formData.password !== formData.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      setError('Passwords do not match');
      return;
    }

    if (passwordStrength.score < 5) {
      setError('Password does not meet all security requirements');
      return;
    }

    setLoading(true);

    try {
      await register({
        companyName: formData.companyName,
        industry: formData.industry,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password
      });
      navigate('/');
    } catch (err) {
      // Handle specific error messages from backend
      const errorMessage = err.response?.data?.error?.message || err.message || 'Registration failed. Please try again.';
      setError(errorMessage);

      // Scroll to top to show error
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength.score <= 2) return 'bg-red-500';
    if (passwordStrength.score <= 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength.score <= 2) return 'Weak';
    if (passwordStrength.score <= 4) return 'Medium';
    return 'Strong';
  };

  const RequirementItem = ({ met, text }) => (
    <div className="flex items-center gap-2 text-sm">
      {met ? (
        <CheckIcon className="w-4 h-4 text-green-600" />
      ) : (
        <XMarkIcon className="w-4 h-4 text-gray-400" />
      )}
      <span className={met ? 'text-green-700' : 'text-gray-600'}>{text}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-2xl">

        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm">
              <ShieldCheckIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">EZISO</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">Start your ISO 9001:2015 digital QMS today</p>
        </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 flex items-start gap-2">
            <ExclamationTriangleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company Information */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Company Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="label">Company Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`input ${fieldErrors.companyName ? 'border-red-500' : ''}`}
                  placeholder="Acme Corporation"
                  required
                />
                {fieldErrors.companyName && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.companyName}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="label">Industry *</label>
                <select
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="input"
                  required
                >
                  <option value="">Select Industry</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Technology">Technology</option>
                  <option value="Construction">Construction</option>
                  <option value="Education">Education</option>
                  <option value="Financial Services">Financial Services</option>
                  <option value="Retail">Retail</option>
                  <option value="Food & Beverage">Food & Beverage</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Admin User Information */}
          <div className="pt-2 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 pt-4">Administrator Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`input ${fieldErrors.firstName ? 'border-red-500' : ''}`}
                  placeholder="John"
                  required
                />
                {fieldErrors.firstName && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="label">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`input ${fieldErrors.lastName ? 'border-red-500' : ''}`}
                  placeholder="Doe"
                  required
                />
                {fieldErrors.lastName && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.lastName}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`input ${fieldErrors.email ? 'border-red-500' : ''}`}
                  placeholder="john@company.com"
                  maxLength={255}
                  required
                />
                {fieldErrors.email && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="label">Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setShowPasswordRequirements(true)}
                  className={`input ${fieldErrors.password ? 'border-red-500' : ''}`}
                  placeholder="Min. 8 characters"
                  minLength={8}
                  maxLength={128}
                  required
                />
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Password strength:</span>
                      <span className={`font-medium ${
                        passwordStrength.score <= 2 ? 'text-red-600' :
                        passwordStrength.score <= 4 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {getPasswordStrengthLabel()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${getPasswordStrengthColor()}`}
                        style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="label">Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`input ${fieldErrors.confirmPassword ? 'border-red-500' : ''}`}
                  placeholder="Re-enter password"
                  required
                />
                {fieldErrors.confirmPassword && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              {showPasswordRequirements && (
                <div className="md:col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-900 mb-3">Password must contain:</p>
                  <div className="space-y-2">
                    <RequirementItem met={passwordStrength.hasMinLength} text="At least 8 characters" />
                    <RequirementItem met={passwordStrength.hasUpperCase} text="One uppercase letter (A-Z)" />
                    <RequirementItem met={passwordStrength.hasLowerCase} text="One lowercase letter (a-z)" />
                    <RequirementItem met={passwordStrength.hasNumber} text="One number (0-9)" />
                    <RequirementItem met={passwordStrength.hasSpecialChar} text="One special character (@$!%*?&)" />
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || passwordStrength.score < 5}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <div className="text-center pt-2">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </div>

      </div>
    </div>
  );
}

export default Register;
