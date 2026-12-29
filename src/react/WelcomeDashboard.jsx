import { useState } from 'react';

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
        <p className="rh-react-note">Groups created: {createdGroupCount} of {groupCreationLimit}</p>
        {atLimit ? (
          <p className="rh-react-note" role="status">You have reached the limit of {groupCreationLimit} groups you can create.</p>
        ) : (
          <>
            {!creating && <button className="rh-react-button rh-react-primary" type="button" onClick={() => setCreating(true)}>Create a new group</button>}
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
          </>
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
        {isHost && (
          <form data-type="invite" data-id={event.id}>
            <div className="field">
              <input name="guest" aria-label="Guest name" placeholder="Guest name" required />
            </div>
            <div className="formactions"><button className="btn primary" type="submit">Invite guest</button></div>
          </form>
        )}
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
            {isHost
              ? <button className="btn light small" type="button" data-action="focus-guest">Invite a guest</button>
              : <button className="btn light small" type="button" data-action="page" data-page="chat">Ask guests to RSVP</button>}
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
      <div className="field">
        <label>Assign to</label>
        <select name="assignee" aria-label="Assign to" defaultValue={selected}>
          <option value="">Unassigned</option>
          {names.map(name => <option value={name} key={name}>{name}</option>)}
        </select>
      </div>
    );
  };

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
                          <div className="field">
                            <label>Due date</label>
                            <input type="date" name="due" aria-label="Due date" defaultValue={task.due || ''} />
                          </div>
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
        <form data-type="task" data-id={event.id}>
          <div className="field"><input name="label" aria-label="Task description" placeholder="Task description" required /></div>
          {assigneeSelect('')}
          <div className="field"><label>Due date</label><input name="due" type="date" aria-label="Due date" /></div>
          <div className="formactions"><button className="btn primary" type="submit">Add task</button></div>
        </form>
      ) : <p className="muted">The event host manages and assigns tasks.</p>}
    </section>
  );
}
