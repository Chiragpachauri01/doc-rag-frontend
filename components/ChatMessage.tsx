"use client";

import { Message } from "@/types/message";

export default function ChatMessage({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
          isUser
            ? "bg-indigo-600 text-white"
            : "bg-slate-900 border border-slate-700"
        }`}
      >
        {msg.content}

        {msg.sources && (
          <div className="mt-2 flex gap-1 flex-wrap text-[10px]">
            {msg.sources.map((s) => (
              <span
                key={s}
                className="rounded-full border px-2 py-0.5 border-slate-700"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
