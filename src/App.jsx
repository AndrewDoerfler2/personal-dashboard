// Team lead dashboard. Weather, the calendar and action items stay open; the rest fold away.
// Calendar, action items and the team roster are shared here, so the cards stay in sync.
import Bookmarks from './components/Bookmarks.jsx';
import Calendar from './components/Calendar.jsx';
import Collapsible from './components/Collapsible.jsx';
import Countdowns from './components/Countdowns.jsx';
import Learning from './components/Learning.jsx';
import Notes from './components/Notes.jsx';
import ReviewQueue from './components/ReviewQueue.jsx';
import Routines from './components/Routines.jsx';
import Stats from './components/Stats.jsx';
import Team from './components/Team.jsx';
import Todos from './components/Todos.jsx';
import Attention from './components/Attention.jsx';
import Weather from './components/Weather.jsx';
import { usePersistentState, useNow } from './hooks.js';
import { quoteForDay } from './quotes.js';
import { toKey } from './dates.js';

function greeting(hour) {
  if (hour < 5) return 'Up late';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function App() {
  const now = useNow();
  const today = toKey(now);
  const [events, setEvents] = usePersistentState('events', []);
  const [todos, setTodos] = usePersistentState('todos', []);
  const [team, setTeam] = usePersistentState('team', []);

  const dateLine = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLine = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>{greeting(now.getHours())}</h1>
          <p className="muted">{dateLine}</p>
        </div>
        <time className="clock" dateTime={now.toISOString()}>
          {timeLine}
        </time>
      </header>
      <p className="quote">“{quoteForDay(now)}”</p>

      <div className="layout">
        <div className="col col-main">
          <section className="card" aria-label="Weather">
            <Weather />
          </section>
          <section className="card" aria-label="Calendar">
            <Calendar events={events} setEvents={setEvents} />
          </section>
        </div>

        <div className="col col-side">
          <section className="card" aria-label="Action items">
            <Todos todos={todos} setTodos={setTodos} team={team} today={today} />
          </section>
          <Collapsible title="Team workload">
            <Team team={team} setTeam={setTeam} todos={todos} today={today} />
          </Collapsible>
          <Collapsible title="Attention this week">
            <Attention events={events} todos={todos} team={team} today={today} />
          </Collapsible>
          <Collapsible title="Review queue">
            <ReviewQueue />
          </Collapsible>
          <Collapsible title="Milestones">
            <Countdowns today={today} />
          </Collapsible>
          <Collapsible title="Decisions & notes">
            <Notes />
          </Collapsible>
          <Collapsible title="Team links">
            <Bookmarks />
          </Collapsible>
          <Collapsible title="Learning">
            <Learning />
          </Collapsible>
          <Collapsible title="Routines">
            <Routines />
          </Collapsible>
          <Collapsible title="Shipped this week">
            <Stats todos={todos} today={today} />
          </Collapsible>
        </div>
      </div>
    </div>
  );
}
