import { useState } from "react";
import { useNotes, useCreateNote, useDeleteNote } from "@/hooks/use-notes";
import { FileText, Sparkles, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function NoteSummarizer() {
  const { data: notes = [], isLoading } = useNotes();
  const createMutation = useCreateNote();
  const deleteMutation = useDeleteNote();

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [type, setType] = useState("In Brief");

  const handleSummarize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !text) return;
    
    createMutation.mutate({
      title,
      originalText: text,
      summaryType: type,
    }, {
      onSuccess: () => {
        setTitle("");
        setText("");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
      {/* Input Section */}
      <div className="space-y-6 flex flex-col h-full">
        <header>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Summarizer
          </h1>
          <p className="text-muted-foreground mt-2">Paste your long study notes to get an AI summary.</p>
        </header>

        <form onSubmit={handleSummarize} className="flex flex-col flex-1 gap-4">
          <input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Topic Title (e.g., Photosynthesis)"
            className="w-full px-4 py-3 rounded-xl bg-card border border-border/50 shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-card border border-border/50 shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none appearance-none"
          >
            <option>In Brief</option>
            <option>Detailed Explanation</option>
            <option>Key Bullet Points</option>
            <option>Study Guide</option>
          </select>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            placeholder="Paste your extensive notes here..."
            className="w-full flex-1 min-h-[300px] px-4 py-4 rounded-xl bg-card border border-border/50 shadow-sm focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none"
          />
          <button 
            type="submit"
            disabled={createMutation.isPending || !title || !text}
            className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:transform-none flex justify-center items-center gap-2"
          >
            {createMutation.isPending ? (
              "Summarizing..."
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Summary
              </>
            )}
          </button>
        </form>
      </div>

      {/* Output / History Section */}
      <div className="bg-secondary/30 rounded-3xl p-6 border border-border/50 flex flex-col">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          Recent Summaries
        </h2>
        
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {isLoading && <p className="text-muted-foreground animate-pulse">Loading summaries...</p>}
          {notes.length === 0 && !isLoading && (
            <div className="text-center text-muted-foreground py-20">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Your AI summaries will appear here.</p>
            </div>
          )}
          
          {notes.map((note) => (
            <div key={note.id} className="bg-card rounded-2xl p-5 shadow-sm border border-border/50 relative group">
              <button 
                onClick={() => deleteMutation.mutate(note.id)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="mb-2 pr-8">
                <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md uppercase tracking-wider">
                  {note.summaryType}
                </span>
                <span className="text-xs text-muted-foreground ml-3">
                  {format(note.createdAt, "MMM d")}
                </span>
              </div>
              <h3 className="text-lg font-bold mb-3">{note.title}</h3>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm">
                {note.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
