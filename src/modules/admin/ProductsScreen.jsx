import { CATEGORIES, categoryOf } from '../../data/menu.js';
import { useCollection, useStore } from '../../data/StoreContext.jsx';
import { formatPrice } from '../../domain/cart.js';
import { ART_OPTIONS, FoodArt } from '../../shared/FoodArt.jsx';
import { Empty, Loading, Problem } from '../../shared/States.jsx';
import { EditorDialog } from './EditorDialog.jsx';
import { useEditor } from './useEditor.js';

const BLANK = { name: '', price: '', type: CATEGORIES[1].type, art: 'burger' };

export function checkProduct(draft) {
  const name = draft.name.trim();
  const price = Number(draft.price);
  if (!name) return { problem: 'Give the product a name.' };
  if (draft.price === '' || !(price > 0)) return { problem: 'The price has to be more than 0.' };
  return { item: { ...draft, name, price: Math.round(price * 100) / 100 } };
}

export function ProductsScreen() {
  const store = useStore();
  const { data: products, error } = useCollection('products');
  const editor = useEditor({ blank: BLANK, check: checkProduct, save: store.saveProduct, remove: store.deleteProduct });
  const { draft } = editor;

  if (error) return <Problem>{error}</Problem>;
  if (!products) return <Loading what="the menu" />;
  const sorted = [...products].sort(
    (a, b) => CATEGORIES.indexOf(categoryOf(a.type)) - CATEGORIES.indexOf(categoryOf(b.type)),
  );

  return (
    <section aria-labelledby="products-title">
      <div className="admin__head">
        <h1 id="products-title">Menu</h1>
        <button type="button" className="btn btn--main" onClick={() => editor.open()}>Add product</button>
      </div>
      {sorted.length === 0 && <Empty title="The menu is empty">Add the first product to start taking orders.</Empty>}
      <ul className="rows">
        {sorted.map((p) => (
          <li key={p.id}>
            <span className={`rows__art tile--${categoryOf(p.type).label.toLowerCase()}`}><FoodArt art={p.art} image={p.image} /></span>
            <span className="rows__main"><strong>{p.name}</strong><span>{categoryOf(p.type).label}</span></span>
            <span className="rows__price">{formatPrice(p.price)}</span>
            <button type="button" className="link-btn" aria-label={`Edit ${p.name}`} onClick={() => editor.open(p)}>Edit</button>
            <button type="button" className="link-btn link-btn--danger" aria-label={`Delete ${p.name}`} onClick={() => editor.drop(p)}>Delete</button>
          </li>
        ))}
      </ul>
      {draft && (
        <EditorDialog title={draft.id ? 'Edit product' : 'Add product'} error={editor.error} onClose={editor.close} onSubmit={editor.submit}>
          <label className="field">Name<input name="name" value={draft.name} onChange={editor.change} autoFocus /></label>
          <label className="field">Price in dollars<input name="price" type="number" min="0" step="0.01" inputMode="decimal" value={draft.price} onChange={editor.change} /></label>
          <label className="field">
            Section
            <select name="type" value={draft.type} onChange={editor.change}>
              {CATEGORIES.map((c) => <option key={c.type} value={c.type}>{c.label}</option>)}
            </select>
          </label>
          <label className="field">
            Picture
            <select name="art" value={draft.art ?? 'plate'} onChange={editor.change}>
              {ART_OPTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </EditorDialog>
      )}
    </section>
  );
}
