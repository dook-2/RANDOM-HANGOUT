import { createRoot } from 'react-dom/client';
import WelcomeDashboard from './WelcomeDashboard.jsx';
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
