import React from 'react';
import { LogEntry } from '../types/radar';
import { soundEngine } from '../lib/audio';

interface TerminalLogProps {
  logs: LogEntry[];
  onClear: () => void;
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ logs, onClear }) => {
  const handleClear = () => {
    soundEngine.playClick();
    onClear();
  };

  const getBadgeClass = (level: LogEntry['level']) => {
    switch (level) {
      case 'RX':
        return 'log-rx';
      case 'WARN':
        return 'log-warn';
      case 'ERROR':
        return 'log-error';
      case 'SUCCESS':
        return 'log-success';
      case 'SYSTEM':
      default:
        return 'log-sys';
    }
  };

  return (
    <div className="panel-box terminal-log-panel">
      <div className="panel-header terminal-header">
        <div className="terminal-title-group">
          <span className="terminal-prompt">&gt;</span>
          <h2 className="terminal-title">SYSTEM://RADAR_CORE // EVENT_LOG</h2>
        </div>
        <div className="terminal-actions">
          <span className="log-counter">{logs.length} EVENTS</span>
          <button className="clear-log-btn" onClick={handleClear} title="Clear event log buffer">
            [ CLEAR LOG ]
          </button>
        </div>
      </div>

      <div className="terminal-feed">
        {logs.map((log) => (
          <div key={log.id} className="terminal-entry">
            <span className="entry-time">[{log.timestamp}]</span>
            <span className={`entry-tag ${getBadgeClass(log.level)}`}>[{log.level}]</span>
            <span className="entry-msg">{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="terminal-empty">NO LOG EVENTS RECORDED</div>
        )}
      </div>
    </div>
  );
};
