// Theme Toggle
const root = document.documentElement;
const savedTheme = localStorage.getItem("mm-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  root.setAttribute("data-theme", savedTheme);
}

function updateThemeIcons() {
  const isLight = root.getAttribute("data-theme") === "light";
  document.querySelectorAll(".theme-icon").forEach((el) => {
    el.textContent = isLight ? "☾" : "☀";
  });
}

function toggleTheme() {
  const current = root.getAttribute("data-theme");
  const next = current === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  localStorage.setItem("mm-theme", next);
  updateThemeIcons();
}

updateThemeIcons();
document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);
document.getElementById("themeToggleMobile")?.addEventListener("click", toggleTheme);

// Mobile Sidebar Drawer
const sidebar = document.getElementById("sidebar");
const backdrop = document.getElementById("backdrop");
const menuBtn = document.getElementById("menuBtn");

function closeSidebar() {
  sidebar?.classList.remove("open");
  backdrop?.classList.remove("open");
  menuBtn?.setAttribute("aria-expanded", "false");
}

menuBtn?.addEventListener("click", () => {
  const isOpen = sidebar?.classList.toggle("open");
  backdrop?.classList.toggle("open", Boolean(isOpen));
  menuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

backdrop?.addEventListener("click", closeSidebar);

// Active Navigation Link on Scroll
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 900) closeSidebar();
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach((l) => {
          l.classList.toggle("active", l.getAttribute("href") === `#${id}`);
        });
      }
    });
  },
  { rootMargin: "-25% 0px -65% 0px" }
);

sections.forEach((sec) => observer.observe(sec));

