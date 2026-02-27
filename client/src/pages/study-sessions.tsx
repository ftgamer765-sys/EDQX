import { useState } from "react";
import { useStudySessions, useCreateStudySession, useUpdateStudySession, useDeleteStudySession } from "@/hooks/use-study-sessions";
import { Calendar, Clock, Plus, Trash2, CheckCircle2, PlayCircle } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function StudySessions() {
  const { data: sessions = [], isLoading } = useStudySessions();
  const createMutation = useCreateStudySession();
  const updateMutation = useUpdateStudySession();
  const deleteMutation = useDeleteStudySession();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ subject: "", priority: "Medium", duration: "60" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + parseInt(formData.duration) * 60000);
    
    createMutation.mutate({
      subject: formData.subject,
      priority: formData.priority,
      startTime,
      endTime,
      isCompleted: false,
    }, {
      onSuccess: () => {
        setIsFormOpen(false);
        setFormData({ subject: "", priority: "Medium", duration: "60" });
      }
    });
  };

  if (isLoading) return <div className="animate-pulse flex gap-4"><div className="w-full h-32 bg-card rounded-2xl" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <header>
          <h1 className="text-3xl font-display font-bold">Study Planner</h1>
          <p className="text-muted-foreground mt-1">Organize your focus time effectively.</p>
        </header>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus className="w-5 h-5" />
          Plan Session
        </button>
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate}
            className="bg-card border border-border/50 rounded-2xl p-6 overflow-hidden shadow-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Subject / Topic</label>
                <input
                  required
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="e.g., Advanced Calculus"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  required
                  min="5"
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={e => setFormData({...formData, priority: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none appearance-none"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-3 font-semibold text-muted-foreground hover:bg-secondary rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-6 py-3 bg-foreground text-background rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                {createMutation.isPending ? "Saving..." : "Save Session"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {sessions.length === 0 && !isFormOpen && (
            <div className="col-span-full py-16 text-center text-muted-foreground">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">No study sessions planned yet.</p>
            </div>
          )}
          {sessions.map((session) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={session.id}
              className={`bg-card rounded-2xl p-6 border transition-all duration-300 shadow-sm hover:shadow-md ${
                session.isCompleted ? 'border-green-500/30 bg-green-500/5' : 'border-border/50'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 text-xs font-bold rounded-lg ${
                  session.priority === 'High' ? 'bg-red-500/10 text-red-500' :
                  session.priority === 'Medium' ? 'bg-orange-500/10 text-orange-500' :
                  'bg-blue-500/10 text-blue-500'
                }`}>
                  {session.priority}
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateMutation.mutate({ id: session.id, isCompleted: !session.isCompleted })}
                    className={`p-2 rounded-lg transition-colors ${
                      session.isCompleted ? 'text-green-500 bg-green-500/20' : 'text-muted-foreground hover:bg-secondary'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => deleteMutation.mutate(session.id)}
                    className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <h3 className={`text-xl font-bold mb-4 ${session.isCompleted ? 'line-through opacity-60' : ''}`}>
                {session.subject}
              </h3>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{format(session.startTime, "MMM d")}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{format(session.startTime, "h:mm a")}</span>
                </div>
              </div>

              {!session.isCompleted && (
                <button className="w-full mt-6 py-3 flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-primary/20 hover:text-primary transition-colors">
                  <PlayCircle className="w-5 h-5" />
                  Start Timer
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
