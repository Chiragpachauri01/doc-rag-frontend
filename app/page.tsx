"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import DocumentList from "@/components/DocumentList";
import ChatPanel from "@/components/ChatPanel";
import { Message } from "@/types/message";
import { authService } from "@/services/authService";
import { fileService } from "@/services/fileService";
import { decodeJWT } from "@/utils/jwt";

export default function Page() {
  const [userEmail, setUserEmail] = useState<string | null>(null); // only real email if logged in
  const [uploaded, setUploaded] = useState<any[]>([]);
  const [ready, setReady] = useState(false); // ensure anon_id created before first load

  // Ensure anon_id exists and detect JWT (run once)
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Ensure persistent anonymous id exists (do this first)
    let anon = localStorage.getItem("anon_id");
    if (!anon) {
      anon = crypto.randomUUID();
      localStorage.setItem("anon_id", anon);
    }

    // Detect JWT token
    const token = authService.getToken();
    if (token) {
      try {
        const payload = decodeJWT(token);
        if (payload?.sub) {
          setUserEmail(payload.sub);
        } else {
          setUserEmail(null);
        }
      } catch (e) {
        console.warn("Invalid token on start:", e);
        setUserEmail(null);
      }
    } else {
      setUserEmail(null); // anonymous user -> keep anon_id but do not show email
    }

    setReady(true);
  }, []);

  // loadFiles function used by multiple places (on mount, after upload, on login/logout)
  const loadFiles = useCallback(async () => {
    try {
      const data = await fileService.listFiles();
      setUploaded(data.files || []);
    } catch (err) {
      console.error("Failed to load files:", err);
      setUploaded([]);
    }
  }, []);

  // When ready (anon_id created and userEmail determined), load files
  useEffect(() => {
    if (!ready) return;
    loadFiles();
  }, [ready, userEmail, loadFiles]);

  // Default chat messages
  const initialMessages: Message[] = [
    {
      role: "assistant",
      content: "Hello! Upload PDFs and ask questions.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        indexed={uploaded.length}
        userEmail={userEmail}
        onLogout={() => {
          // logout only removes JWT (do NOT remove anon_id)
          authService.logout();
          setUserEmail(null);
          setUploaded([]);
          // keep anon_id so anonymous identity remains stable across refreshes
        }}
        onLogin={(email) => {
          // After successful login, set user and reload files
          localStorage.removeItem("logged_out");
          setUserEmail(email);
          // reload files for logged-in user
          loadFiles();
        }}
      />

      <div className="flex flex-1 mx-auto max-w-7xl w-full px-4 py-4 gap-4">
        <Sidebar
          uploaded={uploaded}
          onUpload={async () => {
            // reload from backend after upload
            await loadFiles();
          }}
        />

        <main className="flex flex-col flex-1 gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <h1 className="text-lg font-semibold">Knowledge Base</h1>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 flex-1">
            <DocumentList files={uploaded} />
            <ChatPanel initial={initialMessages} />
          </div>
        </main>
      </div>
    </div>
  );
}
