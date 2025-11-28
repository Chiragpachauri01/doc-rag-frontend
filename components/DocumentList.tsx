"use client";

import { useState } from "react";

export default function DocumentList({ files }: { files: any[] }) {
  const [activeFilter, setActiveFilter] = useState("All");

  const filterTabs = ["All", "Policies", "HR", "Legal", "Product"];

  const filteredDocs =
    activeFilter === "All"
      ? files
      : files.filter((doc) => doc.tag?.toLowerCase() === activeFilter.toLowerCase());
console.log("FILES:", files);

  return (
    <div className="lg:w-5/12 flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-medium text-slate-300">Indexed Documents</div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-2.5 py-1 rounded-full text-[11px] border border-slate-700 ${
              activeFilter === tab ? "bg-slate-800 text-white" : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-2 overflow-y-auto pr-1 custom-scrollbar text-xs">
        {filteredDocs.length === 0 && (
          <p className="text-slate-500 text-xs">No documents in this category.</p>
        )}

        {filteredDocs.map((f) => (
          <div
            key={f.id}   // <<— FIXED KEY
            className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2"
          >
            <div className="mt-0.5 text-lg">📄</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm">{f.name}</h3>
                <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                  Synced
                </span>
              </div>

              <p className="text-[11px] text-slate-400 line-clamp-2">{f.snippet}</p>

              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                <span>{f.tag || "General"} · {f.pages ?? "--"} pages</span>
                <span>{f.updated || "Unknown"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
