import { safeRoot as createRoot } from './safeRoot.jsx';
import { flushSync } from 'react-dom';
import * as currency from './currency.js';
if (typeof window !== 'undefined') window.RH_CURRENCY = currency;
import WelcomeDashboard, { GroupEmptyState, GroupPicker, InviteJoin, MyEvents, Calendar, GuestTab, TaskTab, BudgetTab, FoodTab, GamesTab, ProfileTab, GroupSettingsTab, ChatInfoTab, ChatMessageList, ChatHeader, ChatComposer, ChatImageViewer, GalleryTab, MembersTab, RandomizerTab, LeaderboardTab, EventOverviewTab, PollsTab, ReviewTab, EventSettingsTab, CreateEventTab, DashboardTab, PreferencesTab, EventWorkspaceHeader } from './WelcomeDashboard.jsx';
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


export function mountMyEvents(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountMyEvents requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<MyEvents {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountCalendar(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountCalendar requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<Calendar {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountGuestTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountGuestTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<GuestTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountTaskTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountTaskTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<TaskTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountBudgetTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountBudgetTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<BudgetTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountFoodTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountFoodTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<FoodTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountGamesTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountGamesTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<GamesTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountProfileTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountProfileTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<ProfileTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountGroupSettingsTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountGroupSettingsTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<GroupSettingsTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountChatInfoTab(target, props = {}) {
  if (!(target instanceof Element)) {
    throw new TypeError('mountChatInfoTab requires a DOM element.');
  }
  let root = mountedRoots.get(target);
  if (!root) {
    root = createRoot(target);
    mountedRoots.set(target, root);
  }
  root.render(<ChatInfoTab {...props} />);
  return () => {
    root.unmount();
    mountedRoots.delete(target);
  };
}


export function mountChatMessageList(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountChatMessageList requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<ChatMessageList {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountChatHeader(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountChatHeader requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<ChatHeader {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountChatComposer(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountChatComposer requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<ChatComposer {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountChatImageViewer(target) {
  if (!(target instanceof Element)) throw new TypeError('mountChatImageViewer requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  flushSync(() => root.render(<ChatImageViewer />));
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountGalleryTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountGalleryTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<GalleryTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountMembersTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountMembersTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<MembersTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountRandomizerTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountRandomizerTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<RandomizerTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountLeaderboardTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountLeaderboardTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<LeaderboardTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountEventOverviewTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountEventOverviewTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<EventOverviewTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountPollsTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountPollsTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<PollsTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountReviewTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountReviewTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<ReviewTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountEventSettingsTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountEventSettingsTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<EventSettingsTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountCreateEventTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountCreateEventTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<CreateEventTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountDashboardTab(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountDashboardTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<DashboardTab {...props} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountPreferencesTab(target) {
  if (!(target instanceof Element)) throw new TypeError('mountPreferencesTab requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  root.render(<PreferencesTab />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}


export function mountEventWorkspaceHeader(target, props = {}) {
  if (!(target instanceof Element)) throw new TypeError('mountEventWorkspaceHeader requires a DOM element.');
  let root = mountedRoots.get(target);
  if (!root) { root = createRoot(target); mountedRoots.set(target, root); }
  const initialScrollLeft = target.querySelector('.tabs')?.scrollLeft || 0;
  root.render(<EventWorkspaceHeader {...props} initialScrollLeft={initialScrollLeft} />);
  return () => { root.unmount(); mountedRoots.delete(target); };
}
