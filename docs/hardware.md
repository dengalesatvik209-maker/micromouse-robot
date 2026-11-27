# Hardware & Sensors

This document outlines the core hardware subsystems and sensor functions for the Micromouse robot. Update the **Bill of Materials (BOM)** and **Pinout Table** below with the exact parts and GPIO pins used in your build.

---

## Main Hardware Components

| Category | Options / Typical Parts | Role in Robot |
| :--- | :--- | :--- |
| **Controller** | Arduino / ESP32 / STM32 (or other MCU) | Reads sensors, maintains maze map, executes Flood Fill, drives PWM |
| **Drive System** | 2× DC geared motors, wheels, motor driver (e.g., TB6612FNG / L298N / DRV8833) | Differential drive for straight motion and in-place turns |
| **Wall Sensors** | IR proximity sensors or Time-of-Flight (ToF, e.g., VL53L0X) | Detects nearby front, left, and right walls |
| **Motion Sensors** | Wheel encoders, optional Gyroscope / IMU (e.g., MPU6050) | Estimates wheel travel distance and tracks heading/rotation |
| **Power** | LiPo / Li-ion battery, voltage regulator, power switch, wiring | Provides stable voltage to logic and motor driver |
| **Chassis** | Lightweight frame and angled/front sensor mounts | Holds components within maze-cell clearance |
| **Optional Modules** | Status LEDs, buzzer, OLED display | Visual/audio feedback during calibration and runs |

---

## Sensors and Their Functions

Sensor feedback enables the robot to understand both the maze layout and its own motion:

- **IR / ToF Sensors:** Detect nearby walls and estimate wall distance.
  - *Front sensing* identifies a wall directly ahead to prevent collisions and trigger turns.
  - *Side sensing* (left and right) maps adjacent walls and helps center the robot in a corridor.
- **Wheel Encoders:** Measure wheel rotation pulses to estimate exact travel distance (e.g., one maze cell length) and wheel speed.
- **Gyroscope / IMU:** Tracks angular velocity and orientation to maintain straight-line heading and execute accurate 90° / 180° turns.

---

## Bill of Materials (Fill in Your Build)

| Item | Model / Specification | Quantity | Notes |
| :--- | :--- | :---: | :--- |
| Microcontroller | *e.g., ESP32 DevKit / STM32* | 1 | |
| Motor Driver | *e.g., TB6612FNG* | 1 | |
| DC Geared Motors | *e.g., N20 Micro Metal Gearmotor* | 2 | |
| Wall Sensors | *e.g., VL53L0X / IR pairs* | 3 | Front, Left, Right |
| Encoders | *Magnetic / Optical* | 2 | Left & Right wheels |
| IMU (Optional) | *e.g., MPU6050* | 1 | I2C |
| Battery | *e.g., 2S 7.4V LiPo* | 1 | |

---

## Wiring & Pinout Template

Replace the placeholders below with your actual wiring:

| Component | Signal / Function | Microcontroller Pin | Notes |
| :--- | :--- | :--- | :--- |
| **Left Motor** | PWM / IN1 / IN2 | `TBD` | |
| **Right Motor** | PWM / IN1 / IN2 | `TBD` | |
| **Left Encoder** | Channel A / B | `TBD` | Hardware interrupt recommended |
| **Right Encoder** | Channel A / B | `TBD` | Hardware interrupt recommended |
| **Front Sensor** | Trigger / ADC / I2C Addr | `TBD` | |
| **Left Sensor** | Trigger / ADC / I2C Addr | `TBD` | |
| **Right Sensor** | Trigger / ADC / I2C Addr | `TBD` | |
| **IMU (Optional)** | SDA / SCL | `TBD` | I2C bus |
