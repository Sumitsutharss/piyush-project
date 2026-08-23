import React, { useState, useEffect } from 'react';
import { PROJECT_CONFIG } from '../config/projectConfig';
import { SerialConnectionStatus, DashboardMode } from '../types/radar';

interface HeaderProps {
  serialStatus: SerialConnectionStatus;
  mode: DashboardMode;
  systemId?: string;
}

export const Header: React.FC<HeaderProps> = ({
  serialStatus,
  mode,
  systemId = PROJECT_CONFIG.systemId,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      const s = now.getSeconds().toString().padStart(2, '0');
      setTimeStr(`${h}:${m}:${s}`);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const isOnline = serialStatus === 'CONNECTED' || mode === 'SIMULATION';

  return (
    <header className="header-container">
      {/* Top Left: Organization & Project Branding */}
      <div className="header-left">
        <div className="drdo-badge">
          <div className="drdo-emblem">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <div className="drdo-text-group">
            <span className="drdo-title">{PROJECT_CONFIG.org} // INTERFACE</span>
            <span className="drdo-sub">DEFENCE R&D CO-ORDINATION</span>
          </div>
        </div>

        <div className="header-divider"></div>

        <div className="project-title-group">
          <div className="project-headline">
            <h1 className="project-name">{PROJECT_CONFIG.name}</h1>
            <span className="version-tag">{PROJECT_CONFIG.version}</span>
            <span className={`mode-badge ${mode === 'SIMULATION' ? 'sim-mode' : 'live-mode'}`}>
              MODE: {mode}
            </span>
          </div>
          <p className="project-subtitle">{PROJECT_CONFIG.subtitle}</p>
        </div>
      </div>

      {/* Top Right: Real-time Telemetry Status & Clock */}
      <div className="header-right">
        <div className="status-item">
          <span className="status-label">SYS STATUS</span>
          <div className="status-indicator">
            <span className={`status-dot ${isOnline ? 'active' : 'warn'}`}></span>
            <span className="status-value">{isOnline ? 'SYSTEM ONLINE' : 'STANDBY'}</span>
          </div>
        </div>

        <div className="status-item">
          <span className="status-label">SERIAL LINK</span>
          <div className="status-indicator">
            <span className={`status-dot ${serialStatus === 'CONNECTED' ? 'active' : serialStatus === 'CONNECTING' ? 'warn' : 'dead'}`}></span>
            <span className="status-value">{serialStatus}</span>
          </div>
        </div>

        <div className="status-item">
          <span className="status-label">SYSTEM ID</span>
          <span className="system-id-value">{systemId}</span>
        </div>

        <div className="clock-box">
          <span className="clock-time">{timeStr || '00:00:00'}</span>
          <span className="clock-utc">LOCAL HUD</span>
        </div>
      </div>
    </header>
  );
};
