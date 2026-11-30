import BrandMark from './BrandMark.jsx';

/** Moldura das telas de entrada: painel azul à esquerda, formulário à direita. */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <BrandMark />
        <div className="auth-pitch">
          <h2>Agenda cheia, sem troca de mensagens.</h2>
          <ul>
            <li>O cliente agenda sozinho, a qualquer hora, pelo seu link.</li>
            <li>Cada profissional tem a própria agenda.</li>
            <li>Confirmação e aviso de cancelamento chegam por e-mail.</li>
          </ul>
        </div>
        <p className="auth-fine small">Teste grátis por 14 dias, sem cartão.</p>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <h1>{title}</h1>
          {subtitle && <p className="muted auth-sub">{subtitle}</p>}
          {children}
          {footer && <div className="auth-footer small muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
