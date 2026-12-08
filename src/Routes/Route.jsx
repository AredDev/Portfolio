// src/Routes/Route.jsx
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar from "../components/Nav";
import Footer from "../components/Footer";
import { LanguageProvider } from "../components/LanguageContext";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";

const PublicLayout = () => (
  <LanguageProvider>
    <div className="overflow-x-hidden">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  </LanguageProvider>
);

const AdminLayout = () => (
  <div className="admin-shell min-h-screen bg-[#040404] text-white">
    <style>{`
      .admin-shell, .admin-shell * {
        cursor: auto !important;
      }
      .admin-shell a,
      .admin-shell button,
      .admin-shell [role="button"],
      .admin-shell label[for],
      .admin-shell select,
      .admin-shell input[type="checkbox"],
      .admin-shell input[type="radio"],
      .admin-shell input[type="file"] {
        cursor: pointer !important;
      }
      .admin-shell input,
      .admin-shell textarea {
        cursor: text !important;
      }
      .admin-shell button:disabled,
      .admin-shell input:disabled,
      .admin-shell textarea:disabled {
        cursor: not-allowed !important;
      }
    `}</style>
    <Outlet />
  </div>
);

const Router = () => {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Route>

      {/* Routes administrateur (layout dédié, sans Navbar ni Footer publics) */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="login" element={<AdminLogin />} />
        <Route
          index
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Redirection 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default Router;
