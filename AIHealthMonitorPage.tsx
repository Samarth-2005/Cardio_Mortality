import { useState } from "react";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}

export default function AIHealthMonitorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! I'm your AI health monitoring assistant. I can help answer questions about heart health, lifestyle recommendations, and general wellness. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setInput("");
    // TODO: wire this up to an edge function / LLM call, similar to predict-mortality.
  };

  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold text-primary">AI Health Monitor</h1>
      <p className="text-sm text-muted-foreground">
        Chat with AI for heart health guidance and lifestyle tips.
      </p>

      <div className="bg-card border border-border rounded-lg p-4 space-y-3 min-h-[300px]">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "assistant" ? "text-foreground" : "text-primary"}>
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Ask about heart health..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <button onClick={send} className="bg-primary text-primary-foreground px-4 rounded-md">
          Send
        </button>
      </div>
    </main>
  );
}
