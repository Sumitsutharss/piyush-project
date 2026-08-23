import React, { useRef, useEffect, useState } from 'react';
import { TargetTrack } from '../types/radar';
import { RADAR_SETTINGS } from '../config/projectConfig';
import { polarToCartesian, formatAngle, formatDistance } from '../lib/radarMath';

interface RadarScopeProps {
  currentAngle: number;
  sweepHistory: Map<number, { distance: number; time: number; detected: boolean }>;
  activeTrack: TargetTrack | null;
  allTracks: TargetTrack[];
  isPaused: boolean;
}

export const RadarScope: React.FC<RadarScopeProps> = ({
  currentAngle,
  sweepHistory,
  activeTrack,
  allTracks,
  isPaused,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [displayRange, setDisplayRange] = useState<number>(RADAR_SETTINGS.displayRangeCm);
  const [lockRotation, setLockRotation] = useState<number>(0);

  // Rotate lock ring
  useEffect(() => {
    let animId: number;
    const animateLock = () => {
      setLockRotation(prev => (prev + 1.5) % 360);
      animId = requestAnimationFrame(animateLock);
    };
    animId = requestAnimationFrame(animateLock);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Main Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Clear background
      ctx.fillStyle = '#050807';
      ctx.fillRect(0, 0, width, height);

      // Radar dimensions:
      // Maximize radar radius to fill the available canvas space
      const sidePadding = 30;
      const bottomPadding = 24;
      const topPadding = 25;
      const centerX = width / 2;
      const centerY = height - bottomPadding;
      const radius = Math.max(20, Math.min((width - sidePadding * 2) / 2, height - bottomPadding - topPadding));

      if (radius <= 10) {
        ctx.restore();
        return;
      }

      const now = Date.now();

      // 2. Draw Scope Background Arc (0° to 180° top semi-circle)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, Math.PI, 0, false);
      ctx.fillStyle = 'rgba(7, 16, 11, 0.75)';
      ctx.fill();
      ctx.strokeStyle = '#123B23';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 3. Draw Concentric Range Rings
      const ringSteps = 4;
      for (let i = 1; i <= ringSteps; i++) {
        const ringRadius = (radius / ringSteps) * i;
        const ringDistCm = Math.round((displayRange / ringSteps) * i);

        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, Math.PI, 0, false);
        ctx.strokeStyle = i === ringSteps ? '#1C6B3A' : 'rgba(28, 107, 58, 0.4)';
        ctx.lineWidth = i === ringSteps ? 1.5 : 1;
        ctx.setLineDash(i === ringSteps ? [] : [4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Range Labels (drawn along the 90° North axis)
        ctx.fillStyle = '#6E9B7D';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${ringDistCm} CM`, centerX, centerY - ringRadius + 14);
      }

      // 4. Draw Radial Angle Lines & Ticks (0° to 180° every 30°)
      const angles = [0, 30, 60, 90, 120, 150, 180];
      angles.forEach(deg => {
        const rad = (deg * Math.PI) / 180;
        const lineX = centerX + radius * Math.cos(Math.PI - rad);
        const lineY = centerY - radius * Math.sin(Math.PI - rad);

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(lineX, lineY);
        ctx.strokeStyle = deg === 90 ? 'rgba(0, 255, 65, 0.25)' : 'rgba(28, 107, 58, 0.35)';
        ctx.lineWidth = deg === 90 ? 1.5 : 1;
        ctx.stroke();

        // Outer angle labels
        const labelRadius = radius + 15;
        const labelX = centerX + labelRadius * Math.cos(Math.PI - rad);
        const labelY = centerY - labelRadius * Math.sin(Math.PI - rad);

        ctx.fillStyle = deg === 90 ? '#00FF41' : '#6E9B7D';
        ctx.font = '10.5px "Share Tech Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatAngle(deg), labelX, labelY);
      });

      // Perimeter fine tick marks (every 5 degrees)
      for (let deg = 0; deg <= 180; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const isMajor = deg % 15 === 0;
        const tickInner = radius - (isMajor ? 7 : 3.5);
        const x1 = centerX + tickInner * Math.cos(Math.PI - rad);
        const y1 = centerY - tickInner * Math.sin(Math.PI - rad);
        const x2 = centerX + radius * Math.cos(Math.PI - rad);
        const y2 = centerY - radius * Math.sin(Math.PI - rad);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = isMajor ? '#00C853' : 'rgba(28, 107, 58, 0.6)';
        ctx.lineWidth = isMajor ? 1.5 : 1;
        ctx.stroke();
      }

      // 5. Draw Phosphor Historical Points & Sweep Trail from real readings
      sweepHistory.forEach((item, angleDeg) => {
        const ageMs = now - item.time;
        if (ageMs > 6000) return; // Point decayed

        // Calculate opacity based on age (fades over 6 seconds)
        const alpha = Math.max(0.08, 1 - ageMs / 6000);

        if (item.detected && item.distance > 0 && item.distance <= displayRange) {
          const pt = polarToCartesian(angleDeg, item.distance, displayRange, centerX, centerY, radius);

          // Historical target blip
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 48, 48, ${alpha * 0.75})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 48, 48, ${alpha * 0.35})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (item.distance > 0 && item.distance <= displayRange) {
          // Clear echo blip
          const pt = polarToCartesian(angleDeg, item.distance, displayRange, centerX, centerY, radius);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 255, 65, ${alpha * 0.25})`;
          ctx.fill();
        }
      });

      // 6. Draw Sweep Sector Glow & Main Sweep Beam
      const sweepRad = (currentAngle * Math.PI) / 180;
      const sweepBeamX = centerX + radius * Math.cos(Math.PI - sweepRad);
      const sweepBeamY = centerY - radius * Math.sin(Math.PI - sweepRad);

      // Sweep Beam Line
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(sweepBeamX, sweepBeamY);
      ctx.strokeStyle = '#00FF41';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00FF41';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // 7. Draw Active Targets & Target Lock Reticles
      allTracks.forEach(track => {
        if (track.distance > displayRange) return;

        const pos = polarToCartesian(track.angle, track.distance, displayRange, centerX, centerY, radius);
        const isLocked = track.locked;
        const isSelected = activeTrack?.id === track.id;

        // Target marker core
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = isLocked ? '#FF3030' : '#FFB300';
        ctx.shadowColor = isLocked ? '#FF3030' : '#FFB300';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Pulsing ring around target
        const pulse = (Math.sin(now / 150) + 1) * 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 10 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isLocked ? 'rgba(255, 48, 48, 0.6)' : 'rgba(255, 179, 0, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // If target is locked or selected, draw tactical reticle
        if (isLocked || isSelected) {
          // Tactical Lock Reticle (Rotating brackets)
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate((lockRotation * Math.PI) / 180);

          const reticleRadius = 18;
          ctx.strokeStyle = '#FF3030';
          ctx.lineWidth = 1.5;

          // 4 corner brackets
          const bracketLen = 6;
          // Top-Left
          ctx.beginPath();
          ctx.moveTo(-reticleRadius, -reticleRadius + bracketLen);
          ctx.lineTo(-reticleRadius, -reticleRadius);
          ctx.lineTo(-reticleRadius + bracketLen, -reticleRadius);
          ctx.stroke();

          // Top-Right
          ctx.beginPath();
          ctx.moveTo(reticleRadius - bracketLen, -reticleRadius);
          ctx.lineTo(reticleRadius, -reticleRadius);
          ctx.lineTo(reticleRadius, -reticleRadius + bracketLen);
          ctx.stroke();

          // Bottom-Right
          ctx.beginPath();
          ctx.moveTo(reticleRadius, reticleRadius - bracketLen);
          ctx.lineTo(reticleRadius, reticleRadius);
          ctx.lineTo(reticleRadius - bracketLen, reticleRadius);
          ctx.stroke();

          // Bottom-Left
          ctx.beginPath();
          ctx.moveTo(-reticleRadius + bracketLen, reticleRadius);
          ctx.lineTo(-reticleRadius, reticleRadius);
          ctx.lineTo(-reticleRadius, reticleRadius - bracketLen);
          ctx.stroke();

          ctx.restore();

          // Target Info Tag floating beside the target
          ctx.fillStyle = '#FF3030';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`[${track.id}] ${formatDistance(track.distance)}`, pos.x + 22, pos.y - 6);

          ctx.fillStyle = '#D7FFE3';
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillText(`θ: ${formatAngle(track.angle)} // ${track.status}`, pos.x + 22, pos.y + 7);

          // Connector line to center origin
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(pos.x, pos.y);
          ctx.strokeStyle = 'rgba(255, 48, 48, 0.3)';
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // 8. Radar Center Origin Marker
      ctx.beginPath();
      ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#00FF41';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
      ctx.strokeStyle = '#00C853';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crosshair lines at origin
      ctx.beginPath();
      ctx.moveTo(centerX - 14, centerY);
      ctx.lineTo(centerX + 14, centerY);
      ctx.moveTo(centerX, centerY - 14);
      ctx.lineTo(centerX, centerY);
      ctx.strokeStyle = 'rgba(0, 255, 65, 0.7)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 9. Origin Label (compact, clean placement)
      ctx.fillStyle = 'rgba(110, 155, 125, 0.85)';
      ctx.font = '9px "Share Tech Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HC-SR04 (0,0)', centerX, centerY - 15);

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [currentAngle, sweepHistory, activeTrack, allTracks, displayRange, lockRotation]);

  return (
    <div className="radar-scope-wrapper">
      {/* Scope Header Bar */}
      <div className="scope-top-bar">
        <div className="scope-badge">
          <span className="scope-title">RADAR SCOPE // 000°–180° VECTOR DISPLAY</span>
          {isPaused && <span className="paused-badge">[ SCAN PAUSED ]</span>}
        </div>
        <div className="scope-controls">
          <span className="control-label">SCALE RANGE:</span>
          {[30, 40, 50, 100, 200, 400].map(val => (
            <button
              key={val}
              className={`range-btn ${displayRange === val ? 'active' : ''}`}
              onClick={() => setDisplayRange(val)}
            >
              {val}CM
            </button>
          ))}
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="radar-canvas-container">
        <canvas ref={canvasRef} className="radar-canvas" />

        {/* Tactical HUD Corner Elements */}
        <div className="hud-corner top-left">
          <span className="hud-coord">AZIMUTH: {formatAngle(currentAngle)}</span>
          <span className="hud-coord">FIELD: 180° ARC</span>
        </div>
        <div className="hud-corner top-right">
          <span className="hud-coord">BEARING: SCANNING</span>
          <span className="hud-coord">RANGE: 0–{displayRange} CM</span>
        </div>
        <div className="hud-corner bottom-left">
          <span className="hud-coord">GRID: POLAR R-THETA</span>
        </div>
        <div className="hud-corner bottom-right">
          <span className="hud-coord">FILTER: KALMAN D-PASS</span>
        </div>
      </div>
    </div>
  );
};
