import React, { useState, useEffect } from 'react';
import { PROJECT_CONFIG } from '../config/projectConfig';
import { soundEngine } from '../lib/audio';

interface BootSequenceProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  { text: 'TEAM RADARX', delay: 150, highlight: true },
  { text: 'SENSOR SYSTEMS DIVISION // DEFENSE LABS', delay: 350 },
  { text: '------------------------------------------------', delay: 500 },
  { text: '> INITIALIZING RADAR-X SYSTEM CORE...', delay: 750 },
  { text: '  [01] HARDWARE DRIVER (HC-SR04) .......... [OK]', delay: 1100, ok: true },
  { text: '  [02] ARDUINO MICROCONTROLLER ........... [OK]', delay: 1500, ok: true },
  { text: '  [03] WEB SERIAL BUFFER STREAM ......... [OK]', delay: 1900, ok: true },
  { text: '  [04] RADAR SCOPE VECTOR ENGINE ......... [OK]', delay: 2300, ok: true },
  { text: '  [05] TACTICAL TARGET TRACKER ........... [OK]', delay: 2700, ok: true },
  { text: '------------------------------------------------', delay: 3000 },
  { text: '>> ALL SYSTEMS NOMINAL // ENGAGING CONSOLE...', delay: 3300, success: true },
];

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const [visibleLines, setVisibleLines] = useState<number>(0);

  useEffect(() => {
    // Play boot sound on mount if allowed
    soundEngine.playBoot();

    const timers = BOOT_LINES.map((item, index) => {
      return setTimeout(() => {
        setVisibleLines(index + 1);
        if (index === BOOT_LINES.length - 1) {
          // Auto complete shortly after last line
          setTimeout(() => {
            onComplete();
          }, 800);
        }
      }, item.delay);
    });

    return () => {
      timers.forEach(t => clearTimeout(t));
    };
  }, [onComplete]);

  const handleSkip = () => {
    soundEngine.playClick();
    onComplete();
  };

  return (
    <div className="boot-container">
      <div className="boot-box">
        <div className="boot-header">
          <div className="terminal-badge">SYS://BOOT_LOADER</div>
          <button className="skip-button" onClick={handleSkip} title="Skip boot sequence">
            [ SKIP BOOT &rarr; ]
          </button>
        </div>

        <div className="boot-terminal-body">
          {BOOT_LINES.slice(0, visibleLines).map((line, idx) => (
            <div
              key={idx}
              className={`boot-line ${line.highlight ? 'highlight-text' : ''} ${
                line.success ? 'success-text' : ''
              } ${line.ok ? 'ok-text' : ''}`}
            >
              {line.text}
            </div>
          ))}
          {visibleLines < BOOT_LINES.length && (
            <div className="cursor-blink">&block;</div>
          )}
        </div>

        <div className="boot-footer">
          <span>{PROJECT_CONFIG.name} {PROJECT_CONFIG.version}</span>
          <span>{PROJECT_CONFIG.systemId}</span>
        </div>
      </div>
    </div>
  );
};
