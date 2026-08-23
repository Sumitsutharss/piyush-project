import { RadarReading } from '../types/radar';
import { RADAR_SETTINGS } from '../config/projectConfig';

export class SerialStreamParser {
  private buffer: string = '';
  private thresholdCm: number;

  constructor(thresholdCm: number = RADAR_SETTINGS.detectionThresholdCm) {
    this.thresholdCm = thresholdCm;
  }

  public setThreshold(threshold: number) {
    this.thresholdCm = threshold;
  }

  /**
   * Appends a newly arrived chunk from the serial port and extracts all complete valid packets.
   */
  public pushChunk(chunk: string): RadarReading[] {
    this.buffer += chunk;
    const readings: RadarReading[] = [];

    // Guard against excessive buffer growth in case of unparseable continuous binary garbage
    if (this.buffer.length > 2048) {
      this.buffer = this.buffer.slice(-512);
    }

    // Standard Arduino radar formats:
    // 1. "74,42." (dot delimited)
    // 2. "74,42\n" (newline delimited)
    // 3. "ANGLE:74,DISTANCE:42" (labeled)
    // 4. "74 42" or "74;42"
    
    // We split by dots or newlines or carriage returns or semicolons
    const tokens = this.buffer.split(/[\.\r\n;]+/);

    // The last element is potentially incomplete, so keep it in buffer
    this.buffer = tokens.pop() || '';

    for (const token of tokens) {
      const trimmed = token.trim();
      if (!trimmed) continue;

      const reading = this.parsePacket(trimmed);
      if (reading) {
        readings.push(reading);
      }
    }

    return readings;
  }

  /**
   * Parses an individual packet token into a RadarReading.
   */
  public parsePacket(packet: string): RadarReading | null {
    const now = Date.now();

    // Case 1: Labeled format (e.g. "ANGLE:74,DISTANCE:42" or "A:74,D:42")
    const labeledMatch = packet.match(/(?:ANGLE|A)[:=]\s*(\d+).*?(?:DISTANCE|DIST|D)[:=]\s*(\d+)/i);
    if (labeledMatch) {
      const angle = parseInt(labeledMatch[1], 10);
      const distance = parseInt(labeledMatch[2], 10);
      return this.validateAndBuild(angle, distance, packet, now);
    }

    // Case 2: Comma or space or colon separated values (e.g. "74,42" or "74 42" or "74:42")
    const parts = packet.split(/[\s,:]+/).map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const angle = parseInt(parts[0], 10);
      const distance = parseInt(parts[1], 10);
      if (!isNaN(angle) && !isNaN(distance)) {
        return this.validateAndBuild(angle, distance, packet, now);
      }
    }

    return null; // Malformed packet
  }

  private validateAndBuild(angle: number, distance: number, rawPacket: string, timestamp: number): RadarReading | null {
    // Sanity checks:
    // Angle must be between 0 and 180 (or wrap 360 if full rotating servo)
    if (angle < 0 || angle > 180) {
      return null;
    }

    // Distance must be non-negative and realistic for HC-SR04 (0 - 500 cm)
    if (distance < 0 || distance > 500) {
      return null;
    }

    // Detection logic:
    // Distance > 0 and distance <= threshold is a detected object
    const detected = distance > 0 && distance <= this.thresholdCm;

    return {
      angle,
      distance,
      timestamp,
      detected,
      rawPacket,
    };
  }

  public clearBuffer() {
    this.buffer = '';
  }
}
