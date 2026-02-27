import { useState } from "react";
import { useReminders, useCreateReminder, useUpdateReminder, useDeleteReminder } from "@/hooks/use-reminders";
import { Bell, Plus, CheckCircle, Trash2, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function Reminders() {
  const { data: reminders = [], isLoading } = useReminders();
  const createMutation = useCreateReminder();
  const updateMutation = useUpdateReminder();
  const deleteMutation = useDeleteReminder();

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("High");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    // Default due date to tomorrow for demo purposes
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 1);

    createMutation.mutate({
      title,
      priority,
      dueDate,
      isCompleted: false
    }, {
      onSuccess: () => {
        setTitle("");
      }
    });
  };

  if (isLoading) return <div className="h-64 flex items-center justify-center"><AlertCircle className="animate-pulse text-muted" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="text-center mb-10">
        <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4">
          <Bell className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-display font-bold">Upcoming Deadlines</h1>
        <p className="text-muted-foreground mt-2">Never miss an assignment or exam.</p>
      </header>

      {/* Add Reminder Form */}
      <form onSubmit={handleSubmit} className="bg-card p-4 rounded-2xl shadow-sm border border-border/50 flex flex-col sm:flex-row gap-4 items-center hover-elevate no-default-hover-elevate">
        <input 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What's coming up?"
          className="flex-1 bg-transparent border-none outline-none px-2 text-lg placeholder:text-muted-foreground"
        />
        <select 
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-secondary px-4 py-3 rounded-xl font-medium outline-none appearance-none"
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <button 
          type="submit"
          disabled={createMutation.isPending || !title.trim()}
          className="w-full sm:w-auto px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50 transition-all hover:shadow-xl hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Add
        </button>
      </form>

      {/* List */}
      <div className="space-y-3">
        <AnimatePresence>
          {reminders.length === 0 && (
            <p className="text-center text-muted-foreground py-10">All caught up! No active reminders.</p>
          )}
          {reminders.map((reminder) => (
            <motion.div
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              key={reminder.id}
              className={`flex items-center justify-between p-4 sm:p-5 rounded-2xl border transition-all ${
                reminder.isCompleted ? 'bg-secondary border-transparent opacity-60' : 'bg-card border-border/50 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => updateMutation.mutate({ id: reminder.id, isCompleted: !reminder.isCompleted })}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                    reminder.isCompleted ? 'border-primary bg-primary text-white' : 'border-muted-foreground/30 hover:border-primary'
                  }`}
                >
                  {reminder.isCompleted && <CheckCircle className="w-5 h-5" />}
                </button>
                <div>
                  <h4 className={`font-semibold text-lg ${reminder.isCompleted ? 'line-through' : ''}`}>{reminder.title}</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      reminder.priority === 'High' ? 'bg-red-500' :
                      reminder.priority === 'Medium' ? 'bg-orange-500' :
                      'bg-blue-500'
                    }`} />
                    Due {format(reminder.dueDate, "MMM d, yyyy")}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => deleteMutation.mutate(reminder.id)}
                className="p-3 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
