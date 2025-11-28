"use client";
import AuthPanel from "./AuthPanel";

export default function Navbar({
  indexed = 0,
  userEmail,
  onLogout,
  onLogin,
}: {
  indexed: number;
  userEmail?: string | null;
  onLogout: () => void;
  onLogin: (email: string | null) => void;
}) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white font-bold">
            AI
          </div>
          <div>
            <div className="font-semibold text-slate-100">DocMind AI</div>
            <div className="text-xs text-slate-400">Knowledge AI Assistant</div>
          </div>
        </div>

        <div className="hidden md:block flex-1 max-w-xl mx-4">
          <div className="relative">
            <input
              type="text"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-10 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
              placeholder="Search documents..."
            />
            <span className="absolute left-3 top-2.5 text-slate-500">🔍</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden sm:flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
            Indexed: {indexed}
          </span>

          {userEmail ? (
            <div className="flex items-center gap-2">
              <div className="text-xs">{userEmail}</div>

              <button
                className="text-xs px-2 py-1 rounded bg-slate-800"
                onClick={() => {
                  // Remove ALL data
                  localStorage.removeItem("rag_token");
                  localStorage.removeItem("anon_id");
                  localStorage.removeItem("uploaded_files");
                  localStorage.removeItem("chat_history");

                  // VERY IMPORTANT — prevent anon recreation
                  localStorage.setItem("logged_out", "true");

                  onLogout();
                  window.location.reload();
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <AuthPanel onLogin={onLogin} />
          )}
        </div>
      </div>
    </header>
  );
}
