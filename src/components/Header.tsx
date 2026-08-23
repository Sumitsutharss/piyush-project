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
      {/* Top Left: Project Identity */}
      <div className="header-left">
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

      {/* Top Right: DRDO Official Logo & Telemetry Status & Clock */}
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

        {/* DRDO Official Logo Area in Top Right */}
        <div className="drdo-logo-container" title="DRDO // Defence Research and Development Organisation">
          <img
            src="/drdo-logo.png"
            alt="DRDO Official Logo"
            className="drdo-logo-img"
          />
          <div className="drdo-caption">
            <span className="drdo-caption-main">DRDO</span>
            <span className="drdo-caption-sub">DEFENCE R&amp;D</span>
          </div>
        </div>
      </div>
    </header>
  );
};
