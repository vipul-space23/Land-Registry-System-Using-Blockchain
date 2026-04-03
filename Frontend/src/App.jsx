// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import ScrollToTop from './components/ScrollToTop';
import "leaflet/dist/leaflet.css";

// Context
import { BuyerProvider } from './context/BuyerContext';

// Public Pages
import SignUpPage from './pages/auth/SignUpPage';
import LoginPage from './pages/auth/LoginPage';
import MainDashboard from './pages/Dashboard/MainDashboard';

import AboutUsPage from './pages/AboutUsPage';
import FAQPage from './pages/FAQPage';
import ContactUsPage from './pages/ContactUsPage';
import HowItWorksPage from './pages/HowItWorksPage';
import { SecurityPage, APIDocsPage, PrivacyPage, TermsPage } from './pages/LegalPages';

// Unified User Pages
import UserDashboard from './pages/User/UserDashboard';
import AddLandPage from './pages/User/AddLandPage';
import MyLandsPage from './pages/User/MyLandsPage';
import TransactionsPage from './pages/User/TransactionsPage';
import MarketplaceBrowse from './pages/User/MarketplaceBrowse';
import PropertyDetailsPage from './pages/User/PropertyDetails';
import ProfilePage from './pages/User/ProfilePage';
import MyOffersPage from './pages/User/MyOffersPage';

// LDR Pages
import LdrLayout from './components/LdrLayout';
import RegisterProperty from './pages/LDR/RegisterProperty';
import VerifiedUsers from './pages/LDR/VerifiedUsers';
import VerifyUsers from './pages/LDR/VerifyUsers';
import RegisteredPropertiesPage from './pages/LDR/RegisteredPropertiesPage';

// Other
import TaskDetailsPage from './pages/TaskDetailsPage';

const HomeRedirect = () => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user?.role) {
    const roleLower = user.role.toLowerCase();
    if (roleLower.includes('verifier') || roleLower === 'ldr officer') {
      return <Navigate to="/ldr-dashboard" replace />;
    }
    return <Navigate to="/user-dashboard" replace />;
  }

  return <MainDashboard />;
};

const LandDetailsPage = () => (
  <div className="py-24 text-center">Land Details Page Coming Soon!</div>
);

function App() {
  const location = useLocation();

  // ✅ Hide Header on ALL dashboard routes
  const hideHeader =
    location.pathname.startsWith('/user-dashboard') ||
    location.pathname.startsWith('/ldr');

  return (
    <BuyerProvider>
      <ScrollToTop />
      <div className="bg-gray-100 text-gray-800 min-h-screen flex flex-col uppercase font-sans">
        {!hideHeader && <Header />}

        <div className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicRoute />}>
              <Route path="/register" element={<SignUpPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* General Public Pages */}
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/api-docs" element={<APIDocsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
         
            <Route path="/land/:id" element={<LandDetailsPage />} />
       

            {/* ✅ Protected Area */}
            <Route element={<ProtectedRoute />}>
              {/* ✅ User Dashboard + Nested Routes */}
              <Route path="/user-dashboard" element={<UserDashboard />}>
                <Route path="add-land" element={<AddLandPage />} />
                <Route path="my-lands" element={<MyLandsPage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="browse-marketplace" element={<MarketplaceBrowse />} />
                <Route path="property/:id" element={<PropertyDetailsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="my-offers" element={<MyOffersPage />} />
              </Route>

              {/* ✅ LDR Dashboard Routes */}
              <Route
                path="/ldr-dashboard"
                element={
                  <LdrLayout activeTab="register">
                    <RegisterProperty />
                  </LdrLayout>
                }
              />
              <Route
                path="/ldr/verified-users"
                element={
                  <LdrLayout activeTab="verified">
                    <VerifiedUsers />
                  </LdrLayout>
                }
              />
              <Route
                path="/ldr/verify-users"
                element={
                  <LdrLayout activeTab="verify">
                    <VerifyUsers />
                  </LdrLayout>
                }
              />
              <Route
                path="/ldr/registerd-properties"
                element={
                  <LdrLayout activeTab="verify">
                    <RegisteredPropertiesPage />
                  </LdrLayout>
                }
              />
              
              

              {/* Task Details */}
              <Route path="/task/:taskId" element={<TaskDetailsPage />} />
            </Route>
          </Routes>
        </div>
      </div>
    </BuyerProvider>
  );
}

export default App;
