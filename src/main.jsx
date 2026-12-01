import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('uChat failed to render:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f3f7f4', fontFamily: 'Arial, sans-serif' }}>
          <section style={{ maxWidth: 460, background: '#fff', padding: 28, borderRadius: 18, boxShadow: '0 8px 32px #1232' }}>
            <h1 style={{ color: '#087f5b' }}>uChat needs to reload</h1>
            <p>Something went wrong while opening the app. Refresh this page. If it happens again, share this error with the uChat developer:</p>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: '#8b2c2c', fontSize: 12 }}>{String(this.state.error?.message || this.state.error)}</pre>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 9, padding: '12px 18px', background: '#087f5b', color: 'white', fontWeight: 700 }}>Reload uChat</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
