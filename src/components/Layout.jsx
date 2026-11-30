import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import BrandMark from './BrandMark.jsx';
import Icon from './Icon.jsx';

const LINKS = [
  ['/', 'Agenda', 'calendar', true],
  ['/services', 'Serviços', 'scissors', false],
  ['/professionals', 'Equipe', 'users', false],
  ['/time-off', 'Folgas', 'calendar-x', false],
  ['/settings', 'Ajustes', 'sliders', false],
];

export default function Layout() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  const owner = me.role === 'OWNER';
  const links = owner ? LINKS : LINKS.slice(0, 1);
  const initials = me.businessName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const status = me.subscriptionStatus;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" aria-label="Início"><BrandMark /></Link>
          <nav className="nav" aria-label="Principal">
            {links.map(([to, label, icon, end]) => (
              <NavLink key={to} to={to} end={end} className="nav-link">
                <Icon name={icon} size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="who">
            <span className="avatar" aria-hidden="true">{initials}</span>
            <span className="who-name">{me.businessName}</span>
            <button
              className="icon-btn"
              aria-label="Sair da conta"
              onClick={() => { logout(); navigate('/login'); }}
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </header>

      {status === 'TRIAL' && (
        <div className="banner banner-info">
          Teste grátis até {new Date(me.trialEndsAt).toLocaleDateString('pt-BR')}.{' '}
          {owner && <Link to="/settings">Ver planos</Link>}
        </div>
      )}
      {(status === 'PAST_DUE' || status === 'CANCELED') && (
        <div className="banner banner-warn">
          Sua assinatura está inativa e novos agendamentos estão bloqueados.{' '}
          {owner && <Link to="/settings">Regularizar agora</Link>}
        </div>
      )}

      <main className="page"><Outlet /></main>
    </div>
  );
}
