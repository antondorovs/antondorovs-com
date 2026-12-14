import { Component } from 'react';

export function LoadingIndicator({ label }) {
  return <p className="load-state" role="status" aria-live="polite">{label}</p>;
}

export class LoadErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="load-state" role="alert">
        <p>{this.props.feedback.failure}</p>
        <button type="button" onClick={() => window.location.reload()}>{this.props.feedback.retry}</button>
      </div>
    );
  }
}
