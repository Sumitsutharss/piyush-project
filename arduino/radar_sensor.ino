/*
 * RADAR-X — ARDUINO FIRMWARE
 * Hardware: Arduino Uno/Nano + SG90 Servo + HC-SR04 Ultrasonic Sensor
 *
 * Pin Connections:
 * - Servo Signal -> Pin 12
 * - HC-SR04 Trig -> Pin 10
 * - HC-SR04 Echo -> Pin 11
 * - VCC -> 5V
 * - GND -> GND
 *
 * Serial Output Format:
 * "<angle>,<distance>."
 * Example: "74,42." (Angle: 74°, Distance: 42 cm)
 */

#include <Servo.h>

const int trigPin = 10;
const int echoPin = 11;
const int servoPin = 12;

Servo myServo;

// Variables
long duration;
int distance;

int calculateDistance() {
  digitalWrite(trigPin, LOW); 
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH); 
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  duration = pulseIn(echoPin, HIGH, 30000); // 30ms timeout (~500cm max)
  if (duration == 0) {
    return 400; // No echo received / out of range
  }
  distance = duration * 0.034 / 2;
  return distance;
}

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  myServo.attach(servoPin);
  Serial.begin(9600); // Standard baud rate
  
  // Optional fast startup
  myServo.write(90);
  delay(500);
}

void loop() {
  // Sweep from 0 to 180 degrees
  for (int i = 0; i <= 180; i += 1) {  
    myServo.write(i);
    delay(30); // Servo positioning delay
    distance = calculateDistance();
    
    // Output format: angle,distance.
    Serial.print(i);
    Serial.print(",");
    Serial.print(distance);
    Serial.print(".");
    Serial.println(); // Optional newline for line-based serial monitors
  }
  
  // Sweep back from 180 to 0 degrees
  for (int i = 180; i >= 0; i -= 1) {  
    myServo.write(i);
    delay(30);
    distance = calculateDistance();
    
    Serial.print(i);
    Serial.print(",");
    Serial.print(distance);
    Serial.print(".");
    Serial.println();
  }
}