// ======================================================
// Interactive 3D Micromouse Assembly & Component Viewer
// ======================================================
const canvas3d = document.getElementById("mouse3dCanvas");
if (canvas3d) {
  const ctx = canvas3d.getContext("2d");
  let yaw = 0.65;
  let pitch = 0.42;
  let zoom = 1.0;
  let exploded = 1.0;
  let targetExploded = 1.0;
  let autoSpin = true;
  let selectedPart = "all";
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const partDescriptions = {
    all: "<strong>All Components:</strong> Complete 3D assembly showing how the Arduino Uno, L298N driver, HC-SR04 sensor, SG90 servo, BO motors, wheels, battery pack, and switch mount onto the laser-cut chassis.",
    chassis: "<strong>Laser-Cut Chassis (3 mm Acrylic/Plywood):</strong> 110 × 155 mm frame with side wheel bays, front sensor mount holes, M3 standoff holes, and upper electronics deck.",
    arduino: "<strong>Arduino Uno R3:</strong> Main microcontroller reading distance sensors and sending PWM speed + direction signals to the motor driver.",
    l298n: "<strong>L298N Dual H-Bridge Motor Driver:</strong> Drives left and right DC motors independently for forward, reverse, and 90° pivot turns.",
    ultrasonic: "<strong>HC-SR04 Ultrasonic Sensor:</strong> Front obstacle/wall distance sensor (2 cm – 400 cm) mounted at the nose of the Micromouse.",
    servo: "<strong>SG90 Micro Servo:</strong> Optional front scanner mount allowing the ultrasonic sensor to sweep left, front, and right.",
    motors: "<strong>Dual BO Geared Motors &amp; Wheels:</strong> Two yellow DC geared motors with 65 mm rubber-tread wheels providing differential drive.",
    power: "<strong>4× AA Battery Pack &amp; Rocker Switch:</strong> Rear-mounted power supply and main toggle switch powering the motor driver and Arduino."
  };

  function makeBox(part, cx, cy, cz, sx, sy, sz, color, label) {
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    const verts = [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz]
    ];
    const faces = [
      [0, 1, 2, 3, 0.72], // bottom
      [4, 5, 6, 7, 1.08], // top
      [0, 1, 5, 4, 0.88], // back
      [2, 3, 7, 6, 0.94], // front
      [0, 3, 7, 4, 0.80], // left
      [1, 2, 6, 5, 0.98]  // right
    ];
    return { part, verts, faces, color, label, center: [cx, cy, cz] };
  }

  function makeCylinder(part, cx, cy, cz, radius, width, axis, color, label) {
    const segs = 14;
    const verts = [];
    const faces = [];
    const hw = width / 2;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const c = Math.cos(a) * radius;
      const s = Math.sin(a) * radius;
      if (axis === "x") {
        verts.push([cx - hw, cy + c, cz + s]);
        verts.push([cx + hw, cy + c, cz + s]);
      } else if (axis === "y") {
        verts.push([cx + c, cy - hw, cz + s]);
        verts.push([cx + c, cy + hw, cz + s]);
      } else {
        verts.push([cx + c, cy + s, cz - hw]);
        verts.push([cx + c, cy + s, cz + hw]);
      }
    }
    const cap1 = [];
    const cap2 = [];
    for (let i = 0; i < segs; i++) {
      const n = (i + 1) % segs;
      faces.push([i * 2, n * 2, n * 2 + 1, i * 2 + 1, 0.82 + 0.16 * Math.sin(i)]);
      cap1.push(i * 2);
      cap2.unshift(i * 2 + 1);
    }
    cap1.push(0.95);
    cap2.push(0.95);
    faces.push(cap1);
    faces.push(cap2);
    return { part, verts, faces, color, label, center: [cx, cy, cz] };
  }

  function shadeHex(hex, factor) {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function buildScene(e) {
    const items = [];
    // Chassis baseplate & front/rear wings
    items.push(makeBox("chassis", 0, 0, -28 * e, 76, 155, 6, "#1f2937", "Chassis Base"));
    items.push(makeBox("chassis", 0, 56, -28 * e, 114, 38, 6, "#1f2937"));
    items.push(makeBox("chassis", 0, -56, -28 * e, 114, 42, 6, "#1f2937"));
    // Upper electronics deck
    items.push(makeBox("chassis", 0, 0, 12 * e, 74, 70, 5, "#334155"));

    // Left & right BO motors + wheels
    const mx = 36 + 20 * e;
    const wx = 58 + 32 * e;
    items.push(makeBox("motors", -mx, 0, 4, 22, 42, 22, "#facc15", "BO Motors"));
    items.push(makeBox("motors", mx, 0, 4, 22, 42, 22, "#facc15"));
    items.push(makeCylinder("motors", -wx, 0, 4, 31, 22, "x", "#1e293b", "Wheels"));
    items.push(makeCylinder("motors", -wx - 2, 0, 4, 19, 24, "x", "#eab308"));
    items.push(makeCylinder("motors", wx, 0, 4, 31, 22, "x", "#1e293b"));
    items.push(makeCylinder("motors", wx + 2, 0, 4, 19, 24, "x", "#eab308"));

    // L298N Motor Driver
    const l298z = 26 + 24 * e;
    items.push(makeBox("l298n", 0, -2, l298z, 44, 44, 6, "#dc2626", "L298N Driver"));
    items.push(makeBox("l298n", 0, -14, l298z + 10, 26, 12, 18, "#0f172a"));
    items.push(makeBox("l298n", -16, 4, l298z + 5, 10, 18, 8, "#2563eb"));
    items.push(makeBox("l298n", 16, 4, l298z + 5, 10, 18, 8, "#2563eb"));

    // Arduino Uno
    const ardZ = 48 + 46 * e;
    items.push(makeBox("arduino", 0, 2, ardZ, 54, 68, 5, "#0284c7", "Arduino Uno"));
    items.push(makeBox("arduino", -14, -26, ardZ + 7, 14, 16, 11, "#cbd5e1")); // USB-B
    items.push(makeBox("arduino", 15, -24, ardZ + 6, 10, 14, 9, "#111827"));  // Barrel jack
    items.push(makeBox("arduino", 6, 6, ardZ + 4, 10, 34, 4, "#0f172a"));    // ATmega328P

    // SG90 Servo & HC-SR04 Ultrasonic Sensor (front +y)
    const fy = 68 + 26 * e;
    items.push(makeBox("servo", 0, fy - 14, 10 + 6 * e, 14, 24, 24, "#2563eb", "SG90 Servo"));
    items.push(makeBox("ultrasonic", 0, fy + 4, 18 + 10 * e, 48, 5, 22, "#0369a1", "HC-SR04"));
    items.push(makeCylinder("ultrasonic", -13, fy + 10, 18 + 10 * e, 8, 12, "y", "#e2e8f0"));
    items.push(makeCylinder("ultrasonic", 13, fy + 10, 18 + 10 * e, 8, 12, "y", "#e2e8f0"));

    // 4x AA Battery Pack & Switch (rear -y)
    const ry = -56 - 24 * e;
    items.push(makeBox("power", 0, ry, 16 + 14 * e, 60, 34, 18, "#1e293b", "4× AA Battery"));
    items.push(makeBox("power", 0, ry - 6, 32 + 24 * e, 18, 14, 12, "#ef4444", "Power Switch"));

    return items;
  }

  function project(v) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const x1 = v[0] * cy - v[1] * sy;
    const y1 = v[0] * sy + v[1] * cy;
    const z1 = v[2];

    const y2 = y1 * cp + z1 * sp;
    const z2 = -y1 * sp + z1 * cp;

    const dist = 520;
    const scale = (dist / (dist - y2)) * 2.1 * zoom;
    return [
      canvas3d.width / 2 + x1 * scale,
      canvas3d.height / 2 - z2 * scale,
      y2
    ];
  }

  function drawScene() {
    exploded += (targetExploded - exploded) * 0.14;
    if (autoSpin && !dragging) yaw += 0.008;

    ctx.clearRect(0, 0, canvas3d.width, canvas3d.height);

    // Subtle floor grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
    ctx.lineWidth = 1;
    for (let g = -150; g <= 150; g += 30) {
      const p1 = project([g, -150, -45]);
      const p2 = project([g, 150, -45]);
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();

      const p3 = project([-150, g, -45]);
      const p4 = project([150, g, -45]);
      ctx.beginPath();
      ctx.moveTo(p3[0], p3[1]);
      ctx.lineTo(p4[0], p4[1]);
      ctx.stroke();
    }

    const items = buildScene(exploded);
    const polygons = [];
    const labels = [];

    items.forEach((item) => {
      const projVerts = item.verts.map(project);
      const dimmed = selectedPart !== "all" && item.part !== selectedPart;
      const alpha = dimmed ? 0.2 : 0.96;

      item.faces.forEach((f) => {
        const shade = f[f.length - 1];
        const pts = f.slice(0, f.length - 1).map((idx) => projVerts[idx]);
        const avgDepth = pts.reduce((acc, p) => acc + p[2], 0) / pts.length;
        polygons.push({
          pts,
          avgDepth,
          fill: shadeHex(item.color, shade),
          alpha,
          highlight: selectedPart === item.part
        });
      });

      if (item.label && (selectedPart === "all" || selectedPart === item.part)) {
        const c = project(item.center);
        labels.push({ text: item.label, x: c[0], y: c[1], depth: c[2] });
      }
    });

    polygons.sort((a, b) => a.avgDepth - b.avgDepth);

    polygons.forEach((poly) => {
      ctx.save();
      ctx.globalAlpha = poly.alpha;
      ctx.beginPath();
      ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
      for (let i = 1; i < poly.pts.length; i++) {
        ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = poly.fill;
      ctx.fill();
      ctx.lineWidth = poly.highlight ? 1.4 : 0.7;
      ctx.strokeStyle = poly.highlight ? "#38bdf8" : "rgba(15, 23, 42, 0.55)";
      ctx.stroke();
      ctx.restore();
    });

    // Component labels
    ctx.font = "600 11px Inter, Segoe UI, sans-serif";
    labels.forEach((lbl) => {
      const w = ctx.measureText(lbl.text).width + 14;
      const x = lbl.x - w / 2;
      const y = lbl.y - 24;
      ctx.fillStyle = "rgba(11, 17, 32, 0.82)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, w, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.fillText(lbl.text, lbl.x, y + 14);
    });

    requestAnimationFrame(drawScene);
  }

  canvas3d.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas3d.setPointerCapture(e.pointerId);
  });

  canvas3d.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw += dx * 0.01;
    pitch = Math.max(-0.3, Math.min(1.35, pitch + dy * 0.008));
  });

  canvas3d.addEventListener("pointerup", () => {
    dragging = false;
  });

  canvas3d.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom = Math.max(0.65, Math.min(1.65, zoom - e.deltaY * 0.001));
    },
    { passive: false }
  );

  const toggleExplodeBtn = document.getElementById("toggleExplode");
  const toggleSpinBtn = document.getElementById("toggleSpin");
  const resetViewBtn = document.getElementById("resetView3d");
  const partInfoEl = document.getElementById("partInfo");

  toggleExplodeBtn?.addEventListener("click", () => {
    targetExploded = targetExploded > 0.5 ? 0.0 : 1.0;
    const isExploded = targetExploded > 0.5;
    toggleExplodeBtn.classList.toggle("active", isExploded);
    toggleExplodeBtn.textContent = isExploded ? "Exploded View" : "Assembled View";
  });

  toggleSpinBtn?.addEventListener("click", () => {
    autoSpin = !autoSpin;
    toggleSpinBtn.textContent = `Auto-Rotate: ${autoSpin ? "On" : "Off"}`;
  });

  resetViewBtn?.addEventListener("click", () => {
    yaw = 0.65;
    pitch = 0.42;
    zoom = 1.0;
  });

  document.querySelectorAll(".part-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedPart = chip.dataset.part || "all";
      document.querySelectorAll(".part-chip").forEach((c) => c.classList.toggle("active", c === chip));
      if (partInfoEl && partDescriptions[selectedPart]) {
        partInfoEl.innerHTML = partDescriptions[selectedPart];
      }
    });
  });

  drawScene();
}

