"use client";

import { useRef, useState } from "react";
import { uploadService } from "@/services/uploadService";

export default function FileUploader({
  onUploaded,
}: {
  onUploaded: (name: string) => void;
}) {
  const ref = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];       // ✅ SINGLE FILE ONLY
    if (!file) return;

    setError(null);
    setLoading(true);

    try {
      // ✅ use correct upload function
      const data = await uploadService.upload(file);

      // Backend returns { file: "...", chunks: N }
      onUploaded(data.file);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Upload failed");
    } finally {
      setLoading(false);
      if (ref.current) ref.current.value = "";
    }
  };

  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 p-5 text-center text-xs hover:border-indigo-500">

      <input
        ref={ref}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleUpload}
        disabled={loading}
      />

      <span className="text-slate-200">
        {loading ? "Uploading…" : "Upload PDF"}
      </span>

      <span className="text-[11px] text-slate-500">
        We’ll index it for QA.
      </span>

      {error && <div className="mt-2 text-xs text-red-400">{error}</div>}
    </label>
  );
}
