import { useState } from 'react';
import { usePersistentState } from '../hooks.js';
import { daysBetween, newId, toKey } from '../dates.js';

// PRs or tickets waiting on you. Removing an item means it's reviewed.
export default function ReviewQueue() {
  const [items, setItems] = usePersistentState('reviewQueue', []);
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const today = toKey(new Date());

  const add = (e) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    const raw = link.trim();
    const href = raw && !/^https?:\/\//i.test(raw) ? `https://${raw}` : raw;
    setItems((prev) => [...prev, { id: newId(), title: name, link: href, addedOn: today }]);
    setTitle('');
    setLink('');
  };

  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const sorted = [...items].sort((a, b) => (a.addedOn || '').localeCompare(b.addedOn || ''));

  return (
    <>

      {sorted.length === 0 && <p className="muted">Nothing waiting on you.</p>}
      <ul className="review-list">
        {sorted.map((i) => {
          const age = i.addedOn ? daysBetween(i.addedOn, today) : 0;
          return (
            <li key={i.id} className={age >= 3 ? 'aging' : undefined}>
              <div>
                {/^https?:\/\//.test(i.link || '') ? (
                  <a href={i.link} target="_blank" rel="noopener noreferrer">
                    {i.title}
                  </a>
                ) : (
                  <span>{i.title}</span>
                )}
                <div className="small muted">
                  waiting {age === 0 ? 'since today' : `${age} day${age === 1 ? '' : 's'}`}
                </div>
              </div>
              <button className="icon" onClick={() => remove(i.id)} aria-label={`Mark ${i.title} reviewed`} title="Reviewed">
                ✓
              </button>
            </li>
          );
        })}
      </ul>

      <form className="bookmark-form" onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="PR or ticket" aria-label="Review item" />
        <div className="row">
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link (optional)" aria-label="Review link" />
          <button type="submit">Add</button>
        </div>
      </form>
    </>
  );
}
