import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "./components/layout";
import { ProtectedRoute } from "./components/protected-route";

// Pages
import AuthPage from "./pages/auth-page";
import Dashboard from "./pages/dashboard";
import StudySessions from "./pages/study-sessions";
import Reminders from "./pages/reminders";
import NoteSummarizer from "./pages/note-summarizer";
import AITutor from "./pages/ai-tutor";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected Routes */}
      <Route path="/">
        <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
      </Route>
      <Route path="/sessions">
        <ProtectedRoute><Layout><StudySessions /></Layout></ProtectedRoute>
      </Route>
      <Route path="/ai-tutor">
        <ProtectedRoute><Layout><AITutor /></Layout></ProtectedRoute>
      </Route>
      <Route path="/notes">
        <ProtectedRoute><Layout><NoteSummarizer /></Layout></ProtectedRoute>
      </Route>
      <Route path="/reminders">
        <ProtectedRoute><Layout><Reminders /></Layout></ProtectedRoute>
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.title = "EDQX - AI Student Companion";
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
