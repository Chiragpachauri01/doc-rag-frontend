"use client";

import FileUploader from "./FileUploader";

export default function Sidebar({
  uploaded,
  onUpload,
}: {
  uploaded: any[];           // FIXED
  onUpload: () => void;      // FIXED
}) {
  return (
    <aside className="hidden w-60 flex-col border-r border-slate-800 p-3 md:flex">
      <FileUploader onUploaded={onUpload} />

      <nav className="mt-5 space-y-1 text-sm">
        <a className="block rounded-lg bg-slate-800 px-3 py-2 text-white">
          📊 Dashboard
        </a>
        <a className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800">
          📁 Documents
        </a>
        <a className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800">
          💬 Knowledge Chat
        </a>
        <a className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800">
          ⚙️ Settings
        </a>
      </nav>

      <div className="mt-auto text-xs text-slate-500 pt-4 border-t border-slate-800">
        Storage: 2.1 / 5 GB
      </div>
    </aside>
  );
}
