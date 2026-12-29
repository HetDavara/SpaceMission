import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected 3D rendering error',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('UDAAN 3D ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="loading-overlay" style={{ textAlign: 'center' }}>
          <div className="loading-title">UDAAN 2027</div>
          <div className="loading-subtitle" style={{ color: '#fca5a5', marginTop: 12 }}>
            3D Scene Recovery Mode
          </div>
          <p style={{ maxWidth: 460, color: '#cbd5e1', fontSize: '0.88rem', marginTop: 12 }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            className="enter-btn"
            style={{ marginTop: 20 }}
            onClick={() => window.location.reload()}
          >
            RELOAD EXPERIENCE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
