'use client';

import { useState, useRef, FormEvent } from 'react';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
};

const API_BASE = 'http://localhost:8000';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Upload failed: ${res.status}`);
      }

      const data = await res.json();
      setUploadedFiles((prev) =>
        prev.includes(data.file) ? prev : [...prev, data.file],
      );

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `📄 Indexed "${data.file}" with ${data.chunks} chunks.`,
        },
      ]);

      scrollToBottom();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const q = question.trim();
    setQuestion('');
    setError(null);

    // Push user message
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setIsAsking(true);

    try {
      const res = await fetch(`${API_BASE}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: q }),
      });

      if (!res.ok) {
        throw new Error(`Ask failed: ${res.status}`);
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer || 'No answer returned from backend.',
          sources: data.sources || [],
        },
      ]);

      scrollToBottom();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong while asking the question.');
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/40">
              <span className="text-lg font-bold text-emerald-400">R</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-100">
                DocRAG Assistant
              </h1>
              <p className="text-xs text-slate-400">
                Ask questions over your uploaded documents.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="rounded-full border border-slate-700 px-3 py-1">
              Backend: <span className="text-emerald-400">http://localhost:8000</span>
            </span>
            <span className="rounded-full border border-slate-700 px-3 py-1">
              Files: <span className="text-emerald-400">{uploadedFiles.length}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-4 px-4 py-4">
        {/* Sidebar */}
        <aside className="hidden w-64 flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:flex">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Documents
          </h2>
          <div className="flex flex-col gap-2 overflow-y-auto text-sm">
            {uploadedFiles.length === 0 && (
              <p className="text-xs text-slate-500">
                No documents uploaded yet. Upload a PDF to get started.
              </p>
            )}
            {uploadedFiles.map((file) => (
              <div
                key={file}
                className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs hover:border-emerald-500/60"
              >
                <span className="line-clamp-2 text-slate-200">{file}</span>
                <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400 group-hover:bg-emerald-500/10 group-hover:text-emerald-300">
                  PDF
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Upload document
            </h3>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/60 px-3 py-6 text-center text-xs hover:border-emerald-500/60 hover:bg-slate-900">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleUpload}
                disabled={isUploading}
              />
              <span className="mb-1 text-slate-200">
                {isUploading ? 'Uploading…' : 'Click to upload PDF'}
              </span>
              <span className="text-[11px] text-slate-500">
                We&apos;ll index it for question answering.
              </span>
            </label>
          </div>
        </aside>

        {/* Chat panel */}
        <section className="flex flex-1 flex-col rounded-2xl border border-slate-800 bg-slate-900/60">
          {/* Chat body */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-400">
                <p className="mb-1 text-slate-200">
                  Ask questions about your documents.
                </p>
                <p className="text-xs text-slate-500">
                  Upload one or more PDFs in the sidebar, then type your question here.
                </p>
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'user'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-100 border border-slate-700'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                      Assistant
                    </div>
                  )}
                  {m.role === 'user' && (
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-900/70">
                      You
                    </div>
                  )}
                  <div className="whitespace-pre-line">{m.content}</div>

                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {m.sources.map((src) => (
                        <span
                          key={src}
                          className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-200"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div ref={chatEndRef} />
          </div>

          {/* Error bar */}
          {error && (
            <div className="border-t border-red-500/40 bg-red-950/40 px-4 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Input area */}
          <form
            onSubmit={handleAsk}
            className="flex items-end gap-2 border-t border-slate-800 bg-slate-900/80 p-3"
          >
            <textarea
              className="min-h-[44px] max-h-32 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/60"
              placeholder={
                uploadedFiles.length === 0
                  ? 'Upload a PDF first, then ask a question…'
                  : 'Ask a question about your documents…'
              }
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isAsking}
            />

            <button
              type="submit"
              disabled={isAsking || !question.trim()}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
            >
              {isAsking ? 'Thinking…' : 'Ask'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
