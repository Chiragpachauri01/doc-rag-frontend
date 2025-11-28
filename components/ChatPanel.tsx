"use client";

import { useState, useRef } from "react";
import { chatService } from "@/services/chatService";
import { Message } from "@/types/message";
import ChatMessage from "./ChatMessage";

export default function ChatPanel({
  initial = [],
}: {
  initial: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);

  const ask = async () => {
    if (!text.trim()) return;

    const userMsg: Message = {
      role: "user",
      content: text.trim(),
      time: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setText("");
    setLoading(true);

    try {
      const data = await chatService.ask(userMsg.content);

      const botMsg: Message = {
        role: "assistant",
        content: data.answer,
        sources: data.sources,
      };

      setMessages((prev) => [...prev, botMsg]);
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="lg:w-7/12 flex flex-col rounded-xl border border-slate-800 p-3">
      <h2 className="mb-2 text-xs text-slate-400">Ask your knowledge base</h2>

      <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-slate-950 border border-slate-800 rounded-xl">
        {messages.map((msg, i) => (
          <ChatMessage key={i} msg={msg} />
        ))}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <textarea
          rows={2}
          className="flex-1 rounded-xl border border-slate-800 bg-slate-950 p-2 text-sm"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask anything from your documents…"
        />
        <button
          onClick={ask}
          disabled={loading}
          className="h-10 w-10 rounded-full bg-indigo-600 text-white grid place-items-center"
        >
          {loading ? "…" : "➤"}
        </button>
      </div>
    </div>
  );
}
