import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AcceptInvite from './pages/AcceptInvite';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import UserManagement from './pages/admin/UserManagement';
import Dashboard from './pages/Dashboard';
import Layout from './layouts/Layout';

// Section 0
import Documents from './pages/Documents';

// Section 1
import Section1Company from './pages/sections/Section1Company';

// Section 2
import Section2Scope from './pages/sections/Section2Scope';

// Section 3
import Section3QualityPolicy from './pages/sections/Section3QualityPolicy';

// Section 4
import Section4Context from './pages/sections/Section4Context';
import Section4SWOT from './pages/sections/Section4SWOT';
import Section4PESTLE from './pages/sections/Section4PESTLE';
import Section4Stakeholders from './pages/sections/Section4Stakeholders';
import Section4Documents from './pages/sections/Section4Documents';

// Section 5
import Section5Leadership from './pages/sections/Section5Leadership';
import Section5OrgChart from './pages/sections/Section5OrgChart';
import Section5Staff from './pages/sections/Section5Staff';
import Section5Documents from './pages/sections/Section5Documents';

// Section 6
import Section6Planning from './pages/sections/Section6Planning';
import Section6Risks from './pages/sections/Section6Risks';
import Section6Opportunities from './pages/sections/Section6Opportunities';
import Section6Objectives from './pages/sections/Section6Objectives';
import Section6Changes from './pages/sections/Section6Changes';
import Section6Documents from './pages/sections/Section6Documents';

// Section 7 - Use standalone pages for implemented features
import Section7Support from './pages/sections/Section7Support';
import Calibration from './pages/Calibration';
import Training from './pages/Training';
import Section7Communication from './pages/sections/Section7Communication';
import Section7Documents from './pages/sections/Section7Documents';

// Section 8 - Use standalone pages for implemented features
import Section8Operations from './pages/sections/Section8Operations';
import Section8Workflows from './pages/sections/Section8Workflows';
import Section8Products from './pages/sections/Section8Products';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import CertificateOfConformance from './pages/CertificateOfConformance';
import Suppliers from './pages/Suppliers';
import Section8PurchaseOrders from './pages/sections/Section8PurchaseOrders';
import Section8Documents from './pages/sections/Section8Documents';
import Scars from './pages/Scars';
import InspectionRecords from './pages/InspectionRecords';

// Section 9 - Use standalone pages for implemented features
import Section9Performance from './pages/sections/Section9Performance';
import Audits from './pages/Audits';
import ManagementReview from './pages/ManagementReview';
import CustomerFeedback from './pages/CustomerFeedback';
import AuditProgramme from './pages/AuditProgramme';
import Section9Documents from './pages/sections/Section9Documents';

// Section 10 - Use standalone pages for implemented features
import Section10Improvement from './pages/sections/Section10Improvement';
import NonConformances from './pages/NonConformances';
import Actions from './pages/Actions';
import Section10Trends from './pages/sections/Section10Trends';
import Section10Documents from './pages/sections/Section10Documents';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return !user ? children : <Navigate to="/dashboard" />;
}

