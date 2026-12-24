import { categoryOf } from '../../data/menu.js';
import { formatPrice } from '../../domain/cart.js';
import { FoodArt } from '../../shared/FoodArt.jsx';

/** The whole tile adds one. Taking away happens in the order, next to the total. */
export function ProductTile({ product, qty, onAdd }) {
  const tone = categoryOf(product.type).label.toLowerCase();
  const price = formatPrice(product.price);
  return (
    <li className={`tile tile--${tone}`} data-picked={qty > 0 || undefined}>
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add ${product.name}, ${price}${qty ? `, ${qty} in the order` : ''}`}
      >
        <span className="tile__name">{product.name}</span>
        {/* A new key on every tap restarts the squash animation. */}
        <FoodArt key={qty} art={product.art} image={product.image} className={qty ? 'is-added' : ''} />
        <span className="tile__price">{price}</span>
        {qty > 0 && <span className="tile__qty">{qty}</span>}
      </button>
    </li>
  );
}
