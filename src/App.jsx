import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Agenda from './pages/Agenda.jsx';
import Services from './pages/Services.jsx';
import Professionals from './pages/Professionals.jsx';
import TimeOff from './pages/TimeOff.jsx';
import Settings from './pages/Settings.jsx';
import PublicBooking from './pages/PublicBooking.jsx';
import BillingResult from './pages/BillingResult.jsx';

function Protected({ children, ownerOnly }) {
  const { me, loading } = useAuth();
  if (loading) return <p className="center muted">Carregando…</p>;
  if (!me) return <Navigate to="/login" replace />;
  if (ownerOnly && me.role !== 'OWNER') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/b/:slug" element={<PublicBooking />} />
      <Route path="/billing/:result" element={<BillingResult />} />

      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Agenda />} />
        <Route path="/services" element={<Protected ownerOnly><Services /></Protected>} />
        <Route path="/professionals" element={<Protected ownerOnly><Professionals /></Protected>} />
        <Route path="/time-off" element={<Protected ownerOnly><TimeOff /></Protected>} />
        <Route path="/settings" element={<Protected ownerOnly><Settings /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
