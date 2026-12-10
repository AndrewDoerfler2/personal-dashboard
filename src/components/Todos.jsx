import { useState } from 'react';
import { newId, parseKey } from '../dates.js';

const PRIORITY_RANK = { high: 0, normal: 1, low: 2 };

const formatDue = (key) =>
  parseKey(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// Team action items. Each has an owner (a roster name, or blank), an optional estimate in
// hours, and a blocked flag. The Team card and Attention card read from the same list.
export default function Todos({ todos, setTodos, team, today }) {
  const [text, setText] = useState('');
  const [owner, setOwner] = useState('');
  const [priority, setPriority] = useState('normal');
  const [due, setDue] = useState('');
  const [hours, setHours] = useState('');

  const add = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTodos((prev) => [
      ...prev,
      {
        id: newId(),
        title,
        owner: owner.trim(),
        priority,
        due,
        hours: hours ? Number(hours) : null,
        blocked: false,
        done: false,
        doneAt: null,
      },
    ]);
    setText('');
    setDue('');
    setHours('');
  };

  const update = (id, patch) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const toggleDone = (t) =>
    update(t.id, { done: !t.done, doneAt: !t.done ? new Date().toISOString() : null });

  const remove = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  // Open items first, blocked before unblocked, then due date, then priority.
  const sorted = [...todos].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      Number(!!b.blocked) - Number(!!a.blocked) ||
      (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99') ||
      (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1),
  );

  const open = todos.filter((t) => !t.done).length;
  const blockedCount = todos.filter((t) => !t.done && t.blocked).length;
  const doneCount = todos.length - open;

  return (
    <>
      <div className="card-head">
        <h2>Action items</h2>
        <span className="muted small">
          {open} open{blockedCount ? ` · ${blockedCount} blocked` : ''}
        </span>
      </div>

      <form className="todo-form" onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New action item"
        />
        <div className="row">
          <input
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="Owner"
            aria-label="Owner"
            list="team-names"
          />
          <datalist id="team-names">
            {team.map((m) => (
              <option key={m.id} value={m.name} />
            ))}
          </datalist>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div className="row">
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
          <input
            type="number"
            min="0"
            step="0.5"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="Hours"
            aria-label="Estimated hours"
          />
          <button type="submit">Add</button>
        </div>
      </form>

      {todos.length === 0 && <p className="muted">No action items yet.</p>}

      <ul className="todo-list">
        {sorted.map((t) => {
          const overdue = !t.done && t.due && t.due < today;
          return (
            <li key={t.id} className={t.done ? 'done' : undefined}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => toggleDone(t)} />
                <div>
                  <span>{t.title}</span>
                  <div className="meta">
                    {t.blocked && !t.done && <span className="tag blocked">Blocked</span>}
                    <span className="tag">{t.owner || 'Unassigned'}</span>
                    {t.priority === 'high' && !t.done && <span className="tag high">High</span>}
                    {t.hours != null && <span className="tag">{t.hours}h</span>}
                    {t.due && (
                      <span className={overdue ? 'tag overdue' : 'tag'}>
                        {overdue ? 'Overdue · ' : ''}
                        {formatDue(t.due)}
                      </span>
                    )}
                  </div>
                </div>
              </label>
              <div className="item-actions">
                {!t.done && (
                  <button className="link small" onClick={() => update(t.id, { blocked: !t.blocked })}>
                    {t.blocked ? 'Unblock' : 'Block'}
                  </button>
                )}
                <button className="icon" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>
                  ×
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {doneCount > 0 && (
        <button className="link" onClick={clearDone}>
          Clear {doneCount} completed
        </button>
      )}
    </>
  );
}
