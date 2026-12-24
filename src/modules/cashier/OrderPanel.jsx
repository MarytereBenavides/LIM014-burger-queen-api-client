import { useEffect, useRef } from 'react';
import { cartTotal, formatPrice } from '../../domain/cart.js';

/** The order so far. Beside the menu on tablets and computers, a sheet over it on phones. */
export function OrderPanel({ open, onClose, cart, client, errors, sending, nameInput, onClient, onQty, onRemove, onSend }) {
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    panel.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    // Turning a phone sideways can make room for both columns: the sheet is no longer needed.
    const wide = window.matchMedia?.('(min-width: 720px)');
    window.addEventListener('keydown', onKey);
    wide?.addEventListener('change', onClose);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide?.removeEventListener('change', onClose);
      opener?.focus?.();
    };
  }, [open, onClose]);

  return (
    <aside className="panel" data-open={open || undefined} aria-label="Current order" tabIndex={-1} ref={panel}>
      <form onSubmit={onSend} noValidate>
        <button type="button" className="panel__close" onClick={onClose}>Back to the menu</button>
        <label className="field field--name">
          Order for
          <input
            ref={nameInput}
            type="text"
            maxLength={19}
            autoComplete="off"
            placeholder="Customer’s name"
            value={client}
            onChange={(e) => onClient(e.target.value)}
            aria-invalid={Boolean(errors.client)}
            aria-describedby={errors.client ? 'client-error' : undefined}
          />
        </label>
        {errors.client && <p className="panel__error" id="client-error" role="alert">{errors.client}</p>}

        {cart.length === 0 ? (
          <p className="panel__empty">Tap something on the menu to start the order.</p>
        ) : (
          <ul className="lines">
            {cart.map((line) => (
              <li key={line.productId}>
                <span className="lines__name">{line.name}</span>
                <span className="lines__sum">{formatPrice(line.price * line.qty)}</span>
                <span className="stepper">
                  <button type="button" aria-label={`One less ${line.name}`} onClick={() => onQty(line.productId, -1)}>−</button>
                  <span>{line.qty}</span>
                  <button type="button" aria-label={`One more ${line.name}`} onClick={() => onQty(line.productId, 1)}>+</button>
                </span>
                <button type="button" className="lines__remove" aria-label={`Remove ${line.name}`} onClick={() => onRemove(line.productId)}>Remove</button>
              </li>
            ))}
          </ul>
        )}

        <div className="panel__foot">
          {errors.items && <p className="panel__error" role="alert">{errors.items}</p>}
          <p className="total"><span>Total</span> <strong>{formatPrice(cartTotal(cart))}</strong></p>
          <button className="btn btn--send" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send to kitchen'}</button>
        </div>
      </form>
    </aside>
  );
}
