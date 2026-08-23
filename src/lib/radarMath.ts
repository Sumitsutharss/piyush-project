import { RadarReading, TargetTrack } from '../types/radar';
import { RADAR_SETTINGS } from '../config/projectConfig';

/**
 * Converts polar coordinates (angle in degrees, distance in cm) to canvas cartesian coordinates.
 * Angle convention:
 * 0°   = Extreme Right (+X)
 * 90°  = Up / North (-Y)
 * 180° = Extreme Left (-X)
 */
export function polarToCartesian(
  angleDeg: number,
  distanceCm: number,
  maxDisplayCm: number,
  centerX: number,
  centerY: number,
  radiusPx: number
): { x: number; y: number } {
  // Clamp distance to display range
  const clampedDist = Math.max(0, Math.min(distanceCm, maxDisplayCm));
  const distFraction = clampedDist / maxDisplayCm;
  const targetRadiusPx = distFraction * radiusPx;

  // Convert to radians (0 deg is at angle 0 rad, sweeping counter-clockwise to PI)
  const angleRad = (angleDeg * Math.PI) / 180;

  // Canvas coordinates: X goes right (cos(angle)), Y goes up (-sin(angle))
  const x = centerX + targetRadiusPx * Math.cos(Math.PI - angleRad);
  const y = centerY - targetRadiusPx * Math.sin(Math.PI - angleRad);

  return { x, y };
}

/**
 * Formats angle to 3 digits, e.g. "074°"
 */
export function formatAngle(angle: number): string {
  return `${Math.round(angle).toString().padStart(3, '0')}°`;
}

/**
 * Formats distance to 3 digits, e.g. "042 CM"
 */
export function formatDistance(distance: number): string {
  return `${Math.round(distance).toString().padStart(3, '0')} CM`;
}

/**
 * Formats timestamp to HH:MM:SS
 */
export function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  const s = d.getSeconds().toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * Formats uptime in HH:MM:SS
 */
export function formatUptime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

/**
 * Updates or creates target tracks based on a new reading.
 * Implements proximity clustering and consecutive hit tracking for Target Locking.
 */
let targetCounter = 1;

export function processTargetTrack(
  reading: RadarReading,
  existingTracks: TargetTrack[],
  thresholdCm: number = RADAR_SETTINGS.detectionThresholdCm
): { updatedTracks: TargetTrack[]; activeTrack: TargetTrack | null; newlyAcquired: boolean; newlyLocked: boolean } {
  const now = reading.timestamp;
  let newlyAcquired = false;
  let newlyLocked = false;

  // Prune expired tracks
  const validTracks = existingTracks
    .map(t => {
      if (now - t.lastSeen > RADAR_SETTINGS.targetTimeoutMs) {
        return { ...t, status: 'LOST' as const };
      }
      return t;
    })
    .filter(t => t.status !== 'LOST');

  if (!reading.detected || reading.distance > thresholdCm || reading.distance <= 1) {
    // Current reading is not a target
    const currentActive = validTracks.find(t => now - t.lastSeen < 1500) || null;
    return {
      updatedTracks: validTracks,
      activeTrack: currentActive,
      newlyAcquired: false,
      newlyLocked: false,
    };
  }

  // Find if this reading matches an existing track within spatial proximity (e.g. angle delta <= 12 deg, dist delta <= 15 cm)
  const matchedTrack = validTracks.find(
    t => Math.abs(t.angle - reading.angle) <= 12 && Math.abs(t.distance - reading.distance) <= 15
  );

  let activeTrack: TargetTrack;

  if (matchedTrack) {
    const hits = matchedTrack.hitCount + 1;
    const wasLocked = matchedTrack.locked;
    const isLocked = hits >= RADAR_SETTINGS.targetLockThresholdHits;

    if (!wasLocked && isLocked) {
      newlyLocked = true;
    }

    activeTrack = {
      ...matchedTrack,
      angle: reading.angle,
      distance: reading.distance,
      lastSeen: now,
      hitCount: hits,
      locked: isLocked,
      status: isLocked ? 'TRACKING' : 'ACTIVE',
    };

    const updated = validTracks.map(t => (t.id === matchedTrack.id ? activeTrack : t));
    return {
      updatedTracks: updated,
      activeTrack,
      newlyAcquired: false,
      newlyLocked,
    };
  } else {
    // New target track
    const id = `T-${targetCounter.toString().padStart(3, '0')}`;
    targetCounter = (targetCounter % 999) + 1;

    activeTrack = {
      id,
      angle: reading.angle,
      distance: reading.distance,
      firstSeen: now,
      lastSeen: now,
      hitCount: 1,
      locked: false,
      status: 'ACTIVE',
    };

    newlyAcquired = true;

    return {
      updatedTracks: [...validTracks, activeTrack],
      activeTrack,
      newlyAcquired,
      newlyLocked: false,
    };
  }
}
