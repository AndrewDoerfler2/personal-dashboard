import { addDays, parseKey } from '../dates.js';
import { eventsOn } from '../recurrence.js';

// Everything that needs a decision in the next 7 days, in one list.
export default function Attention({ events, todos, team, today }) {
  const weekEnd = addDays(today, 6);
  const open = todos.filter((t) => !t.done);
  const blocked = open.filter((t) => t.blocked);
  const overdue = open.filter((t) => t.due && t.due < today);
  const dueSoon = open.filter((t) => t.due && t.due >= today && t.due <= weekEnd);
  const oneOnOnes = team.filter((m) => m.nextOneOnOne && m.nextOneOnOne <= weekEnd);

  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i))
    .map((key) => ({ key, events: eventsOn(events, key) }))
    .filter((d) => d.events.length);

  const dayLabel = (key) =>
    key === today
      ? 'Today'
      : parseKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  const nothing =
    blocked.length + overdue.length + dueSoon.length + oneOnOnes.length + days.length === 0;

  return (
    <>

      {nothing && <p className="muted">Nothing needs attention.</p>}

      {blocked.length > 0 && (
        <Group title="Blocked">
          {blocked.map((t) => (
            <li key={t.id}>
              {t.title} <span className="muted small">· {t.owner || 'unassigned'}</span>
            </li>
          ))}
        </Group>
      )}

      {overdue.length > 0 && (
        <Group title="Overdue">
          {overdue.map((t) => (
            <li key={t.id}>
              {t.title} <span className="muted small">· {t.owner || 'unassigned'}</span>
            </li>
          ))}
        </Group>
      )}

      {oneOnOnes.length > 0 && (
        <Group title="1:1s">
          {oneOnOnes.map((m) => (
            <li key={m.id}>
              {m.name}
              <span className="muted small">
                {' '}· {m.nextOneOnOne < today ? 'overdue' : dayLabel(m.nextOneOnOne)}
              </span>
            </li>
          ))}
        </Group>
      )}

      {dueSoon.length > 0 && (
        <Group title="Due this week">
          {dueSoon.map((t) => (
            <li key={t.id}>
              {t.title} <span className="muted small">· {dayLabel(t.due)}</span>
            </li>
          ))}
        </Group>
      )}

      {days.length > 0 && (
        <Group title="Meetings">
          {days.map((d) =>
            d.events.map((ev) => (
              <li key={`${ev.id}-${d.key}`}>
                <span className="muted small">
                  {dayLabel(d.key)}
                  {ev.time ? ` ${ev.time}` : ''} ·{' '}
                </span>
                {ev.title}
              </li>
            )),
          )}
        </Group>
      )}
    </>
  );
}

function Group({ title, children }) {
  return (
    <section className="attention-group">
      <h3>{title}</h3>
      <ul>{children}</ul>
    </section>
  );
}
