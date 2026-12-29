import { createRoot } from 'react-dom/client';
import WelcomeDashboard, { GroupEmptyState, GroupPicker, InviteJoin } from './WelcomeDashboard.jsx';
import MyEvents from './MyEvents.jsx';
import './styles.css';

// Explicit mount only. The legacy app continues to own every production
// screen until its React replacement is deliberately connected.
export function mountOnboarding(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountOnboarding requires a DOM element.');
  }
  const root = createRoot(target);
  root.render(<WelcomeDashboard {...props} />);
  return () => root.unmount();
}

const mountedRoots = new WeakMap();

export function mountGroupEmptyState(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountGroupEmptyState requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<GroupEmptyState {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}

export function mountMembership(target, props = {}) {
  return mountOnboarding(target, props);
}

export function mountGroupPicker(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountGroupPicker requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<GroupPicker {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}

export function mountInviteJoin(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountInviteJoin requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<InviteJoin {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


// My Events is mounted as an isolated React-owned subtree. The host page
// continues to own data loading, permissions, and navigation.
let myEventsRoot = null;
let myEventsTarget = null;

export function mountMyEvents(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountMyEvents requires a DOM element.');
  }
  if (myEventsTarget !== target) {
    myEventsRoot?.unmount();
    myEventsRoot = createRoot(target);
    myEventsTarget = target;
  }
  myEventsRoot.render(<MyEvents {...props} />);
  return unmountMyEvents;
}

export function unmountMyEvents() {
  myEventsRoot?.unmount();
  myEventsRoot = null;
  myEventsTarget = null;
}
