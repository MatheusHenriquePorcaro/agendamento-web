import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { BRAND_NAME } from '../config.js';

export default function Layout() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  const owner = me.role === 'OWNER';
  const status = me.subscriptionStatus;
  const trialEnd = new Date(me.trialEndsAt).toLocaleDateString('pt-BR');

  return (
    <div className="shell">
      <aside className="sidebar">
        <h1 className="brand">{BRAND_NAME}</h1>
        <p className="biz">{me.businessName}</p>
        <nav>
          <NavLink to="/" end>Agenda</NavLink>
          {owner && (
            <>
              <NavLink to="/services">Serviços</NavLink>
              <NavLink to="/professionals">Profissionais</NavLink>
              <NavLink to="/time-off">Folgas e feriados</NavLink>
              <NavLink to="/settings">Configurações e plano</NavLink>
            </>
          )}
        </nav>
        <button
          className="link"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Sair
        </button>
      </aside>
      <main className="content">
        {status === 'TRIAL' && <div className="banner info">Teste grátis até {trialEnd}.</div>}
        {(status === 'PAST_DUE' || status === 'CANCELED') && (
          <div className="banner warn">
            Sua assinatura está inativa e novos agendamentos estão bloqueados.{' '}
            {owner && <NavLink to="/settings">Regularizar agora</NavLink>}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
