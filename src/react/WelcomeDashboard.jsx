import { useState, useEffect, Fragment } from 'react';
import { currencySymbol, formatCurrency, isCurrencyLocked, currencyOptions } from './currency.js';

export default function WelcomeDashboard({
  onCreateGroup = async () => {},
  onJoinGroup = async () => {},
  initialInviteCode = ''
}) {
  const [mode, setMode] = useState(initialInviteCode ? 'join' : null);
  const [groupName, setGroupName] = useState('');
  const [createUsername, setCreateUsername] = useState('');
  const [inviteCode, setInviteCode] = useState(initialInviteCode);
  const [joinUsername, setJoinUsername] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event, action, payload) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const result = await action(payload);
      if (result?.error) setError(result.error);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="rh-react-onboarding" aria-labelledby="rh-welcome-title">
      <section className="rh-react-hero">
        <span className="rh-react-kicker">YOUR GROUP, YOUR KIND OF FUN</span>
        <h1 id="rh-welcome-title">Welcome! What would you like to do?</h1>
        <p>Start a hangout with your group, or join friends using an invitation code.</p>
      </section>

      {!mode && (
        <div className="rh-react-actions">
          <button className="rh-react-button rh-react-primary" type="button" onClick={() => setMode('create')}>Start a hangout</button>
          <button className="rh-react-button rh-react-secondary" type="button" onClick={() => setMode('join')}>Join with a code</button>
        </div>
      )}

      {mode === 'create' && (
        <form className="rh-react-form" onSubmit={event => submit(event, onCreateGroup, { label: groupName.trim(), username: createUsername.trim() })}>
          <h2>Set up your group</h2>
          <p>Choose a group name and the username your friends will see.</p>
          <label htmlFor="rh-create-group-name">Group name</label>
          <input id="rh-create-group-name" name="label" autoComplete="organization" maxLength={40} required value={groupName} onChange={event => setGroupName(event.target.value)} placeholder="e.g. Weekend crew" />
          <label htmlFor="rh-create-group-username">Your group username</label>
          <input id="rh-create-group-username" name="username" autoComplete="nickname" maxLength={24} required value={createUsername} onChange={event => setCreateUsername(event.target.value)} placeholder="The name friends will see" />
          <div className="rh-react-form-actions">
            <button className="rh-react-button rh-react-primary" type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create group and continue'}</button>
            <button className="rh-react-button rh-react-secondary" type="button" disabled={pending} onClick={() => { setMode(null); setError(''); }}>Back</button>
          </div>
        </form>
      )}

      {mode === 'join' && (
        <form className="rh-react-form" onSubmit={event => submit(event, onJoinGroup, { label: inviteCode.trim(), username: joinUsername.trim() })}>
          <h2>Join a group</h2>
          <p>Enter the invitation code shared by your host.</p>
          <label htmlFor="rh-invite-code">Invitation code</label>
          <input id="rh-invite-code" name="label" autoComplete="off" maxLength={300} required value={inviteCode} onChange={event => setInviteCode(event.target.value)} placeholder="bowling-chess-dart-47" />
          <label htmlFor="rh-join-username">Your group username</label>
          <input id="rh-join-username" name="username" autoComplete="nickname" maxLength={24} required value={joinUsername} onChange={event => setJoinUsername(event.target.value)} placeholder="The name friends will see" />
          <div className="rh-react-form-actions">
            <button className="rh-react-button rh-react-primary" type="submit" disabled={pending}>{pending ? 'Joining…' : 'Join group'}</button>
            <button className="rh-react-button rh-react-secondary" type="button" disabled={pending} onClick={() => { setMode(null); setError(''); }}>Back</button>
          </div>
        </form>
      )}

      <p className="rh-react-note">After creating your group, you’ll choose an event template before adding event details.</p>
      <p className="rh-react-error" role="status" aria-live="polite">{error}</p>
    </main>
  );
}

export function GroupEmptyState({ onCreateEvent = () => {} }) {
  return (
    <main className="rh-react-empty" aria-labelledby="rh-group-empty-title">
      <section className="rh-react-empty-hero">
        <span className="rh-react-kicker">YOUR NEXT GREAT PLAN STARTS HERE</span>
        <h1 id="rh-group-empty-title">Your group is ready for its first hangout</h1>
        <p>Create an event for this group. You can invite members and organise the details once the event is set up.</p>
      </section>
      <div className="rh-react-actions">
        <button className="rh-react-button rh-react-primary" type="button" onClick={onCreateEvent}>
          Create your first event
        </button>
      </div>
      <p className="rh-react-note">Choose an event template first, then add the details and invite your guests.</p>
    </main>
  );
}

export function GroupPicker({
  groups = [],
  onSelectGroup = () => {},
  onJoinWithCode = () => {},
  onCreateGroup = async () => {},
  createdGroupCount = 0,
  groupCreationLimit = 10
}) {
  const [creating, setCreating] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const atLimit = createdGroupCount >= groupCreationLimit;

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (atLimit) {
      setError(`You can create up to ${groupCreationLimit} groups. You have reached this limit.`);
      return;
    }
    setPending(true);
    try {
      const result = await onCreateGroup({ label: groupName.trim(), username: username.trim() });
      if (result?.error) setError(result.error);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the group. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="rh-react-onboarding rh-react-group-picker" aria-labelledby="rh-group-picker-title">
      <section className="rh-react-hero">
        <span className="rh-react-kicker">YOUR HANGOUTS</span>
        <h1 id="rh-group-picker-title">Choose a group</h1>
        <p>Select a group to open its dashboard, or create another group.</p>
      </section>
      <div className="rh-react-group-list">
        {groups.map(group => (
          <button className="rh-react-group-option" type="button" key={group.id} onClick={() => onSelectGroup(group.id)}>
            <span><strong>{group.name}</strong><small>{group.role || 'Member'}</small></span>
            <span aria-hidden="true">→</span>
          </button>
        ))}
      </div>
      <div className="rh-react-actions rh-react-join-action">
        <button className="rh-react-button rh-react-secondary" type="button" onClick={onJoinWithCode}>Join with a code</button>
      </div>
      <section className="rh-react-create-group">
        {!creating && <button className="rh-react-button rh-react-primary" type="button" onClick={() => { setError(''); setCreating(true); }}>Create a new group</button>}
        {creating && (
              <form className="rh-react-form" onSubmit={submit}>
                <h2>Create a new group</h2>
                <label htmlFor="rh-picker-group-name">Group name</label>
                <input id="rh-picker-group-name" name="label" autoComplete="organization" maxLength={40} required value={groupName} onChange={event => setGroupName(event.target.value)} placeholder="e.g. Weekend crew" />
                <label htmlFor="rh-picker-group-username">Your group username</label>
                <input id="rh-picker-group-username" name="username" autoComplete="nickname" maxLength={24} required value={username} onChange={event => setUsername(event.target.value)} placeholder="The name friends will see" />
                <div className="rh-react-form-actions">
                  <button className="rh-react-button rh-react-primary" type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create group and continue'}</button>
                  <button className="rh-react-button rh-react-secondary" type="button" disabled={pending} onClick={() => { setCreating(false); setError(''); }}>Cancel</button>
                </div>
                <p className="rh-react-error" role="status" aria-live="polite">{error}</p>
              </form>
            )}
      </section>
      <p className="rh-react-note"><a href="/api/auth-v2?go=logout">Sign out</a></p>
    </main>
  );
}

export function InviteJoin({ initialInviteCode = '', isEventRsvp = false, onJoinGroup = async () => {}, onCancel = () => {} }) {
  const [inviteCode, setInviteCode] = useState(initialInviteCode);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const result = await onJoinGroup({ label: inviteCode.trim(), username: username.trim() });
      if (result?.error) setError(result.error);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not join this group. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="rh-react-onboarding" aria-labelledby="rh-invite-join-title">
      <section className="rh-react-hero">
        <span className="rh-react-kicker">YOUR HANGOUTS</span>
        <h1 id="rh-invite-join-title">{isEventRsvp ? 'Join the group for this event' : 'Join another group'}</h1>
        <p>{isEventRsvp ? 'Join the group that shared this event invitation so you can continue to its RSVP.' : 'Joining adds another group to your account.'}</p>
      </section>
      <form className="rh-react-form" onSubmit={submit}>
        <label htmlFor="rh-existing-invite-code">Invitation code or link</label>
        <input id="rh-existing-invite-code" name="label" autoComplete="off" maxLength={300} required value={inviteCode} onChange={event => setInviteCode(event.target.value)} placeholder="Paste the invitation code" />
        <label htmlFor="rh-existing-join-username">Your username in this group</label>
        <input id="rh-existing-join-username" name="username" autoComplete="nickname" maxLength={24} required value={username} onChange={event => setUsername(event.target.value)} placeholder="The name friends will see" />
        <div className="rh-react-form-actions">
          <button className="rh-react-button rh-react-primary" type="submit" disabled={pending}>{pending ? 'Joining…' : 'Join group'}</button>
          <button className="rh-react-button rh-react-secondary" type="button" disabled={pending} onClick={onCancel}>Back to my groups</button>
        </div>
      </form>
      <p className="rh-react-error" role="status" aria-live="polite">{error}</p>
    </main>
  );
}


function eventDateLabel(value) {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en', {
    dateStyle: 'medium',
    ...(String(value).includes('T') ? { timeStyle: 'short' } : {})
  });
}

function eventCounts(event) {
  const rsvps = Array.isArray(event.rsvp) ? event.rsvp : [];
  const waitlist = Array.isArray(event.waitlist) ? event.waitlist : [];
  return {
    invited: rsvps.length,
    going: rsvps.filter(person => person.s === 'going' && !waitlist.includes(person.n)).length
  };
}

