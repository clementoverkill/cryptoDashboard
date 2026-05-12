import React, { useState, useEffect } from 'react';
import './Navbar.css';

export default function Navbar({ lastUpdated, usingFallback, error }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <span className="navbar-logo">
            <span className="logo-bracket">[</span>
            CRYPTODASH
            <span className="logo-bracket">]</span>
          </span>
          <div className={`live-pill ${usingFallback ? 'demo' : ''}`}>
            <span className="live-dot" />
            {usingFallback ? 'DEMO' : 'LIVE'}
          </div>
        </div>
        <div className="navbar-right">
          {lastUpdated && (
            <span className="updated-at">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
          <span className="clock">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </nav>
  );
}
