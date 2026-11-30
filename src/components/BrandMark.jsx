import { BRAND_NAME } from '../config.js';

/** Logo: um barber pole (poste de barbearia) em miniatura + nome do produto. */
export default function BrandMark({ name = BRAND_NAME }) {
  return (
    <span className="brand">
      <span className="pole" aria-hidden="true" />
      <span className="brand-name">{name}</span>
    </span>
  );
}