export function MyEvents({ events = [], onOpenEvent = () => {}, onCreateEvent = () => {} }) {
  const list = Array.isArray(events) ? events : [];
  return (
    <section className="my-events-page" aria-labelledby="rh-my-events-title">
      <div className="head my-events-header">
        <div>
          <p className="eyebrow">Your plans</p>
          <h2 id="rh-my-events-title">My events</h2>
          <p className="sub">Manage your upcoming and past events in one place.</p>
        </div>
        <button className="btn primary my-events-create" type="button" onClick={onCreateEvent}>＋ Create event</button>
      </div>
      <div className="event-list my-events-list" aria-live="polite">
        {list.length ? list.map(event => {
          const counts = eventCounts(event);
          const status = event.status || 'planning';
          const statusClass = status === 'confirmed' || status === 'completed'
            ? 'green'
            : status === 'cancelled' ? 'redpill' : 'yellow';
          return (
            <article className="event-card" key={event.id}>
              <div className="event-top">
                <div>
                  <div className="event-title">{event.title || 'Untitled event'}</div>
                  <div className="meta">
                    <span>▦ {eventDateLabel(event.when)}</span>
                    <span>⌖ {event.venue || 'Venue pending'}</span>
                  </div>
                </div>
                <span className={`pill ${statusClass}`}>{status}</span>
              </div>
              <div className="event-bottom">
                <div className="actions">
                  {event.isEventHost && <span className="chip">Your event</span>}
                  <span className="chip">👥 {counts.invited} invited</span>
                  <span className="chip">✓ {counts.going} going</span>
                </div>
                <button className="btn dark small" type="button" onClick={() => onOpenEvent(event.id)} aria-label={`Open ${event.title || 'event'}`}>Open event →</button>
              </div>
            </article>
          );
        }) : (
          <div className="empty empty-state">
            <strong>No events yet</strong>
            <p>Your event list is clear. Create an event when your group is ready to plan.</p>
            <div className="empty-actions">
              <button className="btn primary small" type="button" onClick={onCreateEvent}>Create an event</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}


function calendarDate(value) {
  if (!value) return { day: '—', month: 'TBD', full: 'Date to be confirmed' };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: '—', month: 'TBD', full: String(value) };
  return {
    day: date.getDate(),
    month: date.toLocaleString('en', { month: 'short' }),
    full: date.toLocaleString('en', {
      dateStyle: 'medium',
      timeStyle: String(value).includes('T') ? 'short' : undefined
    })
  };
}

function calendarStatusClass(status) {
  if (status === 'confirmed' || status === 'completed') return 'green';
  if (status === 'cancelled') return 'redpill';
  return 'yellow';
}

export function Calendar({ events = [], onCreateEvent = () => {} }) {
  const items = (Array.isArray(events) ? [...events] : [])
    .sort((a, b) => String(a.when || '').localeCompare(String(b.when || '')));
  return (
    <section className="rh-calendar" aria-labelledby="rh-calendar-title">
      <div className="head">
        <div>
          <h2 id="rh-calendar-title">Group calendar</h2>
          <p className="sub">A combined schedule of your group's events.</p>
        </div>
      </div>
      {items.length ? items.map(event => {
        const date = calendarDate(event.when);
        const status = event.status || 'planning';
        return (
          <article className="calendaritem" key={event.id}>
            <div className="datebox">
              <b>{date.day}</b>
              <small>{date.month}</small>
            </div>
            <div className="rh-calendar-event">
              <strong>{event.title || 'Untitled event'}</strong>
              <div className="meta">{date.full} · {event.venue || 'Venue pending'}</div>
              {event.when && (
                <button className="btn light small" type="button" data-action="remind" data-id={event.id}>
                  ⏰ Add reminder
                </button>
              )}
            </div>
            <span className={`pill ${calendarStatusClass(status)}`}>{status}</span>
          </article>
        );
      }) : (
        <div className="empty empty-state">
          <strong>No events scheduled</strong>
          <p>Your group calendar brings together the dates for every event.</p>
          <button className="btn light small" type="button" onClick={onCreateEvent}>Schedule an event</button>
        </div>
      )}
    </section>
  );
}


export function GuestTab({ event, me = '', isHost = false, profiles = {} }) {
  const rsvp = Array.isArray(event?.rsvp) ? event.rsvp : [];
  const waitlist = Array.isArray(event?.waitlist) ? event.waitlist : [];
  const listed = rsvp.some(person => person.n === me);
  const rows = listed ? rsvp : [{ n: me, s: 'pending', ghost: true }, ...rsvp];
  const labels = { going: 'Going', maybe: 'Maybe', no: 'Not going', pending: 'No reply' };
  const waiting = person => waitlist.includes(person.n);
  const going = rsvp.filter(person => person.here || (person.s === 'going' && !waitlist.includes(person.n)));

  return (
    <>
      <section className="panel">
        <h3>Guest list and RSVPs</h3>
        {rows.map(person => (
          <div className="line" key={person.n}>
            <span>
              <div>
                <strong>{person.n}{person.plus ? ' +' + person.plus : ''}</strong>
                <small>{waiting(person) ? 'Waitlist #' + (waitlist.indexOf(person.n) + 1) : labels[person.s] || 'No reply'} {person.diet || profiles?.[person.n]?.diet || ''}</small>
              </div>
            </span>
            {(isHost || person.n === me) && (
              <div className="actions">
                {['going', 'maybe', 'no'].map(status => (
                  <button className="btn light small" type="button" key={status} data-type="rsvp" data-id={event.id} data-status={status} data-guest={person.n}>
                    {(person.s === status ? '✓ ' : '') + labels[status]}
                  </button>
                ))}
                {!person.ghost && (
                  <button className="btn light small" type="button" data-type="guest_del" data-id={event.id} data-ref={person.n} data-sure="1">Remove</button>
                )}
              </div>
            )}
          </div>
        ))}
        {listed && (
          <>
            <form data-type="plus" data-id={event.id}>
              <div className="field"><input name="plus" type="number" min="0" aria-label="Your plus-ones" placeholder="Your plus-ones" /></div>
              <div className="formactions"><button className="btn primary" type="submit">Save plus-ones</button></div>
            </form>
            <form data-type="diet" data-id={event.id}>
              <div className="field"><input name="label" aria-label="Allergies or food preferences" placeholder="Allergies or food preferences" /></div>
              <div className="formactions"><button className="btn primary" type="submit">Save preferences</button></div>
            </form>
          </>
        )}
      </section>
      <section className="panel">
        <h3>Check-in ({event.attended || 0} checked in)</h3>
        {going.length ? going.map(person => (
          <div className="line" key={person.n}>
            <span>{person.n}</span>
            {isHost
              ? <button className="btn light small" type="button" data-type="checkin" data-id={event.id} data-ref={person.n}>{person.here ? '✓ Checked in (undo)' : 'Check in'}</button>
              : <span className="pill">{person.here ? 'Checked in' : 'Not yet'}</span>}
          </div>
        )) : (
          <div className="empty empty-state">
            <strong>Nobody is marked as going yet</strong>
            <p>Guests need to RSVP before they appear in the check-in list.</p>
            {!isHost && <button className="btn light small" type="button" data-action="page" data-page="chat">Ask guests to RSVP</button>}
          </div>
        )}
      </section>
    </>
  );
}


export function TaskTab({ event, me = '', isHost = false }) {
  const tasks = Array.isArray(event?.tasks) ? event.tasks : [];
  const names = [...new Set((Array.isArray(event?.rsvp) ? event.rsvp : [])
    .filter(person => person && ['going', 'maybe'].includes(person.s) && typeof person.n === 'string' && person.n.trim())
    .map(person => person.n))].sort((a, b) => a.localeCompare(b));

  const assigneeSelect = (current = '') => {
    const selected = names.includes(current) ? current : '';
    return (
      <div className="field rh-assignee-field">
        <label>Assign to</label>
        <input type="hidden" name="assignee" defaultValue={selected} />
        <details className="rh-choice-picker">
          <summary className="rh-choice-trigger">{selected || 'Unassigned'} <span aria-hidden="true">▾</span></summary>
          <div className="rh-choice-options" role="listbox" aria-label="Assign task to">
            <button type="button" role="option" aria-selected={!selected} data-choice-value="">Unassigned</button>
            {names.map(name => <button type="button" role="option" aria-selected={selected === name} data-choice-value={name} key={name}>{name}</button>)}
          </div>
        </details>
      </div>
    );
  };
  const dueDatePicker = value => (
    <div className="field date-time-field">
      <label>Due date</label>
      <div className="date-time-picker" data-date-picker-wrap data-mode="date">
        <input type="hidden" name="due" defaultValue={value || ''} />
        <button type="button" className="date-time-trigger" data-picker-trigger aria-haspopup="dialog" aria-expanded="false">
          <span className="date-time-trigger-icon" aria-hidden="true">▦</span>
          <span data-picker-value>{value ? new Date(value + 'T12:00:00').toLocaleDateString('en-GH', { dateStyle: 'medium' }) : 'Select date'}</span>
          <span className="date-time-chevron" aria-hidden="true">▾</span>
        </button>
        <div className="date-time-popover" data-picker-panel role="dialog" aria-label="Choose due date" hidden />
      </div>
    </div>
  );

  return (
    <section className="panel">
      <h3>Event tasks</h3>
      {tasks.length ? tasks.map(task => {
        const canEdit = isHost || task.by === me;
        return (
          <div className="task-item" key={task.id}>
            <div className="task-row">
              <div className="task-row-copy">
                <strong>{task.label}</strong>
                <small>{task.assignee ? 'Assigned to ' + task.assignee : 'Unassigned'}{task.due ? ' · Due ' + task.due : ''}</small>
              </div>
              <div className="task-row-actions">
                <button className="btn light small" type="button" data-type="done" data-id={event.id} data-ref={task.id}>
                  {task.done ? '✓ Done' : 'Mark done'}
                </button>
                {canEdit && (
                  <details className="pen task-edit">
                    <summary aria-label="Edit task" title="Edit task">✏️</summary>
                    <div className="task-edit-actions">
                      <form data-type="task_save" data-id={event.id}>
                        <input type="hidden" name="ref" value={task.id} />
                        <div className="task-edit-fields">
                          <div className="field">
                            <label>Task</label>
                            <input name="label" aria-label="Task" defaultValue={task.label} required />
                          </div>
                          {assigneeSelect(task.assignee || '')}
                          {dueDatePicker(task.due || '')}
                        </div>
                        <div className="formactions"><button className="btn primary" type="submit">Save task</button></div>
                      </form>
                      <div className="task-edit-delete">
                        <button className="btn light small" type="button" data-type="task_del" data-id={event.id} data-ref={task.id} data-sure="1">Delete</button>
                      </div>
                    </div>
                  </details>
                )}
              </div>
            </div>
          </div>
        );
      }) : (
        <div className="empty empty-state">
          <strong>No tasks yet</strong>
          <p>Tasks help the group split up preparation and see what still needs doing.</p>
          {isHost
            ? <button className="btn light small" type="button" data-action="focus-task-form">Add a task</button>
            : <button className="btn light small" type="button" data-action="page" data-page="chat">Ask the host about tasks</button>}
        </div>
      )}
      {isHost ? (
        <details className="rh-entry-form"><summary className="btn light">＋ Add a task</summary><form data-type="task" data-id={event.id}>
          <div className="field"><input name="label" aria-label="Task description" placeholder="Task description" required /></div>
          {assigneeSelect('')}
          {dueDatePicker('')}
          <div className="formactions"><button className="btn primary" type="submit">Add task</button></div>
        </form></details>
      ) : <p className="muted">The event host manages and assigns tasks.</p>}
    </section>
  );
}


function budgetCurrency(value, currency = 'GHS') { return formatCurrency(value, currency); }

function budgetDate(value) {
  return value ? new Date(value).toLocaleString() : '';
}

export function BudgetTab({ event, me = '', isHost = false }) {
  const formatMoney = value => budgetCurrency(value, event?.currency || 'GHS');
  const lines = Array.isArray(event?.lines) ? event.lines : [];
  const expenses = Array.isArray(event?.expenses) ? event.expenses : [];
  const pays = Array.isArray(event?.pays) ? event.pays : [];
  const payStatus = Array.isArray(event?.payStatus) ? event.payStatus : [];
  const totals = event?.totals || {};
  const categories = ['Venue', 'Food & drinks', 'Transport', 'Supplies', 'Entertainment', 'Accommodation', 'Other'];
  const planned = Number(totals.budget) || 0;
  const spent = Number(totals.spent) || 0;
  const received = Number(totals.confirmed) || 0;
  const percent = (part, whole) => whole > 0 ? Math.min(100, Math.max(0, part / whole * 100)) : 0;
  const input = (name, label, type = 'text', value) => (
    <div className="field">
      <label>{label}</label>
      <input name={name} type={type} min={type === 'number' ? '0' : undefined}
        step={type === 'number' ? '0.01' : undefined} defaultValue={value ?? ''}
        placeholder={label} />
    </div>
  );
  const select = (name, label, options) => (
    <div className="field">
      <label>{label}</label>
      <select name={name} aria-label={label} defaultValue={options[0]?.value ?? options[0]}>
        {options.map(option => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : option.label;
          return <option value={value} key={value}>{text}</option>;
        })}
      </select>
    </div>
  );
  const hiddenRef = <input type="hidden" name="ref" defaultValue="" />;

  const owing = payStatus.map(status => {
    const confirmed = pays.filter(payment => payment.n === status.n && payment.status === 'Confirmed')
      .reduce((sum, payment) => sum + Number(payment.amt || 0), 0);
    const pending = pays.some(payment => payment.n === status.n && payment.status === 'Pending Confirmation');
    const label = pending ? 'Pending confirmation'
      : status.settled && event.fee ? 'Paid'
      : confirmed ? (event.fee ? 'Part paid' : 'Confirmed') : 'Not paid';
    return { name: status.n, confirmed, label };
  });

  return (
    <>
      <section className="money-overview">
        <div className="money-metrics">
          <article className="money-metric"><small>Planned budget</small><strong>{formatMoney(planned)}</strong></article>
          <article className="money-metric"><small>Confirmed contributions</small><strong>{formatMoney(received)}</strong></article>
          <article className="money-metric"><small>Actual expenditure</small><strong>{formatMoney(spent)}</strong></article>
          <article className="money-metric"><small>Remaining budget</small><strong className={planned - spent < 0 ? 'money-negative' : ''}>{formatMoney(planned - spent)}</strong></article>
        </div>
        <div className="money-progress-block">
          <div className="row"><strong>Budget utilisation</strong><strong>{planned > 0 ? Math.round(percent(spent, planned)) : 0}%</strong></div>
          <div className="bar"><i style={{ width: percent(spent, planned) + '%' }} /></div>
          <div className="money-footnotes"><span>Funding gap <strong>{formatMoney(planned - received)}</strong></span></div>
        </div>
        {totals.contributionTarget ? (
          <div className="money-progress-block">
            <div className="row"><strong>Contribution target</strong><strong>{formatMoney(received)} / {formatMoney(totals.contributionTarget)}</strong></div>
            <div className="bar"><i style={{ width: percent(received, totals.contributionTarget) + '%' }} /></div>
          </div>
        ) : null}
      </section>

      <section className="panel">
        <div className="panelhead"><h3>Budget plan</h3><span className="pill">{formatMoney(planned)} planned</span></div>
        {lines.length ? (
          <div className="money-table-wrap budget-plan-table-wrap">
            <table className="money-table budget-plan-table">
              <thead><tr><th>Item</th><th>Unit price</th><th>Qty</th><th>Planned total</th><th /></tr></thead>
              <tbody>{lines.map(line => (
                <tr key={line.id}>
                  <td data-label="Item">{line.label}</td>
                  <td data-label="Unit price">{formatMoney(line.price)}</td>
                  <td data-label="Quantity"><strong className="budget-quantity-value">{line.qty}</strong></td>
                  <td data-label="Planned total">{formatMoney(Number(line.price || 0) * Number(line.qty || 0))}</td>
                  <td className="money-actions-cell">
                    {isHost ? <><button className="btn light small" type="button" data-edit="budget" data-ref={line.id} aria-label={'Edit ' + line.label}>✏️</button>{' '}
                      <button className="btn light small" type="button" data-type="budget_del" data-id={event.id} data-ref={line.id} data-sure="1">Delete</button></> : null}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="empty empty-state"><strong>No budget items yet</strong><p>The budget plan lists expected purchases and bookings, including quantities and planned costs.</p></div>}
        {isHost ? (
          <details className="rh-entry-form"><summary className="btn light">＋ Add budget item</summary><form data-type="budget_save" data-id={event.id}>
            {hiddenRef}
            {input('label', 'Budget item')}
            <div className="formgrid">{input('price', 'Unit price (' + currencySymbol(event?.currency) + ')', 'number')}{input('qty', 'Quantity', 'number')}</div>
            <div className="formactions"><button className="btn primary" type="submit">Add budget item</button></div>
          </form></details>
        ) : null}
        {isHost ? (
          <details className="rh-entry-form"><summary className="btn light">Set contribution target</summary><form data-type="target_save" data-id={event.id}>
            {input('target', 'Contribution target (' + currencySymbol(event?.currency) + ')', 'number')}
            <div className="formactions"><button className="btn light" type="submit">Save contribution target</button></div>
          </form></details>
        ) : null}
      </section>

      <section className="panel">
        <div className="panelhead"><h3>Expenses</h3><span className="pill">{formatMoney(spent)} actual</span></div>
        {expenses.some(expense => !expense.deleted) ? (
          <div className="money-table-wrap">
            <table className="money-table">
              <thead><tr><th>Expense</th><th>Category</th><th>Budgeted</th><th>Actual</th><th>Date</th><th /></tr></thead>
              <tbody>{expenses.filter(expense => !expense.deleted).map(expense => (
                <tr key={expense.id}>
                  <td data-label="Expense">
                    <strong>{expense.label}</strong>
                    {expense.notes ? <details className="money-row-details"><summary>Notes</summary><span>{expense.notes}</span></details> : null}
                    {isHost && expense.audit?.length ? <details className="money-row-details"><summary>Audit ({expense.audit.length})</summary>{expense.audit.map((entry, index) => <span key={index}>{entry.action} · {entry.by} · {budgetDate(entry.at)}</span>)}</details> : null}
                  </td>
                  <td data-label="Category">{expense.category || 'Other'}</td>
                  <td data-label="Budgeted">{formatMoney(expense.budgeted || 0)}</td>
                  <td data-label="Actual">{formatMoney(expense.amt)}</td>
                  <td data-label="Date">{expense.spentAt || budgetDate(expense.at)}</td>
                  <td className="money-actions-cell">{isHost ? <><button className="btn light small" type="button" data-edit="spend" data-ref={expense.id} aria-label={'Edit ' + expense.label}>✏️</button>{' '}
                    <button className="btn light small" type="button" data-type="spend_del" data-id={event.id} data-ref={expense.id} data-sure="1">Delete</button></> : null}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <div className="empty empty-state"><strong>No expenses recorded yet</strong><p>Record money spent to keep actual expenditure and budget totals current.</p></div>}
        {isHost ? (
          <details className="rh-entry-form"><summary className="btn light">＋ Record an expense</summary><form data-type="spend_save" data-id={event.id}>
            {hiddenRef}
            {select('lineId', 'Link to budget item', [{ value: '', label: 'Not linked' }, ...lines.map(line => ({ value: line.id, label: line.label }))])}
            {input('label', 'Expense description')}
            {select('category', 'Expense category', categories)}
            <div className="formgrid">{input('budgeted', 'Budgeted amount (' + currencySymbol(event?.currency) + ')', 'number')}{input('amt', 'Actual amount spent (' + currencySymbol(event?.currency) + ')', 'number')}</div>
            {input('spentAt', 'Date paid', 'date')}
            <div className="field"><label>Notes</label><textarea name="notes" maxLength="300" placeholder="Supplier, context or details" /></div>
            <div className="formactions"><button className="btn primary" type="submit">Record expense</button></div>
          </form></details>
        ) : null}
        {isHost && expenses.some(expense => expense.deleted) ? (
          <details><summary>Deleted expenses (audit retained)</summary>
            {expenses.filter(expense => expense.deleted).map(expense => <small key={expense.id}>{expense.label}: {formatMoney(expense.amt)}, deleted by {expense.deleted.by} {budgetDate(expense.deleted.at)}</small>)}
          </details>
        ) : null}
      </section>

      <section className="panel">
        <div className="panelhead"><h3>Contributions & payments</h3><span className="pill">{pays.length} submissions</span></div>
        {event.payToNumber || event.payToName ? (
          <div className="payment-destination" role="group" aria-label="Where to pay">
            <strong>Pay to · Mobile Money</strong>
            <div>{event.payToName ? <span>Account name: <b>{event.payToName}</b></span> : null}{event.payToNumber ? <span>Number: <b>{event.payToNumber}</b></span> : null}</div>
          </div>
        ) : <p className="muted">The event host has not added a Mobile Money destination yet.</p>}
        {pays.length ? pays.map(payment => (
          <div className="line money-payment-row" key={payment.id}>
            <div className="money-payment-copy">
              <div className="money-payment-heading"><strong>{payment.n}</strong><strong>{formatMoney(payment.amt)}</strong></div>
              <span className={'pill ' + (payment.status === 'Confirmed' ? 'green' : payment.status === 'Rejected' ? 'redpill' : 'yellow')}>{payment.status}</span>
              <details className="money-row-details"><summary>Payment details</summary>
                <span>{payment.method}{payment.txn ? ' · Ref: ' + payment.txn : ''} · {budgetDate(payment.at)}</span>
                {payment.reason ? <span>Reason: {payment.reason}</span> : null}
                {payment.reviewedBy ? <span>Reviewed by {payment.reviewedBy} · {budgetDate(payment.reviewedAt)}</span> : null}
              </details>
              {payment.audit?.length ? <details className="money-row-details"><summary>Audit ({payment.audit.length})</summary>{payment.audit.map((entry, index) => <span key={index}>{entry.action} · {entry.by} · {budgetDate(entry.at)}{entry.reason ? ' · ' + entry.reason : ''}</span>)}</details> : null}
              {isHost && payment.history?.length > 1 ? <details className="money-row-details"><summary>History</summary>{payment.history.map((entry, index) => <span key={index}>{entry.by}: {entry.to} {budgetDate(entry.at)} {entry.reason || ''}</span>)}</details> : null}
            </div>
            <div className="money-payment-actions">
              {payment.receipt ? <button className="btn light small" type="button" data-action="receipt" data-ref={payment.receipt}>View receipt</button> : null}
              {isHost && payment.status === 'Pending Confirmation' ? <>
                <button className="btn light small" type="button" data-type="pay_review" data-id={event.id} data-ref={payment.id} data-status="Confirmed">Confirm</button>
                <button className="btn light small" type="button" data-type="pay_review" data-id={event.id} data-ref={payment.id} data-status="Rejected" data-reason="1">Reject</button>
              </> : null}
              {isHost ? <details>{/* Keep the existing correction form contract. */}
                <summary>Correct payment details</summary>
                <form data-type="pay_edit" data-id={event.id}>
                  <input type="hidden" name="ref" value={payment.id} />
                  {input('amt', 'Amount received (' + currencySymbol(event?.currency) + ')', 'number', payment.amt)}
                  {select('method', 'Method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'].map(method => ({ value: method, label: method })))}
                  {input('txn', 'Transaction reference', 'text', payment.txn || '')}
                  <p className="muted">Original receipt evidence is retained.</p>
                  <button className="btn primary small" type="submit">Save correction</button>
                </form>
              </details> : null}
              {isHost && payment.status === 'Rejected' ? <button className="btn light small" type="button" data-type="pay_del" data-id={event.id} data-ref={payment.id} data-sure="1">Delete</button> : null}
            </div>
          </div>
        )) : <div className="empty empty-state"><strong>No payments submitted yet</strong><p>Members can submit a payment with a transaction reference or receipt for the host to confirm.</p></div>}
        <div id="receipt" />
        <details className="rh-entry-form payment-entry"><summary className="btn light">＋ Submit a payment</summary><form id="payform" data-id={event.id}>
          {input('amt', 'Amount paid (' + currencySymbol(event?.currency) + ')', 'number')}
          {select('method', 'Payment method', ['Mobile Money', 'Bank transfer', 'Card', 'Cash'])}
          {input('txn', 'Transaction reference')}
          <div className="field"><label htmlFor="proof">Receipt image</label><input type="file" id="proof" accept="image/*" /></div>
          <button className="btn primary small" type="submit">Submit payment</button>
        </form></details>
      </section>

      <section className="panel">
        <div className="panelhead"><h3>Contribution status by member</h3><button className="btn light small" type="button" data-export="finance">Export financial records</button></div>
        {owing.length ? (
          <div className="money-table-wrap money-contribution-table-wrap">
            <table className="money-table money-contribution-table">
              <thead><tr><th>Member</th><th>Confirmed</th><th>Status</th></tr></thead>
              <tbody>{owing.map(row => <tr key={row.name}><td data-label="Member">{row.name}</td><td data-label="Confirmed">{formatMoney(row.confirmed)}</td><td data-label="Status">{row.label}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <div className="empty empty-state"><strong>No invited members yet</strong><p>Contribution status appears here after guests are invited to the event.</p></div>}
      </section>
    </>
  );
}


export function FoodTab({ event, me = '', isHost = false }) {
  const items = Array.isArray(event?.items) ? event.items : [];
  const menu = Array.isArray(event?.menu) ? event.menu : [];
  const field = (name, label, type = 'text', value = '') => (
    <div className="field">
      <label>{label}</label>
      <input name={name} aria-label={label} type={type} defaultValue={value}
        min={type === 'number' ? '0' : undefined}
        step={type === 'number' ? '0.01' : undefined} placeholder={label} />
    </div>
  );

  return (
    <>
      <section className="panel">
        <div className="panelhead"><h3>Who brings what</h3><span className="pill">{items.length} items</span></div>
        {items.length ? items.map(item => {
          const claims = Array.isArray(item.claims) ? item.claims : (item.by ? [{ n: item.by, qty: '' }] : []);
          const mine = claims.find(claim => claim.n === me);
          const canEdit = isHost || item.owner === me;
          return (
            <article className="food-item" key={item.id}>
              <div className="food-item-heading">
                <div><strong>{item.label}</strong>{item.qty ? <span className="chip food-needed-quantity">Needed: {item.qty}</span> : null}</div>
                {canEdit ? (
                  <details className="pen">
                    <summary aria-label={'Edit ' + item.label} title="Edit item">✏️</summary>
                    <form data-type="item_save" data-id={event.id}>
                      <input type="hidden" name="ref" value={item.id} />
                      {field('label', 'Item', 'text', item.label)}
                      {field('qty', 'Quantity', 'text', item.qty || '')}
                      <div className="food-edit-actions"><button className="btn primary small" type="submit">Save item</button><button className="btn light small" type="button" data-type="item_del" data-id={event.id} data-ref={item.id} data-sure="1">Delete item</button></div>
                    </form>
                  </details>
                ) : null}
              </div>
              <details className="rh-entry-form food-claim-entry"><summary className="btn light small">{mine ? 'Update my quantity' : 'I’ll bring some'}</summary><form className="food-claim-form" data-type="claim_save" data-id={event.id}>
                <input type="hidden" name="ref" value={item.id} />
                {field('qty', mine ? 'Your quantity (currently ' + (mine.qty || 'not set') + ')' : 'Quantity you will bring')}
                <button className="btn primary small" type="submit">{mine ? 'Save quantity' : 'Confirm what I’ll bring'}</button>
              </form></details>
              {claims.map((claim, index) => (
                <div className="line" key={claim.id || claim.n + '-' + index}>
                  <span>{claim.n}: {claim.qty || 'quantity not set'}</span>
                  {claim.id && (isHost || claim.n === me) ? (
                    <button className="btn light small" type="button" data-type="claim_del" data-id={event.id} data-ref={claim.id} data-sure="1">Remove</button>
                  ) : null}
                </div>
              ))}
            </article>
          );
        }) : (
          <div className="empty empty-state">
            <strong>No items yet</strong>
            <p>This list tracks what guests plan to bring to the event.</p>
            <p className="muted">Use Add an item below to start the list.</p>
          </div>
        )}
        <details className="rh-entry-form"><summary className="btn light">＋ Add an item</summary>
        <form data-type="item_save" data-id={event.id}>
          {field('label', 'Item')}
          {field('qty', 'Quantity, e.g. 2 packs')}
          <button className="btn primary small" type="submit">Add item</button>
        </form></details>
      </section>

      <section className="panel">
        <div className="panelhead"><h3>Food menu</h3><span className="pill">{menu.length} dishes</span></div>
        {menu.length ? menu.map(dish => {
          const orders = Array.isArray(dish.orders) ? dish.orders : [];
          const ordered = orders.includes(me);
          return (
            <article className="food-menu-item" key={dish.id}>
              <div className="line">
                <div><strong>{dish.label}</strong><small>{formatCurrency(dish.price, event?.currency || 'GHS')} · {dish.count ?? orders.length} ordered</small></div>
                <button className="btn light small" type="button" data-type="order" data-id={event.id} data-ref={dish.id}>{ordered ? 'Cancel order' : 'Order'}</button>
              </div>
              {isHost ? (
                <details className="pen">
                  <summary aria-label={'Edit ' + dish.label + ' and orders'} title="Edit dish and orders">✏️</summary>
                  <form data-type="dish_save" data-id={event.id}>
                    <input type="hidden" name="ref" value={dish.id} />
                    {field('label', 'Dish', 'text', dish.label)}
                    {field('price', 'Price (' + currencySymbol(event?.currency) + ')', 'number', dish.price)}
                    <button className="btn primary small" type="submit">Save dish</button>
                  </form>
                  {orders.map(name => (
                    <div className="line" key={name}>
                      <span>{name}</span>
                      <button className="btn light small" type="button" data-type="order_del" data-id={event.id} data-ref={dish.id} data-who={name} data-sure="1">Remove order</button>
                    </div>
                  ))}
                  <button className="btn light small" type="button" data-type="dish_del" data-id={event.id} data-ref={dish.id} data-sure="1">Delete dish</button>
                </details>
              ) : null}
            </article>
          );
        }) : (
          <div className="empty empty-state">
            <strong>No dishes listed yet</strong>
            <p>The food menu shows dishes guests can order and their prices.</p>
            {isHost
              ? <button className="btn light small" type="button" data-action="focus-dish-form">Add a dish</button>
              : <button className="btn light small" type="button" data-action="page" data-page="chat">Ask the host about the menu</button>}
          </div>
        )}
        {isHost ? (
          <details className="rh-entry-form"><summary className="btn light">＋ Add a dish</summary><form data-type="dish" data-id={event.id}>
            {field('label', 'Dish')}
            {field('price', 'Price (' + currencySymbol(event?.currency) + ')', 'number')}
            <button className="btn primary small" type="submit">Add dish</button>
          </form></details>
        ) : null}
      </section>
    </>
  );
}


export function GamesTab({ event, games = [], members = [], leaderboard = [], me = '', isHost = false, displayMemberName = name => name }) {
  const scores = Array.isArray(event?.scores) ? event.scores : [];
  const gameOptions = Array.isArray(games) ? games : [];
  const memberOptions = Array.isArray(members) ? members : [];
  return (
    <>
      <section className="panel">
        <h3>Record a winner</h3>
        <form data-type="win_add" data-id={event.id}>
          <div className="field">
            <label htmlFor="rh-game-select">Game</label>
            <select id="rh-game-select" name="game" aria-label="Choose the game" required defaultValue="">
              <option value="" disabled>Choose the game</option>
              {gameOptions.map(game => <option value={game} key={game}>{game}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rh-winner-select">Winner</label>
            <select id="rh-winner-select" name="winner" aria-label="Choose the winner" required defaultValue="">
              <option value="" disabled>Choose the winner</option>
              {memberOptions.map(member => <option value={member} key={member}>{member}</option>)}
            </select>
          </div>
          <div className="formactions"><button className="btn primary" type="submit">Save winner</button></div>
        </form>
        {scores.length ? scores.map(score => (
          <div className="line" key={score.id}>
            <span>{score.game}: {displayMemberName(score.winner)}</span>
            {isHost || score.by === me
              ? <button className="btn light small" type="button" data-type="win_del" data-id={event.id} data-ref={score.id} data-sure="1">Delete</button>
              : null}
          </div>
        )) : (
          <div className="empty empty-state">
            <strong>No winners recorded yet</strong>
            <p>Record a winner after a game to build the event results.</p>
            <button className="btn light small" type="button" data-action="focus-game">Record a winner</button>
          </div>
        )}
      </section>
      <section className="panel">
        <h3>Add a new game</h3>
        <form data-type="game_add" data-id={event.id}>
          <div className="field"><label htmlFor="rh-new-game">Game name</label><input id="rh-new-game" name="label" aria-label="Game name" required /></div>
          <div className="formactions"><button className="btn primary" type="submit">Add game</button></div>
        </form>
      </section>
      <section className="panel">
        <h3>All-time leaderboard</h3>
        {leaderboard.length ? leaderboard.map(entry => (
          <div className="line" key={entry.name}><span>{entry.name}</span><strong>{entry.wins} wins</strong></div>
        )) : (
          <div className="empty empty-state">
            <strong>No wins yet</strong>
            <p>The leaderboard updates when game results are recorded.</p>
            <button className="btn light small" type="button" data-action="focus-game">Record a winner</button>
          </div>
        )}
      </section>
    </>
  );
}


export function ProfileTab({
  username = '',
  profile = {},
  stats = {},
  avatar = '🙂',
  avatarOptions = ['🎲', '🎉', '🍕', '🦊', '🐼', '🦁', '🎧', '⚽', '🌴', '🃏'],
}) {
  const [editing, setEditing] = useState(false);
  const legacyNote = profile.diet || '';

  return (
    <div className="rh-profile-screen">
      <div className="head">
        <div>
          <h2>My profile</h2>
          <p className="sub">Your personal details shared with this group.</p>
        </div>
        {!editing ? (
          <button type="button" className="btn primary small" onClick={() => setEditing(true)}>✎ Edit profile</button>
        ) : null}
      </div>
      <section className="panel rh-profile-panel">
        <div className="rh-profile-identity">
          <span className="rh-profile-avatar" aria-hidden="true">{avatar}</span>
          <strong>{username}</strong>
        </div>
        <div className="line"><span>Username</span><strong>{username}</strong></div>
        <div className="line"><span>Allergies</span><strong>{profile.allergies || 'Not provided'}</strong></div>
        <div className="line"><span>Food preferences</span><strong>{profile.foodPreferences || 'Not provided'}</strong></div>
        {legacyNote ? (
          <div className="legacy-food-note rh-profile-legacy-note">
            <strong>Unsorted previous food note</strong>
            <p>{legacyNote}</p>
            <small>This older combined note has not been classified. Review it and move each detail into the correct field; nothing has been assumed to be an allergy.</small>
          </div>
        ) : null}
        <div className="line"><span>Events attended</span><strong>{stats.attended ?? 0}</strong></div>
        <div className="line"><span>Game wins</span><strong>{stats.wins ?? 0}</strong></div>

        {editing ? (
          <form data-type="profile_update" data-id="" id="profile-edit-form" className="rh-profile-edit-form">
            <div className="field">
              <label htmlFor="profile-username">Username</label>
              <input id="profile-username" name="label" defaultValue={username} minLength={2} maxLength={24} required />
            </div>
            <div className="field">
              <label htmlFor="profile-allergies">Allergies</label>
              <textarea id="profile-allergies" name="allergies" maxLength={200} defaultValue={profile.allergies || ''} placeholder="List food allergies, or leave blank" />
            </div>
            <div className="field">
              <label htmlFor="profile-food-preferences">Food preferences</label>
              <textarea id="profile-food-preferences" name="foodPreferences" maxLength={200} defaultValue={profile.foodPreferences || ''} placeholder="Dietary preferences, foods you avoid, or preferences" />
            </div>
            {legacyNote ? (
              <div className="field legacy-food-note">
                <label className="rh-profile-review-label">
                  <input type="checkbox" name="legacyFoodNoteReviewed" value="yes" />
                  I have reviewed and sorted the old combined note above. Clear the unsorted note after saving.
                </label>
              </div>
            ) : null}
            <div className="field">
              <label htmlFor="profile-avatar">Avatar</label>
              <select id="profile-avatar" name="avatar" defaultValue={profile.avatar || '🙂'}>
                {avatarOptions.map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            </div>
            <div className="formactions">
              <button className="btn primary" type="submit">Save profile</button>
              <button className="btn light" type="button" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        ) : null}
      </section>

    </div>
  );
}


export function GroupSettingsTab({ groupName = 'The Random Hangout', isHost = false }) {
  const [editingName, setEditingName] = useState(false);

  return (
    <div className="group-settings-page">
      <div className="head group-settings-heading">
        <div>
          <p className="eyebrow">Workspace</p>
          <h2>Group settings</h2>
          <p className="sub">Manage your group identity, invitations, connected services and membership.</p>
        </div>
      </div>
      <section className="panel group-settings-card group-name-panel">
        <div className="group-settings-card-heading">
          <span className="group-settings-icon" aria-hidden="true">✦</span>
          <div><h3>Group name</h3><p className="sub">The name members see across this workspace.</p></div>
        </div>
        <div className="line"><span>Current group name</span><strong>{groupName}</strong></div>
        {isHost ? (
          <>
            {!editingName ? (
              <div className="group-settings-actions">
                <button type="button" className="btn light" data-group-name-edit onClick={() => setEditingName(true)}>✎ Edit group name</button>
              </div>
            ) : null}
            {editingName ? (
              <form id="group-name-form" className="group-name-form" data-type="rename" data-id="">
                <div className="field">
                  <label htmlFor="group-name-input">Group name</label>
                  <input id="group-name-input" name="group" defaultValue={groupName} maxLength={40} required />
                </div>
                <div className="group-settings-actions">
                  <button className="btn primary" type="submit">Save group name</button>
                  <button className="btn light" type="button" data-group-name-cancel onClick={() => setEditingName(false)}>Cancel</button>
                </div>
              </form>
            ) : null}
          </>
        ) : <p className="muted">Only a host can edit the group name.</p>}
      </section>
      <section className="panel group-settings-card group-membership-panel">
        <div className="group-settings-card-heading">
          <span className="group-settings-icon" aria-hidden="true">↗</span>
          <div><h3>Group membership</h3><p className="sub">Switch to another group or leave this one.</p></div>
        </div>
        <div className="actions group-membership-actions">
          <button type="button" className="btn light" data-switch-groups>Switch group</button>
          <button type="button" className="btn danger" data-leave-group>Leave group</button>
        </div>
        <div id="group-switch-list" className="group-switch-list" hidden />
        <p className="muted group-settings-help">Switching changes your active group. Leaving removes your membership from this group.</p>
      </section>
    </div>
  );
}


export function ChatInfoTab({
  groupName = 'Random Hangout',
  members = [],
  media = [],
  activeTab = 'overview'
}) {
  const [expandedMembers, setExpandedMembers] = useState(false);
  const shownMembers = expandedMembers ? members : members.slice(0, 6);
  const mediaIds = JSON.stringify(media.map(item => item.id));
  const tab = (key, label, count = null) => (
    <button
      type="button"
      className={`chat-info-tab ${activeTab === key ? 'active' : ''}`}
      data-chat-info-tab={key}
      aria-pressed={activeTab === key}
    >
      {label}{count !== null ? <span>{count}</span> : null}
    </button>
  );
  const memberRow = member => (
    <div className="chat-info-member" key={member.name}>
      <span className="chat-info-member-avatar" aria-hidden="true">{member.avatar}</span>
      <span className="chat-info-member-name">
        <strong>{member.name}</strong>
        {member.isCurrent ? <small>You</small> : null}
      </span>
      <span className="chat-info-role">{member.role}</span>
    </div>
  );
  const mediaItem = (item, index, compact = false) => (
    <button
      type="button"
      className={compact ? '' : 'chat-info-media-item'}
      data-chat-attachment={item.id}
      data-chat-gallery={mediaIds}
      aria-label={`Open shared image ${index + 1}`}
      key={item.id}
    >
      <img data-chat-thumb={item.id} alt={item.alt} loading="lazy" />
      {!compact ? (
        <>
          <span className="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span>
          <span>{item.name} · {item.day}</span>
        </>
      ) : null}
    </button>
  );

  let content;
  if (activeTab === 'members') {
    content = (
      <section className="chat-info-section">
        <div className="chat-info-section-heading">
          <h3>Members</h3><span>{members.length}</span>
        </div>
        {members.length ? shownMembers.map(memberRow) : (
          <div className="chat-info-empty">
            <p>No members found.</p>
            <button type="button" className="btn light small" data-action="page" data-page="settings">Open group settings</button>
          </div>
        )}
        {members.length > 6 ? (
          <button type="button" className="btn light small" onClick={() => setExpandedMembers(value => !value)}>
            {expandedMembers ? 'Show fewer' : `Show all ${members.length} members`}
          </button>
        ) : null}
      </section>
    );
  } else if (activeTab === 'media') {
    content = (
      <section className="chat-info-section">
        <div className="chat-info-section-heading">
          <h3>Media</h3><span>{media.length} {media.length === 1 ? 'photo' : 'photos'}</span>
        </div>
        {media.length ? (
          <div className="chat-info-media-grid">{media.map((item, index) => mediaItem(item, index))}</div>
        ) : (
          <div className="chat-info-empty">
            <p>No shared photos or videos yet.</p>
            <button type="button" className="btn light small" data-action="page" data-page="chat">Open group chat</button>
          </div>
        )}
      </section>
    );
  } else if (activeTab === 'settings') {
    content = (
      <section className="chat-info-section chat-info-settings">
        <h3>Group settings</h3>
        <p className="sub">Manage invitations, shared storage and group membership.</p>
        <button type="button" className="btn primary" data-action="page" data-page="settings">Open group settings</button>
      </section>
    );
  } else {
    content = (
      <section className="chat-info-overview">
        <div className="chat-info-hero">
          <div className="chat-info-group-avatar" aria-hidden="true">👥</div>
          <h2>{groupName}</h2>
          <p>{members.length} {members.length === 1 ? 'member' : 'members'} · Random Hangout group</p>
        </div>
        <div className="chat-info-shortcuts">
          <button type="button" data-chat-info-tab="members">
            <span aria-hidden="true">👥</span><strong>{members.length}</strong><small>Members</small>
          </button>
          <button type="button" data-chat-info-tab="media">
            <span aria-hidden="true">▦</span><strong>{media.length}</strong><small>Media</small>
          </button>
          <button type="button" data-chat-info-tab="settings">
            <span aria-hidden="true">⚙</span><strong>›</strong><small>Settings</small>
          </button>
        </div>
        <section className="chat-info-section">
          <div className="chat-info-section-heading">
            <h3>Members</h3><button type="button" data-chat-info-tab="members">See all</button>
          </div>
          {members.slice(0, 6).map(memberRow)}
        </section>
        <section className="chat-info-section">
          <div className="chat-info-section-heading">
            <h3>Media</h3><button type="button" data-chat-info-tab="media">See all</button>
          </div>
          {media.length ? (
            <div className="chat-info-media-preview">{media.slice(-4).reverse().map((item, index) => mediaItem(item, index, true))}</div>
          ) : (
            <div className="chat-info-empty">
              <p>No shared media yet.</p>
              <button type="button" className="btn light small" data-action="page" data-page="chat">Open group chat</button>
            </div>
          )}
        </section>
      </section>
    );
  }

  return (
    <section className="chat-info-shell">
      <header className="chat-info-header">
        <button type="button" className="chat-info-back" data-action="page" data-page="chat" aria-label="Back to group chat">‹</button>
        <div><h2>Group info</h2><p className="sub">{groupName}</p></div>
      </header>
      <nav className="chat-info-tabs" aria-label="Group information sections">
        {tab('overview', 'Overview')}
        {tab('members', 'Members', members.length)}
        {tab('media', 'Media', media.length)}
        {tab('settings', 'Settings')}
      </nav>
      {content}
    </section>
  );
}


export function ChatMessageList({ messages = [] }) {
  if (!messages.length) {
    return (
      <div className="empty-state">
        <strong>Start the conversation</strong>
        <p>Messages sent here are visible to everyone in this group. Write the first message to get things moving.</p>
        <div className="empty-actions">
          <button type="button" className="btn primary small" data-action="focus-chat-compose">Write a message</button>
        </div>
      </div>
    );
  }
  return (
    <>
      {messages.map(message => (
        <Fragment key={message.id}>
          {message.dayLabel ? <div className="chat-day" key={message.id + '-day'}><span>{message.dayLabel}</span></div> : null}
          <div className={`chat-row ${message.mine ? 'outgoing' : 'incoming'} ${message.sameGroup ? 'grouped' : 'group-start'} ${message.continues ? 'group-continues' : 'group-end'}`} key={message.id}>
            {!message.mine ? (message.sameGroup ? <span className="chat-avatar-spacer" aria-hidden="true" /> : <span className="chat-avatar" aria-label={message.sender}>{message.avatar}</span>) : null}
            <article className={`msg${message.mine ? ' mine' : ''}${message.sameGroup ? ' grouped' : ''}`} id={`chat-${message.id}`} data-chat-message tabIndex={0} aria-label={`Message from ${message.sender}`}>
              {message.showSender ? <div className="msg-sender">{message.sender}</div> : null}
              {message.replyPreview ? <button type="button" className="reply-preview" data-chat-jump={message.replyPreview.id}><strong>{message.replyPreview.sender}</strong><span>{message.replyPreview.text}</span></button> : null}
              <div className="msg-text">
                {message.deleted ? <em className="deleted-message">This message was deleted</em> : <>
                  {message.text}{message.edited ? <> <small className="edited-label">edited</small></> : null}
                  {!message.attachmentId && message.timeLabel ? <> <small className="msg-timestamp" aria-label={`Sent at ${message.timeLabel}`}>{message.timeLabel}</small></> : null}
                </>}
              </div>
              {message.attachmentUnavailable ? <div className="chat-attachment-unavailable" role="status">Image no longer available in Google Drive</div> : message.attachments.length ? (
                message.attachments.length > 1 ? (
                  <div className={`chat-media-grid count-${Math.min(4, message.attachments.length)}`} aria-label={`${message.attachments.length} shared images`}>
                    {message.attachments.map((item, index) => <button type="button" className="chat-attachment-link" data-chat-attachment={item.id} data-chat-gallery={message.galleryIds} aria-label={`Open image ${index + 1} of ${message.attachments.length}`} key={item.id}>
                      <img data-chat-thumb={item.id} alt={`Shared image ${index + 1}`} loading="lazy" />
                      <span className="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span>
                      {index === 3 && message.attachmentCount > 4 ? <span className="chat-media-more">+{message.attachmentCount - 4}</span> : null}
                    </button>)}
                  </div>
                ) : <button type="button" className="chat-attachment-link single" data-chat-attachment={message.attachments[0].id} data-chat-gallery={message.galleryIds} aria-label={`Open image ${message.attachmentName || 'attachment'}`}>
                  <img data-chat-thumb={message.attachments[0].id} alt={message.attachmentName || 'Chat image'} loading="lazy" />
                  <span className="chat-thumb-fallback" hidden>Image unavailable. Tap to retry</span>
                </button>
              ) : null}
              {message.attachmentId && message.timeLabel ? <div className="msg-attachment-meta"><small className="msg-timestamp" aria-label={`Sent at ${message.timeLabel}`}>{message.timeLabel}</small></div> : null}
              {message.reactions.length ? <div className="chat-reaction-bar" aria-label="Add a reaction">{message.reactions.map(reaction => <button type="button" className={`chat-reaction ${reaction.selected ? 'selected' : ''}`} data-chat-react={message.id} data-emoji={reaction.emoji} aria-label={`React ${reaction.emoji}`} key={reaction.emoji}>{reaction.emoji}{reaction.count ? ` ${reaction.count}` : ''}</button>)}</div> : null}
              <div className="msg-actions"><span className="swipe-reply-label" aria-hidden="true">↪ Reply</span></div>
              {message.canEdit ? <details className="pen" data-until={message.editUntil}><summary>Edit message</summary><form data-type="chat_save" data-id=""><input type="hidden" name="ref" value={message.id} /><input name="text" aria-label="Edit message" defaultValue={message.text} required /><button type="submit" className="btn primary small">Save</button></form></details> : null}
              <div className="chat-context-menu" role="group" aria-label="Message actions">
                {message.canEdit ? <button type="button" data-chat-edit={message.id}>Edit</button> : null}
                {!message.deleted ? <button type="button" data-chat-reply={message.id}>Reply</button> : null}
                {message.canDelete ? <button type="button" className="danger" data-chat-delete={message.id}>Delete</button> : null}
                {message.canPin ? <button type="button" className="chat-pin-action" data-chat-pin={message.id}>{message.pinned ? '📌 Unpin' : '📌 Pin'}</button> : null}
              </div>
            </article>
            {message.mine ? <span className="chat-avatar-spacer" aria-hidden="true" /> : null}
          </div>
        </Fragment>
      ))}
    </>
  );
}


export function ChatHeader({ groupName = 'Random Hangout', memberCount = 0, pinnedMessages = [] }) {
  return (
    <>
      <header className="chat-header">
        <button type="button" className="chat-header-open" data-action="page" data-page="chat-info" aria-label={`Open ${groupName} group information`}>
          <span className="chat-group-avatar" aria-hidden="true">👥</span>
          <span className="chat-header-copy">
            <strong>{groupName}</strong>
            <span>{memberCount} {memberCount === 1 ? 'member' : 'members'} · Tap for group info</span>
          </span>
        </button>
        <div className="chat-header-tools">
          <details className="chat-settings">
            <summary aria-label="Search chat" title="Search chat">⌕</summary>
            <div className="chat-settings-panel">
              <label htmlFor="chat-search">Search messages</label>
              <input type="search" id="chat-search" placeholder="Search messages…" aria-label="Search messages" />
            </div>
          </details>
        </div>
      </header>
      {pinnedMessages.length ? (
        <div className="chat-pinned-banner">
          📌 <strong>Pinned:</strong>
          {pinnedMessages.map(message => (
            <button type="button" data-chat-jump={message.id} key={message.id}>
              {message.sender}: {message.preview}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}


export function ChatComposer({
  replyTo = '',
  replyingName = '',
  replyingPreview = '',
  hasDrive = false,
  uploadInProgress = false,
  uploadStatus = {},
  emojiCategories = {},
  draft = ''
}) {
  return (
    <>
      {replyingName ? (
        <div className="replying-to">
          <div><strong>Replying to {replyingName}</strong><span>{replyingPreview}</span></div>
          <button type="button" className="chat-cancel-reply" data-chat-cancel aria-label="Cancel reply">×</button>
        </div>
      ) : null}
      <form data-type="chat_send" data-id="" className="chat-send-form">
        <input type="hidden" name="replyTo" value={replyTo} />
        {hasDrive ? (
          <>
            <button type="button" className="chat-attach-btn" data-chat-attach aria-label="Attach images" title="Attach images" disabled={uploadInProgress} aria-disabled={uploadInProgress}>＋</button>
            <input id="chat-attachment" type="file" accept="image/*,.heic,.heif" multiple hidden />
          </>
        ) : (
          <button type="button" className="chat-attach-btn" data-chat-drive-needed aria-disabled="true" aria-label="Attachments unavailable" title="The group host must connect Google Drive before attachments can be uploaded">＋</button>
        )}
        <div className="chat-emoji-wrap">
          <button type="button" className="chat-emoji-toggle" data-chat-emoji-toggle aria-label="Open emoji picker" aria-expanded="false" title="Emoji">😊</button>
          <div className="chat-emoji-picker" data-chat-emoji-picker hidden aria-label="Emoji picker">
            <div className="chat-emoji-categories" role="tablist" aria-label="Emoji categories">
              {Object.keys(emojiCategories).map((name, index) => (
                <button type="button" className={`chat-emoji-category ${index === 0 ? 'active' : ''}`} data-chat-emoji-category={name} aria-pressed={index === 0} key={name}>{name}</button>
              ))}
            </div>
            <div className="chat-emoji-grid" data-chat-emoji-grid role="group" aria-label="Popular emojis">
              {(emojiCategories.Popular || []).map(emoji => <button type="button" className="chat-emoji-option" data-chat-insert-emoji={emoji} aria-label={`Insert ${emoji}`} key={emoji}>{emoji}</button>)}
            </div>
          </div>
        </div>
        <textarea id="chat-compose-input" name="text" rows={1} maxLength={300} enterKeyHint="enter" placeholder="Message the group…" aria-label="Message the group" defaultValue={draft} />
        <button className="chat-send-btn" type="submit" aria-label="Send message" title="Send message" disabled={uploadInProgress} aria-busy={uploadInProgress}>➤</button>
      </form>
      <div id="chat-selected-attachment" className="chat-selected-attachment" aria-live="polite" />
      <div id="chat-upload-status" className={`chat-upload-status${uploadStatus.error ? ' error' : ''}`} role="status" aria-live="polite" hidden={!uploadStatus.message}>
        <span data-chat-upload-message>{uploadStatus.message || ''}</span>
        <progress data-chat-upload-progress max={100} value={uploadStatus.percent ?? 0} hidden={uploadStatus.percent === null || uploadStatus.percent === undefined} />
      </div>
      <div className="chat-compose-hint"><span className="chat-hint-desktop">Enter for a new line · Ctrl/⌘ + Enter to send</span><span className="chat-hint-mobile">Return for a new line · Tap send to send</span></div>
    </>
  );
}


export function ChatImageViewer() {
  return (
    <div id="chat-image-viewer" className="chat-image-viewer" role="dialog" aria-modal="true" aria-label="Shared image viewer" hidden>
      <button type="button" className="chat-viewer-close" data-chat-viewer-close aria-label="Close image viewer">×</button>
      <button type="button" className="chat-viewer-nav previous" data-chat-viewer-prev aria-label="Previous image">‹</button>
      <figure>
        <img data-chat-viewer-image alt="Shared image" />
        <figcaption><span data-chat-viewer-count /><span data-chat-viewer-caption role="status" /></figcaption>
        <a className="chat-viewer-download" data-chat-viewer-download download>Download</a>
      </figure>
      <button type="button" className="chat-viewer-nav next" data-chat-viewer-next aria-label="Next image">›</button>
    </div>
  );
}


export function GalleryTab({ events = [], groups = [], hasEvents = false }) {
  return (
    <div className="rh-gallery-screen">
      <div className="head">
        <div>
          <h2>Gallery</h2>
          <p className="sub">Photos shared across your events.</p>
        </div>
      </div>
      {groups.length ? groups.map(group => (
        <section className="panel rh-gallery-event" key={group.id}>
          <div className="panelhead">
            <h3>{group.title}</h3>
            {group.driveUrl && group.canOpenDrive ? (
              <a href={group.driveUrl} target="_blank" rel="noopener noreferrer">Open in Drive ↗</a>
            ) : null}
          </div>
          {group.photos.length ? (
            <div className="rh-gallery-grid">
              {group.photos.map(photo => (
                <div className="rh-gallery-item" key={photo.id}>
                  {photo.src ? (
                    <a
                      href={photo.src}
                      data-event-photo={photo.id}
                      data-event-id={group.id}
                      data-event-gallery={group.galleryIds}
                      download="event-photo.jpg"
                      aria-label={`Open photo from ${group.title}`}
                    >
                      <img src={photo.src} alt={photo.alt} loading="lazy" />
                    </a>
                  ) : photo.error ? (
                    <div className="rh-gallery-error">
                      <span role="status">Could not load image.</span>
                      <button type="button" className="btn light small" data-gallery-retry={photo.id}>Retry</button>
                      <small className="muted">{photo.error}</small>
                    </div>
                  ) : (
                    <div className="rh-gallery-loading" role="status">Loading photo…</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rh-gallery-empty">
              <p>No photos in this event yet.</p>
              <button type="button" className="btn light small" data-action="open" data-id={group.id} data-section="media">Open event media</button>
            </div>
          )}
        </section>
      )) : (
        <section className="panel rh-gallery-empty-all">
          <h3>No event galleries yet</h3>
          <p className="sub">The gallery collects photos shared across your events.</p>
          {hasEvents ? (
            <button type="button" className="btn light" data-action="open" data-id={events[0]?.id || ''} data-section="media">Open event media</button>
          ) : (
            <button type="button" className="btn primary" data-action="new-event">Create an event</button>
          )}
        </section>
      )}
    </div>
  );
}


export function MembersTab({ members = [], targets = [], isHost = false, isOwner = false }) {
  const [editingMembers, setEditingMembers] = useState(false);
  const targetByName = new Map(targets.map(member => [member.name, member]));
  return (
    <div className="rh-members-screen">
      <div className="head">
        <div>
          <h2>Group members</h2>
          <p className="sub">{members.length} {members.length === 1 ? 'member' : 'members'}, ranked by game wins.</p>
        </div>
        {isHost ? <button type="button" className="btn primary small" onClick={() => setEditingMembers(value => !value)}>{editingMembers ? 'Save changes' : 'Edit members'}</button> : null}
      </div>
      <section className="panel rh-members-list">
        {members.length ? members.map(member => {
          const target = targetByName.get(member.name);
          const canManage = isHost && !!target;
          return (
            <div className={'line rh-member-row' + (editingMembers && canManage ? ' is-editing' : '')} key={member.name}>
              <div className="rh-member-identity">
                <strong>{member.rank ? member.rank + '. ' : ''}{member.name}</strong>
                <small>
                  Allergies: {member.allergies || 'Not provided'} · Food preferences: {member.foodPreferences || 'Not provided'}
                  {member.legacyFoodNote ? ' · Unsorted previous food note: ' + member.legacyFoodNote : ''}
                </small>
              </div>
              <div className="rh-member-actions">
                <span className="pill">{member.wins} wins</span>
                {editingMembers && canManage ? (
                  <div className="rh-member-edit-actions" aria-label={'Manage ' + member.name}>
                    <button type="button" className="btn light small" data-manage={target.isCohost ? 'cohost_remove' : 'cohost_add'} data-ref={member.name}>{target.isCohost ? 'Remove co-host' : 'Make co-host'}</button>
                    <button type="button" className="btn danger small rh-member-remove" data-manage="remove" data-ref={member.name} aria-label={'Remove ' + member.name} title={'Remove ' + member.name}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" /></svg></button>
                  </div>
                ) : null}
              </div>
            </div>
          );
        }) : (
          <div className="rh-members-empty">
            <h3>No members to show</h3>
            <p className="sub">Group members and their roles appear here with their activity.</p>
            <button type="button" className="btn light small" data-action="page" data-page="settings">Invite a friend</button>
          </div>
        )}
      </section>
      {isHost && isOwner && targets.length ? (
        <section className="panel ownership-management-panel">
          <h3>Transfer ownership</h3>
          <p className="sub">Ownership can only be transferred by the current group owner.</p>
          <div className="field">
            <label htmlFor="member-management-target">Transfer ownership to</label>
            <select id="member-management-target">{targets.map(member => <option value={member.name} key={member.name}>{member.name}</option>)}</select>
          </div>
          <button type="button" className="btn danger" data-manage="transfer">Transfer ownership</button>
        </section>
      ) : null}
    </div>
  );
}


export function RandomizerTab() {
  return (
    <div className="rh-randomizer-screen">
      <div className="head">
        <div>
          <h2>Randomizer</h2>
          <p className="sub">Choose an activity when the group cannot decide.</p>
        </div>
      </div>
      <section className="panel rh-randomizer-panel">
        <div className="rh-randomizer-intro">
          <span aria-hidden="true">🎲</span>
          <div>
            <h3>Random activity picker</h3>
            <p className="sub">Enter activities separated by commas. Random Hangout will pick one from your list.</p>
          </div>
        </div>
        <form data-type="randomize" data-id="" className="rh-randomizer-form">
          <div className="field">
            <label htmlFor="randomizer-ideas">Activity ideas</label>
            <input
              id="randomizer-ideas"
              name="ideas"
              type="text"
              maxLength={1000}
              placeholder="Bowling, movie night, board games…"
              autoComplete="off"
              required
            />
            <small className="muted">Separate each activity with a comma.</small>
          </div>
          <button className="btn primary" type="submit">Pick an activity</button>
        </form>
        <p id="msg" className="rh-randomizer-result" role="status" aria-live="polite" />
      </section>
    </div>
  );
}


export function LeaderboardTab({
  events = [], games = [], years = [], rows = [],
  selectedEvent = '', selectedGame = '', selectedYear = '',
  filtersOpen = false, onFilterChange = () => {}
}) {
  return (
    <div className="rh-leaderboard-screen">
      <div className="head">
        <div>
          <h2>Leaderboard</h2>
          <p className="sub">Game wins and events attended in this group.</p>
        </div>
      </div>
      <section className="panel">
        <details className="add" open={filtersOpen}>
          <summary aria-label="Filter" title="Filter">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 4h18l-7 8v7l-4 2v-9z" />
            </svg>
          </summary>
          <div className="rh-leaderboard-filters">
            <div className="field">
              <label htmlFor="board-event">Event</label>
              <select id="board-event" data-react-filter="true" value={selectedEvent} onChange={event=>onFilterChange('event',event.target.value)}>
                <option value="">All events</option>
                {events.map(event=><option value={event.id} key={event.id}>{event.title}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="board-game">Game</label>
              <select id="board-game" data-react-filter="true" value={selectedGame} onChange={event=>onFilterChange('game',event.target.value)}>
                <option value="">All games</option>
                {games.map(game=><option value={game} key={game}>{game}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="board-year">Year</label>
              <select id="board-year" data-react-filter="true" value={selectedYear} onChange={event=>onFilterChange('year',event.target.value)}>
                <option value="">All time</option>
                {years.map(year=><option value={year} key={year}>{year}</option>)}
              </select>
            </div>
          </div>
        </details>
        <div className="rh-leaderboard-rows">
          {rows.length ? rows.map((row,index)=>(
            <div className="line rh-leaderboard-row" key={row.name}>
              <strong>{index+1}. <span aria-hidden="true">{row.avatar}</span> {row.displayName}</strong>
              <span className="rh-leaderboard-stats">
                <span className="pill">{row.wins} wins</span>
                <span className="pill">{row.attended} attended</span>
              </span>
            </div>
          )) : (
            <div className="rh-leaderboard-empty">
              <strong>No leaderboard results</strong>
              <p className="sub">Game wins and attendance will appear here when group events are recorded.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}


export function EventOverviewTab({
  stats = [], notes = '', rows = [], completed = false,
  canShare = false, hasReminder = false, eventId = '',
  pendingRSVP = false, progress = { done: 0, total: 0, percent: 0 }
}) {
  return (
    <div className="rh-event-overview-screen">
      <div className="stats">
        {stats.map(item => (
          <div className="stat" key={item.label}>
            <div className="ico" aria-hidden="true">{item.icon}</div>
            <strong>{item.value}</strong>
            <small>{item.label}</small>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="panelhead">
          <h3>Event details</h3>
          {!completed && (
            <div className="rh-event-overview-actions">
              <button type="button" className="btn light small" data-action="copy">Copy invite link</button>
              {canShare && <button type="button" className="btn light small icon-action" data-action="share-event" data-id={eventId} aria-label="Share event invitation" title="Share event invitation"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-3.4M8.7 13.3l6.6 3.4"/></svg><span className="icon-action-label">Share</span></button>}
              {hasReminder && <button type="button" className="btn light small" data-action="remind" data-id={eventId}>⏰ Add reminder</button>}
            </div>
          )}
        </div>
        {notes && <p>{notes}</p>}
        {rows.map(row => (
          <div className="line" key={row.label}>
            <span>{row.label}</span><strong>{row.value}</strong>
          </div>
        ))}
        {pendingRSVP && (
          <div className="rsvp-invite-prompt" role="status">
            <strong>You were invited to this event.</strong>
            <p className="sub">Confirm whether you’re going.</p>
            <div className="actions">
              <button type="button" className="btn primary small" data-action="confirm-rsvp" data-id={eventId}>RSVP Going</button>
              <button type="button" className="btn light small" data-action="dismiss-rsvp">Not now</button>
            </div>
          </div>
        )}
      </section>
      <section className="panel">
        <h3 className="rh-event-overview-progress-title">Planning progress</h3>
        <div className="row">
          <span className="muted">Tasks completed</span>
          <strong>{progress.done}/{progress.total}</strong>
        </div>
        <div className="bar rh-event-overview-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress.percent)}>
          <i style={{ width: progress.percent + '%' }} />
        </div>
        <div className="actions rh-event-overview-shortcuts">
          <button type="button" className="btn light small" data-action="section" data-section="guests">Guests</button>
          <button type="button" className="btn light small" data-action="section" data-section="budget">Budget</button>
          <button type="button" className="btn light small" data-action="section" data-section="tasks">Tasks</button>
        </div>
      </section>
    </div>
  );
}


function PollVoteCard({ poll, eventId, isHost }) {
  const expired = !!poll.deadline && Date.now() > Date.parse(poll.deadline);
  const votingOpen = !poll.closed && !expired;
  const multiple = poll.type === 'multiple';
  const myVotes = poll.myVotes || [];
  const locked = myVotes.length > 0 && !poll.allowChange;
  const state = poll.finalizedOption != null ? 'Finalised' : poll.closed ? 'Closed' : expired ? 'Deadline passed' : 'Open';
  return (
    <article className="poll-card">
      <div className="poll-card-head">
        <div><span className={'pill ' + (poll.closed ? 'green' : 'yellow')}>{state}</span></div>
        <small className="muted">{poll.deadline ? 'Deadline: ' + new Date(poll.deadline).toLocaleString() : 'No deadline'}{poll.anonymous ? ' · Anonymous' : ''}</small>
      </div>
      <h4>{poll.q}</h4>
      <p className="sub">{poll.allowChange ? 'Vote changes allowed' : 'Vote locked after submission'} · {poll.resultsVisibility === 'after_close' ? 'Results hidden until close' : 'Results visible after each vote'}</p>
      {votingOpen ? (
        <form data-type="poll_vote" data-id={eventId} className="poll-vote-form">
          <input type="hidden" name="ref" value={poll.id} />
          {(poll.opts || []).map((option, index) => {
            const selected = myVotes.includes(index);
            return (
              <label className="poll-option" key={index}>
                <input type={multiple ? 'checkbox' : 'radio'} name={multiple ? 'opts' : 'opt'} value={index} defaultChecked={selected} disabled={!votingOpen || locked} />
                <span>{option.label}</span>
                {poll.resultsVisible && option.count != null ? ' · ' + option.count + ' vote' + (option.count === 1 ? '' : 's') : ''}
                {selected && <small className="muted">Your vote</small>}
              </label>
            );
          })}
          <button className="btn primary small" type="submit" disabled={locked}>{locked ? 'Vote locked' : 'Submit vote'}</button>
        </form>
      ) : <p className="muted">{poll.closed ? 'Voting closed' : expired ? 'Voting deadline passed' : 'Voting unavailable'}.</p>}
      {poll.resultsVisible ? (
        <div className="poll-results">
          {(poll.opts || []).map((option, index) => {
            const count = Number(option.count) || 0;
            const percent = poll.totalVotes ? Math.min(100, Math.round(count / poll.totalVotes * 100)) : 0;
            return <div className="poll-result" key={index}>
              <div className="row"><span>{option.label}</span><strong>{count}</strong></div>
              <div className="bar"><i style={{ width: percent + '%' }} /></div>
            </div>;
          })}
          <small className="muted">{poll.totalVotes || 0} unique voter(s){poll.anonymous ? ' · Anonymous results' : ''}</small>
        </div>
      ) : <p className="muted">Results are hidden until the poll closes.</p>}
      {isHost && (
        <div className="poll-host-actions">
          <button type="button" className="btn light small" data-type={poll.closed ? 'poll_reopen' : 'poll_close'} data-id={eventId} data-ref={poll.id}>{poll.closed ? 'Reopen poll' : 'Close poll'}</button>
          <form data-type="poll_finalize" data-id={eventId} className="poll-finalize-form">
            <input type="hidden" name="ref" value={poll.id} />
            <div className="field">
              <label htmlFor={'poll-final-' + poll.id}>Final decision</label>
              <select className="rh-modern-select" id={'poll-final-' + poll.id} name="opt" required defaultValue={poll.finalizedOption == null ? '' : String(poll.finalizedOption)}>
                <option value="">Choose an option</option>
                {(poll.opts || []).map((option, index) => <option value={index} key={index}>{option.label}</option>)}
              </select>
            </div>
            {poll.type === 'date' ? <label className="poll-set-event-date"><input type="checkbox" name="setEventDate" value="true" /> Also set this as the event date</label> : null}
            <button className="btn light small" type="submit">Finalise decision</button>
          </form>
          <button type="button" className="btn light small" data-type="poll_delete" data-id={eventId} data-ref={poll.id} data-poll-delete="1">Delete poll</button>
        </div>
      )}
    </article>
  );
}

export function PollsTab({ event, isHost = false }) {
  const polls = event?.polls || [];
  return (
    <section className="panel rh-polls-screen">
      <div className="panelhead"><div><h3>Polls & decisions</h3><p className="sub">Vote on dates, activities and group choices.</p></div></div>
      {polls.length ? polls.map(poll => <PollVoteCard key={poll.id} poll={poll} eventId={event.id} isHost={isHost} />) : (
        <div className="rh-polls-empty">
          <h4>No polls yet</h4>
          <p className="sub">Polls help your group decide dates, activities and other event details.</p>
          {isHost ? <button type="button" className="btn light small" data-action="focus-poll">Create a poll</button> : <button type="button" className="btn light small" data-action="page" data-page="chat">Ask the host in chat</button>}
        </div>
      )}
      {isHost && (
        <details className="rh-entry-form rh-poll-entry"><summary className="btn light">＋ Create a poll</summary><form data-type="poll" data-id={event.id} className="rh-poll-create-form">
          <div className="field"><label htmlFor="poll-question">Question</label><input id="poll-question" name="question" maxLength="200" required placeholder="What should the group decide?" /></div>
          <div className="field"><label htmlFor="poll-type">Poll type</label><select className="rh-modern-select" id="poll-type" name="pollType" defaultValue="single"><option value="single">Single choice</option><option value="multiple">Multiple choice</option><option value="yesno">Yes / No</option><option value="date">Date / time selection</option></select></div>
          <div className="field poll-options-field"><label htmlFor="poll-options">Options</label><textarea id="poll-options" name="options" maxLength="600" placeholder="Option 1, Option 2, Option 3" hidden /><small className="muted">Add each choice as a separate option. Date polls use the calendar for each option; Yes / No polls create their own choices.</small><div className="poll-option-builder"><div className="poll-options-list"><div className="poll-option-row"><label>Option 1<input type="text" data-poll-text-option placeholder="Enter option 1" /></label></div><div className="poll-option-row"><label>Option 2<input type="text" data-poll-text-option placeholder="Enter option 2" /></label></div></div><button type="button" className="btn light small" data-poll-add-option>＋ Add option</button></div></div>
          <div className="field date-time-field">
            <label htmlFor="poll-deadline">Voting deadline (optional)</label>
            <div className="date-time-picker" data-date-picker-wrap data-mode="datetime">
              <input type="hidden" id="poll-deadline" name="deadline" value="" />
              <button type="button" className="date-time-trigger" data-picker-trigger aria-haspopup="dialog" aria-expanded="false"><span className="date-time-trigger-icon" aria-hidden="true">▦</span><span data-picker-value>Select date and time</span><span className="date-time-chevron" aria-hidden="true">▾</span></button>
              <div className="date-time-popover" data-picker-panel role="dialog" aria-label="Choose date and time" hidden />
            </div>
          </div>
          <div className="poll-settings">
            <input type="hidden" name="allowChange" value="false" />
            <label><input type="checkbox" name="allowChange" value="true" defaultChecked /> Allow members to change their vote</label>
            <input type="hidden" name="anonymous" value="false" />
            <label><input type="checkbox" name="anonymous" value="true" /> Anonymous voting</label>
          </div>
          <div className="field"><label htmlFor="poll-results">Results visibility</label><select className="rh-modern-select" id="poll-results" name="resultsVisibility" defaultValue="immediate"><option value="immediate">Show results after each vote</option><option value="after_close">Hide results until poll closes</option></select></div>
          <div className="formactions"><button className="btn primary" type="submit">＋ Create poll</button></div>
        </form></details>
      )}
    </section>
  );
}


const REVIEW_QUESTIONS = [
  ['well', 'What went well?'],
  ['better', 'What could have been better?'],
  ['lessons', 'Lessons learned'],
  ['ideas', 'Suggestions for future events']
];

function reviewSentence(value) {
  const text = String(value || '').trim();
  return text ? text[0].toUpperCase() + text.slice(1) + (/[.!?]$/.test(text) ? '' : '.') : '';
}

function ReviewStars({ value }) {
  const score = Number(value) || 0;
  return <span className="stars" aria-label={score.toFixed(1) + ' out of 5'}>{'★'.repeat(Math.round(score))}{'☆'.repeat(5 - Math.round(score))}</span>;
}

export function ReviewTab({ event, currentUser = '' }) {
  const reviews = event?.reviews || {};
  const rsvp = event?.rsvp || [];
  const mine = reviews[currentUser];
  const attended = rsvp.some(person => person.n === currentUser && person.here);
  const attendedGuests = rsvp.filter(person => person.here);
  const ratings = attendedGuests.map(person => reviews[person.n]?.stars);
  const average = attendedGuests.length && ratings.every(Boolean)
    ? ratings.reduce((sum, rating) => sum + rating, 0) / attendedGuests.length
    : 0;
  const reviewEntries = Object.entries(reviews);
  const fields = REVIEW_QUESTIONS.map(([key, label]) => (
    <div className="field" key={key}>
      <label htmlFor={'review-' + key}>{label}</label>
      <textarea id={'review-' + key} name={key} defaultValue={mine?.[key] || ''} />
    </div>
  ));

  return (
    <div className="rh-review-screen">
      <div className="stats">
        <div className="stat"><strong>{rsvp.length}</strong><small>Invited</small></div>
        <div className="stat"><strong>{event?.attended || 0}</strong><small>Attended</small></div>
      </div>
      <section className="panel">
        <h3>Reviews</h3>
        {average > 0 && <p className="rh-review-average"><ReviewStars value={average} /> <strong>{average.toFixed(1)}</strong></p>}
        {reviewEntries.length ? reviewEntries.map(([name, review]) => (
          <article className="review" key={name}>
            <strong>{name}</strong> {review.stars ? <ReviewStars value={review.stars} /> : null}
            {REVIEW_QUESTIONS.filter(([key]) => review[key]).map(([key, label]) => (
              <p key={key}><small>{label}</small><br />{reviewSentence(review[key])}</p>
            ))}
          </article>
        )) : (
          <div className="rh-review-empty">
            <h4>No reviews yet</h4>
            <p className="sub">Reviews help your group learn what worked well after an event.</p>
            {attended
              ? <button type="button" className="btn light small" data-action="focus-review">Write a review</button>
              : <button type="button" className="btn light small" data-action="section" data-section="guests">Check your attendance</button>}
          </div>
        )}
        {attended ? (
          <details className="add">
            <summary>{mine ? 'Edit my review' : 'Leave a review'}</summary>
            <form data-type="review" data-id={event.id}>
              <div className="field">
                <label htmlFor="review-stars">Your rating</label>
                <select id="review-stars" name="stars" required defaultValue={mine?.stars ? String(mine.stars) : ''}>
                  <option value="">Choose stars</option>
                  {[5, 4, 3, 2, 1].map(value => <option value={value} key={value}>{'★'.repeat(value)}</option>)}
                </select>
              </div>
              {fields}
              <div className="formactions"><button className="btn primary" type="submit">Publish review</button></div>
            </form>
          </details>
        ) : <p className="muted">Members who are checked in can leave a review.</p>}
      </section>
    </div>
  );
}


function EventDateTimeField({ name, label, value = '', mode = 'datetime', id }) {
  let display = mode === 'date' ? 'Select date' : 'Select date and time';
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    display = date.toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' });
    if (mode !== 'date') {
      const hour = Number(match[4] || 18), minute = Number(match[5] || 0);
      display += ' · ' + (hour % 12 || 12) + ':' + String(minute).padStart(2, '0') + ' ' + (hour >= 12 ? 'PM' : 'AM');
    }
  }
  return (
    <div className="field date-time-field">
      <label htmlFor={id}>{label}</label>
      <div className="date-time-picker" data-date-picker-wrap data-mode={mode}>
        <input type="hidden" id={id} name={name} defaultValue={value || ''} />
        <button type="button" className="date-time-trigger" data-picker-trigger aria-haspopup="dialog" aria-expanded="false">
          <span className="date-time-trigger-icon" aria-hidden="true">▦</span>
          <span data-picker-value>{display}</span>
          <span className="date-time-chevron" aria-hidden="true">▾</span>
        </button>
        <div className="date-time-popover" data-picker-panel role="dialog" aria-label="Choose date and time" hidden />
      </div>
    </div>
  );
}

export function EventSettingsTab({ event, isHost = false }) {
  const statuses = ['draft', 'planning', 'confirmed', 'in progress', 'completed', 'archived', 'cancelled'];
  if (!event) return null;
  return (
    <section className="panel rh-event-settings-screen">
      <h3>Event settings & lifecycle</h3>
      <p className="sub">Move the event through its planning lifecycle.</p>
      {isHost ? (
        <form data-type="lifecycle" data-id={event.id}>
          <div className="field">
            <label htmlFor="event-lifecycle-status">Event status</label>
            <select id="event-lifecycle-status" name="status" defaultValue={event.status || 'planning'}>
              {statuses.map(status => <option value={status} key={status}>{status}</option>)}
            </select>
          </div>
          <div className="formactions"><button className="btn primary" type="submit">Update status</button></div>
        </form>
      ) : <p className="muted">Event lifecycle and reuse actions are managed by the host.</p>}
      {isHost && (
        <>
          <form data-type="edit" data-id={event.id} className="rh-event-edit-form">
            <h3>Edit event details</h3>
            <div className="field"><label htmlFor="edit-event-title">Event name</label><input id="edit-event-title" name="title" maxLength="80" defaultValue={event.title || ''} required /></div>
            <div className="formgrid">
              <EventDateTimeField name="when" label="Date and time" value={event.when || ''} id="edit-event-when" />
              <div className="field"><label htmlFor="edit-event-venue">Venue</label><input id="edit-event-venue" name="venue" defaultValue={event.venue || ''} /></div>
            </div>
            <div className="field"><label htmlFor="edit-event-currency">Event currency</label><select id="edit-event-currency" name="currency" defaultValue={event.currency || 'GHS'} disabled={isCurrencyLocked(event)}>{currencyOptions().map(option => <option value={option.value} key={option.value}>{option.label}</option>)}</select>{isCurrencyLocked(event) ? <small className="muted">Currency is locked because this event already has financial records or amounts. Existing amounts cannot be relabelled.</small> : null}</div>
            <div className="formgrid">
              <div className="field"><label htmlFor="edit-event-fee">Contribution per person ({currencySymbol(event?.currency)})</label><input id="edit-event-fee" name="fee" type="number" min="0" step="0.01" defaultValue={Number(event.fee || 0)} /></div>
              <div className="field"><label htmlFor="edit-event-cap">Guest capacity</label><input id="edit-event-cap" name="cap" type="number" min="0" defaultValue={Number(event.cap || 0)} /></div>
            </div>
            <EventDateTimeField name="deadline" label="RSVP deadline" value={event.deadline || ''} mode="date" id="edit-event-deadline" />
            <div className="field"><label htmlFor="edit-event-payto-number">Mobile Money number</label><input id="edit-event-payto-number" name="payToNumber" type="tel" maxLength="30" defaultValue={event.payToNumber || ''} placeholder="e.g. 024 000 0000" /></div>
            <div className="field"><label htmlFor="edit-event-payto-name">Mobile Money account name</label><input id="edit-event-payto-name" name="payToName" maxLength="80" defaultValue={event.payToName || ''} placeholder="Name shown by Mobile Money" /></div>
            <div className="field"><label htmlFor="edit-event-notes">Planning notes</label><textarea id="edit-event-notes" name="notes" maxLength="400" defaultValue={event.notes || ''} /></div>
            <div className="field"><label htmlFor="edit-event-map">Map link</label><input id="edit-event-map" name="map" type="url" maxLength="300" defaultValue={event.map || ''} /></div>
            <div className="formactions"><button className="btn primary" type="submit">Save event details</button></div>
          </form>
          <div className="rh-event-reuse">
            <h3>Reuse this event</h3>
            <p className="sub">Create a reusable planning template or clone this event's planning structure.</p>
            <div className="rh-event-reuse-actions">
              <button type="button" className="btn light small" data-type="template" data-id={event.id}>Save as template</button>
              <button type="button" className="btn light small" data-type="clone" data-id={event.id}>Clone event structure</button>
              <button type="button" className="btn light small rh-event-delete" data-type="remove" data-id={event.id}>Delete event</button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}


export function CreateEventTab({ builtins = [], mine = [] }) {
  const templates = Array.isArray(builtins) ? builtins : [];
  const personalTemplates = Array.isArray(mine) ? mine : [];
  return (
    <div className="rh-create-event-screen">
      <div className="head">
        <div>
          <h2>Create an event</h2>
          <p className="sub">Choose a planning template, review its three lists, then create an independent event workspace.</p>
        </div>
        <button type="button" className="btn light small" data-type="back" data-id="">← Back</button>
      </div>
      <section className="panel">
        <h3 className="rh-create-event-section-title">Choose a starting point</h3>
        <form data-type="event" data-id="">
          <div className="field">
            <label htmlFor="event-template-picker">Event template</label>
            <select id="event-template-picker" name="template" defaultValue="">
              <option value="">Blank event</option>
              <optgroup label="Built-in templates">
                {templates.map(template => <option value={String(template.id)} key={String(template.id)}>{template.name}</option>)}
              </optgroup>
              {personalTemplates.length > 0 && (
                <optgroup label="My templates">
                  {personalTemplates.map(template => <option value={'my:' + String(template.id)} key={String(template.id)}>{template.name || 'My template'}</option>)}
                </optgroup>
              )}
            </select>
          </div>
          <div id="event-template-preview" className="event-template-preview">
            <p className="muted">Blank event starts with empty Bring, Buy / book and To do lists.</p>
          </div>
          <h3 className="rh-create-event-section-title rh-create-event-details-title">Event details</h3>
          <div className="formgrid">
            <div className="field">
              <label htmlFor="create-event-title">Event name</label>
              <input id="create-event-title" name="title" maxLength="80" required />
            </div>
            <div className="field date-time-field">
              <label htmlFor="create-event-when">Date and time</label>
              <div className="date-time-picker" data-date-picker-wrap data-mode="datetime">
                <input type="hidden" id="create-event-when" name="when" defaultValue="" />
                <button type="button" className="date-time-trigger" data-picker-trigger aria-haspopup="dialog" aria-expanded="false">
                  <span className="date-time-trigger-icon" aria-hidden="true">▦</span>
                  <span data-picker-value>Select date and time</span>
                  <span className="date-time-chevron" aria-hidden="true">▾</span>
                </button>
                <div className="date-time-popover" data-picker-panel role="dialog" aria-label="Choose date and time" hidden />
              </div>
            </div>
          </div>
          <div className="field">
            <label htmlFor="create-event-venue">Venue / location</label>
            <input id="create-event-venue" name="venue" />
          </div>
          <div className="field"><label htmlFor="create-event-currency">Event currency</label><select id="create-event-currency" name="currency" defaultValue="GHS">{currencyOptions().map(option => <option value={option.value} key={option.value}>{option.label}</option>)}</select></div>
          <div className="formgrid">
            <div className="field">
              <label htmlFor="create-event-fee">Contribution per person</label>
              <input id="create-event-fee" name="fee" type="number" min="0" step="0.01" />
            </div>
            <div className="field">
              <label htmlFor="create-event-cap">Guest capacity (0 = unlimited)</label>
              <input id="create-event-cap" name="cap" type="number" min="0" step="1" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="create-event-payto-number">Mobile Money number (optional)</label>
            <input id="create-event-payto-number" name="payToNumber" type="tel" inputMode="tel" maxLength="30" placeholder="e.g. 024 000 0000" />
          </div>
          <div className="field">
            <label htmlFor="create-event-payto-name">Mobile Money account name (optional)</label>
            <input id="create-event-payto-name" name="payToName" maxLength="80" placeholder="Name shown by Mobile Money" />
          </div>
          <div className="field">
            <label htmlFor="create-event-notes">Planning notes</label>
            <textarea id="create-event-notes" name="notes" maxLength="400" placeholder="Purpose, dress code, important details…" />
          </div>
          <div className="formactions">
            <button className="btn primary" type="submit">Create event workspace</button>
          </div>
        </form>
      </section>
    </div>
  );
}


function dashboardEventStats(event) {
  const rsvp = Array.isArray(event?.rsvp) ? event.rsvp : [];
  const waitlist = Array.isArray(event?.waitlist) ? event.waitlist : [];
  const expenses = (Array.isArray(event?.expenses) ? event.expenses : []).filter(item => !item.deleted);
  return {
    invited: rsvp.length,
    going: rsvp.filter(person => person.s === 'going' && !waitlist.includes(person.n)).length,
    spent: expenses.reduce((sum, item) => sum + Number(item.amt || 0), 0)
  };
}

function dashboardEventStatus(event) {
  return event?.status || 'planning';
}

function dashboardDate(value) {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en', { dateStyle: 'medium', timeStyle: String(value).includes('T') ? 'short' : undefined });
}

function dashboardMoney(value, currency = 'GHS') { return formatCurrency(value, currency); }

function DashboardEmpty({ title, description, children }) {
  return (
    <div className="empty empty-state">
      <strong>{title}</strong>
      <p>{description}</p>
      {children ? <div className="empty-actions">{children}</div> : null}
    </div>
  );
}

function DashboardEventCard({ event }) {
  const stats = dashboardEventStats(event);
  const status = dashboardEventStatus(event);
  const statusClass = status === 'confirmed' || status === 'completed' ? 'green' : status === 'cancelled' ? 'redpill' : 'yellow';
  return (
    <article className="event-card">
      <div className="event-top">
        <div>
          <div className="event-title">{event.title}</div>
          <div className="meta">
            <span>▦ {dashboardDate(event.when)}</span>
            <span>⌖ {event.venue || 'Venue pending'}</span>
          </div>
        </div>
        <span className={'pill ' + statusClass}>{status}</span>
      </div>
      <div className="event-bottom">
        <div className="actions">
          {event.isEventHost ? <span className="chip">Your event</span> : null}
          <span className="chip">👥 {stats.invited} invited</span>
          <span className="chip">✓ {stats.going} going</span>
        </div>
        <button type="button" className="btn dark small" data-action="open" data-id={event.id}>Open event →</button>
      </div>
    </article>
  );
}

function DashboardOnboarding({ events, members, me, chat, groupId, isHost }) {
  const [dismissed] = useState(() => {
    try { return localStorage.getItem('rh-onboarding-dismissed:' + String(groupId || 'default')) === '1'; }
    catch { return false; }
  });
  if (!isHost || !events.length || dismissed) return null;
  const first = events.find(event => !['completed', 'archived', 'cancelled'].includes(dashboardEventStatus(event))) || events[0];
  const invited = members.some(name => name !== me);
  const hasItem = events.some(event => (event.items || []).length > 0);
  const hasMessage = chat.length > 0;
  const step = (done, label, description, action, page, eventId, section, icon) => done ? (
    <div className="onboarding-step is-done" key={label}>
      <span className="onboarding-icon">{icon}</span>
      <span className="onboarding-step-copy"><strong>{label}</strong><small>{description}</small></span>
      <span className="onboarding-state">✓ Done</span>
    </div>
  ) : (
    <button type="button" className="onboarding-step" key={label} data-action={action} data-page={page || undefined} data-id={eventId || undefined} data-section={section || undefined}>
      <span className="onboarding-icon">{icon}</span>
      <span className="onboarding-step-copy"><strong>{label}</strong><small>{description}</small></span>
      <span className="onboarding-arrow" aria-hidden="true">→</span>
    </button>
  );
  return (
    <section className="panel onboarding-checklist" aria-labelledby="onboarding-title">
      <div className="onboarding-heading">
        <div>
          <p className="eyebrow">GETTING STARTED</p>
          <h3 id="onboarding-title">Make this hangout yours</h3>
          <p className="sub">A few quick steps help everyone get involved.</p>
        </div>
        <button type="button" className="onboarding-dismiss" data-action="dismiss-onboarding" aria-label="Dismiss getting started checklist" title="Dismiss checklist">×</button>
      </div>
      <div className="onboarding-checklist-steps">
        {step(invited, 'Invite a friend', 'Bring someone into the group.', 'page', 'settings', null, null, '✉')}
        {step(hasItem, 'Add an item', 'Track what someone will bring.', 'open', null, first.id, 'food', '＋')}
        {step(hasMessage, 'Send a message', 'Start the group conversation.', 'page', 'chat', null, null, '☏')}
      </div>
    </section>
  );
}

function DashboardAnnouncements({ announcements, isHost }) {
  return (
    <section className="panel">
      <h3>Announcements</h3>
      {announcements.length ? announcements.map(item => (
        <div className="line" key={item.id}>
          <div><strong>{item.text}</strong><small>{item.n}, {item.at}</small></div>
          {isHost ? <button type="button" className="btn light small" data-type="unannounce" data-id="" data-ref={item.id}>Remove</button> : null}
        </div>
      )) : (
        <DashboardEmpty title="No announcements yet" description="Hosts use announcements to share important updates with everyone in the group.">
          {isHost
            ? <button type="button" className="btn light small" data-action="focus-announcement">Write an announcement</button>
            : <button type="button" className="btn light small" data-action="page" data-page="chat">Open group chat</button>}
        </DashboardEmpty>
      )}
      {isHost ? (
        <form data-type="announce" data-id="">
          <div className="field"><label htmlFor="dashboard-announcement">New announcement</label><input id="dashboard-announcement" name="label" placeholder="New announcement" required /></div>
          <div className="formactions"><button className="btn primary" type="submit">Post</button></div>
        </form>
      ) : null}
    </section>
  );
}

function DashboardMyPlans({ events, me }) {
  const open = events.filter(event => !['completed', 'cancelled', 'archived'].includes(dashboardEventStatus(event)));
  return (
    <section className="panel">
      <h3>What I owe and what I’m bringing</h3>
      {open.length ? open.map(event => {
        const rsvp = (event.rsvp || []).find(person => person.n === me)?.s;
        const bring = (event.items || []).flatMap(item => (item.claims || [])
          .filter(claim => claim.n === me)
          .map(claim => item.label + ' (' + (claim.qty || 'quantity not set') + ')')).join(', ');
        const mine = event.mine || {};
        return (
          <div className="line" key={event.id}>
            <div>
              <strong>{event.title}</strong>
              <small>RSVP: {({ going: 'Going', maybe: 'Maybe', no: 'Not going' })[rsvp] || 'No reply'}. Bringing: {bring || 'nothing yet'}</small>
            </div>
            <strong>{dashboardMoney(Math.max(0, Number(mine.due || 0) - Number(mine.paid || 0)), event.currency)} owed</strong>
          </div>
        );
      }) : (
        <DashboardEmpty title="No upcoming events" description="This panel summarises what you owe and what you are bringing for active events.">
          <button type="button" className="btn light small" data-action="new-event">Plan an event</button>
        </DashboardEmpty>
      )}
    </section>
  );
}

export function DashboardTab({
  events = [], me = '', isHost = false, members = [], announcements = [], chat = [], groupId = ''
}) {
  const list = Array.isArray(events) ? events : [];
  const active = list.filter(event => !['completed', 'archived', 'cancelled'].includes(dashboardEventStatus(event)));
  const invitations = list.reduce((sum, event) => sum + dashboardEventStats(event).invited, 0);
  const next = active.filter(event => event.when && new Date(event.when).getTime() >= Date.now())
    .sort((a, b) => new Date(a.when) - new Date(b.when))[0];
  const queue = active.flatMap(event => (event.tasks || [])
    .filter(task => !task.done)
    .map(task => ({ ...task, eventId: event.id, eventTitle: event.title, eventWhen: event.when })))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')).slice(0, 5);
  const going = list.reduce((sum, event) => sum + dashboardEventStats(event).going, 0);
  const checked = list.reduce((sum, event) => sum + (event.rsvp || []).filter(person => person.here).length, 0);
  const ordered = active.slice().sort((a, b) => String(a.when).localeCompare(String(b.when)));
  const planning = active.slice(0, 4);

  return (
    <div className="rh-dashboard-screen">
      <div className="head">
        <div><h2>Dashboard</h2><p className="sub">Your next gathering, open actions and group activity.</p></div>
        <button type="button" className="btn primary" data-action="new-event">＋ Create event</button>
      </div>
      <DashboardOnboarding events={list} members={members} me={me} chat={chat} groupId={groupId} isHost={isHost} />
      {next ? (
        <section className="eventhero dashboard-next">
          <div className="eyebrow">UP NEXT</div>
          <h2>{next.title}</h2>
          <p className="sub">{dashboardDate(next.when)} · {next.venue || 'Venue pending'}</p>
          <div className="actions">
            <span className="pill">{dashboardEventStats(next).going} going</span>
            <span className="pill">{(next.tasks || []).filter(task => !task.done).length} open tasks</span>
            <button type="button" className="btn primary small" data-action="open" data-id={next.id}>Open event →</button>
          </div>
        </section>
      ) : (
        <DashboardEmpty title="No upcoming event" description="There are no future-dated events. Create one or update an event date to plan what is next.">
          <button type="button" className="btn light small" data-action="new-event">Plan an event</button>
        </DashboardEmpty>
      )}
      <DashboardAnnouncements announcements={announcements} isHost={isHost} />
      <DashboardMyPlans events={list} me={me} />
      <div className="stats">
        <div className="stat"><div className="ico">▦</div><strong>{list.length}</strong><small>Total events</small></div>
        <div className="stat"><div className="ico">✦</div><strong>{active.length}</strong><small>Active / upcoming</small></div>
        <div className="stat"><div className="ico">♙</div><strong>{invitations}</strong><small>Event invitations</small></div>
      </div>
      <div className="columns">
        <section className="panel">
          <div className="panelhead"><h3>Events</h3><button type="button" className="btn light small" data-action="page" data-page="events">View all</button></div>
          <div className="event-list">
            {ordered.slice(0, 4).map(event => <DashboardEventCard event={event} key={event.id} />)}
            {!ordered.length ? <DashboardEmpty title="No active events" description="This section shows events that are still being planned or are coming up."><button type="button" className="btn light small" data-action="new-event">Create an event</button></DashboardEmpty> : null}
          </div>
        </section>
        <section className="panel">
          <div className="panelhead"><h3>Action centre</h3><span className="chip">{queue.length} open</span></div>
          <p className="sub">Outstanding tasks across active events, ordered by due date.</p>
          {queue.length ? queue.map(task => (
            <div className="line" key={task.id}>
              <div><strong>{task.label}</strong><small>{task.eventTitle} · {task.due || 'No due date'} {task.assignee ? '· ' + task.assignee : ''}</small></div>
              <button type="button" className="btn light small" data-action="open" data-id={task.eventId}>View</button>
            </div>
          )) : list[0] ? (
            <DashboardEmpty title="Nothing needs attention" description="The action centre lists unfinished tasks across active events.">
              <button type="button" className="btn light small" data-action="open" data-id={list[0].id} data-section="tasks">Review event tasks</button>
            </DashboardEmpty>
          ) : (
            <DashboardEmpty title="No open tasks yet" description="Tasks will appear here when you add them to an event." />
          )}
        </section>
      </div>
      <section className="panel">
        <div className="panelhead"><h3>Planning pulse</h3></div>
        <div className="stats">
          <div className="stat"><strong>{going}</strong><small>Going across events</small></div>
          <div className="stat"><strong>{checked}</strong><small>Checked in</small></div>
          <div className="stat"><strong>{queue.length}</strong><small>Open tasks shown</small></div>
        </div>
        {planning.map(event => {
          const tasks = event.tasks || [];
          const done = tasks.filter(task => task.done).length;
          const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
          return (
            <div className="rh-dashboard-progress" key={event.id}>
              <div className="row"><strong>{event.title}</strong><small className="muted">{percent}%</small></div>
              <div className="bar"><i style={{ width: percent + '%' }} /></div>
            </div>
          );
        })}
        {!planning.length ? <DashboardEmpty title="No active planning yet" description="Task progress appears here as your group adds items and tasks to active events."><button type="button" className="btn light small" data-action="new-event">Plan an event</button></DashboardEmpty> : null}
      </section>
    </div>
  );
}


export function PreferencesTab() {
  const mode = (() => { try { return localStorage.getItem('rh-theme-mode') || 'system'; } catch { return 'system'; } })();
  const palette = (() => { try { return localStorage.getItem('rh-palette') || 'carnival'; } catch { return 'carnival'; } })();
  const permission = ('Notification' in window) ? Notification.permission : 'unsupported';
  const alertsOn = permission === 'granted' && (() => { try { return localStorage.getItem('rh-alerts-enabled') === 'true'; } catch { return false; } })();
  const alertStatus = permission === 'unsupported'
    ? 'This browser does not support notifications.'
    : permission === 'denied'
      ? 'Notifications are blocked by your browser. Enable them in browser site settings.'
      : alertsOn
        ? 'Browser alerts are enabled on this device.'
        : permission === 'granted'
          ? 'Permission is available. Turn alerts on to receive event updates.'
          : 'Allow browser notifications to receive new group and event alerts.';

  return (
    <div className="rh-preferences-screen">
      <div className="head">
        <div><div className="eyebrow">YOUR EXPERIENCE</div><h2>Settings</h2><p className="sub">Appearance, alerts and information about the app.</p></div>
      </div>
      <section className="panel settings-section">
        <div className="settings-title"><span className="settings-icon">🎨</span><div><h3>Appearance</h3><p className="sub">Choose how The Random Hangout looks on this device.</p></div></div>
        <div className="formgrid">
          <div className="field"><label htmlFor="theme-mode">Light and dark mode</label><select id="theme-mode" defaultValue={mode}><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
          <div className="field"><label htmlFor="palette-theme">Colour palette</label><select id="palette-theme" defaultValue={palette}><option value="carnival">Carnival · Violet & coral</option><option value="ocean">Ocean · Blue & teal</option><option value="sunset">Sunset · Rose & amber</option><option value="garden">Garden · Green & gold</option><option value="midnight">Midnight · Indigo & lilac</option></select></div>
        </div>
        <div className="palette-swatches" aria-label="Colour palette previews"><span className="swatch carnival" title="Carnival"></span><span className="swatch ocean" title="Ocean"></span><span className="swatch sunset" title="Sunset"></span><span className="swatch garden" title="Garden"></span><span className="swatch midnight" title="Midnight"></span></div>
      </section>
      <section className="panel settings-section">
        <div className="settings-title"><span className="settings-icon">🔔</span><div><h3>Alerts and notifications</h3><p className="sub">Receive browser notifications when new group activity is detected.</p></div></div>
        <p className="settings-alert-status" role="status">{alertStatus}</p>
        {permission === 'unsupported' ? null : permission === 'denied'
          ? <p className="muted">Your browser has blocked notifications. Change the site permission in browser settings; the app cannot override a browser denial.</p>
          : alertsOn
            ? <button type="button" className="btn light" data-action="alerts-off">Turn off alerts on this device</button>
            : <button type="button" className="btn primary" data-action="notify">Enable alerts on this device</button>}
        <p className="muted settings-note">Alerts are device- and browser-specific. Keep the app available in your browser for background checks; delivery may be limited by browser and operating-system settings.</p>
      </section>
      <section className="panel settings-section" id="help">
        <div className="settings-title"><span className="settings-icon">❔</span><div><h3>Help</h3><p className="sub">Quick guidance for using your group workspace.</p></div></div>
        <details className="settings-help" open><summary>How do I invite someone?</summary><p>Open Group settings, copy the invitation code or link, and share it with the person you want to invite. They can enter the code after signing in.</p></details>
        <details className="settings-help"><summary>Where do I manage events?</summary><p>Use My Events to create and open events. Each event has its own sections for guests, budget, food and items, games, tasks, polls, media and review.</p></details>
        <details className="settings-help"><summary>How do alerts work?</summary><p>Enable browser notifications above. Alerts are sent when the app detects new group activity while its update checks are running.</p></details>
        <details className="settings-help"><summary>How do I manage membership?</summary><p>Use Group members to review members and, if you are the host, manage their group access. Use Group settings for invitations and group-level options.</p></details>
      </section>
      <section className="panel settings-section" id="about">
        <div className="settings-title"><span className="settings-icon">ℹ️</span><div><h3>About The Random Hangout</h3><p className="sub">A shared space for planning events and making memories.</p></div></div>
        <p>The Random Hangout helps groups coordinate hangouts, invitations, attendance, contributions, expenses, conversations, polls, games and shared media.</p>
        <div className="settings-legal-links"><a href="/privacy">Read the Privacy Policy</a><a href="/terms">Read the Terms of Service</a></div>
      </section>
    </div>
  );
}


export function EventWorkspaceHeader({
  event = {},
  activeSection = 'overview',
  dateLabel = '',
  initialScrollLeft = 0
}) {
  const tabs = [
    ['overview', 'Overview'],
    ['guests', 'Guests & RSVPs'],
    ['budget', 'Budget'],
    ['food', 'Food & items'],
    ['games', 'Games'],
    ['tasks', 'Tasks'],
    ['polls', 'Polls'],
    ['media', 'Media'],
    ['review', 'Post-event review'],
    ['settings', 'Settings']
  ];

  useEffect(() => {
    const strip = document.querySelector('#rh-react-event-workspace-header-root .tabs');
    if (strip) strip.scrollLeft = initialScrollLeft;
  }, [event?.id, activeSection, initialScrollLeft]);

  return (
    <>
      <div className="eventhero mobile-event-header">
        <div className="eyebrow" style={{ color: '#d9d0f7' }}>EVENT WORKSPACE</div>
        <h2>{event.title || 'Event workspace'}</h2>
        <p className="sub">{dateLabel} · {event.venue || 'Venue pending'} · {event.status || 'planning'}</p>
        <p className="sub">Event host: {event.hostName || 'Group host'}</p>
      </div>
      <div className="tabs" role="group" aria-label="Event sections">
        {tabs.map(([key, label]) => (
          <button
            type="button"
            className={'tab ' + (activeSection === key ? 'active' : '')}
            data-action="section"
            data-section={key}
            aria-pressed={activeSection === key}
            key={key}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
