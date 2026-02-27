import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertStudySession } from "@shared/schema";

export function useStudySessions() {
  return useQuery({
    queryKey: [api.studySessions.list.path],
    queryFn: async () => {
      const res = await fetch(api.studySessions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch study sessions");
      // Coerce strings to Dates since Drizzle-Zod expects Date objects
      const data = await res.json();
      return data.map((session: any) => ({
        ...session,
        startTime: new Date(session.startTime),
        endTime: new Date(session.endTime),
        createdAt: new Date(session.createdAt),
      }));
    },
  });
}

export function useCreateStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertStudySession) => {
      const res = await fetch(api.studySessions.create.path, {
        method: api.studySessions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create study session");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studySessions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] });
    },
  });
}

export function useUpdateStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertStudySession>) => {
      const url = buildUrl(api.studySessions.update.path, { id });
      const res = await fetch(url, {
        method: api.studySessions.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update study session");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studySessions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] });
    },
  });
}

export function useDeleteStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.studySessions.delete.path, { id });
      const res = await fetch(url, {
        method: api.studySessions.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete study session");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studySessions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] });
    },
  });
}
