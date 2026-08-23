import { useState, useRef, useCallback, useEffect } from 'react';
import {
  RadarReading,
  TargetTrack,
  SystemHealth,
  SystemTelemetry,
  LogEntry,
  DashboardMode,
  SerialConnectionStatus,
} from '../types/radar';
import { RADAR_SETTINGS } from '../config/projectConfig';
import { processTargetTrack } from '../lib/radarMath';
import { soundEngine } from '../lib/audio';

export function useRadarEngine(
  serialStatus: SerialConnectionStatus,
  mode: DashboardMode
) {
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentAngle, setCurrentAngle] = useState<number>(90);
  const [activeTrack, setActiveTrack] = useState<TargetTrack | null>(null);
  const [allTracks, setAllTracks] = useState<TargetTrack[]>([]);
  const [sweepHistory, setSweepHistory] = useState<Map<number, { distance: number; time: number; detected: boolean }>>(
    new Map()
  );
  const [glitchTrigger, setGlitchTrigger] = useState<number>(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'log-boot',
      timestamp: new Date().toTimeString().split(' ')[0],
      rawTime: Date.now(),
      level: 'SYSTEM',
      message: 'RADAR CORE INITIALIZED // DEFENSE CONSOLE ACTIVE',
    },
  ]);

  const [telemetry, setTelemetry] = useState<SystemTelemetry>({
    scanRate: 0,
    rangeMin: 0,
    rangeMax: RADAR_SETTINGS.maxRangeCm,
    threshold: RADAR_SETTINGS.detectionThresholdCm,
    packetCount: 0,
    uptimeSeconds: 0,
    latencyMs: 0,
    currentAngle: 90,
    sweepDirection: 'RIGHT',
  });

  const lastAngleRef = useRef<number>(90);
  const packetCountRef = useRef<number>(0);
  const lastPacketTimeRef = useRef<number>(Date.now());
  const packetTimesWindowRef = useRef<number[]>([]);
  const tracksRef = useRef<TargetTrack[]>([]);
  const isPausedRef = useRef<boolean>(false);
  isPausedRef.current = isPaused;

  // Append a bounded log entry (newest first, max 120 items)
  const addLog = useCallback(
    (level: LogEntry['level'], message: string) => {
      const now = Date.now();
      const timeStr = new Date(now).toTimeString().split(' ')[0];
      const newEntry: LogEntry = {
        id: `log-${now}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: timeStr,
        rawTime: now,
        level,
        message,
      };

      setLogs(prev => [newEntry, ...prev.slice(0, 119)]);
    },
    []
  );

  const clearLogs = useCallback(() => {
    setLogs([]);
    addLog('SYSTEM', 'LOG BUFFER CLEARED');
  }, [addLog]);

  // Handle incoming radar reading
  const handleReading = useCallback(
    (reading: RadarReading) => {
      if (isPausedRef.current) return;

      const now = Date.now();
      packetCountRef.current += 1;

      // Rate calculation (packets in last 1 second window)
      packetTimesWindowRef.current.push(now);
      const oneSecAgo = now - 1000;
      packetTimesWindowRef.current = packetTimesWindowRef.current.filter(t => t > oneSecAgo);
      const scanRate = packetTimesWindowRef.current.length;

      // Latency estimation
      const latencyMs = Math.max(1, now - lastPacketTimeRef.current);
      lastPacketTimeRef.current = now;

      // Sweep Direction determination
      const prevAngle = lastAngleRef.current;
      let sweepDir: 'RIGHT' | 'LEFT' | 'HOLD' = 'HOLD';
      if (reading.angle > prevAngle) sweepDir = 'RIGHT';
      else if (reading.angle < prevAngle) sweepDir = 'LEFT';
      lastAngleRef.current = reading.angle;

      setCurrentAngle(reading.angle);

      // Radar audio tick on sweep (subtle)
      soundEngine.playSweepTick();

      // Update Sweep History map for the scope display
      setSweepHistory(prev => {
        const next = new Map(prev);
        next.set(Math.round(reading.angle), {
          distance: reading.distance,
          time: now,
          detected: reading.detected,
        });
        return next;
      });

      // Target Tracking & Locking Engine
      const { updatedTracks, activeTrack: currentActive, newlyAcquired, newlyLocked } = processTargetTrack(
        reading,
        tracksRef.current,
        RADAR_SETTINGS.detectionThresholdCm
      );

      tracksRef.current = updatedTracks;
      setAllTracks(updatedTracks);
      setActiveTrack(currentActive);

      // Trigger SFX and tactical visual glitch on acquisitions
      if (newlyAcquired) {
        soundEngine.playTargetAcquired();
        setGlitchTrigger(prev => prev + 1);
        addLog(
          'RX',
          `TARGET ACQUIRED [${currentActive?.id}] @ ${reading.angle.toString().padStart(3, '0')}° / ${reading.distance
            .toString()
            .padStart(3, '0')} CM`
        );
      }

      if (newlyLocked) {
        soundEngine.playTargetLock();
        setGlitchTrigger(prev => prev + 1);
        addLog('WARN', `TARGET LOCKED [${currentActive?.id}] >> TRACKING ENGAGED`);
      }

      // Proximity alarm for close targets
      if (reading.detected && reading.distance <= 15) {
        soundEngine.playWarning();
      }

      // Update telemetry
      setTelemetry(prev => ({
        ...prev,
        scanRate,
        packetCount: packetCountRef.current,
        latencyMs,
        currentAngle: reading.angle,
        sweepDirection: sweepDir,
      }));
    },
    [addLog]
  );

  // Uptime ticker & prune expired tracks
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => ({
        ...prev,
        uptimeSeconds: prev.uptimeSeconds + 1,
      }));

      // Prune inactive tracks
      const now = Date.now();
      const valid = tracksRef.current.filter(t => now - t.lastSeen <= RADAR_SETTINGS.targetTimeoutMs);
      if (valid.length !== tracksRef.current.length) {
        tracksRef.current = valid;
        setAllTracks(valid);
        setActiveTrack(valid.length > 0 ? valid[valid.length - 1] : null);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // System Health states
  const systemHealth: SystemHealth = {
    radarCore: !isPaused,
    sensorOnline: serialStatus === 'CONNECTED' || mode === 'SIMULATION',
    arduinoOnline: serialStatus === 'CONNECTED' || mode === 'SIMULATION',
    serialConnected: serialStatus === 'CONNECTED' || mode === 'SIMULATION',
    dataStreamActive: (serialStatus === 'CONNECTED' || mode === 'SIMULATION') && telemetry.scanRate > 0,
  };

  const togglePause = useCallback(() => {
    setIsPaused(prev => {
      const next = !prev;
      addLog('INFO', next ? 'RADAR SCAN PAUSED' : 'RADAR SCAN RESUMED');
      return next;
    });
  }, [addLog]);

  return {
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
  };
}
