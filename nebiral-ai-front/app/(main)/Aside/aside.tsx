"use client";
import { useEffect, useState } from "react";
import { chatRequest, newChat } from "../api";
import { useParams, useRouter } from "next/navigation";

export default function ChatSidebar() {
  const router = useRouter();
  const { uuid } = useParams();
  const [items, setItems] = useState<{ thread_id: string; title: string }[]>([]);
  const [username, setUsername] = useState("Guest User");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let request = 0;

    async function recentChats() {
      const id = ++request;
      try {
        const response = await chatRequest("conversations");
        const data = await response.json();
        if (id !== request) return;
        setItems(data.conversations);
        setUsername(data.username);
        setError("");
      } catch {
        if (id === request) setError("دریافت گفتگوها انجام نشد.");
      }
    }

    recentChats();
    window.addEventListener("conversations", recentChats);
    return () => {
      request++;
      window.removeEventListener("conversations", recentChats);
    };
  }, []);

  async function createChat() {
    setLoading(true);
    try {
      const id = await newChat();
      router.push(`/chat/${id}`);
    } catch {
      setError("ساخت گفتگو انجام نشد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brandIcon">
          <span>✦</span>
        </div>

        <div className="brandInfo">
          <span className="brandName">NEBIRAL</span>
          <span className="brandLabel">ARTIFICIAL INTELLIGENCE</span>
        </div>
      </div>

      <button className="newChat" disabled={loading} onClick={createChat}>
        <span className="newChatIcon">＋</span>
        <span>گفتگوی جدید</span>
      </button>

      <div className="sidebarSection">

        <div className="sectionHeader">
          <span className="sectionTitle">گفتگوهای اخیر</span>
          <span className="sectionCount">{items.length}</span>
        </div>

        {error && <p>{error}</p>}
        {items.map((item) => (
          <button
            key={item.thread_id}
            className={uuid === item.thread_id ? "sidebarItem active" : "sidebarItem"}
            onClick={() => router.push(`/chat/${item.thread_id}`)}
          >
            <span className="conversationIcon">◈</span>
            <span className="conversationTitle">{item.title}</span>
            {uuid === item.thread_id && <span className="activeIndicator"></span>}
          </button>
        ))}

      </div>

      <div className="sidebarFooter">

        <div className="userAvatar">
          {username[0]}
        </div>

        <div className="userInfo">
          <p>{username}</p>
          <span>Free Plan</span>
        </div>

        <button className="userMenu">
          ⋯
        </button>

      </div>

    </aside>
  );
}