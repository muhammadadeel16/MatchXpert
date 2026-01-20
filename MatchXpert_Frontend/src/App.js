import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAPI } from "./contextAPI";

import Home from "./components/Homepage";
import LoginPage from "./components/LoginPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import RegisterPage from "./components/RegisterPage";
import UserInfoPage from "./components/UserInfoPage";
import EducationPage from "./components/EducationPage";
import ExperiencePage from "./components/ExperiencePage";
import CertificationsPage from "./components/CertificationsPage";
import SkillsPage from "./components/SkillsPage";
import ProjectsPage from "./components/ProjectsPage";
import ProfilePage from "./components/Profile/ProfilePage";
import CVPreviewPage from "./components/generateCV";
import CVAnalysisPage from "./components/CVAnalysis";
import UserReportPage from "./components/reportOfUser";
import RewriteCV from "./components/RewriteResume";
import PricingPage from "./components/Pricing";
import ProtectedRoute from "./components/ProtectedRoute";
import StripeWrapper from "./StripeWrapper";
import PaymentForm from "./PaymentForm";
import PaymentSuccess from "./PaymentSuccess";
import PaymentCancel from "./PaymentCancel";
import CV from "./components/Template/cv";
import CreditPurchase from "./components/CreditPurchase";

const App = () => {
  const { user } = useAPI();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />

      {/* Guest only */}
      {!user ? (
        <>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </>
      ) : (
        <>
          <Route path="/login" element={<Navigate to="/" />} />
          <Route path="/register" element={<Navigate to="/" />} />
          <Route path="/forgot-password" element={<Navigate to="/" />} />
        </>
      )}

      {/* Protected */}
      <Route path="/userinfo" element={<ProtectedRoute element={<UserInfoPage />} />} />
      <Route path="/education" element={<ProtectedRoute element={<EducationPage />} />} />
      <Route path="/experience" element={<ProtectedRoute element={<ExperiencePage />} />} />
      <Route path="/certifications" element={<ProtectedRoute element={<CertificationsPage />} />} />
      <Route path="/skills" element={<ProtectedRoute element={<SkillsPage />} />} />
      <Route path="/projects" element={<ProtectedRoute element={<ProjectsPage />} />} />
      <Route path="/profile" element={<ProtectedRoute element={<ProfilePage />} />} />
      <Route path="/cv-preview" element={<ProtectedRoute element={<CVPreviewPage />} />} />
      <Route path="/cv-analysis" element={<ProtectedRoute element={<CVAnalysisPage />} />} />
      <Route path="/user-reports" element={<ProtectedRoute element={<UserReportPage />} />} />
      <Route path="/rewrite-cv" element={<ProtectedRoute element={<RewriteCV />} />} />
      <Route path="/user-pricing" element={<ProtectedRoute element={<PricingPage />} />} />
      <Route path="/buy-credits" element={<ProtectedRoute element={<CreditPurchase />} />} />

      {/* Payments */}
      <Route
        path="/payment"
        element={
          <ProtectedRoute
            element={
              <StripeWrapper>
                <PaymentForm />
              </StripeWrapper>
            }
          />
        }
      />

      <Route path="/payment-success" element={<PaymentSuccess />} />
      <Route path="/payment-cancel" element={<PaymentCancel />} />
      <Route path="/cv" element={<CV />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default App;
