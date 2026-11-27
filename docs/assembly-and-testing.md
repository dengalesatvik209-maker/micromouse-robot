# Prototype Assembly & Testing

Building and validating the Micromouse in stages prevents hardware damage and isolates software vs. mechanical issues early.

---

## Assembly Steps

1. **Mechanical Mounting:** Mount both DC geared motors and wheels securely and symmetrically on the chassis.
2. **Sensor Placement:** Position front and side IR/ToF sensors cleanly to detect maze walls without chassis interference.
3. **Electrical Wiring:** Connect the microcontroller, motor driver, sensors, encoders/IMU, switch, and battery power safely (verify voltage levels before powering on).
4. **Bench Verification:** Check raw sensor readings and verify left/right motor spin directions on a stand before placing the robot on the floor.
5. **Maze Calibration:** Test in a simple test maze corridor and tune straight-line speed, wall thresholds, and turn angles.

---

## Testing Checklist

Use this checklist to validate each stage before attempting full maze runs:

- [ ] **Sensor readings:** Front, left, and right sensors return stable, accurate values for "wall present" vs. "open passage".
- [ ] **Motor direction:** Both motors spin forward when commanded forward, and rotate in opposite directions for in-place turns.
- [ ] **Straight-line motion:** Robot drives straight across one or more maze cells without drifting into side walls.
- [ ] **90° turns:** Left and right 90° turns (and 180° U-turns) align cleanly with maze walls.
- [ ] **Wall-map accuracy:** Internal maze array matches physical walls detected during exploration.
- [ ] **Repeatable routes:** Robot reliably reaches the target cell across consecutive test runs.

---

## Calibration Notes *(Fill in Your Tuned Values)*

- **Cell size:** `180 mm × 180 mm` *(standard Micromouse — update if different)*
- **Encoder ticks per cell:** `TBD`
- **Encoder ticks / IMU angle for 90° turn:** `TBD`
- **Wall detection threshold (Front / Side):** `TBD`
- **PID gains (Straight / Turn):** `Kp = TBD, Ki = TBD, Kd = TBD`
