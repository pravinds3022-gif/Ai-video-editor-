import type {
  CharacterAction,
  CharacterPreset,
  FacialExpression,
  Language,
  PropType,
  SceneEnvironment,
  SceneItem,
  StickmanArtStyle,
} from "../types/studio";
import { drawSubtitleOverlay } from "./subtitleRenderer";

function drawPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = "rgba(35, 38, 28, 0.045)";
  for (let i = 0; i < 160; i++) {
    const x = ((i * 193) % 997) * (w / 997);
    const y = ((i * 311) % 797) * (h / 797);
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.85);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(25, 28, 18, 0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawDoorwayMonster(
  ctx: CanvasRenderingContext2D,
  doorX: number,
  doorY: number,
  doorW: number,
  doorH: number,
  t: number,
) {
  ctx.save();
  // Bedroom doorway frame
  ctx.fillStyle = "#D4D2BD";
  ctx.fillRect(doorX, doorY, doorW, doorH);
  // Warm lamp glow inside bedroom
  const lampGrad = ctx.createRadialGradient(
    doorX + doorW * 0.72,
    doorY + doorH * 0.4,
    8,
    doorX + doorW * 0.72,
    doorY + doorH * 0.4,
    doorW * 0.75,
  );
  lampGrad.addColorStop(0, "rgba(254, 240, 138, 0.85)");
  lampGrad.addColorStop(1, "rgba(180, 180, 155, 0.1)");
  ctx.fillStyle = lampGrad;
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Bed + lamp silhouette
  ctx.fillStyle = "#9E9B84";
  ctx.fillRect(doorX + doorW * 0.22, doorY + doorH * 0.56, doorW * 0.58, doorH * 0.28);
  ctx.strokeStyle = "#333328";
  ctx.lineWidth = 3;
  ctx.strokeRect(doorX, doorY, doorW, doorH);

  // Creepy monster peeking from left edge of door!
  const peek = Math.sin(t * 2.2) * 8;
  const mx = doorX + doorW * 0.2 + peek;
  const my = doorY + doorH * 0.34;
  const r = doorW * 0.26;

  // Messy hair strands
  ctx.strokeStyle = "#111315";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {
    const ang = -Math.PI * 0.9 + (i / 11) * Math.PI * 0.85;
    ctx.beginPath();
    ctx.moveTo(mx + Math.cos(ang) * r * 0.7, my + Math.sin(ang) * r * 0.7);
    ctx.lineTo(mx + Math.cos(ang) * r * 1.45, my + Math.sin(ang) * r * 1.45 + Math.sin(t * 5 + i) * 3);
    ctx.stroke();
  }

  // Monster body & head
  ctx.fillStyle = "#18191C";
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.fill();

  // Clawed hand gripping doorframe
  ctx.strokeStyle = "#0B0C0E";
  ctx.lineWidth = 4;
  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.moveTo(doorX - 10, my + r * 0.8 + c * 10);
    ctx.lineTo(doorX + 12, my + r * 0.75 + c * 10);
    ctx.stroke();
  }

  // Glowing red eyes
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.arc(mx - r * 0.32, my - r * 0.08, r * 0.16, 0, Math.PI * 2);
  ctx.arc(mx + r * 0.32, my - r * 0.08, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Jagged monster teeth
  ctx.fillStyle = "#E5E7EB";
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(mx + k * r * 0.18 - 4, my + r * 0.42);
    ctx.lineTo(mx + k * r * 0.18, my + r * 0.62);
    ctx.lineTo(mx + k * r * 0.18 + 4, my + r * 0.42);
    ctx.fill();
  }
  ctx.restore();
}

