export type RadarReading = {
  angle: number;       // 0 to 180 degrees
  distance: number;    // in cm
  timestamp: number;   // Epoch ms
  detected: boolean;   // true if within detection threshold (e.g. <= 40cm or < max range)
  rawPacket?: string;  // raw string from serial
};

export type TargetTrack = {
  id: string;          // e.g. "T-001"
  angle: number;
  distance: number;
  firstSeen: number;
  lastSeen: number;
  hitCount: number;
  locked: boolean;
  status: 'ACTIVE' | 'TRACKING' | 'LOST';
};

export type LogLevel = 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'RX' | 'SYSTEM';

export type LogEntry = {
  id: string;
  timestamp: string;
  rawTime: number;
  level: LogLevel;
  message: string;
};

export type DashboardMode = 'LIVE' | 'SIMULATION';

export type SerialConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export type SystemHealth = {
  radarCore: boolean;
  sensorOnline: boolean;
  arduinoOnline: boolean;
  serialConnected: boolean;
  dataStreamActive: boolean;
};

export type SystemTelemetry = {
  scanRate: number;      // Packets per second (Hz)
  rangeMin: number;      // 0 cm
  rangeMax: number;      // Max range, e.g. 400 cm
  threshold: number;     // Active detection threshold, e.g. 50 cm
  packetCount: number;   // Total valid packets received
  uptimeSeconds: number; // Seconds since boot
  latencyMs: number;     // Inter-packet delta or processing latency
  currentAngle: number;  // Current sweep angle
  sweepDirection: 'RIGHT' | 'LEFT' | 'HOLD';
};

export type TeamMember = {
  role: string;
  name: string;
  callsign?: string;
};

export type ProjectMeta = {
  name: string;
  subtitle: string;
  org: string;
  division: string;
  systemId: string;
  version: string;
  team: TeamMember[];
};
