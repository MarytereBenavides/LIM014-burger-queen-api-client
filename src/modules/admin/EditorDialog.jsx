import { useEffect, useRef } from 'react';

/** Native <dialog>, so focus stays inside, Escape closes it and focus goes back after. */
export function EditorDialog({ title, onClose, onSubmit, error, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (el.showModal && !el.open) el.showModal();
    else el.setAttribute('open', '');
    return () => el.close?.();
  }, []);

  return (
    <dialog ref={dialog} className="editor" aria-labelledby="editor-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <h2 id="editor-title">{title}</h2>
        {error && <p className="form-error" role="alert">{error}</p>}
        {children}
        <div className="editor__actions">
          <button type="submit" className="btn btn--main">Save</button>
          <button type="button" className="btn btn--quiet" onClick={onClose}>Close</button>
        </div>
      </form>
    </dialog>
  );
}
