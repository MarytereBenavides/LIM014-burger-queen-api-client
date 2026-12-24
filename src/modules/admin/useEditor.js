import { useState } from 'react';
import { useToast } from '../../shared/Toast.jsx';

/** What the menu and staff screens share: an open draft, its check, save, and delete with undo. */
export function useEditor({ blank, check, save, remove }) {
  const toast = useToast();
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');

  const open = (item = blank) => {
    setError('');
    setDraft({ ...item });
  };
  const close = () => setDraft(null);
  const change = (e) => setDraft((d) => ({ ...d, [e.target.name]: e.target.value }));

  const submit = async () => {
    const { problem, item } = check(draft);
    if (problem) {
      setError(problem);
      return;
    }
    try {
      await save(item);
      close();
      toast(`${item.name} is saved.`);
    } catch {
      setError('It was not saved. Check the connection and try again.');
    }
  };

  const drop = async (item) => {
    try {
      await remove(item.id);
      toast(`${item.name} was deleted.`, { undo: () => save(item) });
    } catch {
      toast(`${item.name} was not deleted. Check the connection.`, { tone: 'error' });
    }
  };

  return { draft, error, open, close, change, submit, drop };
}
