import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { BrainCircuit } from "lucide-react";

export default function AuthPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (user) return <Redirect to="/" />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-black/[0.02] -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10" />
      
      <div className="glass p-8 md:p-12 rounded-3xl w-full max-w-md text-center hover-elevate">
        <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl shadow-primary/30">
          <BrainCircuit className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-4xl font-display font-bold mb-2">StudySphere</h1>
        <p className="text-muted-foreground mb-10 text-lg">
          Your AI-powered study companion. Focus better, learn faster.
        </p>

        <button
          onClick={() => window.location.href = "/api/login"}
          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
        >
          Continue with Replit
        </button>
      </div>
    </div>
  );
}
