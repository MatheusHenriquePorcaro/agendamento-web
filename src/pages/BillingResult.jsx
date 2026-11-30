import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import AuthCard from '../components/AuthCard.jsx';

export default function BillingResult() {
  const { result } = useParams();
  const { refresh } = useAuth();
  const ok = result === 'success';
  return (
    <AuthCard title={ok ? 'Pagamento recebido' : 'Pagamento cancelado'}>
      <p className="auth-sub">
        {ok
          ? 'Obrigado! A confirmação pode levar alguns segundos para aparecer no painel.'
          : 'Nada foi cobrado. Você pode assinar quando quiser.'}
      </p>
      <Link className="btn" to="/" onClick={refresh}>Ir para a agenda</Link>
    </AuthCard>
  );
}
