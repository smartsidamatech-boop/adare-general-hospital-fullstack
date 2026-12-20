import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { tryRefresh, auth } from './lib/api.js';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';

const ServicesPage = lazy(() => import('./pages/Services.jsx'));
const DoctorsPage = lazy(() => import('./pages/Doctors.jsx'));
const DepartmentsPage = lazy(() => import('./pages/Departments.jsx'));
const AboutPage = lazy(() => import('./pages/About.jsx'));
const NewsPage = lazy(() => import('./pages/News.jsx'));
const NewsArticlePage = lazy(() => import('./pages/NewsArticle.jsx'));
const AppointmentPage = lazy(() => import('./pages/Appointment.jsx'));
const ContactPage = lazy(() => import('./pages/Contact.jsx'));
const EmergencyPage = lazy(() => import('./pages/Emergency.jsx'));
const HealthEdPage = lazy(() => import('./pages/HealthEducation.jsx'));
const PortalPage = lazy(() => import('./pages/Portal.jsx'));
const StaffPage = lazy(() => import('./pages/Staff.jsx'));
const ProcurementPage = lazy(() => import('./pages/Procurement.jsx'));
const PolicyPage = lazy(() => import('./pages/Policy.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const staticPreview = import.meta.env.VITE_STATIC_PREVIEW === 'true';
  const [booted, setBooted] = useState(staticPreview);
  useEffect(() => {
    if (staticPreview) return;
    tryRefresh().finally(() => setBooted(true));
  }, [staticPreview]);
  if (!booted) return <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }} className="muted">Loading…</div>;
  return (
    <>
      {staticPreview && (
        <div role="status" style={{ background: '#fef3c7', color: '#1f2937', padding: '0.75rem 1rem', textAlign: 'center', borderBottom: '1px solid #f59e0b' }}>
          GitHub Pages preview only: backend data, forms, and staff sign-in are unavailable.{' '}
          <a href="https://adaregeneralhospital.com/" style={{ color: 'inherit', textDecoration: 'underline' }}>Use the live website</a> for real services.
        </div>
      )}
      <ScrollTop />
      <Suspense fallback={<div className="wrap" style={{ padding: 60 }}><div className="skeleton" style={{ height: 220 }} /></div>}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:slug" element={<NewsArticlePage />} />
            <Route path="/appointments" element={<AppointmentPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/health-education" element={<HealthEdPage />} />
            <Route path="/portal" element={<PortalPage />} />
            <Route path="/procurement" element={<ProcurementPage />} />
            <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
            <Route path="/terms" element={<PolicyPage kind="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/staff/*" element={<StaffPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

function NotFound() {
  return (
    <div className="wrap" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 60, color: 'var(--navy)' }}>404</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <p style={{ marginTop: 16 }}><Link className="btn btn-primary" to="/">Back to home</Link></p>
    </div>
  );
}
