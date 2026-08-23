import React, { useState, useEffect } from 'react';
import { SerialConnectionStatus, DashboardMode } from '../types/radar';
import { RADAR_SETTINGS } from '../config/projectConfig';
import { soundEngine } from '../lib/audio';

interface ControlBarProps {
  serialStatus: SerialConnectionStatus;
  onConnect: () => void;
  onDisconnect: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  mode: DashboardMode;
  onToggleMode: () => void;
  onClearLog: () => void;
  baudRate: number;
  onBaudRateChange: (rate: number) => void;
  isSerialSupported: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  serialStatus,
  onConnect,
  onDisconnect,
  isPaused,
  onTogglePause,
  mode,
  onToggleMode,
  onClearLog,
  baudRate,
  onBaudRateChange,
  isSerialSupported,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleSoundToggle = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleFullscreenToggle = () => {
    soundEngine.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleConnectClick = () => {
    soundEngine.playClick();
    if (serialStatus === 'CONNECTED') {
      onDisconnect();
    } else {
      onConnect();
    }
  };

  const handlePauseClick = () => {
    soundEngine.playClick();
    onTogglePause();
  };

  const handleModeClick = () => {
    soundEngine.playClick();
    onToggleMode();
  };

  return (
    <div className="control-bar-container">
      <div className="control-group-left">
        {/* Connect Serial Button */}
        <button
          className={`cyber-btn primary-action ${
            serialStatus === 'CONNECTED' ? 'btn-connected' : serialStatus === 'CONNECTING' ? 'btn-connecting' : ''
          }`}
          onClick={handleConnectClick}
          disabled={!isSerialSupported && mode === 'LIVE'}
          title={!isSerialSupported ? 'Web Serial not supported in this browser' : 'Connect to Arduino via Serial'}
        >
          <span className="btn-icon">⚡</span>
          <span className="btn-text">
            {serialStatus === 'CONNECTED'
              ? '[ DISCONNECT ARDUINO ]'
              : serialStatus === 'CONNECTING'
              ? '[ CONNECTING... ]'
              : '[ CONNECT ARDUINO ]'}
          </span>
        </button>

        {/* Baud Rate Selector */}
        <div className="baud-selector-box">
          <label className="baud-label">BAUD:</label>
          <select
            className="baud-select"
            value={baudRate}
            onChange={e => {
              soundEngine.playClick();
              onBaudRateChange(Number(e.target.value));
            }}
            disabled={serialStatus === 'CONNECTED'}
          >
            {RADAR_SETTINGS.alternativeBaudRates.map(rate => (
              <option key={rate} value={rate}>
                {rate}
              </option>
            ))}
          </select>
        </div>

        {/* Pause / Resume Button */}
        <button
          className={`cyber-btn ${isPaused ? 'btn-paused' : 'btn-normal'}`}
          onClick={handlePauseClick}
        >
          <span className="btn-icon">{isPaused ? '▶' : '⏸'}</span>
          <span className="btn-text">{isPaused ? '[ RESUME SCAN ]' : '[ PAUSE SCAN ]'}</span>
        </button>

        {/* Mode Toggle (LIVE / SIMULATION) */}
        <button
          className={`cyber-btn ${mode === 'SIMULATION' ? 'btn-sim' : 'btn-live'}`}
          onClick={handleModeClick}
          title="Switch between Live Arduino and Simulation Demonstration"
        >
          <span className="btn-icon">⚙</span>
          <span className="btn-text">MODE: {mode}</span>
        </button>
      </div>

      <div className="control-group-right">
        {/* Sound Toggle */}
        <button
          className={`cyber-btn ${isMuted ? 'btn-muted' : 'btn-audio-active'}`}
          onClick={handleSoundToggle}
          title="Toggle Cyber Synthesizer Audio"
        >
          <span className="btn-icon">{isMuted ? '🔇' : '🔊'}</span>
          <span className="btn-text">{isMuted ? '[ SOUND: OFF ]' : '[ SOUND: ON ]'}</span>
        </button>

        {/* Clear Log */}
        <button className="cyber-btn btn-normal" onClick={onClearLog}>
          <span className="btn-icon">🗑</span>
          <span className="btn-text">[ CLEAR LOG ]</span>
        </button>

        {/* Fullscreen */}
        <button className="cyber-btn btn-normal" onClick={handleFullscreenToggle}>
          <span className="btn-icon">{isFullscreen ? '🗗' : '🗖'}</span>
          <span className="btn-text">{isFullscreen ? '[ EXIT FULLSCREEN ]' : '[ FULLSCREEN ]'}</span>
        </button>
      </div>
    </div>
  );
};
