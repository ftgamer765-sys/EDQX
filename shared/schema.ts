import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";
import { conversations, messages } from "./models/chat";

export * from "./models/auth";
export * from "./models/chat";

export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subject: text("subject").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  priority: text("priority").notNull(), // High, Medium, Low
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  dueDate: timestamp("date").notNull(),
  priority: text("priority").notNull(),
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  originalText: text("original_text").notNull(),
  summary: text("summary").notNull(),
  summaryType: text("summary_type").notNull(), // In Brief, Detailed Explanation, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  actionType: text("action_type").notNull(), // study, ai_question, note_summary
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStudySessionSchema = createInsertSchema(studySessions, {
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
}).omit({ id: true, userId: true, createdAt: true });

export const insertReminderSchema = createInsertSchema(reminders, {
  dueDate: z.coerce.date(),
}).omit({ id: true, userId: true, createdAt: true });

export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, userId: true, createdAt: true, summary: true });

export type StudySession = typeof studySessions.$inferSelect;
export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