function drawEnvironment(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  env: SceneEnvironment,
  artStyle: StickmanArtStyle,
  showMonsterDoor: boolean,
  t: number,
) {
  const horizon = h * 0.74;

  if (env === "bathroom_horror") {
    // Classic olive-tan sketchy wall & tiled floor
    ctx.fillStyle = "#A3A78E";
    ctx.fillRect(0, 0, w, h);

    // Wall corner line
    ctx.strokeStyle = "#3E4032";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.76, 0);
    ctx.lineTo(w * 0.76, horizon);
    ctx.lineTo(w, horizon + h * 0.06);
    ctx.moveTo(0, horizon);
    ctx.lineTo(w * 0.76, horizon);
    ctx.stroke();

    // Floor perspective tiles
    ctx.fillStyle = "#959981";
    ctx.fillRect(0, horizon, w, h - horizon);
    ctx.strokeStyle = "#484A3A";
    ctx.lineWidth = 1.8;
    for (let i = 1; i <= 5; i++) {
      const y = horizon + (h - horizon) * (i / 5);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (i / 6), horizon);
      ctx.lineTo(w * (i / 6) - w * 0.08, h);
      ctx.stroke();
    }

    // Showerhead pipe + animated water spray
    ctx.fillStyle = "#7D816C";
    ctx.strokeStyle = "#1E2018";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.14);
    ctx.quadraticCurveTo(w * 0.18, h * 0.12, w * 0.28, h * 0.22);
    ctx.lineTo(w * 0.23, h * 0.25);
    ctx.quadraticCurveTo(w * 0.16, h * 0.17, 0, h * 0.19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Showerhead nozzle
    ctx.beginPath();
    ctx.ellipse(w * 0.26, h * 0.25, w * 0.055, h * 0.018, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated water droplets
    ctx.strokeStyle = "rgba(30, 35, 25, 0.45)";
    ctx.lineWidth = 1.6;
    for (let d = 0; d < 18; d++) {
      const offset = ((t * 260 + d * 43) % (h * 0.55));
      const sx = w * 0.22 + (d % 6) * (w * 0.024) + offset * 0.18;
      const sy = h * 0.27 + offset;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 4, sy + 14);
      ctx.stroke();
    }

    if (showMonsterDoor) {
      drawDoorwayMonster(ctx, w * 0.61, h * 0.18, w * 0.28, h * 0.56, t);
    }

    drawPaperGrain(ctx, w, h);
    return;
  }

  if (env === "rainy_neon_street") {
    const grad = ctx.createLinearGradient(0, 0, 0, horizon);
    grad.addColorStop(0, "#0B132B");
    grad.addColorStop(1, "#1C2541");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizon);

    // Buildings silhouette
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, h * 0.1, w * 0.26, horizon - h * 0.1);
    ctx.fillRect(w * 0.72, h * 0.08, w * 0.28, horizon - h * 0.08);

    // Glowing Neon Signs ("NEON CAFE", "OPEN")
    ctx.save();
    ctx.strokeStyle = "#E879F9";
    ctx.lineWidth = 3;
    ctx.fillStyle = "rgba(168, 85, 247, 0.2)";
    ctx.fillRect(w * 0.04, h * 0.22, w * 0.18, h * 0.1);
    ctx.strokeRect(w * 0.04, h * 0.22, w * 0.18, h * 0.1);
    ctx.fillStyle = "#F0ABFC";
    ctx.font = `700 ${Math.round(h * 0.025)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("NEON CAFE", w * 0.13, h * 0.28);

    ctx.strokeStyle = "#38BDF8";
    ctx.fillStyle = "rgba(14, 165, 233, 0.2)";
    ctx.fillRect(w * 0.76, h * 0.26, w * 0.18, h * 0.09);
    ctx.strokeRect(w * 0.76, h * 0.26, w * 0.18, h * 0.09);
    ctx.fillStyle = "#7DD3FC";
    ctx.fillText("OPEN LATE", w * 0.85, h * 0.315);
    ctx.restore();

    // Wet cobblestone road + neon puddle reflections
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, horizon, w, h - horizon);
    ctx.fillStyle = "rgba(232, 121, 249, 0.22)";
    ctx.beginPath();
    ctx.ellipse(w * 0.2, h * 0.84, w * 0.11, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    ctx.beginPath();
    ctx.ellipse(w * 0.78, h * 0.87, w * 0.12, h * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rain streaks
    ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 40; r++) {
      const rx = ((r * 137 + t * 120) % w);
      const ry = ((r * 97 + t * 480) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 20);
      ctx.stroke();
    }
    return;
  }

  if (env === "ice_age_cave") {
    // Snow sky above (-40 deg)
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(0, 0, w, h * 0.22);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, h * 0.18, w, h * 0.04);

    // Underground earth
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(0, h * 0.22, w, h * 0.78);

    // Mammoth bone dome shelter
    ctx.fillStyle = "#EA580C";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.82, w * 0.38, h * 0.55, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FB923C";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.82, w * 0.32, h * 0.45, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Bone ribs outline
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.82, w * 0.37, h * 0.54, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Wooden ladder in middle
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.16);
    ctx.lineTo(w * 0.46, h * 0.72);
    ctx.moveTo(w * 0.54, h * 0.16);
    ctx.lineTo(w * 0.54, h * 0.72);
    for (let s = 0; s < 7; s++) {
      const ly = h * 0.22 + s * (h * 0.07);
      ctx.moveTo(w * 0.46, ly);
      ctx.lineTo(w * 0.54, ly);
    }
    ctx.stroke();

    // Campfire flicker
    const flicker = Math.sin(t * 14) * 6;
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.78);
    ctx.lineTo(w * 0.5, h * 0.67 + flicker);
    ctx.lineTo(w * 0.53, h * 0.78);
    ctx.closePath();
    ctx.fill();

    // -40 deg & +20 deg labels
    ctx.font = `800 ${Math.round(h * 0.055)}px sans-serif`;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 5;
    ctx.fillStyle = "#FDE047";
    ctx.strokeText("-40°", w * 0.12, h * 0.14);
    ctx.fillText("-40°", w * 0.12, h * 0.14);
    ctx.strokeText("+20°", w * 0.88, h * 0.44);
    ctx.fillText("+20°", w * 0.88, h * 0.44);
    return;
  }

  if (env === "western_plains") {
    const grad = ctx.createLinearGradient(0, 0, 0, horizon);
    grad.addColorStop(0, "#CBD5E1");
    grad.addColorStop(1, "#F1F5F9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, horizon, w, h - horizon);
    drawPaperGrain(ctx, w, h);
    return;
  }

  if (env === "space") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#050816");
    grad.addColorStop(1, "#2A254B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i++) {
      const sx = ((i * 197) % 100) * 0.01 * w;
      const sy = ((i * 113) % 68) * 0.01 * h;
      ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, horizon, w, h - horizon);
    return;
  }

  if (env === "comedy_stage" || env === "concert_stage") {
    const isConcert = env === "concert_stage";
    ctx.fillStyle = isConcert ? "#1B123A" : "#3B1120";
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = isConcert ? "#1E1B4B" : "#78350F";
    ctx.fillRect(0, horizon, w, h - horizon);
    const beamOffset = Math.sin(t * 2) * w * 0.07;
    ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
    ctx.beginPath();
    ctx.moveTo(w * 0.3, 0);
    ctx.lineTo(w * 0.12 + beamOffset, horizon);
    ctx.lineTo(w * 0.48 + beamOffset, horizon);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (env === "school_room") {
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#14532D";
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 8;
    ctx.fillRect(w * 0.24, h * 0.14, w * 0.52, h * 0.32);
    ctx.strokeRect(w * 0.24, h * 0.14, w * 0.52, h * 0.32);
    ctx.fillStyle = "#D97706";
    ctx.fillRect(0, horizon, w, h - horizon);
    return;
  }

  // Sketch paper override for comedy/story if sketch_paper selected!
  if (artStyle === "sketch_paper" && (env === "village" || env === "kids_park")) {
    ctx.fillStyle = "#A9AC95";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2E3024";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(w, horizon);
    ctx.stroke();
    drawPaperGrain(ctx, w, h);
    return;
  }

  // Vibrant Comic Ink Outdoor (Village, Fort, Park, Forest)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
  if (env === "palace_fort") {
    skyGrad.addColorStop(0, "#EA580C");
    skyGrad.addColorStop(1, "#FDE68A");
  } else {
    skyGrad.addColorStop(0, "#60A5FA");
    skyGrad.addColorStop(1, "#E0F2FE");
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizon);

  if (env === "palace_fort") {
    ctx.fillStyle = "#57534E";
    ctx.fillRect(w * 0.12, h * 0.42, w * 0.76, horizon - h * 0.42);
    for (let b = 0; b < 11; b++) {
      ctx.fillRect(w * 0.12 + b * (w * 0.07), h * 0.38, w * 0.04, h * 0.045);
    }
  } else {
    // Cartoon trees with bold ink outline
    const treeXs = env === "forest" ? [0.12, 0.28, 0.74, 0.88] : [0.14, 0.86];
    treeXs.forEach((tx) => {
      const x = w * tx;
      ctx.fillStyle = "#78350F";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3;
      ctx.fillRect(x - 11, horizon - 80, 22, 80);
      ctx.strokeRect(x - 11, horizon - 80, 22, 80);
      ctx.fillStyle = "#22C55E";
      ctx.beginPath();
      ctx.arc(x, horizon - 100, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  ctx.fillStyle = env === "palace_fort" ? "#78716C" : "#4ADE80";
  ctx.fillRect(0, horizon, w, h - horizon);
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(w, horizon);
  ctx.stroke();
}

function drawFacialExpression(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  headR: number,
  scale: number,
  facing: number,
  expr: FacialExpression,
  isSpeaking: boolean,
  artStyle: StickmanArtStyle,
  t: number,
) {
  const eyeOffX = facing * 3 * scale;
  const eyeY = headY - 4 * scale;
  const eyeR = (artStyle === "sketch_paper" ? 11.5 : 8.5) * scale;

  ctx.save();

  // Draw cartoon eyes (big white circles with expressive lids & pupils)
  const drawEyePair = (pupilScale: number, pupilOffY = 0, redSclera = false) => {
    [-1, 1].forEach((side) => {
      const ex = headX + side * 11 * scale + eyeOffX;
      ctx.fillStyle = redSclera ? "#FCA5A5" : "#FFFFFF";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR * 0.85, eyeR, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupils
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(ex + facing * 1.5 * scale, eyeY + pupilOffY, 3.8 * scale * pupilScale, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  if (expr === "laugh") {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3.2 * scale;
    [-1, 1].forEach((side) => {
      const ex = headX + side * 11 * scale + eyeOffX;
      ctx.beginPath();
      ctx.arc(ex, eyeY + 2 * scale, 6.5 * scale, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
  } else if (expr === "confused") {
    // Spiral dizzy eyes!
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.4 * scale;
    [-1, 1].forEach((side) => {
      const ex = headX + side * 11 * scale + eyeOffX;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR * 0.45, t * 8, t * 8 + Math.PI * 1.4);
      ctx.stroke();
    });
    // Floating ? thought bubble
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(headX + 34 * scale, headY - headR - 22 * scale, 15 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.font = `800 ${Math.round(18 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", headX + 34 * scale, headY - headR - 21 * scale);
  } else if (expr === "tired") {
    drawEyePair(0.9, 2 * scale, true);
    // Droopy half eyelids
    ctx.fillStyle = artStyle === "sketch_paper" ? "#B8BBA4" : "#FFF7ED";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5 * scale;
    [-1, 1].forEach((side) => {
      const ex = headX + side * 11 * scale + eyeOffX;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR * 0.88, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (expr === "shocked" || expr === "scared") {
    drawEyePair(0.55);
    // Raised shock eyebrows + shock lines
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8 * scale;
    ctx.beginPath();
    ctx.arc(headX - 11 * scale + eyeOffX, eyeY - eyeR - 3 * scale, 6 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(headX + 11 * scale + eyeOffX, eyeY - eyeR - 3 * scale, 6 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    if (expr === "scared") {
      // Sweat drop
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(headX - headR * 0.82, headY - 6 * scale, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expr === "angry") {
    drawEyePair(1.0);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3.5 * scale;
    ctx.beginPath();
    ctx.moveTo(headX - 18 * scale + eyeOffX, eyeY - eyeR - 2 * scale);
    ctx.lineTo(headX - 4 * scale + eyeOffX, eyeY - eyeR + 5 * scale);
    ctx.moveTo(headX + 18 * scale + eyeOffX, eyeY - eyeR - 2 * scale);
    ctx.lineTo(headX + 4 * scale + eyeOffX, eyeY - eyeR + 5 * scale);
    ctx.stroke();
  } else if (expr === "smug") {
    drawEyePair(1.0);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.moveTo(headX - 17 * scale + eyeOffX, eyeY - eyeR + 1 * scale);
    ctx.lineTo(headX - 4 * scale + eyeOffX, eyeY - eyeR - 5 * scale);
    ctx.moveTo(headX + 5 * scale + eyeOffX, eyeY - eyeR + 2 * scale);
    ctx.lineTo(headX + 18 * scale + eyeOffX, eyeY - eyeR + 2 * scale);
    ctx.stroke();
  } else {
    // Happy blinkable
    const isBlink = Math.sin(t * 1.8) > 0.96;
    if (isBlink) {
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3 * scale;
      [-1, 1].forEach((side) => {
        const ex = headX + side * 11 * scale + eyeOffX;
        ctx.beginPath();
        ctx.moveTo(ex - 6 * scale, eyeY);
        ctx.lineTo(ex + 6 * scale, eyeY);
        ctx.stroke();
      });
    } else {
      drawEyePair(1.0);
    }
  }

  // Cartoon bulb nose (like Ricoanimations / Hoodie kid!)
  if (artStyle === "sketch_paper") {
    ctx.fillStyle = "#B8BBA4";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.arc(headX + eyeOffX * 1.3, headY + 4 * scale, 5.2 * scale, -0.4, Math.PI + 0.4);
    ctx.fill();
    ctx.stroke();
  }

  // Mouth
  const mouthY = headY + 15 * scale;
  const mouthX = headX + eyeOffX;
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.8 * scale;

  if (expr === "shocked" || expr === "scared") {
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, 7 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === "angry") {
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + 8 * scale, 9 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expr === "smug") {
    ctx.beginPath();
    ctx.moveTo(mouthX - 8 * scale, mouthY);
    ctx.quadraticCurveTo(mouthX + 4 * scale, mouthY + 3 * scale, mouthX + 10 * scale, mouthY - 4 * scale);
    ctx.stroke();
  } else if (expr === "laugh" || (isSpeaking && Math.sin(t * 18) > 0)) {
    ctx.fillStyle = "#991B1B";
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - 4 * scale, 11 * scale, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - 3 * scale, 9 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

function drawProp(
  ctx: CanvasRenderingContext2D,
  prop: PropType,
  hx: number,
  hy: number,
  headX: number,
  headY: number,
  headR: number,
  groundY: number,
  scale: number,
  facing: number,
  t: number,
) {
  if (prop === "none" || prop === "monster_peek") return;
  ctx.save();

  if (prop === "umbrella") {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10 * scale);
    ctx.lineTo(hx, hy - 86 * scale);
    ctx.stroke();
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(hx, hy - 48 * scale, 64 * scale, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "barbell") {
    const by = hy - 14 * scale;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6 * scale;
    ctx.beginPath();
    ctx.moveTo(headX - 66 * scale, by);
    ctx.lineTo(headX + 66 * scale, by);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3 * scale;
    [-64, -52, 52, 64].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(headX + ox * scale, by, 7 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (prop === "chicken_juggle") {
    for (let i = 0; i < 3; i++) {
      const ang = t * 4.5 + i * ((Math.PI * 2) / 3);
      const cx = headX + Math.cos(ang) * 56 * scale;
      const cy = headY - 46 * scale + Math.sin(ang) * 38 * scale;
      ctx.fillStyle = "#FDE047";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13 * scale, 18 * scale, ang * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(cx, cy - 18 * scale, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop === "streetlamp") {
    const lx = headX - facing * 42 * scale;
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 9 * scale;
    ctx.beginPath();
    ctx.moveTo(lx, groundY);
    ctx.quadraticCurveTo(lx - 12 * scale, groundY - 120 * scale, lx + 18 * scale, groundY - 235 * scale);
    ctx.stroke();
    // Warm light cone
    const cone = ctx.createRadialGradient(lx + 24 * scale, groundY - 225 * scale, 6, lx + 24 * scale, groundY - 160 * scale, 120 * scale);
    cone.addColorStop(0, "rgba(254, 240, 138, 0.55)");
    cone.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(lx + 24 * scale, groundY - 180 * scale, 110 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "crown") {
    ctx.fillStyle = "#FBBF24";
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 2.5 * scale;
    const cw = headR * 1.4;
    const cy = headY - headR * 0.85;
    ctx.beginPath();
    ctx.moveTo(headX - cw / 2, cy);
    ctx.lineTo(headX - cw * 0.35, cy - headR * 0.65);
    ctx.lineTo(headX, cy - headR * 0.3);
    ctx.lineTo(headX + cw * 0.35, cy - headR * 0.65);
    ctx.lineTo(headX + cw / 2, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "glasses") {
    ctx.strokeStyle = "#0F172A";
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.lineWidth = 3 * scale;
    const eyeY = headY - headR * 0.1;
    ctx.fillRect(headX - headR * 0.58, eyeY - headR * 0.2, headR * 0.48, headR * 0.32);
    ctx.fillRect(headX + headR * 0.1, eyeY - headR * 0.2, headR * 0.48, headR * 0.32);
  } else if (prop === "mic") {
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + facing * 14 * scale, hy - 22 * scale);
    ctx.stroke();
    ctx.fillStyle = "#94A3B8";
    ctx.beginPath();
    ctx.arc(hx + facing * 16 * scale, hy - 26 * scale, 9 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "sword") {
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 6 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + facing * 34 * scale, hy - 48 * scale);
    ctx.stroke();
  } else if (prop === "balloon") {
    const bx = hx + facing * 12 * scale + Math.sin(t * 3) * 6 * scale;
    const by = hy - 78 * scale;
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(bx, by + 22 * scale);
    ctx.stroke();
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.ellipse(bx, by, 20 * scale, 25 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "book") {
    ctx.fillStyle = "#2563EB";
    ctx.fillRect(hx - 14 * scale, hy - 18 * scale, 28 * scale, 22 * scale);
  } else if (prop === "guitar") {
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(hx, hy + 4 * scale, 18 * scale, 13 * scale, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStickmanCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  preset: CharacterPreset,
  color: string,
  action: CharacterAction,
  expression: FacialExpression,
  prop: PropType,
  artStyle: StickmanArtStyle,
  facing: number,
  isSpeaking: boolean,
  t: number,
) {
  ctx.save();

  let bodyOffsetY = 0;
  let bodyOffsetX = 0;
  let torsoLean = 0;
  let leftLegAngle = 0.22;
  let rightLegAngle = -0.22;
  let leftArmAngle = 0.55;
  let rightArmAngle = -0.55;

  if (action === "walk") {
    const cycle = Math.sin(t * 6);
    bodyOffsetY = -Math.abs(cycle) * 8 * scale;
    leftLegAngle = cycle * 0.55;
    rightLegAngle = -cycle * 0.55;
    leftArmAngle = -cycle * 0.45 + 0.2;
    rightArmAngle = cycle * 0.45 - 0.2;
  } else if (action === "run") {
    const cycle = Math.sin(t * 11);
    bodyOffsetY = -Math.abs(cycle) * 14 * scale;
    torsoLean = facing * 0.22;
    leftLegAngle = cycle * 0.85;
    rightLegAngle = -cycle * 0.85;
    leftArmAngle = -cycle * 0.75;
    rightArmAngle = cycle * 0.75;
  } else if (action === "jump") {
    bodyOffsetY = -Math.abs(Math.sin(t * 4.5)) * 58 * scale;
    leftLegAngle = 0.45;
    rightLegAngle = -0.45;
    leftArmAngle = -2.3;
    rightArmAngle = 2.3;
  } else if (action === "dance") {
    const beat = Math.sin(t * 7);
    bodyOffsetY = -Math.abs(Math.cos(t * 7)) * 18 * scale;
    bodyOffsetX = beat * 12 * scale;
    torsoLean = beat * 0.14;
    leftArmAngle = -1.7 + beat * 0.7;
    rightArmAngle = 1.7 + beat * 0.7;
    leftLegAngle = 0.3 + beat * 0.25;
    rightLegAngle = -0.3 + beat * 0.25;
  } else if (action === "wave") {
    rightArmAngle = -2.4 + Math.sin(t * 9) * 0.45;
  } else if (action === "laugh") {
    bodyOffsetY = Math.abs(Math.sin(t * 12)) * 10 * scale;
    torsoLean = -facing * 0.18;
    leftArmAngle = -0.9;
    rightArmAngle = 0.9;
  } else if (action === "hero") {
    torsoLean = facing * 0.08;
    rightArmAngle = -2.1;
    leftArmAngle = 0.7;
  } else if (action === "fall_funny") {
    torsoLean = -facing * 1.15;
    bodyOffsetY = 48 * scale;
    leftArmAngle = -2.5;
    rightArmAngle = 2.4;
  } else if (action === "think") {
    rightArmAngle = -2.25;
  } else if (action === "shower") {
    bodyOffsetY = Math.sin(t * 4) * 3 * scale;
    leftArmAngle = -2.4 + Math.sin(t * 10) * 0.25;
    rightArmAngle = 2.4 - Math.sin(t * 10) * 0.25;
  } else if (action === "lean_cool") {
    torsoLean = -facing * 0.14;
    leftLegAngle = 0.12;
    rightLegAngle = -0.45;
    leftArmAngle = 0.45;
    rightArmAngle = -0.45;
  } else if (action === "lift_weight") {
    bodyOffsetY = Math.sin(t * 8) * 3 * scale;
    leftArmAngle = -2.75;
    rightArmAngle = 2.75;
    leftLegAngle = 0.32;
    rightLegAngle = -0.32;
  } else if (action === "juggle") {
    leftArmAngle = -1.6 + Math.sin(t * 8) * 0.3;
    rightArmAngle = 1.6 - Math.sin(t * 8) * 0.3;
    leftLegAngle = 0.34;
    rightLegAngle = -0.34;
  } else if (action === "talk") {
    rightArmAngle = -1.1 + Math.sin(t * 8) * 0.35;
  } else {
    bodyOffsetY = Math.sin(t * 2.5) * 3 * scale;
  }

  const cx = x + bodyOffsetX;
  const hipY = groundY - 78 * scale + bodyOffsetY;

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4 * scale, 34 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const torsoLen = 70 * scale;
  const shoulderX = cx + Math.sin(torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(torsoLean) * torsoLen;
  const headR = (preset === "classic_sketch" || preset === "hoodie_cap" ? 31 : 28) * scale;
  const headX = shoulderX + Math.sin(torsoLean) * (headR + 12 * scale);
  const headY = shoulderY - Math.cos(torsoLean) * (headR + 12 * scale);

  // Legs & cartoon dome shoes
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 7.5 * scale;
  ctx.lineCap = "round";
  const legLen = 74 * scale;
  const lFootX = cx + Math.sin(leftLegAngle) * legLen;
  const lFootY = hipY + Math.cos(leftLegAngle) * legLen;
  const rFootX = cx + Math.sin(rightLegAngle) * legLen;
  const rFootY = hipY + Math.cos(rightLegAngle) * legLen;

  ctx.beginPath();
  ctx.moveTo(cx, hipY);
  ctx.lineTo(lFootX, lFootY);
  ctx.moveTo(cx, hipY);
  ctx.lineTo(rFootX, rFootY);
  ctx.stroke();

  ctx.fillStyle = artStyle === "sketch_paper" ? "#B8BBA4" : "#0F172A";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 3.5 * scale;
  [lFootX, rFootX].forEach((fx, idx) => {
    const fy = idx === 0 ? lFootY : rFootY;
    ctx.beginPath();
    ctx.arc(fx + facing * 5 * scale, fy, 13 * scale, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Torso (slim tube for sketch_paper, hoodie/suit/raincoat for outfits!)
  if (preset === "classic_sketch") {
    ctx.fillStyle = "#B8BBA4";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.roundRect(cx - 11 * scale, shoulderY, 22 * scale, torsoLen, 10 * scale);
    ctx.fill();
    ctx.stroke();
  } else if (preset === "raincoat") {
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 16 * scale, shoulderY);
    ctx.lineTo(shoulderX + 16 * scale, shoulderY);
    ctx.lineTo(cx + 26 * scale, hipY + 18 * scale);
    ctx.lineTo(cx - 26 * scale, hipY + 18 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (preset === "suit_hero") {
    ctx.fillStyle = "#0F172A";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.roundRect(cx - 17 * scale, shoulderY, 34 * scale, torsoLen, 8 * scale);
    ctx.fill();
    // White shirt V + yellow tie
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(shoulderX - 7 * scale, shoulderY);
    ctx.lineTo(shoulderX + 7 * scale, shoulderY);
    ctx.lineTo(shoulderX, shoulderY + 24 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(shoulderX - 2.5 * scale, shoulderY + 8 * scale, 5 * scale, 28 * scale);
  } else {
    ctx.fillStyle = preset === "hoodie_cap" ? "#111827" : color;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.roundRect(cx - 18 * scale, shoulderY, 36 * scale, torsoLen, 10 * scale);
    ctx.fill();
    ctx.stroke();
    if (preset === "hoodie_cap") {
      // Hoodie drawstrings
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(shoulderX - 5 * scale, shoulderY + 8 * scale);
      ctx.lineTo(shoulderX - 5 * scale, shoulderY + 28 * scale);
      ctx.moveTo(shoulderX + 5 * scale, shoulderY + 8 * scale);
      ctx.lineTo(shoulderX + 5 * scale, shoulderY + 28 * scale);
      ctx.stroke();
    }
  }

  // Arms
  const armLen = 58 * scale;
  const lHandX = shoulderX + Math.sin(leftArmAngle) * armLen;
  const lHandY = shoulderY + Math.cos(leftArmAngle) * armLen;
  const rHandX = shoulderX + Math.sin(rightArmAngle) * armLen;
  const rHandY = shoulderY + Math.cos(rightArmAngle) * armLen;

  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 6.5 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 8 * scale);
  ctx.lineTo(lHandX, lHandY);
  ctx.moveTo(shoulderX, shoulderY + 8 * scale);
  ctx.lineTo(rHandX, rHandY);
  ctx.stroke();

  ctx.fillStyle = artStyle === "sketch_paper" ? "#0F172A" : "#FFF7ED";
  ctx.beginPath();
  ctx.arc(lHandX, lHandY, 6.5 * scale, 0, Math.PI * 2);
  ctx.arc(rHandX, rHandY, 6.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = artStyle === "sketch_paper" ? "#B8BBA4" : "#FFFFFF";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 4.5 * scale;
  ctx.beginPath();
  ctx.arc(headX, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Headgear / hair
  if (preset === "hoodie_cap") {
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(headX, headY - headR * 0.25, headR * 1.02, Math.PI, Math.PI * 2);
    ctx.fill();
    // Backwards cap brim
    ctx.beginPath();
    ctx.ellipse(headX - facing * headR * 0.9, headY - headR * 0.15, 18 * scale, 6 * scale, -facing * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === "caveman") {
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.arc(headX, headY - 2 * scale, headR * 1.32, Math.PI * 0.75, Math.PI * 2.25);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(headX, headY + 4 * scale, headR * 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === "police") {
    ctx.fillStyle = "#1E3A8A";
    ctx.beginPath();
    ctx.roundRect(headX - headR * 0.95, headY - headR * 1.1, headR * 1.9, headR * 0.55, 6 * scale);
    ctx.fill();
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(headX, headY - headR * 0.82, 5 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === "cowboy") {
    ctx.fillStyle = "#64748B";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.ellipse(headX, headY - headR * 0.65, headR * 1.45, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(headX - headR * 0.65, headY - headR * 1.25, headR * 1.3, headR * 0.6, 6 * scale);
    ctx.fill();
    ctx.stroke();
  } else if (preset === "suit_hero" || preset === "raincoat" || preset === "chotu") {
    ctx.fillStyle = preset === "raincoat" ? "#92400E" : "#0F172A";
    ctx.beginPath();
    ctx.arc(headX, headY - headR * 0.35, headR * 0.98, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  } else if (preset === "raja") {
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.ellipse(headX, headY - headR * 0.78, headR * 1.05, headR * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === "pari") {
    ctx.fillStyle = "#EC4899";
    ctx.beginPath();
    ctx.arc(headX - headR * 0.85, headY - headR * 0.65, 11 * scale, 0, Math.PI * 2);
    ctx.arc(headX + headR * 0.85, headY - headR * 0.65, 11 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shower shampoo foam bubbles on head!
  if (action === "shower") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6 * scale;
    [-16, -6, 6, 16, 0].forEach((bx, idx) => {
      const by = -headR - 2 * scale - (idx % 2) * 7 * scale;
      ctx.beginPath();
      ctx.arc(headX + bx * scale, headY + by, (9 + (idx % 3) * 2) * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Draw expression (happy, shocked, confused, angry, scared, tired, smug, laugh)
  drawFacialExpression(
    ctx,
    headX,
    headY,
    headR,
    scale,
    facing,
    expression,
    isSpeaking,
    artStyle,
    t,
  );

  // Motion swooshes for dance / laugh / lift_weight
  if (action === "dance") {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.arc(cx, groundY - 12 * scale, 48 * scale, 0.1, 1.4);
    ctx.stroke();
  }

  drawProp(ctx, prop, rHandX, rHandY, headX, headY, headR, groundY, scale, facing, t);

  ctx.restore();
}

export function renderStickmanFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: SceneItem,
  elapsedSceneSec: number,
  language: Language,
  isShorts: boolean,
  artStyle: StickmanArtStyle = "comic_ink",
) {
  ctx.clearRect(0, 0, width, height);

  const showMonsterDoor =
    scene.char1Prop === "monster_peek" || scene.char2Prop === "monster_peek";

  drawEnvironment(
    ctx,
    width,
    height,
    scene.environment,
    artStyle,
    showMonsterDoor,
    elapsedSceneSec,
  );

  const groundY = height * 0.78;
  const scale = isShorts ? width / 560 : height / 520;
  const sceneProgress = Math.min(1, elapsedSceneSec / Math.max(1, scene.durationSec));

  ctx.save();
  if (scene.camera === "closeup_left") {
    ctx.translate(width * 0.12, height * 0.04);
    ctx.scale(1.18, 1.18);
  } else if (scene.camera === "closeup_right") {
    ctx.translate(-width * 0.24, height * 0.04);
    ctx.scale(1.18, 1.18);
  } else if (scene.camera === "pan") {
    const panX = Math.sin(sceneProgress * Math.PI) * width * 0.03;
    ctx.translate(panX, 0);
  }

  const char1X = scene.char2Enabled ? width * 0.34 : width * 0.5;
  const char2X = width * 0.66;

  drawStickmanCharacter(
    ctx,
    char1X,
    groundY,
    scale,
    scene.char1Preset,
    scene.char1Color,
    scene.char1Action,
    scene.char1Expression,
    scene.char1Prop,
    artStyle,
    1,
    scene.speaker === "char1" || scene.speaker === "narrator",
    elapsedSceneSec,
  );

  if (scene.char2Enabled) {
    drawStickmanCharacter(
      ctx,
      char2X,
      groundY,
      scale,
      scene.char2Preset,
      scene.char2Color,
      scene.char2Action,
      scene.char2Expression,
      scene.char2Prop,
      artStyle,
      -1,
      scene.speaker === "char2",
      elapsedSceneSec + 0.8,
    );
  }

  ctx.restore();

  drawSubtitleOverlay(ctx, width, height, scene, sceneProgress, language, isShorts);
}
