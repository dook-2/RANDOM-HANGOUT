import { Component } from 'react';
import { createRoot } from 'react-dom/client';

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="panel" role="alert">
        <h3>This section could not load</h3>
        <p className="sub">Your data has not been changed.</p>
        <button type="button" className="btn primary small" onClick={() => window.location.reload()}>Reload</button>
      </section>
    );
  }
}

export function safeRoot(target) {
  const root = createRoot(target);
  return {
    render: element => root.render(<ErrorBoundary key={Date.now()}>{element}</ErrorBoundary>),
    unmount: () => root.unmount()
  };
}
