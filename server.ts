import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "2mb" }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/generate-story", async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error:
        "GEMINI_API_KEY is not configured in Secrets. Use the free built-in Story Templates or set GEMINI_API_KEY in Settings > Secrets.",
    });
    return;
  }

  const {
    topic,
    language = "marathi",
    genre = "funny",
    targetDurationSec = 60,
    mode = "2d_stickman",
  } = req.body ?? {};

  if (!topic || typeof topic !== "string" || !topic.trim()) {
    res.status(400).json({ error: "Please enter a topic or story idea." });
    return;
  }

  const clampedDuration = Math.max(20, Math.min(300, Number(targetDurationSec) || 60));
  const sceneCount = Math.max(4, Math.min(20, Math.round(clampedDuration / 14)));
  const avgSec = Math.max(6, Math.round(clampedDuration / sceneCount));

  const languageLabel =
    language === "marathi"
      ? "Marathi (Devanagari script, natural conversational Marathi)"
      : language === "hindi"
        ? "Hindi (Devanagari script, natural conversational Hindi)"
        : "English (simple, engaging YouTube narration/dialogue)";

  const genreHint =
    genre === "funny"
      ? "Slapstick comedy with hilarious punchlines, misunderstandings, and exaggerated reactions."
      : genre === "history"
        ? "Inspiring historical episode with clear storytelling, dramatic tension, and heroic values."
        : genre === "children"
          ? "Warm, colorful children's moral story with playful characters and easy words."
          : genre === "song"
            ? "Catchy rhythmic rhyming song / poem verses suitable for singing and dancing."
            : "Engaging narrative story with clear beginning, twist, and satisfying ending.";

  const systemInstruction = `You are a YouTube cartoon scriptwriter and animation director creating a ${mode === "3d_cartoon" ? "3D cartoon" : "2D stickman cartoon"} storyboard.
Write ALL titles and dialogues strictly in ${languageLabel}.
Genre style: ${genreHint}
Create exactly ${sceneCount} scenes totaling roughly ${clampedDuration} seconds (~${avgSec}s per scene).
Keep each scene's dialogue concise (1 to 3 expressive sentences) so it fits cleanly in cartoon speech subtitles and voiceover.`;

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Create a complete ${sceneCount}-scene cartoon storyboard about: "${topic.trim()}".`,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: "low",
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            projectTitle: { type: "string" },
            musicMood: {
              type: "string",
              enum: ["comedy_bounce", "kids_playful", "epic_history", "story_warm", "song_beat"],
            },
            scenes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  dialogue: { type: "string" },
                  speaker: { type: "string", enum: ["char1", "char2", "narrator"] },
                  durationSec: { type: "integer" },
                  environment: {
                    type: "string",
                    enum: [
                      "bathroom_horror",
                      "rainy_neon_street",
                      "ice_age_cave",
                      "western_plains",
                      "village",
                      "palace_fort",
                      "comedy_stage",
                      "kids_park",
                      "concert_stage",
                      "school_room",
                      "forest",
                      "space",
                    ],
                  },
                  char1Preset: {
                    type: "string",
                    enum: [
                      "classic_sketch",
                      "hoodie_cap",
                      "suit_hero",
                      "raincoat",
                      "caveman",
                      "police",
                      "cowboy",
                      "chotu",
                      "golu",
                      "raja",
                      "pari",
                      "rockstar",
                      "guruji",
                    ],
                  },
                  char1Action: {
                    type: "string",
                    enum: [
                      "idle",
                      "talk",
                      "walk",
                      "run",
                      "jump",
                      "dance",
                      "wave",
                      "laugh",
                      "hero",
                      "fall_funny",
                      "think",
                      "shower",
                      "lean_cool",
                      "lift_weight",
                      "juggle",
                    ],
                  },
                  char1Expression: {
                    type: "string",
                    enum: ["happy", "shocked", "confused", "angry", "scared", "tired", "smug", "laugh"],
                  },
                  char1Prop: {
                    type: "string",
                    enum: [
                      "none",
                      "umbrella",
                      "barbell",
                      "chicken_juggle",
                      "streetlamp",
                      "monster_peek",
                      "mic",
                      "crown",
                      "sword",
                      "glasses",
                      "balloon",
                      "book",
                      "guitar",
                    ],
                  },
                  char2Enabled: { type: "boolean" },
                  char2Preset: {
                    type: "string",
                    enum: [
                      "classic_sketch",
                      "hoodie_cap",
                      "suit_hero",
                      "raincoat",
                      "caveman",
                      "police",
                      "cowboy",
                      "chotu",
                      "golu",
                      "raja",
                      "pari",
                      "rockstar",
                      "guruji",
                    ],
                  },
                  char2Action: {
                    type: "string",
                    enum: [
                      "idle",
                      "talk",
                      "walk",
                      "run",
                      "jump",
                      "dance",
                      "wave",
                      "laugh",
                      "hero",
                      "fall_funny",
                      "think",
                      "shower",
                      "lean_cool",
                      "lift_weight",
                      "juggle",
                    ],
                  },
                  char2Expression: {
                    type: "string",
                    enum: ["happy", "shocked", "confused", "angry", "scared", "tired", "smug", "laugh"],
                  },
                  char2Prop: {
                    type: "string",
                    enum: [
                      "none",
                      "umbrella",
                      "barbell",
                      "chicken_juggle",
                      "streetlamp",
                      "monster_peek",
                      "mic",
                      "crown",
                      "sword",
                      "glasses",
                      "balloon",
                      "book",
                      "guitar",
                    ],
                  },
                  camera: {
                    type: "string",
                    enum: ["wide", "closeup_left", "closeup_right", "pan", "low_hero"],
                  },
                  sfx: {
                    type: "string",
                    enum: ["none", "boing", "pop", "chime", "drumroll", "horn", "sparkle"],
                  },
                },
                required: [
                  "title",
                  "dialogue",
                  "speaker",
                  "durationSec",
                  "environment",
                  "char1Preset",
                  "char1Action",
                  "char1Expression",
                  "char1Prop",
                  "char2Enabled",
                  "char2Preset",
                  "char2Action",
                  "char2Expression",
                  "char2Prop",
                  "camera",
                  "sfx",
                ],
              },
            },
          },
          required: ["projectTitle", "musicMood", "scenes"],
        },
      },
    });

    const raw = interaction.output_text?.trim() || "{}";
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate storyboard from Gemini API.";
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KathaToon Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
