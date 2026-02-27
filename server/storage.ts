import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  studySessions,
  reminders,
  notes,
  activityLogs,
  type InsertStudySession,
  type StudySession,
  type InsertReminder,
  type Reminder,
  type InsertNote,
  type Note,
  type ActivityLog,
} from "@shared/schema";

export interface IStorage {
  // Study Sessions
  getStudySessions(userId: string): Promise<StudySession[]>;
  createStudySession(userId: string, session: InsertStudySession): Promise<StudySession>;
  updateStudySession(id: number, updates: Partial<InsertStudySession>): Promise<StudySession>;
  deleteStudySession(id: number): Promise<void>;

  // Reminders
  getReminders(userId: string): Promise<Reminder[]>;
  createReminder(userId: string, reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, updates: Partial<InsertReminder>): Promise<Reminder>;
  deleteReminder(id: number): Promise<void>;

  // Notes
  getNotes(userId: string): Promise<Note[]>;
  createNote(userId: string, note: InsertNote & { summary: string }): Promise<Note>;
  deleteNote(id: number): Promise<void>;

  // Activity Logs
  getActivityLogs(userId: string): Promise<ActivityLog[]>;
  createActivityLog(userId: string, actionType: string): Promise<ActivityLog>;
}

export class DatabaseStorage implements IStorage {
  async getStudySessions(userId: string): Promise<StudySession[]> {
    return await db.select().from(studySessions).where(eq(studySessions.userId, userId)).orderBy(desc(studySessions.createdAt));
  }

  async createStudySession(userId: string, session: InsertStudySession): Promise<StudySession> {
    const [newSession] = await db.insert(studySessions).values({ ...session, userId }).returning();
    return newSession;
  }

  async updateStudySession(id: number, updates: Partial<InsertStudySession>): Promise<StudySession> {
    const [updated] = await db.update(studySessions).set(updates).where(eq(studySessions.id, id)).returning();
    return updated;
  }

  async deleteStudySession(id: number): Promise<void> {
    await db.delete(studySessions).where(eq(studySessions.id, id));
  }

  async getReminders(userId: string): Promise<Reminder[]> {
    return await db.select().from(reminders).where(eq(reminders.userId, userId)).orderBy(desc(reminders.createdAt));
  }

  async createReminder(userId: string, reminder: InsertReminder): Promise<Reminder> {
    const [newReminder] = await db.insert(reminders).values({ ...reminder, userId }).returning();
    return newReminder;
  }

  async updateReminder(id: number, updates: Partial<InsertReminder>): Promise<Reminder> {
    const [updated] = await db.update(reminders).set(updates).where(eq(reminders.id, id)).returning();
    return updated;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  async getNotes(userId: string): Promise<Note[]> {
    return await db.select().from(notes).where(eq(notes.userId, userId)).orderBy(desc(notes.createdAt));
  }

  async createNote(userId: string, note: InsertNote & { summary: string }): Promise<Note> {
    const [newNote] = await db.insert(notes).values({ ...note, userId }).returning();
    return newNote;
  }

  async deleteNote(id: number): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }

  async getActivityLogs(userId: string): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).where(eq(activityLogs.userId, userId)).orderBy(desc(activityLogs.createdAt));
  }

  async createActivityLog(userId: string, actionType: string): Promise<ActivityLog> {
    const [log] = await db.insert(activityLogs).values({ userId, actionType }).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
