import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with named parameter and correct telemetry Headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Guard API requests to check that Gemini Key exists
const checkApiKey = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    return res.status(500).json({
      error: "Gemini API key is not configured in settings. Please provide GEMINI_API_KEY in Secrets."
    });
  }
  next();
};

// Initialize Supabase client (server-side). Provide either SERVICE ROLE key or anon key.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Simple middleware to ensure Supabase is configured for DB endpoints
const checkSupabase = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!supabase) {
    return res.status(500).json({ error: "Supabase not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY in env." });
  }
  next();
};

/**
 * Logs API
 * GET /api/logs -> returns study logs from Supabase table `study_logs`
 * POST /api/logs -> upserts a study log into `study_logs`
 */
app.get("/api/logs", checkSupabase, async (req, res) => {
  try {
    const { data, error } = await supabase!.from("study_logs").select("*").order("date", { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err: any) {
    console.error("GET /api/logs error:", err);
    res.status(500).json({ error: err.message || "Failed to fetch logs" });
  }
});

app.post("/api/logs", checkSupabase, async (req, res) => {
  try {
    const log = req.body;
    // Upsert by `id` so clients can safely retry
    const { data, error } = await supabase!.from("study_logs").upsert(log).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    console.error("POST /api/logs error:", err);
    res.status(500).json({ error: err.message || "Failed to persist log" });
  }
});

/**
 * Endpoint: Chatbot
 */
app.post("/api/ai/chat", checkApiKey, async (req, res) => {
  try {
    const { message, history, currentSubject, currentGoal } = req.body;

    const systemInstruction = `You are StudyTime AI, an encouraging and expert co-student and tutor.
Your goal is to help students learn effectively, break down complex concepts, and manage their focus time.
Keep your tone friendly, supportive, and precise. Use traditional characters formatting (繁體中文/Traditional Chinese) if the user communicates in Chinese, which is normal for StudyTime.
Context:
- Current Subject being studied: ${currentSubject || "None"}
- Today's focus goal: ${currentGoal || "None"}`;

    // Reconstruct conversation history format for SDK
    const contents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    // Append the final user message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ error: error?.message || "Failed to process chat" });
  }
});

/**
 * Endpoint: Custom AI Actions (Quiz, Explain Theorem, Weekly Analysis)
 */
app.post("/api/ai/action", checkApiKey, async (req, res) => {
  try {
    const { actionType, subject, logs, currentGoal, notes } = req.body;
    let prompt = "";
    let systemInstruction = "You are StudyTime AI, an elite academic companion. Answer in traditional Chinese (繁體中文). Use markdown with high readability, clear headings, and bullet points.";

    if (actionType === "quiz") {
      prompt = `請針對${subject || "一般學科"}設計一個快速觀念測驗題（包含1個多選或單選問題，並提供詳細的觀念解析，幫助我鞏固核心概念）。
目標是快速自我評估。你可以提供題目，並在下方用摺疊面板或隱藏式結構提供解析與正確答案。格式請美觀精緻。`;
    } else if (actionType === "theorem") {
      prompt = `請深入淺出地解釋${subject || "當前所學學科"}中，最重要或最容易混淆的核心定理或基本學術概念（例如：微積分基本定理、程式的遞迴與動態規劃、牛頓力學定律、化學平衡等）。
請用大眾也聽得懂、具有啟發性的方式，配上一個生動有趣的日常比喻，並說明它在實務上的應用場景。`;
    } else if (actionType === "weekly") {
      prompt = `以下是我最近的專注學習紀錄與日誌：
${JSON.stringify(logs || [])}

請以「StudyTime 首席學習顧問」的身份，幫我做一份『學習週報與認知成效分析』。
這份報告應包含：
1. 專注時段與科目分佈點評
2. 認知效率與心流狀態評估
3. 目標管理落實程度與溫習策略檢視
4. 針對下週的具體微調建議（例如：如何加入高效率自我檢測、間歇重複複習計畫、或防中斷小技巧）。
請字句懇切，高能量、給予溫暖且專業的學習指引！`;
    } else {
      prompt = `請分析：
科目: ${subject || "未設定"}
專注目標: ${currentGoal || "未設定"}
隨手筆記/筆記內容: ${notes || "無"}

請針對目前的專注目標與筆記內容，點評這次溫習的落實程度，分析我的認知效率，並告訴我下次可以怎麼調整以獲得更好的學習效果？（例如：建議下次加入快速自我測驗，或拆解分子步驟）`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Action API error:", error);
    res.status(500).json({ error: error?.message || "Failed to execute AI action" });
  }
});

/**
 * Vite & Static Assets Server Setup
 */
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // In Express v4, wildcard is handled using '*'
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyTime server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
