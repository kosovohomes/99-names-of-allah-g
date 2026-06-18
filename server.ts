import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse json body
  app.use(express.json());

  // CORS headers for API requests
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      return res.status(200).end();
    }
    next();
  });

  // Health-check endpoint
  app.get("/api/tts", (req, res) => {
    const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";
    return res.status(200).json({
      status: "ok",
      service: "ElevenLabs TTS Proxy",
      hasApiKey: !!ELEVENLABS_API_KEY.trim(),
    });
  });

  // POST endpoint to handle the TTS request via ElevenLabs API
  app.post("/api/tts", async (req, res) => {
    const { text } = req.body || {};

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Missing 'text' field" });
    }

    const API_KEY = process.env.ELEVENLABS_API_KEY?.trim() || "";
    if (!API_KEY) {
      return res.status(400).json({
        error: "Configuration Error",
        hint: "ElevenLabs API Key is not configured on the server. Falling back to the browser's built-in voice synthesizer.",
      });
    }

    const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // Rachel default
    const MODEL_ID = "eleven_multilingual_v2";

    try {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/stream`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "xi-api-key": API_KEY,
            "Accept": "audio/mpeg",
          },
          body: JSON.stringify({
            text: text.trim(),
            model_id: MODEL_ID,
            voice_settings: {
              stability: 0.35,
              similarity_boost: 0.9,
              style: 0.2,
              use_speaker_boost: true,
            },
            optimization: {
              text_normalization: "auto",
            },
          }),
        }
      );

      if (!response.ok) {
        let errorDetail = "";
        try {
          const errData = await response.json();
          errorDetail = errData?.detail?.message || errData?.message || JSON.stringify(errData);
        } catch (_) {
          errorDetail = `HTTP STATUS ${response.status}`;
        }
        console.error("ElevenLabs error:", response.status, errorDetail);
        return res.status(502).json({
          error: "ElevenLabs API Error",
          status: response.status,
          detail: errorDetail,
        });
      }

      const audioBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(audioBuffer);

      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", buffer.length);
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.status(200).send(buffer);
    } catch (err: any) {
      console.error("Proxy error:", err.message);
      return res.status(500).json({
        error: "Proxy Error",
        detail: err.message,
      });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from the build output
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
