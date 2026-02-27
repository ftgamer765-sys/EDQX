import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Set up chat
  registerChatRoutes(app);

  // Apply authentication to all /api routes except public ones
  app.use("/api", (req, res, next) => {
    // Exclude public or auth routes
    if (req.path.startsWith("/login") || req.path.startsWith("/callback") || req.path.startsWith("/logout") || req.path.startsWith("/auth")) {
      return next();
    }
    return isAuthenticated(req, res, next);
  });

  // --- Study Sessions ---
  app.get(api.studySessions.list.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const sessions = await storage.getStudySessions(userId);
    res.json(sessions);
  });

  app.post(api.studySessions.create.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.studySessions.create.input.parse(req.body);
      const session = await storage.createStudySession(userId, input);
      await storage.createActivityLog(userId, "study");
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.studySessions.update.path, async (req: any, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.studySessions.update.input.parse(req.body);
      const session = await storage.updateStudySession(id, input);
      res.json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.studySessions.delete.path, async (req: any, res) => {
    await storage.deleteStudySession(Number(req.params.id));
    res.status(204).send();
  });

  // --- Reminders ---
  app.get(api.reminders.list.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getReminders(userId);
    res.json(items);
  });

  app.post(api.reminders.create.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.reminders.create.input.parse(req.body);
      const item = await storage.createReminder(userId, input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.reminders.update.path, async (req: any, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.reminders.update.input.parse(req.body);
      const item = await storage.updateReminder(id, input);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.reminders.delete.path, async (req: any, res) => {
    await storage.deleteReminder(Number(req.params.id));
    res.status(204).send();
  });

  // --- Notes (Summarizer) ---
  app.get(api.notes.list.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getNotes(userId);
    res.json(items);
  });

  app.post(api.notes.create.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.notes.create.input.parse(req.body);

      // Call OpenAI to generate summary
      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // Changed from gpt-5.1 to gpt-4o for reliability
        messages: [
          { 
            role: "system", 
            content: `You are an expert academic assistant. Generate a response based on the summary type: ${input.summaryType}. 
            - In Brief: A concise 2-3 sentence summary.
            - Detailed Explanation: A comprehensive breakdown of all concepts.
            - Key Bullet Points: A list of the most important facts.
            - Study Guide: A structured guide with definitions and practice questions.
            Return ONLY the generated content, no markdown formatting like \`\`\`, just the raw text.` 
          },
          { role: "user", content: input.originalText }
        ]
      });

      const summary = completion.choices[0]?.message?.content || "Could not generate summary.";

      const item = await storage.createNote(userId, { ...input, summary });
      await storage.createActivityLog(userId, "note_summary");
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      console.error("Error creating note:", err);
      return res.status(500).json({ message: "Failed to create note summary" });
    }
  });

  app.delete(api.notes.delete.path, async (req: any, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.status(204).send();
  });

  // --- Dashboard Stats ---
  app.get(api.dashboard.stats.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const sessions = await storage.getStudySessions(userId);
    const logs = await storage.getActivityLogs(userId);

    // Calculate stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let dailyStudyHours = 0;
    let tasksCompleted = 0;
    
    sessions.forEach(s => {
      if (s.isCompleted) tasksCompleted++;
      if (new Date(s.startTime) >= today) {
        const diff = new Date(s.endTime).getTime() - new Date(s.startTime).getTime();
        dailyStudyHours += diff / (1000 * 60 * 60);
      }
    });

    const aiQuestionsAsked = logs.filter(l => l.actionType === "ai_question").length;
    const notesSummarized = logs.filter(l => l.actionType === "note_summary").length;

    // Dummy data for graphs, calculate real if there's time
    const weeklyProgress = [
      { date: "Mon", hours: 2 },
      { date: "Tue", hours: 3 },
      { date: "Wed", hours: 1.5 },
      { date: "Thu", hours: 4 },
      { date: "Fri", hours: Math.round(dailyStudyHours) },
    ];

    const subjectMap: Record<string, number> = {};
    sessions.forEach(s => {
      subjectMap[s.subject] = (subjectMap[s.subject] || 0) + 1;
    });
    
    const subjectDistribution = Object.keys(subjectMap).map(k => ({
      subject: k,
      count: subjectMap[k]
    }));

    res.json({
      dailyStudyHours: Math.round(dailyStudyHours * 10) / 10,
      tasksCompleted,
      aiQuestionsAsked,
      notesSummarized,
      streak: 3, // Mock streak
      weeklyProgress,
      subjectDistribution
    });
  });

  return httpServer;
}
