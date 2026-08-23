import { ProjectMeta } from '../types/radar';

export const PROJECT_CONFIG: ProjectMeta = {
  name: 'RADAR-X',
  subtitle: 'AUTONOMOUS OBJECT DETECTION SYSTEM',
  org: 'DRDO',
  division: 'TEAM RADARX // DEFENSE LABS',
  systemId: 'RDR-01',
  version: 'v2.4.0-SEC',
  team: [
    { role: 'HARDWARE & EMBEDDED SYSTEMS', name: 'PIYUSH SUTHAR', callsign: 'LEAD-01' },
    { role: 'SOFTWARE & CYBER TELEMETRY', name: 'RONAK SINGH', callsign: 'DEV-02' },
  ],
};

export const RADAR_SETTINGS = {
  maxRangeCm: 400,        // HC-SR04 maximum theoretical range
  displayRangeCm: 40,     // Tactical scope display zoom range (default 40cm matching physical sensor setup)
  detectionThresholdCm: 40,// Objects closer than 40cm trigger active TARGET ACQUIRED
  historyPointsMax: 180,  // Keep full sweep history (180 points for 0-180 deg)
  targetLockThresholdHits: 2, // Consecutive hits to lock
  targetTimeoutMs: 3500,  // Target fades after 3.5 seconds of no detection at that angle
  defaultBaudRate: 9600,
  alternativeBaudRates: [9600, 115200, 57600, 19200, 38400],
  sweepDecayAlpha: 0.05,
};

export const COLOR_PALETTE = {
  voidBlack: '#020504',
  background: '#050807',
  panel: '#07100B',
  panelAlt: '#0A1510',
  primaryGreen: '#00FF41',
  activeGreen: '#00C853',
  mutedGreen: '#1C6B3A',
  darkGreen: '#063B20',
  text: '#D7FFE3',
  secondaryText: '#6E9B7D',
  warningRed: '#FF3030',
  amber: '#FFB300',
  border: '#123B23',
};