// Interactive Sense-Map-Plan-Move Cycle
const cycleSteps = [
  {
    title: "01. Sense",
    desc: "Read wall sensors, wheel encoders, and orientation to detect obstacles and measure position."
  },
  {
    title: "02. Map",
    desc: "Record known walls and open passages in the internal maze representation."
  },
  {
    title: "03. Plan",
    desc: "Choose a neighbouring cell toward the goal using the Flood Fill distance map."
  },
  {
    title: "04. Move",
    desc: "Drive forward or make a controlled turn via the L298N motor driver and geared DC motors."
  },
  {
    title: "05. Repeat",
    desc: "Continue the cycle until the goal cell is reached. Once mapped, run the known route faster."
  }
];

const cycleTabs = document.querySelectorAll(".cycle-tab");
const cycleTitle = document.getElementById("cycleTitle");
const cycleDesc = document.getElementById("cycleDesc");

cycleTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const idx = Number(tab.dataset.step);
    cycleTabs.forEach((t) => t.classList.toggle("active", t === tab));
    if (cycleTitle && cycleDesc && cycleSteps[idx]) {
      cycleTitle.textContent = cycleSteps[idx].title;
      cycleDesc.textContent = cycleSteps[idx].desc;
    }
  });
});

// Interactive 5x5 Flood Fill Grid (from presentation)
const gridValues = [
  [4, 3, 2, 1, 2],
  [3, 2, 1, 0, 1],
  [4, 3, 2, 1, 2],
  [5, 4, 3, 2, 3],
  [6, 5, 4, 3, 4]
];

