import React, { useState, useCallback } from 'react';
import { DashboardMode } from './types/radar';
import { RADAR_SETTINGS } from './config/projectConfig';
import { useRadarEngine } from './hooks/useRadarEngine';
import { useWebSerial } from './hooks/useWebSerial';
import { Header } from './components/Header';
import { RadarScope } from './components/RadarScope';
import { TargetAnalysis } from './components/TargetAnalysis';
import { TelemetryPanel } from './components/TelemetryPanel';
import { TerminalLog } from './components/TerminalLog';
import { TeamPanel } from './components/TeamPanel';
import { ControlBar } from './components/ControlBar';
import { BootSequence } from './components/BootSequence';
import { GlitchOverlay } from './components/GlitchOverlay';
import './styles/index.css';

export const App: React.FC = () => {
  const [bootComplete, setBootComplete] = useState<boolean>(false);
  const [mode, setMode] = useState<DashboardMode>('LIVE');

  // Instantiate serial status and radar engine
  const [serialStatusLocal, setSerialStatusLocal] = useState<'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR'>('DISCONNECTED');

  const {
    isPaused,
    togglePause,
    currentAngle,
    activeTrack,
    allTracks,
    sweepHistory,
    telemetry,
    systemHealth,
    logs,
    addLog,
    clearLogs,
    handleReading,
    glitchTrigger,
  } = useRadarEngine(serialStatusLocal, mode);

  const {
    status: serialStatus,
    baudRate,
    setBaudRate,
    isSupported,
    connect,
    disconnect,
  } = useWebSerial(
    handleReading,
    (level, msg) => addLog(level, msg),
    mode,
    RADAR_SETTINGS.detectionThresholdCm
  );

  // Sync serial status
  React.useEffect(() => {
    setSerialStatusLocal(serialStatus);
  }, [serialStatus]);

  const toggleMode = useCallback(() => {
    setMode(prev => {
      const next = prev === 'LIVE' ? 'SIMULATION' : 'LIVE';
      addLog('SYSTEM', `OPERATING MODE SWITCHED >> ${next}`);
      return next;
    });
  }, [addLog]);

  return (
    <>
      <GlitchOverlay trigger={glitchTrigger} />

      {!bootComplete && (
        <BootSequence onComplete={() => setBootComplete(true)} />
      )}

      {bootComplete && (
        <div className="main-console-layout">
          {/* Header */}
          <Header serialStatus={serialStatus} mode={mode} />

          {/* Main 16:9 Dashboard Grid */}
          <main className="dashboard-grid">
            {/* Primary Radar Scope (Dominant Center Area) */}
            <section className="main-radar-area">
              <RadarScope
                currentAngle={currentAngle}
                sweepHistory={sweepHistory}
                activeTrack={activeTrack}
                allTracks={allTracks}
                isPaused={isPaused}
              />
            </section>

            {/* Bottom Terminal Feed */}
            <section className="bottom-terminal-area">
              <TerminalLog logs={logs} onClear={clearLogs} />
            </section>

            {/* Right Telemetry & Credits Sidebar */}
            <aside className="right-sidebar-area">
              <TargetAnalysis
                activeTrack={activeTrack}
                sweepDirection={telemetry.sweepDirection}
                currentAngle={currentAngle}
              />

              <TelemetryPanel
                health={systemHealth}
                telemetry={telemetry}
                serialStatus={serialStatus}
              />

              <TeamPanel />
            </aside>
          </main>

          {/* Footer Tactical Control Bar */}
          <ControlBar
            serialStatus={serialStatus}
            onConnect={connect}
            onDisconnect={disconnect}
            isPaused={isPaused}
            onTogglePause={togglePause}
            mode={mode}
            onToggleMode={toggleMode}
            onClearLog={clearLogs}
            baudRate={baudRate}
            onBaudRateChange={setBaudRate}
            isSerialSupported={isSupported}
          />
        </div>
      )}
    </>
  );
};

export default App;
