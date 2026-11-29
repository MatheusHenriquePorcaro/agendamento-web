import { Link, useParams } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import { useAuth } from '../auth.jsx';

export default function BillingResult() {
  const { result } = useParams();
  const { refresh } = useAuth();
  const ok = result === 'success';
  return (
    <AuthCard title={ok ? 'Pagamento recebido' : 'Pagamento cancelado'}>
      <p>
        {ok
          ? 'Obrigado! A confirmação pode levar alguns segundos para aparecer no painel.'
          : 'Nada foi cobrado. Você pode assinar quando quiser.'}
      </p>
      <Link className="btn" to="/" onClick={refresh}>Ir para o painel</Link>
    </AuthCard>
  );
}
