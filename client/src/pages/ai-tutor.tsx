import { useState, useRef, useEffect } from "react";
import { useChat } from "@/hooks/use-chat";
import { BrainCircuit, Send, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AITutor() {
  const { messages, sendMessage, isTyping } = useChat();
  const [input, setInput] = useState("");
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)] max-w-4xl mx-auto border border-border/50 bg-card rounded-3xl overflow-hidden shadow-xl shadow-primary/5">
      {/* Header */}
      <header className="bg-background/80 backdrop-blur-md border-b p-4 sm:p-6 flex items-center gap-4 z-10">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
          <BrainCircuit className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-display font-bold">AI Study Tutor</h1>
          <p className="text-sm text-muted-foreground">Ask anything about your subjects</p>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-secondary/20">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <BrainCircuit className="w-16 h-16 text-primary/30 mb-4" />
            <h2 className="text-2xl font-bold mb-2">How can I help you study?</h2>
            <p className="text-muted-foreground max-w-md">
              I can explain complex concepts, quiz you on topics, or help you structure your study sessions.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                msg.role === "user" ? "bg-foreground text-background" : "bg-primary text-primary-foreground shadow-md"
              }`}>
                {msg.role === "user" ? <User className="w-5 h-5" /> : <BrainCircuit className="w-5 h-5" />}
              </div>
              <div className={`px-5 py-4 rounded-2xl max-w-[85%] text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                msg.role === "user" 
                  ? "bg-foreground text-background rounded-tr-sm" 
                  : "bg-card border shadow-sm rounded-tl-sm"
              }`}>
                {msg.content || <span className="animate-pulse">Thinking...</span>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endOfMessagesRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            className="flex-1 bg-secondary px-5 py-4 rounded-full border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-14 h-14 shrink-0 rounded-full bg-primary text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
