import { useState, useRef, useCallback, useEffect } from 'react';
import { RadarReading, SerialConnectionStatus, DashboardMode } from '../types/radar';
import { SerialStreamParser } from '../lib/serialParser';
import { RADAR_SETTINGS } from '../config/projectConfig';

// Extend Navigator for Web Serial API typings
interface SerialPort {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
}

interface NavigatorWithSerial extends Navigator {
  serial?: {
    requestPort(options?: object): Promise<SerialPort>;
    getPorts(): Promise<SerialPort[]>;
    addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  };
}

export function useWebSerial(
  onReading: (reading: RadarReading) => void,
  onLog: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'RX', msg: string) => void,
  mode: DashboardMode = 'LIVE',
  thresholdCm: number = RADAR_SETTINGS.detectionThresholdCm
) {
  const [status, setStatus] = useState<SerialConnectionStatus>('DISCONNECTED');
  const [portInfo, setPortInfo] = useState<string>('DISCONNECTED');
  const [baudRate, setBaudRate] = useState<number>(RADAR_SETTINGS.defaultBaudRate);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  
  const portRef = useRef<SerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<string> | null>(null);
  const keepReadingRef = useRef<boolean>(false);
  const parserRef = useRef<SerialStreamParser>(new SerialStreamParser(thresholdCm));

  // Sync threshold with parser
  useEffect(() => {
    parserRef.current.setThreshold(thresholdCm);
  }, [thresholdCm]);

  // Check Web Serial API support
  useEffect(() => {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial) {
      setIsSupported(false);
      onLog('WARN', 'Web Serial API not available in this browser (Chrome / Edge recommended).');
    }
  }, [onLog]);

  // Simulation mode loop
  useEffect(() => {
    if (mode !== 'SIMULATION') return;

    let angle = 0;
    let direction = 1; // 1 = increasing, -1 = decreasing
    let simInterval: ReturnType<typeof setInterval>;

    // Simulated static obstacle at 74° / 38cm, and dynamic noise
    simInterval = setInterval(() => {
      angle += direction * 2;
      if (angle >= 180) {
        angle = 180;
        direction = -1;
      } else if (angle <= 0) {
        angle = 0;
        direction = 1;
      }

      // Distance calculation in simulation
      let distance = 400; // Clear
      if (angle >= 70 && angle <= 78) {
        distance = 38 + Math.floor(Math.random() * 4); // Target at ~40cm
      } else if (angle >= 130 && angle <= 138) {
        distance = 22 + Math.floor(Math.random() * 3); // Another target at ~24cm
      }

      const reading: RadarReading = {
        angle,
        distance,
        timestamp: Date.now(),
        detected: distance <= thresholdCm,
        rawPacket: `SIM:${angle},${distance}`,
      };

      onReading(reading);
    }, 45); // ~22 packets/sec sweep

    return () => {
      clearInterval(simInterval);
    };
  }, [mode, thresholdCm, onReading]);

  // Disconnect from Serial Port
  const disconnect = useCallback(async () => {
    keepReadingRef.current = false;

    if (readerRef.current) {
      try {
        await readerRef.current.cancel();
      } catch {
        // Ignore cancel error
      }
      readerRef.current = null;
    }

    if (portRef.current) {
      try {
        await portRef.current.close();
      } catch {
        // Ignore close error
      }
      portRef.current = null;
    }

    parserRef.current.clearBuffer();
    setStatus('DISCONNECTED');
    setPortInfo('DISCONNECTED');
    onLog('INFO', 'SERIAL LINK TERMINATED [DISCONNECTED]');
  }, [onLog]);

  // Connect to Serial Port via Web Serial API
  const connect = useCallback(async () => {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial) {
      onLog('ERROR', 'Web Serial API is not supported in this browser. Use Chrome/Edge or enable SIMULATION mode.');
      setStatus('ERROR');
      return;
    }

    try {
      setStatus('CONNECTING');
      onLog('INFO', 'REQUESTING SERIAL PORT SELECTION...');
      
      const port = await nav.serial.requestPort();
      portRef.current = port;

      onLog('INFO', `OPENING SERIAL PORT @ ${baudRate} BAUD...`);
      await port.open({ baudRate });

      setStatus('CONNECTED');
      setPortInfo(`SERIAL // ${baudRate} BAUD`);
      onLog('SUCCESS', `ARDUINO SERIAL LINK ESTABLISHED [@ ${baudRate} BAUD]`);

      keepReadingRef.current = true;
      parserRef.current.clearBuffer();

      // Read loop using TextDecoderStream
      if (port.readable) {
        const textDecoder = new TextDecoderStream();
        // Pipe stream cleanly
        const readableStream = (port.readable as unknown as ReadableStream<BufferSource>).pipeThrough(textDecoder);
        const reader = readableStream.getReader();
        readerRef.current = reader;

        while (keepReadingRef.current) {
          try {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const readings = parserRef.current.pushChunk(value);
              for (const r of readings) {
                onReading(r);
              }
            }
          } catch (err: unknown) {
            if (keepReadingRef.current) {
              const errorMsg = err instanceof Error ? err.message : String(err);
              onLog('ERROR', `SERIAL READ ERROR: ${errorMsg}`);
            }
            break;
          }
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      onLog('ERROR', `CONNECTION FAILED: ${errorMsg}`);
      setStatus('DISCONNECTED');
      setPortInfo('FAILED');
    } finally {
      if (keepReadingRef.current) {
        disconnect();
      }
    }
  }, [baudRate, onLog, onReading, disconnect]);

  return {
    status,
    portInfo,
    baudRate,
    setBaudRate,
    isSupported,
    connect,
    disconnect,
  };
}