const floodGrid = document.getElementById("floodGrid");
const floodStatus = document.getElementById("floodStatus");
const cellButtons = [];

function tracePath(startR, startC) {
  cellButtons.flat().forEach((btn) => btn.classList.remove("path"));

  let r = startR;
  let c = startC;
  const path = [[r, c]];
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];

  while (gridValues[r][c] > 0) {
    let best = null;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
        if (gridValues[nr][nc] < gridValues[r][c]) {
          best = [nr, nc];
          break;
        }
      }
    }
    if (!best) break;
    [r, c] = best;
    path.push([r, c]);
  }

  path.forEach(([pr, pc]) => {
    if (gridValues[pr][pc] !== 0) {
      cellButtons[pr][pc].classList.add("path");
    }
  });

  if (floodStatus) {
    const dist = gridValues[startR][startC];
    floodStatus.innerHTML =
      dist === 0
        ? "Cell <strong>(2, 4)</strong> is already the <strong>Goal (0)</strong>!"
        : `Selected cell value <strong>${dist}</strong> → <strong>${dist} steps</strong> to Goal (0) along highlighted path.`;
  }
}

if (floodGrid) {
  gridValues.forEach((row, r) => {
    cellButtons[r] = [];
    row.forEach((val, c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flood-cell" + (val === 0 ? " goal" : "");
      btn.textContent = String(val);
      btn.setAttribute("aria-label", `Row ${r + 1} Column ${c + 1}, distance ${val}`);
      btn.addEventListener("click", () => tracePath(r, c));
      floodGrid.appendChild(btn);
      cellButtons[r][c] = btn;
    });
  });
}

// Persistent Testing Checklist
const checklistInputs = Array.from(
  document.querySelectorAll('#testingChecklist input[type="checkbox"]')
);
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const resetChecklistBtn = document.getElementById("resetChecklist");

function syncChecklist() {
  const state = {};
  let done = 0;
  checklistInputs.forEach((cb) => {
    const key = cb.dataset.check;
    state[key] = cb.checked;
    if (cb.checked) done += 1;
  });
  localStorage.setItem("mm-checklist", JSON.stringify(state));

  const pct = checklistInputs.length ? Math.round((done / checklistInputs.length) * 100) : 0;
  if (progressFill) progressFill.style.width = `${pct}%`;
  if (progressText) progressText.textContent = `${done} / ${checklistInputs.length} completed`;
}

try {
  const savedChecks = JSON.parse(localStorage.getItem("mm-checklist") || "{}");
  checklistInputs.forEach((cb) => {
    if (savedChecks[cb.dataset.check]) cb.checked = true;
  });
} catch {
  // Ignore storage parse issues
}

checklistInputs.forEach((cb) => cb.addEventListener("change", syncChecklist));
resetChecklistBtn?.addEventListener("click", () => {
  checklistInputs.forEach((cb) => (cb.checked = false));
  syncChecklist();
});
syncChecklist();

// Image Lightbox
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

function closeLightbox() {
  lightbox?.classList.remove("open");
  lightbox?.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".zoomable-img").forEach((img) => {
  img.addEventListener("click", () => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    const figcap = img.closest("figure")?.querySelector("figcaption");
    if (lightboxCaption) {
      lightboxCaption.textContent = figcap ? figcap.textContent : img.alt;
    }
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