function App() {
  return (
    <ToastProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing Page - Public */}
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/accept-invite" element={<AcceptInvite />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Dashboard */}
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

          {/* Section 0: Document Control */}
          <Route path="/documents" element={<PrivateRoute><Documents /></PrivateRoute>} />

          {/* Section 1: Company */}
          <Route path="/section-1" element={<PrivateRoute><Section1Company /></PrivateRoute>} />

          {/* Section 2: Scope */}
          <Route path="/section-2" element={<PrivateRoute><Section2Scope /></PrivateRoute>} />

          {/* Section 3: Quality Policy */}
          <Route path="/section-3" element={<PrivateRoute><Section3QualityPolicy /></PrivateRoute>} />

          {/* Section 4: Context */}
          <Route path="/section-4" element={<PrivateRoute><Section4Context /></PrivateRoute>} />
          <Route path="/section-4/swot" element={<PrivateRoute><Section4SWOT /></PrivateRoute>} />
          <Route path="/section-4/pestle" element={<PrivateRoute><Section4PESTLE /></PrivateRoute>} />
          <Route path="/section-4/stakeholders" element={<PrivateRoute><Section4Stakeholders /></PrivateRoute>} />
          <Route path="/section-4/documents" element={<PrivateRoute><Section4Documents /></PrivateRoute>} />

          {/* Section 5: Leadership */}
          <Route path="/section-5" element={<PrivateRoute><Section5Leadership /></PrivateRoute>} />
          <Route path="/section-5/org-chart" element={<PrivateRoute><Section5OrgChart /></PrivateRoute>} />
          <Route path="/section-5/staff" element={<PrivateRoute><Section5Staff /></PrivateRoute>} />
          <Route path="/section-5/documents" element={<PrivateRoute><Section5Documents /></PrivateRoute>} />

          {/* Section 6: Planning */}
          <Route path="/section-6" element={<PrivateRoute><Section6Planning /></PrivateRoute>} />
          <Route path="/section-6/risks" element={<PrivateRoute><Section6Risks /></PrivateRoute>} />
          <Route path="/section-6/opportunities" element={<PrivateRoute><Section6Opportunities /></PrivateRoute>} />
          <Route path="/section-6/objectives" element={<PrivateRoute><Section6Objectives /></PrivateRoute>} />
          <Route path="/section-6/changes" element={<PrivateRoute><Section6Changes /></PrivateRoute>} />
          <Route path="/section-6/documents" element={<PrivateRoute><Section6Documents /></PrivateRoute>} />

          {/* Section 7: Support */}
          <Route path="/section-7" element={<PrivateRoute><Section7Support /></PrivateRoute>} />
          <Route path="/section-7/calibration" element={<PrivateRoute><Calibration /></PrivateRoute>} />
          <Route path="/section-7/training" element={<PrivateRoute><Training /></PrivateRoute>} />
          <Route path="/section-7/communication" element={<PrivateRoute><Section7Communication /></PrivateRoute>} />
          <Route path="/section-7/documents" element={<PrivateRoute><Section7Documents /></PrivateRoute>} />

          {/* Section 8: Operations */}
          <Route path="/section-8" element={<PrivateRoute><Section8Operations /></PrivateRoute>} />
          <Route path="/section-8/workflows" element={<PrivateRoute><Section8Workflows /></PrivateRoute>} />
          <Route path="/section-8/products" element={<PrivateRoute><Section8Products /></PrivateRoute>} />
          <Route path="/section-8/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/section-8/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
          <Route path="/section-8/orders/:id/certificate" element={<PrivateRoute><CertificateOfConformance /></PrivateRoute>} />
          <Route path="/section-8/suppliers" element={<PrivateRoute><Suppliers /></PrivateRoute>} />
          <Route path="/section-8/purchase-orders" element={<PrivateRoute><Section8PurchaseOrders /></PrivateRoute>} />
          <Route path="/section-8/scars" element={<PrivateRoute><Scars /></PrivateRoute>} />
          <Route path="/section-8/inspection-records" element={<PrivateRoute><InspectionRecords /></PrivateRoute>} />
          <Route path="/section-8/documents" element={<PrivateRoute><Section8Documents /></PrivateRoute>} />

          {/* Section 9: Performance */}
          <Route path="/section-9" element={<PrivateRoute><Section9Performance /></PrivateRoute>} />
          <Route path="/section-9/audits" element={<PrivateRoute><Audits /></PrivateRoute>} />
          <Route path="/section-9/management-review" element={<PrivateRoute><ManagementReview /></PrivateRoute>} />
          <Route path="/section-9/customer-feedback" element={<PrivateRoute><CustomerFeedback /></PrivateRoute>} />
          <Route path="/section-9/audit-programme" element={<PrivateRoute><AuditProgramme /></PrivateRoute>} />
          <Route path="/section-9/documents" element={<PrivateRoute><Section9Documents /></PrivateRoute>} />

          {/* Section 10: Improvement */}
          <Route path="/section-10" element={<PrivateRoute><Section10Improvement /></PrivateRoute>} />
          <Route path="/section-10/ncr" element={<PrivateRoute><NonConformances /></PrivateRoute>} />
          <Route path="/section-10/actions" element={<PrivateRoute><Actions /></PrivateRoute>} />
          <Route path="/section-10/trends" element={<PrivateRoute><Section10Trends /></PrivateRoute>} />
          <Route path="/section-10/documents" element={<PrivateRoute><Section10Documents /></PrivateRoute>} />

          {/* Profile & Admin */}
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/admin/users" element={<PrivateRoute><UserManagement /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ToastProvider>
  );
}

export default App;
