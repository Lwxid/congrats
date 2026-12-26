/* ==========================================================================
   Congrats Lamees — Interactive Animations, Flower Garden & Bouquet Maker
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ------------------------------------------------------------------------
     Utility helpers
  ------------------------------------------------------------------------ */
  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  /* ------------------------------------------------------------------------
     Toast feedback
  ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast-msg");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. Ambient Drifting Petals Canvas
  ------------------------------------------------------------------------ */
  const petalCanvas = document.getElementById("petal-canvas");
  const petalCtx = petalCanvas ? petalCanvas.getContext("2d") : null;
  let petals = [];

  function resizeCanvas(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const PETAL_COLORS = [
    "rgba(246, 185, 202, 0.62)",
    "rgba(252, 214, 224, 0.65)",
    "rgba(240, 152, 178, 0.52)",
    "rgba(255, 246, 228, 0.72)",
    "rgba(195, 219, 197, 0.45)",
  ];

  function createPetal(fromTop = false) {
    return {
      x: rand(0, window.innerWidth),
      y: fromTop ? rand(-40, -10) : rand(0, window.innerHeight),
      size: rand(6, 13),
      speedY: rand(0.45, 1.15),
      speedX: rand(-0.35, 0.55),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.018, 0.018),
      swayAmp: rand(0.4, 1.1),
      swayOffset: rand(0, Math.PI * 2),
      color: pick(PETAL_COLORS),
      kind: Math.random() < 0.16 ? "heart" : "petal",
    };
  }

  function initPetals() {
    if (!petalCanvas || prefersReducedMotion) return;
    resizeCanvas(petalCanvas);
    const count = Math.min(28, Math.max(14, Math.floor(window.innerWidth / 52)));
    petals = Array.from({ length: count }, () => createPetal(false));
  }

  function drawHeart(ctx, size) {
    ctx.beginPath();
    const s = size * 0.6;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(s, -s * 0.4, s * 1.1, s * 0.9, 0, s * 1.45);
    ctx.bezierCurveTo(-s * 1.1, s * 0.9, -s, -s * 0.4, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  function animatePetals(time) {
    if (!petalCtx || prefersReducedMotion) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    petalCtx.clearRect(0, 0, w, h);

    for (const p of petals) {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(time * 0.001 + p.swayOffset) * p.swayAmp * 0.45;
      p.angle += p.spin;

      if (p.y > h + 24 || p.x > w + 40 || p.x < -40) {
        Object.assign(p, createPetal(true));
      }

      petalCtx.save();
      petalCtx.translate(p.x, p.y);
      petalCtx.rotate(p.angle);
      petalCtx.fillStyle = p.color;

      if (p.kind === "heart") {
        drawHeart(petalCtx, p.size * 0.85);
      } else {
        petalCtx.beginPath();
        petalCtx.ellipse(0, 0, p.size, p.size * 0.54, 0, 0, Math.PI * 2);
        petalCtx.fill();
      }
      petalCtx.restore();
    }

    requestAnimationFrame(animatePetals);
  }

  /* ------------------------------------------------------------------------
     2. Celebration Burst Canvas (Petals, Hearts, Gold Sparkles & Confetti)
  ------------------------------------------------------------------------ */
  const burstCanvas = document.getElementById("burst-canvas");
  const burstCtx = burstCanvas ? burstCanvas.getContext("2d") : null;
  let burstParticles = [];
  let burstRunning = false;

  const BURST_COLORS = [
    "#F2A6B8",
    "#E6789A",
    "#FCE1E9",
    "#F4C868",
    "#89AA8E",
    "#B7D2B9",
    "#FFFFFF",
  ];

  function spawnBurst(originX, originY, count = 48) {
    if (!burstCtx) return;
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(3, 10.5);
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(2.5, 6),
        size: rand(5, 11),
        color: pick(BURST_COLORS),
        rotation: rand(0, Math.PI * 2),
        vRot: rand(-0.2, 0.2),
        gravity: rand(0.14, 0.24),
        drag: 0.985,
        alpha: 1,
        life: rand(55, 95),
        age: 0,
        shape: pick(["petal", "heart", "confetti", "circle"]),
      });
    }
    if (!burstRunning) {
      burstRunning = true;
      requestAnimationFrame(animateBurst);
    }
  }

  function animateBurst() {
    if (!burstCtx) return;
    burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    burstParticles = burstParticles.filter((p) => p.age < p.life);
    for (const p of burstParticles) {
      p.age += 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.alpha = Math.max(0, 1 - Math.pow(p.age / p.life, 1.8));

      burstCtx.save();
      burstCtx.translate(p.x, p.y);
      burstCtx.rotate(p.rotation);
      burstCtx.globalAlpha = p.alpha;
      burstCtx.fillStyle = p.color;

      if (p.shape === "heart") {
        drawHeart(burstCtx, p.size * 0.85);
      } else if (p.shape === "petal") {
        burstCtx.beginPath();
        burstCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        burstCtx.fill();
      } else if (p.shape === "confetti") {
        burstCtx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        burstCtx.beginPath();
        burstCtx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        burstCtx.fill();
      }
      burstCtx.restore();
    }

    if (burstParticles.length > 0) {
      requestAnimationFrame(animateBurst);
    } else {
      burstRunning = false;
      burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function celebrateFromElement(el, count = 46, msg = null) {
    const rect = el ? el.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.35;
    spawnBurst(x, y, count);
    if (msg) showToast(msg);
  }

  window.addEventListener("resize", () => {
    resizeCanvas(petalCanvas);
    resizeCanvas(burstCanvas);
  });

  /* ------------------------------------------------------------------------
     3. Flower Head SVG Builder (shared by Garden & Bouquet Maker)
  ------------------------------------------------------------------------ */
  function buildFlowerHeadGroup(type, scale = 1) {
    const g = createSvgEl("g", { transform: `scale(${scale})` });

    if (type === "peony") {
      const outer = ["#F6C2CE", "#F2A6B8", "#EF99B0"];
      for (let i = 0; i < 7; i++) {
        const a = (i * 360) / 7;
        const rad = (a * Math.PI) / 180;
        g.appendChild(createSvgEl("circle", {
          cx: (Math.cos(rad) * 14).toFixed(1),
          cy: (Math.sin(rad) * 14).toFixed(1),
          r: "12.5",
          fill: outer[i % outer.length],
        }));
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * 360) / 5 + 18;
        const rad = (a * Math.PI) / 180;
        g.appendChild(createSvgEl("circle", {
          cx: (Math.cos(rad) * 7.5).toFixed(1),
          cy: (Math.sin(rad) * 7.5).toFixed(1),
          r: "9",
          fill: i % 2 === 0 ? "#FDE2E9" : "#F8C7D4",
        }));
      }
      g.appendChild(createSvgEl("circle", { cx: "0", cy: "0", r: "5.2", fill: "#F4CE6D" }));
    } else if (type === "rose") {
      g.appendChild(createSvgEl("circle", { cx: "0", cy: "0", r: "22", fill: "#DF6A8A" }));
      for (let i = 0; i < 6; i++) {
        const a = (i * 60 * Math.PI) / 180;
        g.appendChild(createSvgEl("ellipse", {
          cx: (Math.cos(a) * 9).toFixed(1),
          cy: (Math.sin(a) * 9).toFixed(1),
          rx: "12",
          ry: "9",
          transform: `rotate(${i * 60} ${(Math.cos(a) * 9).toFixed(1)} ${(Math.sin(a) * 9).toFixed(1)})`,
          fill: i % 2 === 0 ? "#EC84A0" : "#E57393",
        }));
      }
      g.appendChild(createSvgEl("path", {
        d: "M-8 -1 C-8 -8 4 -9 7 -2 C9 5 2 10 -4 6 C-7 4 -6 -2 -1 -3 C2 -3 3 0 1 2",
        fill: "none",
        stroke: "#FCE3EA",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
      }));
    } else if (type === "tulip") {
      g.appendChild(createSvgEl("path", {
        d: "M-17 4 C-18 -14 -8 -24 0 -16 C8 -24 18 -14 17 4 C16 17 8 22 0 22 C-8 22 -16 17 -17 4 Z",
        fill: "#F291AC",
      }));
      g.appendChild(createSvgEl("path", {
        d: "M-10 4 C-10 -12 -4 -22 0 -24 C4 -22 10 -12 10 4 C10 15 5 22 0 22 C-5 22 -10 15 -10 4 Z",
        fill: "#F8B9C9",
      }));
      g.appendChild(createSvgEl("path", {
        d: "M-5 -8 C-2 -14 2 -14 5 -8",
        fill: "none",
        stroke: "#FFF3F6",
        "stroke-width": "2",
        "stroke-linecap": "round",
        opacity: "0.75",
      }));
    } else if (type === "daisy") {
      for (let i = 0; i < 10; i++) {
        const a = i * 36;
        g.appendChild(createSvgEl("ellipse", {
          cx: "0",
          cy: "-14",
          rx: "5.8",
          ry: "12.5",
          fill: i % 2 === 0 ? "#FFFDF7" : "#FFF3E2",
          stroke: "rgba(217, 195, 165, 0.35)",
          "stroke-width": "0.8",
          transform: `rotate(${a})`,
        }));
      }
      g.appendChild(createSvgEl("circle", { cx: "0", cy: "0", r: "9", fill: "#F4C553" }));
      g.appendChild(createSvgEl("circle", { cx: "-2.5", cy: "-2.5", r: "2.2", fill: "#FFE496", opacity: "0.85" }));
    } else if (type === "sunflower") {
      for (let i = 0; i < 14; i++) {
        const a = i * (360 / 14);
        g.appendChild(createSvgEl("ellipse", {
          cx: "0",
          cy: "-17",
          rx: "4.6",
          ry: "12",
          fill: i % 2 === 0 ? "#F6C84F" : "#ECA92E",
          transform: `rotate(${a})`,
        }));
      }
      g.appendChild(createSvgEl("circle", { cx: "0", cy: "0", r: "11.5", fill: "#6D4625" }));
      g.appendChild(createSvgEl("circle", { cx: "0", cy: "0", r: "8.2", fill: "#82542D" }));
      g.appendChild(createSvgEl("circle", { cx: "-3", cy: "-3", r: "1.6", fill: "#F2C66D", opacity: "0.7" }));
      g.appendChild(createSvgEl("circle", { cx: "3", cy: "2", r: "1.4", fill: "#F2C66D", opacity: "0.65" }));
    } else if (type === "lavender") {
      const buds = [
        [0, -24, 5], [-5.5, -16, 4.8], [5.5, -16, 4.8],
        [-6, -7, 5], [6, -7, 5], [0, -10, 4.5],
        [-5, 3, 5], [5, 3, 5], [0, 10, 4.8],
      ];
      buds.forEach(([x, y, r], idx) => {
        g.appendChild(createSvgEl("ellipse", {
          cx: x,
          cy: y,
          rx: r,
          ry: r * 1.25,
          fill: idx % 2 === 0 ? "#A99BD6" : "#BFB4E3",
        }));
      });
    } else if (type === "babysbreath") {
      const dots = [
        [0, -15, 5], [-12, -8, 4.6], [12, -8, 4.6],
        [-8, 6, 4.5], [9, 5, 4.2], [0, -2, 5.2], [-17, 1, 3.6], [16, -1, 3.8],
      ];
      dots.forEach(([x, y, r]) => {
        g.appendChild(createSvgEl("circle", {
          cx: x,
          cy: y,
          r,
          fill: "#FFFFFF",
          stroke: "rgba(155, 181, 159, 0.35)",
          "stroke-width": "0.8",
        }));
        g.appendChild(createSvgEl("circle", {
          cx: x,
          cy: y,
          r: (r * 0.28).toFixed(1),
          fill: "#F4D075",
        }));
      });
    }

    return g;
  }

  /* ------------------------------------------------------------------------
     4. Interactive Tap-to-Bloom Flower Garden
  ------------------------------------------------------------------------ */
  const gardenStage = document.getElementById("garden-stage");
  const gardenLayer = document.getElementById("garden-flowers-layer");
  const gardenCountEl = document.getElementById("garden-count");
  const gardenMilestoneEl = document.getElementById("garden-milestone");
  const gardenPicker = document.getElementById("garden-picker");
  const gardenAutoBtn = document.getElementById("garden-auto-btn");
  const gardenUndoBtn = document.getElementById("garden-undo-btn");
  const gardenClearBtn = document.getElementById("garden-clear-btn");

  const GARDEN_FLOWERS = ["peony", "tulip", "daisy", "sunflower", "lavender"];
  let selectedGardenFlower = "mix";
  let plantedCount = 0;

  const MILESTONES = [
    { at: 1, text: "First bloom planted for Lamees! Keep tapping!" },
    { at: 5, text: "A sweet little bouquet is growing!" },
    { at: 10, text: "Queen of KSU deserves a whole greenhouse!" },
    { at: 16, text: "Best MIS Student energy in full bloom!" },
    { at: 24, text: "A literal paradise for an all A & A+ icon!" },
    { at: 35, text: "Okay you officially broke the cuteness meter!" },
  ];

  function updateGardenStatus() {
    if (gardenCountEl) gardenCountEl.textContent = String(plantedCount);
    if (!gardenMilestoneEl) return;
    if (plantedCount === 0) {
      gardenMilestoneEl.textContent = "Tap anywhere in the grass to plant one!";
      return;
    }
    let msg = MILESTONES[0].text;
    for (const m of MILESTONES) {
      if (plantedCount >= m.at) msg = m.text;
    }
    gardenMilestoneEl.textContent = msg;
  }

  function plantFlowerAt(pctX, pctY, forcedType = null, silent = false) {
    if (!gardenLayer) return;

    const type = forcedType || (selectedGardenFlower === "mix" ? pick(GARDEN_FLOWERS) : selectedGardenFlower);
    const stemHeight = Math.round(rand(76, 138));
    const curve = rand(-18, 18);
    const scale = rand(0.78, 1.16);
    const width = 96;
    const height = stemHeight + 62;
    const cx = width / 2;
    const topY = 44;

    const wrap = document.createElement("div");
    wrap.className = "planted-flower";
    wrap.style.left = `${pctX}%`;
    wrap.style.top = `${pctY}%`;
    wrap.style.zIndex = String(Math.round(pctY * 10));
    wrap.style.animationDelay = `${rand(-3, 0).toFixed(2)}s`;

    const svg = createSvgEl("svg", {
      width: String(width),
      height: String(height),
      viewBox: `0 0 ${width} ${height}`,
    });

    // Stem
    const stemPath = `M ${cx} ${height} Q ${cx + curve} ${(height + topY) / 2} ${cx} ${topY}`;
    svg.appendChild(createSvgEl("path", {
      d: stemPath,
      fill: "none",
      stroke: pick(["#608265", "#6E8F72", "#55755A"]),
      "stroke-width": "4.2",
      "stroke-linecap": "round",
      class: "stem-draw",
    }));

    // Left & right sage leaves
    const leafY = height - stemHeight * 0.44;
    svg.appendChild(createSvgEl("path", {
      d: `M ${cx - 1} ${leafY} C ${cx - 24} ${leafY - 8} ${cx - 28} ${leafY - 26} ${cx - 10} ${leafY - 28} C ${cx - 2} ${leafY - 20} ${cx} ${leafY - 8} ${cx - 1} ${leafY} Z`,
      fill: "#85A689",
      class: "leaf-pop",
    }));
    svg.appendChild(createSvgEl("path", {
      d: `M ${cx + 1} ${leafY + 8} C ${cx + 24} ${leafY} ${cx + 28} ${leafY - 18} ${cx + 12} ${leafY - 20} C ${cx + 4} ${leafY - 12} ${cx + 2} ${leafY} ${cx + 1} ${leafY + 8} Z`,
      fill: "#9BB89F",
      class: "leaf-pop",
    }));

    // Flower head
    const headHolder = createSvgEl("g", {
      transform: `translate(${cx}, ${topY})`,
    });
    const headAnim = createSvgEl("g", { class: "head-pop" });
    headAnim.appendChild(buildFlowerHeadGroup(type, scale));
    headHolder.appendChild(headAnim);
    svg.appendChild(headHolder);

    wrap.appendChild(svg);
    gardenLayer.appendChild(wrap);

    plantedCount += 1;
    updateGardenStatus();

    if (!silent && gardenStage) {
      const ripple = document.createElement("span");
      ripple.className = "tap-ripple";
      ripple.style.left = `${pctX}%`;
      ripple.style.top = `${pctY}%`;
      gardenStage.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);

      const rect = gardenStage.getBoundingClientRect();
      spawnBurst(
        rect.left + (pctX / 100) * rect.width,
        rect.top + (pctY / 100) * rect.height - 46,
        12
      );
    }
  }

  if (gardenPicker) {
    gardenPicker.addEventListener("click", (e) => {
      const btn = e.target.closest(".picker-chip");
      if (!btn) return;
      gardenPicker.querySelectorAll(".picker-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedGardenFlower = btn.dataset.flower || "mix";
    });
  }

  if (gardenStage) {
    gardenStage.addEventListener("click", (e) => {
      const rect = gardenStage.getBoundingClientRect();
      const pctX = Math.min(93, Math.max(7, ((e.clientX - rect.left) / rect.width) * 100));
      const pctY = Math.min(96, Math.max(54, ((e.clientY - rect.top) / rect.height) * 100));
      plantFlowerAt(pctX, pctY);
    });

    gardenStage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        plantFlowerAt(rand(12, 88), rand(58, 94));
      }
    });
  }

  function seedInitialGarden() {
    const starterSpots = [
      [14, 82, "peony"],
      [27, 74, "daisy"],
      [42, 86, "tulip"],
      [58, 76, "sunflower"],
      [74, 84, "lavender"],
      [87, 78, "peony"],
    ];
    starterSpots.forEach(([x, y, type], i) => {
      setTimeout(() => plantFlowerAt(x, y, type, true), i * 110);
    });
  }

  if (gardenAutoBtn) {
    gardenAutoBtn.addEventListener("click", () => {
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          plantFlowerAt(rand(8, 92), rand(58, 95), null, true);
        }, i * 75);
      }
      celebrateFromElement(gardenAutoBtn, 32, "Blooming a meadow just for you! 🌸");
    });
  }

  if (gardenUndoBtn) {
    gardenUndoBtn.addEventListener("click", () => {
      if (gardenLayer && gardenLayer.lastElementChild) {
        gardenLayer.lastElementChild.remove();
        plantedCount = Math.max(0, plantedCount - 1);
        updateGardenStatus();
      }
    });
  }

  if (gardenClearBtn) {
    gardenClearBtn.addEventListener("click", () => {
      if (gardenLayer) gardenLayer.innerHTML = "";
      plantedCount = 0;
      updateGardenStatus();
      showToast("Fresh soil ready for new blooms! 🌱");
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Custom Bouquet Maker + PNG Card Download
  ------------------------------------------------------------------------ */
  const bouquetSvg = document.getElementById("bouquet-svg");
  const stemCountEl = document.getElementById("bouquet-stem-count");
  const stemButtons = document.getElementById("stem-buttons");
  const bouquetRemoveBtn = document.getElementById("bouquet-remove-btn");
  const bouquetClearBtn = document.getElementById("bouquet-clear-btn");
  const bouquetSurpriseBtn = document.getElementById("bouquet-surprise-btn");
  const bouquetDownloadBtn = document.getElementById("bouquet-download-btn");
  const wrapSwatches = document.getElementById("wrap-swatches");
  const ribbonSwatches = document.getElementById("ribbon-swatches");
  const tagPresets = document.getElementById("tag-presets");
  const noteInput = document.getElementById("bouquet-note-input");

  const MAX_STEMS = 13;

  const WRAP_PALETTES = {
    sage: { back: "#8DA891", main: "#B8CEBA", flap: "#DCE9DD", stroke: "#69876E" },
    cream: { back: "#DFCEBA", main: "#F5E9D8", flap: "#FCF6EE", stroke: "#C2AA8F" },
    blush: { back: "#DE9EB0", main: "#F6CBD6", flap: "#FCE7ED", stroke: "#C97D95" },
    kraft: { back: "#BA9974", main: "#DFC3A2", flap: "#EFE0CC", stroke: "#9A7A58" },
  };

  const RIBBON_PALETTES = {
    pink: { main: "#E98BA5", dark: "#C95D7E", light: "#F6C0CF" },
    gold: { main: "#E4B554", dark: "#B78323", light: "#F9DF9F" },
    sage: { main: "#5C7B63", dark: "#3D5642", light: "#89AA8E" },
    ivory: { main: "#F7EFE2", dark: "#CAB9A2", light: "#FFFFFF" },
  };

  // Hand-arranged dome positions for a lush florist look
  const BOUQUET_SLOTS = [
    { x: 210, y: 122, r: 0, s: 1.05 },   // top center
    { x: 158, y: 138, r: -14, s: 0.98 },
    { x: 262, y: 138, r: 14, s: 0.98 },
    { x: 118, y: 176, r: -26, s: 0.94 },
    { x: 302, y: 176, r: 26, s: 0.94 },
    { x: 176, y: 184, r: -8, s: 1.08 },
    { x: 244, y: 184, r: 8, s: 1.08 },
    { x: 210, y: 218, r: 0, s: 1.12 },
    { x: 142, y: 222, r: -18, s: 0.98 },
    { x: 278, y: 222, r: 18, s: 0.98 },
    { x: 180, y: 152, r: -10, s: 0.92 },
    { x: 240, y: 152, r: 10, s: 0.92 },
    { x: 210, y: 168, r: 0, s: 1.0 },
  ];

  let bouquetState = {
    stems: ["peony", "sunflower", "tulip", "daisy", "peony", "lavender", "rose", "babysbreath", "tulip"],
    wrap: "sage",
    ribbon: "pink",
    note: "Queen of KSU & Best MIS Student!",
  };

  function wrapLines(text, maxChars = 22) {
    const words = (text || "Congrats, Lamees!").trim().split(/\s+/);
    const lines = [];
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length <= maxChars) {
        current = (current + " " + w).trim();
      } else {
        if (current) lines.push(current);
        current = w;
      }
      if (lines.length === 2) break;
    }
    if (current && lines.length < 2) lines.push(current);
    return lines;
  }

  function renderBouquet() {
    if (!bouquetSvg) return;
    bouquetSvg.innerHTML = "";

    const wrap = WRAP_PALETTES[bouquetState.wrap] || WRAP_PALETTES.sage;
    const rib = RIBBON_PALETTES[bouquetState.ribbon] || RIBBON_PALETTES.pink;

    // 1. Back wrapping paper fan
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M78 190 Q210 105 342 190 L262 380 L158 380 Z",
      fill: wrap.back,
      stroke: wrap.stroke,
      "stroke-width": "2",
      "stroke-linejoin": "round",
    }));
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M96 196 L152 146 L210 170 L268 146 L324 196 L256 368 L164 368 Z",
      fill: wrap.flap,
      opacity: "0.75",
    }));

    // 2. Lush sage eucalyptus filler leaves peeking out
    const leaves = [
      "M140 232 C98 190 78 138 118 116 C140 144 150 192 140 232 Z",
      "M280 232 C322 190 342 138 302 116 C280 144 270 192 280 232 Z",
      "M178 214 C146 154 146 96 184 82 C196 116 194 166 178 214 Z",
      "M242 214 C274 154 274 96 236 82 C224 116 226 166 242 214 Z",
      "M118 242 C72 224 58 188 86 166 C106 182 118 212 118 242 Z",
      "M302 242 C348 224 362 188 334 166 C314 182 302 212 302 242 Z",
    ];
    leaves.forEach((d, idx) => {
      bouquetSvg.appendChild(createSvgEl("path", {
        d,
        fill: idx % 2 === 0 ? "#7EA183" : "#9AB89E",
      }));
    });

    // 3. Stems gathered into the wrap
    bouquetState.stems.forEach((_, idx) => {
      const slot = BOUQUET_SLOTS[idx % BOUQUET_SLOTS.length];
      bouquetSvg.appendChild(createSvgEl("path", {
        d: `M${slot.x} ${slot.y + 18} Q210 278 210 416`,
        fill: "none",
        stroke: idx % 2 === 0 ? "#5C7E62" : "#6D9073",
        "stroke-width": "5",
        "stroke-linecap": "round",
      }));
    });

    // 4. Flower heads
    if (bouquetState.stems.length === 0) {
      const emptyTxt = createSvgEl("text", {
        x: "210",
        y: "208",
        "text-anchor": "middle",
        fill: "#6F7F72",
        "font-family": "Fraunces, Georgia, serif",
        "font-size": "18",
        "font-style": "italic",
      });
      emptyTxt.textContent = "Pick blooms on the right!";
      bouquetSvg.appendChild(emptyTxt);
    } else {
      bouquetState.stems.forEach((type, idx) => {
        const slot = BOUQUET_SLOTS[idx % BOUQUET_SLOTS.length];
        const holder = createSvgEl("g", {
          transform: `translate(${slot.x}, ${slot.y}) rotate(${slot.r})`,
        });
        const anim = createSvgEl("g", { class: "bq-bloom" });
        anim.appendChild(buildFlowerHeadGroup(type, slot.s));
        holder.appendChild(anim);
        bouquetSvg.appendChild(holder);
      });
    }

    // 5. Front folded wrapping paper cone
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M110 248 Q210 296 310 248 L244 432 Q210 442 176 432 Z",
      fill: wrap.main,
      stroke: wrap.stroke,
      "stroke-width": "2.2",
      "stroke-linejoin": "round",
    }));
    // Overlapping crisp paper fold
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M116 254 Q178 294 218 338 L178 430 L176 432 Z",
      fill: wrap.flap,
      opacity: "0.7",
    }));
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M304 254 Q242 294 202 338 L242 430 L244 432 Z",
      fill: wrap.flap,
      opacity: "0.55",
    }));

    // 6. Silk Ribbon & Bow
    bouquetSvg.appendChild(createSvgEl("rect", {
      x: "178",
      y: "334",
      width: "64",
      height: "17",
      rx: "8",
      fill: rib.main,
      stroke: rib.dark,
      "stroke-width": "1.6",
    }));
    // Bow tails
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M204 348 L184 406 L197 398 L206 410 L212 350 Z",
      fill: rib.main,
      stroke: rib.dark,
      "stroke-width": "1.4",
      "stroke-linejoin": "round",
    }));
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M216 348 L236 406 L223 398 L214 410 L208 350 Z",
      fill: rib.dark,
      stroke: rib.dark,
      "stroke-width": "1.4",
      "stroke-linejoin": "round",
    }));
    // Bow loops
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M205 342 C176 312 152 332 162 354 C172 372 198 356 205 346 Z",
      fill: rib.light,
      stroke: rib.dark,
      "stroke-width": "1.6",
    }));
    bouquetSvg.appendChild(createSvgEl("path", {
      d: "M215 342 C244 312 268 332 258 354 C248 372 222 356 215 346 Z",
      fill: rib.light,
      stroke: rib.dark,
      "stroke-width": "1.6",
    }));
    // Knot
    bouquetSvg.appendChild(createSvgEl("circle", {
      cx: "210",
      cy: "342",
      r: "9",
      fill: rib.main,
      stroke: rib.dark,
      "stroke-width": "1.6",
    }));

    // 7. Cute swinging gift tag
    const tagGroup = createSvgEl("g", { transform: "translate(248, 356) rotate(8)" });
    tagGroup.appendChild(createSvgEl("line", {
      x1: "-28",
      y1: "-10",
      x2: "10",
      y2: "8",
      stroke: "#B79B74",
      "stroke-width": "1.8",
    }));
    tagGroup.appendChild(createSvgEl("rect", {
      x: "0",
      y: "4",
      width: "136",
      height: "58",
      rx: "12",
      fill: "#FFFDF9",
      stroke: "#DFCEBA",
      "stroke-width": "1.8",
    }));
    tagGroup.appendChild(createSvgEl("circle", {
      cx: "12",
      cy: "16",
      r: "3.2",
      fill: "#F2A6B8",
    }));
    const toLabel = createSvgEl("text", {
      x: "22",
      y: "20",
      fill: "#C85679",
      "font-family": "Plus Jakarta Sans, sans-serif",
      "font-size": "9.5",
      "font-weight": "800",
      "letter-spacing": "0.06em",
    });
    toLabel.textContent = "FOR LAMEES";
    tagGroup.appendChild(toLabel);

    const lines = wrapLines(bouquetState.note, 22);
    lines.forEach((line, idx) => {
      const t = createSvgEl("text", {
        x: "68",
        y: String(38 + idx * 14),
        "text-anchor": "middle",
        fill: "#3C5441",
        "font-family": "Fraunces, Georgia, serif",
        "font-size": "10.5",
        "font-style": "italic",
      });
      t.textContent = line;
      tagGroup.appendChild(t);
    });
    bouquetSvg.appendChild(tagGroup);

    if (stemCountEl) {
      stemCountEl.textContent = String(bouquetState.stems.length);
    }
  }

  if (stemButtons) {
    stemButtons.addEventListener("click", (e) => {
      const btn = e.target.closest(".stem-btn");
      if (!btn) return;
      if (bouquetState.stems.length >= MAX_STEMS) {
        showToast("That bouquet is gloriously full! (13 / 13 stems) 💐");
        return;
      }
      bouquetState.stems.push(btn.dataset.addStem);
      renderBouquet();
      celebrateFromElement(btn, 14);
    });
  }

  if (bouquetRemoveBtn) {
    bouquetRemoveBtn.addEventListener("click", () => {
      if (bouquetState.stems.length === 0) return;
      bouquetState.stems.pop();
      renderBouquet();
    });
  }

  if (bouquetClearBtn) {
    bouquetClearBtn.addEventListener("click", () => {
      bouquetState.stems = [];
      renderBouquet();
    });
  }

  if (bouquetSurpriseBtn) {
    bouquetSurpriseBtn.addEventListener("click", () => {
      const pool = ["peony", "tulip", "rose", "daisy", "sunflower", "lavender", "babysbreath"];
      const count = Math.floor(rand(8, 12));
      bouquetState.stems = Array.from({ length: count }, () => pick(pool));
      bouquetState.wrap = pick(Object.keys(WRAP_PALETTES));
      bouquetState.ribbon = pick(Object.keys(RIBBON_PALETTES));

      if (wrapSwatches) {
        wrapSwatches.querySelectorAll(".swatch-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.wrap === bouquetState.wrap);
        });
      }
      if (ribbonSwatches) {
        ribbonSwatches.querySelectorAll(".swatch-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.ribbon === bouquetState.ribbon);
        });
      }
      renderBouquet();
      celebrateFromElement(bouquetSurpriseBtn, 32, "Freshly arranged for the Queen of KSU! 🎀");
    });
  }

  if (wrapSwatches) {
    wrapSwatches.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch-btn");
      if (!btn) return;
      wrapSwatches.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      bouquetState.wrap = btn.dataset.wrap;
      renderBouquet();
    });
  }

  if (ribbonSwatches) {
    ribbonSwatches.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch-btn");
      if (!btn) return;
      ribbonSwatches.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      bouquetState.ribbon = btn.dataset.ribbon;
      renderBouquet();
    });
  }

  if (tagPresets && noteInput) {
    tagPresets.addEventListener("click", (e) => {
      const btn = e.target.closest(".tag-preset");
      if (!btn) return;
      tagPresets.querySelectorAll(".tag-preset").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      noteInput.value = btn.dataset.note;
      bouquetState.note = btn.dataset.note;
      renderBouquet();
    });

    noteInput.addEventListener("input", () => {
      bouquetState.note = noteInput.value || "Congrats, Lamees!";
      tagPresets.querySelectorAll(".tag-preset").forEach((b) => b.classList.remove("active"));
      renderBouquet();
    });
  }

  // Export bouquet as a cute keepsake PNG card (iOS Safari safe)
  function traceRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  if (bouquetDownloadBtn) {
    bouquetDownloadBtn.addEventListener("click", () => {
      if (!bouquetSvg) return;
      const serializer = new XMLSerializer();
      const svgClone = bouquetSvg.cloneNode(true);
      svgClone.setAttribute("xmlns", SVG_NS);
      svgClone.setAttribute("width", "420");
      svgClone.setAttribute("height", "480");
      const svgStr = serializer.serializeToString(svgClone);
      const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 960;
        canvas.height = 1200;
        const ctx = canvas.getContext("2d");

        // Warm cream card background
        const bg = ctx.createLinearGradient(0, 0, 960, 1200);
        bg.addColorStop(0, "#FFF9F2");
        bg.addColorStop(0.55, "#F9EEF0");
        bg.addColorStop(1, "#E7F0E7");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 960, 1200);

        // Soft inner frame
        ctx.strokeStyle = "rgba(110, 139, 116, 0.35)";
        ctx.lineWidth = 4;
        traceRoundedRect(ctx, 42, 42, 876, 1116, 40);
        ctx.stroke();

        // Top heading
        ctx.textAlign = "center";
        ctx.fillStyle = "#C85679";
        ctx.font = "bold 24px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("ALL A & A+  •  QUEEN OF KSU", 480, 128);

        ctx.fillStyle = "#2B362E";
        ctx.font = "bold 62px Georgia, serif";
        ctx.fillText("Congrats, Lamees!", 480, 206);

        // Bouquet illustration
        ctx.drawImage(img, 145, 250, 670, 765);

        // Footer caption
        ctx.fillStyle = "#4F6D55";
        ctx.font = "italic 30px Georgia, serif";
        ctx.fillText("Best MIS Student  •  So proud of you!", 480, 1086);

        URL.revokeObjectURL(url);

        const link = document.createElement("a");
        link.download = "congrats-lamees-bouquet.png";
        link.href = canvas.toDataURL("image/png");
        link.click();

        celebrateFromElement(bouquetDownloadBtn, 44, "Keepsake bouquet card saved! 💌");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showToast("Couldn't save image in this browser — try a screenshot! 💗");
      };
      img.src = url;
    });
  }

  /* ------------------------------------------------------------------------
     6. Cheering Interactions, Award Cards & Rotating Hug Notes
  ------------------------------------------------------------------------ */
  const CHEER_NOTES = [
    "“Time to nap like royalty, Queen of KSU!”",
    "“MIS professors are literally taking notes from you.”",
    "“All A and A+?? Main character energy unlocked.”",
    "“No more flashcards, only flowers & iced coffee now.”",
    "“So proud of how hard you worked, Lamees!”",
    "“Smartest, sweetest, cutest icon on campus.”",
    "“You didn’t just pass finals — you ruled them!”",
  ];

  const cheerBubble = document.getElementById("cheer-bubble");
  const hugBtn = document.getElementById("hug-btn");
  const hugCountEl = document.getElementById("hug-count");
  let cheerIdx = 0;
  let hugCount = 1;

  if (hugBtn) {
    hugBtn.addEventListener("click", () => {
      hugCount += 1;
      cheerIdx = (cheerIdx + 1) % CHEER_NOTES.length;
      if (hugCountEl) hugCountEl.textContent = String(hugCount);
      if (cheerBubble) {
        cheerBubble.textContent = CHEER_NOTES[cheerIdx];
        cheerBubble.classList.remove("pop");
        void cheerBubble.offsetWidth;
        cheerBubble.classList.add("pop");
      }
      celebrateFromElement(hugBtn, 48, "Sending a giant flower hug! 💗");
    });
  }

  document.querySelectorAll("[data-cheer]").forEach((el) => {
    el.addEventListener("click", () => {
      celebrateFromElement(el, 32, el.getAttribute("data-cheer"));
    });
  });

  const navCelebrateBtn = document.getElementById("nav-celebrate-btn");
  const heroBurstBtn = document.getElementById("hero-burst-btn");

  if (navCelebrateBtn) {
    navCelebrateBtn.addEventListener("click", () => {
      celebrateFromElement(navCelebrateBtn, 58, "Yay Lamees!! Queen of KSU!! 🎉👑");
    });
  }

  if (heroBurstBtn) {
    heroBurstBtn.addEventListener("click", () => {
      spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.35, 36);
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.25, 44);
      spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.35, 36);
      showToast("Flower shower for the Best MIS Student! 🌸💗");
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Nav Active Highlight
  ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const sections = ["crown", "garden", "bouquet", "cheers"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach((s) => navObserver.observe(s));

  /* ------------------------------------------------------------------------
     8. Initialize everything!
  ------------------------------------------------------------------------ */
  resizeCanvas(burstCanvas);
  initPetals();
  if (!prefersReducedMotion) {
    requestAnimationFrame(animatePetals);
  }
  renderBouquet();
  seedInitialGarden();

  // Welcome little confetti puff right as the surprise loads
  if (!prefersReducedMotion) {
    setTimeout(() => {
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.32, 34);
    }, 520);
  }
})();
