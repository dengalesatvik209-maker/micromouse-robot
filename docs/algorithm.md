# Navigation & Maze-Solving Algorithm

## How the Robot Works: Sense – Map – Plan – Move

The robot solves the maze through a continuous closed-loop cycle:

```mermaid
flowchart LR
    A["01. Sense\nRead wall sensors,\nencoders & IMU"] --> B["02. Map\nRecord known walls &\nopen passages"]
    B --> C["03. Plan\nPick neighbour cell\ntoward the goal"]
    C --> D["04. Move\nDrive forward or\nmake a controlled turn"]
    D --> E["05. Repeat\nContinue until goal\nis reached"]
    E --> A
```

1. **Sense:** Read front and side wall sensors, wheel encoders, and orientation.
2. **Map:** Update the internal maze grid with newly observed walls and open passages.
3. **Plan:** Evaluate neighbouring cells and select the next move toward the goal.
4. **Move:** Drive forward one cell or perform a controlled 90° / 180° turn.
5. **Repeat:** Continue until the target cell is reached.

Once the maze has been explored and mapped, the robot can run the known optimal route at a higher speed.

---

## Maze Algorithm: Flood Fill

**Flood Fill** is a classic Micromouse pathfinding algorithm that assigns each cell a distance value representing the minimum number of steps to the goal given the currently known walls.

### Algorithm Rules

1. **Initialize the goal:** Assign the target (goal) cell a distance value of `0`.
2. **Propagate distances:** Spread distance values outward through open neighbouring cells (`neighbour = current + 1`).
3. **Respect walls:** Known walls block distance propagation between adjacent cells.
4. **Choose next step:** From the robot's current cell, move to an accessible neighbouring cell with a **lower** distance value.
5. **Recompute on discovery:** Whenever sensors detect new walls that block the planned path, update the wall map and recalculate the Flood Fill distance values.

### Illustrative Distance Map

An example 5×5 open distance grid where the goal cell (`0`) is at row 2, column 4 (before walls block specific edges):

```text
+---+---+---+---+---+
| 4 | 3 | 2 | 1 | 2 |
+---+---+---+---+---+
| 3 | 2 | 1 | 0 | 1 |
+---+---+---+---+---+
| 4 | 3 | 2 | 1 | 2 |
+---+---+---+---+---+
| 5 | 4 | 3 | 2 | 3 |
+---+---+---+---+---+
| 6 | 5 | 4 | 3 | 4 |
+---+---+---+---+---+
```

From any cell, following strictly decreasing numbers leads directly to the `0` goal cell.
