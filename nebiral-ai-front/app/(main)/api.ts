const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://nebiralbot.ir/api";

export async function chatRequest(path: string, data?: object) {
  const csrf = document.cookie.split("; ").find(item => item.startsWith("csrftoken="));

  const response = await fetch(`${API_URL}/chat/${path}/`, {
    method: data ? "POST" : "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrf?.split("=")[1] || "",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Request failed");

  return response;
}

export async function newChat() {
  const response = await chatRequest("conversations", { new: true });
  const data = await response.json();
  window.dispatchEvent(new Event("conversations"));
  return data.thread_id as string;
}
