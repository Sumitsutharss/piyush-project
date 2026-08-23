import React from 'react';
import { TargetTrack } from '../types/radar';
import { formatAngle, formatDistance } from '../lib/radarMath';

interface TargetAnalysisProps {
  activeTrack: TargetTrack | null;
  sweepDirection: 'RIGHT' | 'LEFT' | 'HOLD';
  currentAngle: number;
}

export const TargetAnalysis: React.FC<TargetAnalysisProps> = ({
  activeTrack,
  sweepDirection,
  currentAngle,
}) => {
  const hasTarget = !!activeTrack;
  const isLocked = activeTrack?.locked || false;

  return (
    <div className="panel-box target-analysis-panel">
      <div className="panel-header">
        <div className="panel-title-wrapper">
          <span className="panel-indicator-dot"></span>
          <h2 className="panel-title">TARGET ANALYSIS</h2>
        </div>
        <span className={`status-pill ${isLocked ? 'locked' : hasTarget ? 'active' : 'clear'}`}>
          {isLocked ? 'TARGET LOCKED' : hasTarget ? 'TARGET ACQUIRED' : 'SCANNING / CLEAR'}
        </span>
      </div>

      <div className="target-data-grid">
        <div className="data-row">
          <span className="data-label">STATUS</span>
          <span className={`data-value ${isLocked ? 'val-danger' : hasTarget ? 'val-warn' : 'val-muted'}`}>
            {isLocked ? 'LOCKED // TRACKING' : hasTarget ? 'ACTIVE DETECT' : 'CLEAR'}
          </span>
        </div>

        <div className="data-row">
          <span className="data-label">TRACK ID</span>
          <span className="data-value highlight-cyan">
            {hasTarget ? activeTrack.id : '---'}
          </span>
        </div>

        <div className="data-row">
          <span className="data-label">TARGET ANGLE</span>
          <span className="data-value">
            {hasTarget ? formatAngle(activeTrack.angle) : formatAngle(currentAngle)}
          </span>
        </div>

        <div className="data-row">
          <span className="data-label">RANGE / DIST</span>
          <span className="data-value">
            {hasTarget ? formatDistance(activeTrack.distance) : '---'}
          </span>
        </div>

        <div className="data-row">
          <span className="data-label">SWEEP VECTOR</span>
          <span className="data-value">{sweepDirection}</span>
        </div>
      </div>

      {/* Visual Target Lock Display Box */}
      {hasTarget && (
        <div className={`target-lock-card ${isLocked ? 'lock-engaged' : 'acquire-mode'}`}>
          <div className="lock-card-header">
            <span className="lock-tag">{isLocked ? '● TARGET LOCKED' : '○ ACQUIRING...'}</span>
            <span className="hits-tag">HITS: {activeTrack.hitCount}</span>
          </div>

          <div className="lock-visual-center">
            <div className="reticle-circle">
              <div className="inner-pulse"></div>
            </div>
            <div className="lock-details">
              <div className="lock-id">{activeTrack.id}</div>
              <div className="lock-coords">
                {formatAngle(activeTrack.angle)} // {formatDistance(activeTrack.distance)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
