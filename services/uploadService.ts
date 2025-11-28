// /services/uploadService.ts
import { API_BASE } from "@/utils/constants";

export function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem("rag_token");
  let anon = localStorage.getItem("anon_id");

  if (!anon) {
    anon = crypto.randomUUID();
    localStorage.setItem("anon_id", anon);
  }

  const headers: Record<string, string> = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  } else {
    headers["X-Anonymous-ID"] = anon;
  }

  return headers;
}


export const uploadService = {
  async upload(file: File) {
    const form = new FormData();
    form.append("file", file);

    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: {
        ...getAuthHeader(), // now available
      },
      body: form,
    });

    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    return res.json();
  },
};
