import { z } from 'zod';
import { insertStudySessionSchema, insertReminderSchema, insertNoteSchema, studySessions, reminders, notes, activityLogs } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() })
};

export const api = {
  studySessions: {
    list: {
      method: 'GET' as const,
      path: '/api/study-sessions' as const,
      responses: {
        200: z.array(z.custom<typeof studySessions.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/study-sessions' as const,
      input: insertStudySessionSchema,
      responses: {
        201: z.custom<typeof studySessions.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/study-sessions/:id' as const,
      input: insertStudySessionSchema.partial(),
      responses: {
        200: z.custom<typeof studySessions.$inferSelect>(),
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/study-sessions/:id' as const,
      responses: {
        204: z.void()
      }
    }
  },
  reminders: {
    list: {
      method: 'GET' as const,
      path: '/api/reminders' as const,
      responses: {
        200: z.array(z.custom<typeof reminders.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/reminders' as const,
      input: insertReminderSchema,
      responses: {
        201: z.custom<typeof reminders.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/reminders/:id' as const,
      input: insertReminderSchema.partial(),
      responses: {
        200: z.custom<typeof reminders.$inferSelect>(),
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/reminders/:id' as const,
      responses: {
        204: z.void()
      }
    }
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/notes' as const,
      responses: {
        200: z.array(z.custom<typeof notes.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/notes' as const,
      input: insertNoteSchema,
      responses: {
        201: z.custom<typeof notes.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/notes/:id' as const,
      responses: {
        204: z.void()
      }
    }
  },
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats' as const,
      responses: {
        200: z.object({
          dailyStudyHours: z.number(),
          tasksCompleted: z.number(),
          aiQuestionsAsked: z.number(),
          notesSummarized: z.number(),
          streak: z.number(),
          weeklyProgress: z.array(z.object({
            date: z.string(),
            hours: z.number()
          })),
          subjectDistribution: z.array(z.object({
            subject: z.string(),
            count: z.number()
          }))
        })
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
