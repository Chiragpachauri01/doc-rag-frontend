import { API_BASE } from "@/utils/constants";
import { getAuthHeader } from "./uploadService";

export const chatService = {
  async ask(question: string) {
    const res = await fetch(`${API_BASE}/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),  // <-- REQUIRED FOR ISOLATION
      },
      body: JSON.stringify({ question }),
    });

    if (!res.ok) throw new Error(`Ask failed: ${res.status}`);
    return res.json();
  },
};

