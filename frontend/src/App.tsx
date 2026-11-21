import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import HealthChatPage from './pages/HealthChatPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicationsPage from './pages/MedicationsPage';
import MaternalPage from './pages/MaternalPage';
import MentalHealthPage from './pages/MentalHealthPage';
import TelemedicinePage from './pages/TelemedicinePage';
import ReportDiseasePage from './pages/ReportDiseasePage';
import AnalyticsPage from './pages/AnalyticsPage';
import FacilitiesPage from './pages/FacilitiesPage';
import HealthTipsPage from './pages/HealthTipsPage';

function AppLayout({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
            <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

            <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
            <Route path="/symptom-checker" element={<ProtectedRoute><AppLayout><SymptomCheckerPage /></AppLayout></ProtectedRoute>} />
            <Route path="/health-chat" element={<ProtectedRoute><AppLayout><HealthChatPage /></AppLayout></ProtectedRoute>} />
            <Route path="/appointments" element={<ProtectedRoute><AppLayout><AppointmentsPage /></AppLayout></ProtectedRoute>} />
            <Route path="/medications" element={<ProtectedRoute><AppLayout><MedicationsPage /></AppLayout></ProtectedRoute>} />
            <Route path="/maternal" element={<ProtectedRoute><AppLayout><MaternalPage /></AppLayout></ProtectedRoute>} />
            <Route path="/mental-health" element={<ProtectedRoute><AppLayout><MentalHealthPage /></AppLayout></ProtectedRoute>} />
            <Route path="/telemedicine" element={<ProtectedRoute><AppLayout><TelemedicinePage /></AppLayout></ProtectedRoute>} />
            <Route path="/report-disease" element={<ProtectedRoute><AppLayout><ReportDiseasePage /></AppLayout></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute roles={['ADMIN', 'CHW', 'PROVIDER']}><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>} />
            <Route path="/facilities" element={<ProtectedRoute><AppLayout><FacilitiesPage /></AppLayout></ProtectedRoute>} />
            <Route path="/health-tips" element={<ProtectedRoute><AppLayout><HealthTipsPage /></AppLayout></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
