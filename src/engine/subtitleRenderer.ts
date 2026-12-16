import type { Language, SceneItem } from "../types/studio";
import { CHARACTER_NAMES } from "../data/storyTemplates";

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.slice(0, 4);
}

export function drawSubtitleOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: SceneItem,
  sceneProgress: number,
  language: Language,
  isShorts: boolean,
) {
  const text = scene.dialogue.trim();
  if (!text) return;

  ctx.save();

  const speakerName =
    scene.speaker === "char1"
      ? CHARACTER_NAMES[scene.char1Preset][language]
      : scene.speaker === "char2" && scene.char2Enabled
        ? CHARACTER_NAMES[scene.char2Preset][language]
        : language === "marathi"
          ? "निवेदक"
          : language === "hindi"
            ? "सूत्रधार"
            : "Narrator";

  const speakerColor =
    scene.speaker === "char1"
      ? scene.char1Color
      : scene.speaker === "char2" && scene.char2Enabled
        ? scene.char2Color
        : "#F59E0B";

  const baseFontSize = isShorts ? Math.round(width * 0.042) : Math.round(height * 0.038);
  ctx.font = `700 ${baseFontSize}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxTextWidth = width * (isShorts ? 0.84 : 0.78);
  const lines = wrapTextLines(ctx, text, maxTextWidth);
  const lineHeight = baseFontSize * 1.38;
  const boxPaddingX = baseFontSize * 1.0;
  const boxPaddingY = baseFontSize * 0.65;
  const headerHeight = baseFontSize * 0.95;

  const boxWidth = Math.min(
    width * 0.92,
    Math.max(
      ...lines.map((l) => ctx.measureText(l).width),
      ctx.measureText(speakerName).width + 40,
    ) +
      boxPaddingX * 2,
  );
  const boxHeight = lines.length * lineHeight + boxPaddingY * 2 + headerHeight * 0.65;

  const boxX = (width - boxWidth) / 2;
  const bottomMargin = isShorts ? height * 0.09 : height * 0.055;
  const boxY = height - boxHeight - bottomMargin;

  // Background box
  ctx.fillStyle =
    scene.subtitleStyle === "bubble" ? "rgba(255, 255, 255, 0.95)" : "rgba(11, 14, 20, 0.84)";
  ctx.strokeStyle = scene.subtitleStyle === "bubble" ? speakerColor : "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = scene.subtitleStyle === "bubble" ? 4 : 2;

  const radius = 16;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxWidth, boxHeight, radius);
  ctx.fill();
  ctx.stroke();

  // Speaker label bar
  ctx.font = `700 ${Math.round(baseFontSize * 0.62)}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
  ctx.fillStyle = speakerColor;
  ctx.fillText(speakerName, width / 2, boxY + boxPaddingY * 0.75);

  // Dialogue text (with optional karaoke sweep)
  ctx.font = `700 ${baseFontSize}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
  const startTextY = boxY + boxPaddingY + headerHeight * 0.7 + lineHeight * 0.35;

  if (scene.subtitleStyle === "karaoke") {
    const totalChars = lines.join(" ").length;
    const revealedChars = Math.floor(totalChars * Math.min(1, sceneProgress * 1.15));
    let charCounter = 0;

    lines.forEach((line, idx) => {
      const y = startTextY + idx * lineHeight;
      ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
      ctx.fillText(line, width / 2, y);

      const lineChars = Math.max(0, Math.min(line.length, revealedChars - charCounter));
      if (lineChars > 0) {
        const fullW = ctx.measureText(line).width;
        const partial = line.slice(0, lineChars);
        const partialW = ctx.measureText(partial).width;
        ctx.save();
        ctx.beginPath();
        ctx.rect(width / 2 - fullW / 2 - 4, y - lineHeight / 2, partialW + 8, lineHeight);
        ctx.clip();
        ctx.fillStyle = "#FBBF24";
        ctx.fillText(line, width / 2, y);
        ctx.restore();
      }
      charCounter += line.length + 1;
    });
  } else {
    ctx.fillStyle = scene.subtitleStyle === "bubble" ? "#0F172A" : "#F8FAFC";
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startTextY + idx * lineHeight);
    });
  }

  // Subtle scene title banner top-left
  const titleFontSize = Math.round(baseFontSize * 0.65);
  ctx.font = `600 ${titleFontSize}px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif`;
  ctx.textAlign = "left";
  const titlePad = titleFontSize * 0.7;
  const titleW = Math.min(width * 0.75, ctx.measureText(scene.title).width + titlePad * 2);
  ctx.fillStyle = "rgba(11, 14, 20, 0.65)";
  ctx.beginPath();
  ctx.roundRect(width * 0.035, height * 0.035, titleW, titleFontSize * 1.9, 10);
  ctx.fill();
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(scene.title, width * 0.035 + titlePad, height * 0.035 + titleFontSize * 0.95);

  ctx.restore();
}
