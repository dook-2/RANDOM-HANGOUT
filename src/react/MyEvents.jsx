import React from 'react';

function eventDate(value) {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const options = { dateStyle: 'medium' };
  if (String(value).includes('T')) options.timeStyle = 'short';
  return date.toLocaleString('en', options);
}

function eventStats(event) {
  const rsvp = Array.isArray(event.rsvp) ? event.rsvp : [];
  const waitlist = new Set(Array.isArray(event.waitlist) ? event.waitlist : []);
  return {
    invited: rsvp.length,
    going: rsvp.filter(person => person.s === 'going' && !waitlist.has(person.n)).length
  };
}

function statusClass(status) {
  if (status === 'confirmed' || status === 'completed') return 'green';
  if (status === 'cancelled') return 'redpill';
  return 'yellow';
}

function EventCard({ event, onOpenEvent }) {
  const stats = eventStats(event);
  const status = event.status || 'planning';
  return (
    <article className="event-card">
      <div className="event-top">
        <div>
          <div className="event-title">{event.title || 'Untitled event'}</div>
          <div className="meta">
            <span>▦ {eventDate(event.when)}</span>
            <span>⌖ {event.venue || 'Venue pending'}</span>
          </div>
        </div>
        <span className={`pill ${statusClass(status)}`}>{status}</span>
      </div>
      <div className="event-bottom">
        <div className="actions">
          {event.isEventHost && <span className="chip">Your event</span>}
          <span className="chip">👥 {stats.invited} invited</span>
          <span className="chip">✓ {stats.going} going</span>
        </div>
        <button className="btn dark small" type="button" onClick={() => onOpenEvent(event.id)}>
          Open event →
        </button>
      </div>
    </article>
  );
}

export default function MyEvents({ events = [], onOpenEvent = () => {}, onCreateEvent = () => {} }) {
  const items = Array.isArray(events) ? events : [];
  return (
    <section className="my-events-page" aria-labelledby="my-events-title">
      <div className="head my-events-header">
        <div>
          <p className="eyebrow">Your plans</p>
          <h2 id="my-events-title">My events</h2>
          <p className="sub">Manage your upcoming and past events in one place.</p>
        </div>
        <button className="btn primary my-events-create" type="button" onClick={onCreateEvent}>
          ＋ Create event
        </button>
      </div>
      <div className="event-list my-events-list">
        {items.length ? items.map(event => (
          <EventCard key={event.id} event={event} onOpenEvent={onOpenEvent} />
        )) : (
          <div className="empty empty-state">
            <strong>No events yet</strong>
            <p>Your event list is clear. Create an event when your group is ready to plan.</p>
            <div className="empty-actions">
              <button className="btn primary small" type="button" onClick={onCreateEvent}>
                Create an event
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
