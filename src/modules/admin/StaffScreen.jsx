import { useCollection, useStore } from '../../data/StoreContext.jsx';
import { ROLES } from '../../domain/roles.js';
import { Loading, Problem } from '../../shared/States.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { EditorDialog } from './EditorDialog.jsx';
import { useEditor } from './useEditor.js';

const BLANK = { name: '', email: '', role: 'cashier' };

export function checkPerson(draft, staff = []) {
  const name = draft.name.trim();
  const email = draft.email.trim().toLowerCase();
  if (!name) return { problem: 'Add the person’s name.' };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { problem: 'That does not look like an email address.' };
  if (staff.some((p) => p.email === email && p.id !== draft.id)) return { problem: 'Someone already uses that email.' };
  return { item: { ...draft, name, email } };
}

export function StaffScreen() {
  const store = useStore();
  const { user } = useAuth();
  const { data: staff, error } = useCollection('staff');
  const editor = useEditor({
    blank: BLANK,
    check: (draft) => checkPerson(draft, staff),
    save: store.saveStaff,
    remove: store.deleteStaff,
  });
  const { draft } = editor;

  if (error) return <Problem>{error}</Problem>;
  if (!staff) return <Loading what="the team" />;

  return (
    <section aria-labelledby="staff-title">
      <div className="admin__head">
        <h1 id="staff-title">Staff</h1>
        {store.isDemo && (
          <button type="button" className="btn btn--main" onClick={() => editor.open()}>Add person</button>
        )}
      </div>
      <p className="hint">
        {store.isDemo
          ? 'New people can sign in to this demo with the password “demo”.'
          : 'New accounts are created in the Firebase console, because they need a password.'}
      </p>
      <ul className="rows">
        {staff.map((p) => {
          const isMe = p.email === user.email;
          return (
            <li key={p.id}>
              <span className="rows__main"><strong>{p.name}{isMe && ' (you)'}</strong><span>{p.email}</span></span>
              <span className="rows__price">{ROLES[p.role]?.label ?? 'No role'}</span>
              <button type="button" className="link-btn" aria-label={`Edit ${p.name}`} onClick={() => editor.open(p)}>Edit</button>
              {!isMe && (
                <button type="button" className="link-btn link-btn--danger" aria-label={`Delete ${p.name}`} onClick={() => editor.drop(p)}>Delete</button>
              )}
            </li>
          );
        })}
      </ul>
      {draft && (
        <EditorDialog title={draft.id ? 'Edit person' : 'Add person'} error={editor.error} onClose={editor.close} onSubmit={editor.submit}>
          <label className="field">Name<input name="name" value={draft.name ?? ''} onChange={editor.change} autoFocus /></label>
          <label className="field">Email<input name="email" type="email" value={draft.email} onChange={editor.change} /></label>
          <label className="field">
            Role
            <select name="role" value={draft.role} onChange={editor.change} disabled={draft.email === user.email}>
              {!ROLES[draft.role] && <option value={draft.role ?? ''}>Choose a role</option>}
              {Object.entries(ROLES).map(([role, r]) => <option key={role} value={role}>{r.label}</option>)}
            </select>
          </label>
        </EditorDialog>
      )}
    </section>
  );
}
