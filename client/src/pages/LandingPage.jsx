import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  DocumentCheckIcon,
  ShieldCheckIcon,
  ClockIcon,
  UsersIcon,
  ChartBarIcon,
  CloudArrowUpIcon,
  LockClosedIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: DocumentCheckIcon,
      title: 'ISO 9001:2015 Compliance',
      description: 'Complete digital Quality Management System with all required documentation and automated processes.',
    },
    {
      icon: CloudArrowUpIcon,
      title: 'Cloud Infrastructure',
      description: 'Enterprise-grade cloud platform with 99.9% uptime, automatic backups, and global accessibility.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Audit-Ready System',
      description: 'Organised evidence library, automated record-keeping, and instant report generation for audits.',
    },
    {
      icon: UsersIcon,
      title: 'Team Collaboration',
      description: 'Role-based access, real-time updates, and seamless workflow management for your entire team.',
    },
    {
      icon: ClockIcon,
      title: 'Time Optimisation',
      description: 'Reduce administrative overhead by 80%. Automated workflows and intelligent process management.',
    },
    {
      icon: ChartBarIcon,
      title: 'Analytics Dashboard',
      description: 'Real-time KPI tracking, compliance metrics, and actionable insights for continuous improvement.',
    },
    {
      icon: LockClosedIcon,
      title: 'Enterprise Security',
      description: 'Industry-standard encryption, multi-tenant isolation, and comprehensive data protection.',
    },
    {
      icon: DocumentCheckIcon,
      title: 'Document Control',
      description: 'Version control, digital approval workflows, audit trails, and controlled distribution.',
    },
  ];

  const benefits = [
    { text: 'Achieve ISO 9001:2015 certification 3x faster', metric: '3x' },
    { text: 'Reduce audit preparation time by 70%', metric: '70%' },
    { text: 'Eliminate 100% of paper-based processes', metric: '100%' },
    { text: 'Improve team productivity and accountability', metric: '+40%' },
    { text: 'Ensure continuous regulatory compliance', metric: '24/7' },
    { text: 'Track and resolve non-conformances efficiently', metric: '95%' },
  ];

  const modules = [
    { section: '1', name: 'Company Introduction', clause: 'Foundation' },
    { section: '4', name: 'Context of Organisation', clause: 'ISO 9001:2015 §4' },
    { section: '5', name: 'Leadership', clause: 'ISO 9001:2015 §5' },
    { section: '6', name: 'Planning', clause: 'ISO 9001:2015 §6' },
    { section: '7', name: 'Support', clause: 'ISO 9001:2015 §7' },
    { section: '8', name: 'Operation', clause: 'ISO 9001:2015 §8' },
    { section: '9', name: 'Performance Evaluation', clause: 'ISO 9001:2015 §9' },
    { section: '10', name: 'Improvement', clause: 'ISO 9001:2015 §10' },
  ];

  const stats = [
    { value: '100%', label: 'ISO 9001:2015 Compliant', sublabel: 'Certified Framework' },
    { value: '24/7', label: 'Access Anywhere', sublabel: 'Cloud Platform' },
    { value: '80%', label: 'Time Saved', sublabel: 'Automation' },
    { value: '99.9%', label: 'Uptime', sublabel: 'Enterprise SLA' },
  ];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Navigation ─────────────────────────────── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-200' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                <ShieldCheckIcon className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900 tracking-tight">EZISO</span>
            </div>

            {/* Nav actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate('/register')}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
              >
                Get Started
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────── */}
      <section className="relative pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary-50 to-white">
        <div className="max-w-5xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-100 border border-primary-200 text-primary-700 text-sm font-medium mb-8">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
            ISO 9001:2015 Quality Management Platform
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-gray-900 leading-tight tracking-tighter mb-6">
            Transform Your
            <span className="block text-primary-600">Quality Management</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-10">
            Achieve ISO 9001:2015 certification faster with a comprehensive cloud platform.
            Streamline compliance, eliminate paperwork, empower your team.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
            <button
              onClick={() => navigate('/register')}
              className="flex items-center justify-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold text-base hover:bg-primary-700 transition-colors shadow-sm"
            >
              Start Free Trial
              <ArrowRightIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3.5 bg-white text-gray-700 border border-gray-300 rounded-xl font-semibold text-base hover:bg-gray-50 transition-colors"
            >
              Explore Features
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 text-center shadow-sm">
                <div className="text-3xl font-black text-primary-600 mb-1">{stat.value}</div>
                <div className="text-xs font-semibold text-gray-700">{stat.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{stat.sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────── */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full border border-primary-200 mb-3 uppercase tracking-wider">
              Features
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Comprehensive tools designed for modern quality management teams
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-primary-300 hover:shadow-md transition-all duration-200"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ISO Modules ────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full border border-primary-200 mb-3 uppercase tracking-wider">
              ISO 9001:2015 Coverage
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">Complete Compliance</h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              All clauses and requirements in one integrated platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {modules.map((module, i) => (
              <div
                key={i}
                className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-primary-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 bg-primary-600 text-white font-bold text-sm rounded-lg mb-3">
                  {module.section}
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-1">{module.name}</h3>
                <p className="text-xs text-gray-400 font-medium">{module.clause}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ───────────────────────────────── */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-full border border-white/30 mb-3 uppercase tracking-wider">
              Why EZISO
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Measurable Results</h2>
            <p className="text-lg text-primary-100 max-w-xl mx-auto">
              Organisations achieving certification faster with proven outcomes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {benefits.map((benefit, i) => (
              <div
                key={i}
                className="flex items-start gap-4 bg-white/10 border border-white/20 rounded-xl p-5 hover:bg-white/20 transition-colors duration-200"
              >
                <CheckCircleIcon className="h-5 w-5 text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-2xl font-black text-white mb-0.5">{benefit.metric}</div>
                  <p className="text-primary-100 text-sm">{benefit.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full border border-primary-200 mb-3 uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">Simple Process</h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Get started in minutes, achieve certification in months
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Sign Up & Configure',
                description: 'Create your account in minutes. Add company details, set up team members, and configure your organisational structure.',
              },
              {
                step: '02',
                title: 'Build Your QMS',
                description: 'Use smart templates and workflows to complete each ISO clause. Upload documents and define your quality processes.',
              },
              {
                step: '03',
                title: 'Achieve Certification',
                description: 'Prepare confidently for audits with organised evidence. Generate compliance reports and demonstrate conformance.',
              },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 text-white font-black text-xl rounded-2xl mb-5 shadow-sm">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-primary-600 rounded-2xl p-12 shadow-sm">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
              Ready to Transform<br />Your QMS?
            </h2>
            <p className="text-primary-100 text-lg mb-8 max-w-lg mx-auto">
              Join organisations achieving ISO 9001:2015 certification faster with EZISO
            </p>
            <button
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary-700 rounded-xl font-bold text-base hover:bg-primary-50 transition-colors shadow-sm"
            >
              Start Your Free Trial
              <ArrowRightIcon className="h-5 w-5" />
            </button>
            <p className="text-primary-200 mt-5 text-sm">
              No credit card required · Full platform access · Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────── */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <ShieldCheckIcon className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold">EZISO</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Enterprise-grade ISO 9001:2015 Quality Management System platform.
                Built for modern teams.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Quick Access</h4>
              <ul className="space-y-2">
                <li>
                  <button onClick={() => navigate('/login')} className="text-gray-400 hover:text-white text-sm transition-colors">
                    Sign in to Platform
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/register')} className="text-gray-400 hover:text-white text-sm transition-colors">
                    Create Account
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Compliance</h4>
              <p className="text-gray-400 text-sm leading-relaxed">
                100% compliant with ISO 9001:2015 Quality Management System requirements.
              </p>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6">
            <p className="text-center text-gray-500 text-xs">
              &copy; {new Date().getFullYear()} EZISO. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default LandingPage;
