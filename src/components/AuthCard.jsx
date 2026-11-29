import { BRAND_NAME } from '../config.js';

export default function AuthCard({ title, children }) {
  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="brand">{BRAND_NAME}</h1>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
