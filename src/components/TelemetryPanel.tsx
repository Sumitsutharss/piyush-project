import React from 'react';
import { SystemHealth, SystemTelemetry, SerialConnectionStatus } from '../types/radar';
import { formatUptime } from '../lib/radarMath';

interface TelemetryPanelProps {
  health: SystemHealth;
  telemetry: SystemTelemetry;
  serialStatus: SerialConnectionStatus;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  health,
  telemetry,
  serialStatus,
}) => {
  return (
    <div className="panel-box telemetry-panel">
      {/* SENSOR SPECIFICATIONS */}
      <div className="telemetry-section">
        <div className="section-header">
          <span className="section-title">SENSOR SPECIFICATIONS</span>
        </div>
        <div className="spec-grid">
          <div className="spec-item">
            <span className="spec-lbl">DEVICE</span>
            <span className="spec-val">HC-SR04 ULTRASONIC</span>
          </div>
          <div className="spec-item">
            <span className="spec-lbl">CONTROLLER</span>
            <span className="spec-val">ARDUINO ATMEGA328P</span>
          </div>
          <div className="spec-item">
            <span className="spec-lbl">PROTOCOL</span>
            <span className="spec-val">SERIAL / UART</span>
          </div>
          <div className="spec-item">
            <span className="spec-lbl">DRIVER</span>
            <span className="spec-val">{serialStatus === 'CONNECTED' ? 'ONLINE' : 'STANDBY'}</span>
          </div>
        </div>
      </div>

      {/* SYSTEM HEALTH */}
      <div className="telemetry-section">
        <div className="section-header">
          <span className="section-title">SYSTEM HEALTH MATRIX</span>
        </div>
        <div className="health-grid">
          <div className="health-row">
            <span className={`health-dot ${health.radarCore ? 'dot-active' : 'dot-dead'}`}></span>
            <span className="health-label">RADAR CORE ENGINE</span>
            <span className="health-val">{health.radarCore ? 'ONLINE' : 'OFFLINE'}</span>
          </div>
          <div className="health-row">
            <span className={`health-dot ${health.sensorOnline ? 'dot-active' : 'dot-dead'}`}></span>
            <span className="health-label">HC-SR04 SENSOR</span>
            <span className="health-val">{health.sensorOnline ? 'ONLINE' : 'STANDBY'}</span>
          </div>
          <div className="health-row">
            <span className={`health-dot ${health.arduinoOnline ? 'dot-active' : 'dot-dead'}`}></span>
            <span className="health-label">ARDUINO MICROCONTROLLER</span>
            <span className="health-val">{health.arduinoOnline ? 'ONLINE' : 'OFFLINE'}</span>
          </div>
          <div className="health-row">
            <span className={`health-dot ${health.serialConnected ? 'dot-active' : 'dot-dead'}`}></span>
            <span className="health-label">SERIAL DATA LINK</span>
            <span className="health-val">{serialStatus}</span>
          </div>
          <div className="health-row">
            <span className={`health-dot ${health.dataStreamActive ? 'dot-active' : 'dot-dead'}`}></span>
            <span className="health-label">DATA STREAM PACKETS</span>
            <span className="health-val">{health.dataStreamActive ? 'ACTIVE' : 'IDLE'}</span>
          </div>
        </div>
      </div>

      {/* TECHNICAL TELEMETRY */}
      <div className="telemetry-section">
        <div className="section-header">
          <span className="section-title">TECHNICAL TELEMETRY</span>
        </div>
        <div className="tech-telemetry-grid">
          <div className="tech-stat-card">
            <span className="stat-label">SCAN RATE</span>
            <span className="stat-val">{telemetry.scanRate} <span className="stat-unit">Hz</span></span>
          </div>
          <div className="tech-stat-card">
            <span className="stat-label">RANGE</span>
            <span className="stat-val">0–{telemetry.rangeMax} <span className="stat-unit">CM</span></span>
          </div>
          <div className="tech-stat-card">
            <span className="stat-label">PACKETS</span>
            <span className="stat-val">{telemetry.packetCount.toString().padStart(6, '0')}</span>
          </div>
          <div className="tech-stat-card">
            <span className="stat-label">UPTIME</span>
            <span className="stat-val">{formatUptime(telemetry.uptimeSeconds)}</span>
          </div>
          <div className="tech-stat-card">
            <span className="stat-label">LATENCY</span>
            <span className="stat-val">{telemetry.latencyMs} <span className="stat-unit">ms</span></span>
          </div>
          <div className="tech-stat-card">
            <span className="stat-label">THRESHOLD</span>
            <span className="stat-val">{telemetry.threshold} <span className="stat-unit">CM</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};
