import { API_BASE } from "@/utils/constants";
import { getAuthHeader } from "./uploadService";

export const fileService = {
  async listFiles() {
    const res = await fetch(`${API_BASE}/files`, {
      headers: { ...getAuthHeader() },
    });

    if (!res.ok) throw new Error("Failed to list files");

    return res.json();
  }
};
