import React, { useEffect, useState } from 'react';

interface GlitchOverlayProps {
  trigger: number;
}

export const GlitchOverlay: React.FC<GlitchOverlayProps> = ({ trigger }) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger > 0) {
      setActive(true);
      const timer = setTimeout(() => {
        setActive(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <div className={`crt-overlay ${active ? 'glitch-flash' : ''}`} pointer-events="none">
      <div className="scanlines"></div>
      <div className="vignette"></div>
      {active && (
        <div className="glitch-bar-container">
          <div className="glitch-bar bar-1"></div>
          <div className="glitch-bar bar-2"></div>
        </div>
      )}
    </div>
  );
};
