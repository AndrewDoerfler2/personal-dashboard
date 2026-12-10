import { useState } from 'react';
import { daysBetween, newId } from '../dates.js';

const DEFAULT_CAPACITY = 30; // hours per week
const ONE_ON_ONE_MAX_GAP = 14; // days

// Roster with each person's open workload, compared with their weekly capacity, plus 1:1 dates.
export default function Team({ team, setTeam, todos, today }) {
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');

  const add = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setTeam((prev) => [
      ...prev,
      { id: newId(), name: n, capacity: Number(capacity) || DEFAULT_CAPACITY, lastOneOnOne: '', nextOneOnOne: '' },
    ]);
    setName('');
    setCapacity('');
  };

  const patch = (id, fields) => setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, ...fields } : m)));

  const remove = (id) => setTeam((prev) => prev.filter((m) => m.id !== id));

  const workload = (member) => {
    const mine = todos.filter(
      (t) => !t.done && (t.owner || '').toLowerCase() === member.name.toLowerCase(),
    );
    const hours = mine.reduce((sum, t) => sum + (t.hours || 0), 0);
    return {
      open: mine.length,
      blocked: mine.filter((t) => t.blocked).length,
      hours,
      pct: member.capacity ? Math.round((hours / member.capacity) * 100) : 0,
    };
  };

  const unassigned = todos.filter((t) => !t.done && !t.owner).length;

  return (
    <>

      {team.length === 0 && <p className="muted">Add your team to see workload and 1:1s.</p>}

      <ul className="team-list">
        {team.map((m) => {
          const w = workload(m);
          const since = m.lastOneOnOne ? daysBetween(m.lastOneOnOne, today) : null;
          const oneOnOneOverdue =
            (m.nextOneOnOne && m.nextOneOnOne < today) ||
            (!m.nextOneOnOne && (since === null || since > ONE_ON_ONE_MAX_GAP));
          return (
            <li key={m.id}>
              <div className="team-head">
                <strong>{m.name}</strong>
                <span className="small muted">{m.capacity}h/wk</span>
                <button className="icon" onClick={() => remove(m.id)} aria-label={`Remove ${m.name}`}>
                  ×
                </button>
              </div>
              <div className="load" aria-label={`${w.pct}% of capacity`}>
                <div className={`fill ${w.pct > 100 ? 'over' : ''}`} style={{ width: `${Math.min(w.pct, 100)}%` }} />
              </div>
              <div className="small muted">
                {w.open} open · {w.hours}h planned ({w.pct}%)
                {w.blocked > 0 && <span className="tag blocked">{w.blocked} blocked</span>}
              </div>
              <div className="one-on-one">
                <label className="small">
                  Last 1:1
                  <input
                    type="date"
                    value={m.lastOneOnOne}
                    onChange={(e) => patch(m.id, { lastOneOnOne: e.target.value })}
                  />
                </label>
                <label className="small">
                  Next 1:1
                  <input
                    type="date"
                    value={m.nextOneOnOne}
                    onChange={(e) => patch(m.id, { nextOneOnOne: e.target.value })}
                  />
                </label>
                {oneOnOneOverdue && <span className="tag overdue">1:1 due</span>}
              </div>
            </li>
          );
        })}
      </ul>

      {unassigned > 0 && (
        <p className="small muted">{unassigned} open item{unassigned === 1 ? '' : 's'} without an owner.</p>
      )}

      <form className="row" onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Team member name" />
        <input
          type="number"
          min="0"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="h/wk"
          aria-label="Weekly capacity in hours"
          style={{ flex: '0 0 90px' }}
        />
        <button type="submit">Add</button>
      </form>
    </>
  );
}
