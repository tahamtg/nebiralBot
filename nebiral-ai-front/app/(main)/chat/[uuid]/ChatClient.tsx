"use client";

import { chatRequest, newChat } from "../../api";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};


export default function ChatClient() {
  const { uuid } = useParams<{ uuid: string }>();
  return <Conversation key={uuid || "home"} uuid={uuid} />;
}

function Conversation({ uuid }: { uuid?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(!uuid);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!uuid) return;
    let active = true;

    async function getMessages() {
      try {
        const response = await chatRequest(`conversations/${uuid}`);
        const data = await response.json();
        if (!active) return;
        setMessages(data);
        setReady(true);
      } catch {
        if (active) setError("گفتگو پیدا نشد یا دریافت پیام‌ها امکان‌پذیر نیست.");
      }
    }

    getMessages();
    return () => { active = false; };
  }, [uuid]);

  async function sendMessage() {
    if (!query.trim() || loading) return;

    const currentQuery = query;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: currentQuery },
    ]);

    setQuery("");
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "" },
    ]);

    try {
      const id = uuid || await newChat();
      const response = await chatRequest(`res_from_bot/${id}`, { query: currentQuery });

      if (!response.body) {
        throw new Error("Response stream is unavailable");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        setMessages((prev) => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];

          updated[updated.length - 1] = {
            ...lastMessage,
            content: lastMessage.content + chunk,
          };

          return updated;
        });
      }

      const remaining = decoder.decode();

      if (remaining) {
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];

          updated[updated.length - 1] = {
            ...last,
            content: last.content + remaining,
          };

          return updated;
        });
      }

      if (!uuid && window.location.pathname === "/") router.replace(`/chat/${id}`);
    } catch (error) {
      console.error(error);

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "assistant",
          content: "متأسفانه در ارتباط با سرور مشکلی پیش آمد.",
        };

        return updated;
      });

    } finally {
      setLoading(false);
      window.dispatchEvent(new Event("conversations"));
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="chatMain">

      <header className="chatHeader">
        <div>
          <span className="modelName">Nebiral Assistant</span>
          <span className="modelStatus">
            <span className="statusDot"></span>
            بدلیل تحریمات، لطفا با vpn وارد شوید!
          </span>
        </div>

        <button className="headerButton">⋯</button>
      </header>

      <section className="chatContent">

        {!ready ? (
          <p>{error || "در حال دریافت پیام‌ها..."}</p>
        ) : messages.length === 0 ? (

          <div className="welcome">
            <div className="welcomeIcon">✦</div>

            <h1>
              چه کاری می‌تونم <span>برات انجام بدم؟</span>
            </h1>

            <p>
              سؤالت رو بپرس، ایده‌هات رو مطرح کن و با هوش مصنوعی گفتگو کن.
            </p>

            <div className="suggestions">

              <button onClick={() => setQuery("هوش مصنوعی چطور کار می‌کند؟")}>
                <span>✧</span>
                هوش مصنوعی چطور کار می‌کند؟
              </button>

              <button onClick={() => setQuery("یک ایده استارتاپی بهم پیشنهاد بده")}>
                <span>◈</span>
                ایده‌پردازی و استارتاپ
              </button>

              <button onClick={() => setQuery("در یادگیری برنامه نویسی کمکم کن")}>
                <span>⌘</span>
                برنامه‌نویسی
              </button>

              <button onClick={() => setQuery("یک متن حرفه‌ای برای من بنویس")}>
                <span>✎</span>
                نوشتن و تولید محتوا
              </button>

            </div>
          </div>

        ) : (

          <div className="messages">

            {messages.map((message, index) => (

              <div
                key={index}
                className={`messageRow ${message.role}`}
              >

                {message.role === "assistant" && (
                  <div className="messageAvatar">✦</div>
                )}

                <div className="messageBubble">
                  {message.content || (
                    loading && index === messages.length - 1
                      ? <span className="typing">در حال فکر کردن...</span>
                      : ""
                  )}
                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      <footer className="chatFooter">

        <div className="inputWrapper">

          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="پیامت رو اینجا بنویس..."
            rows={1}
            disabled={!ready || loading}
          />

          <button
            className="sendButton"
            onClick={sendMessage}
            disabled={!ready || !query.trim() || loading}
          >
            ↑
          </button>

        </div>

        <p className="footerText">
          هوش مصنوعی ممکن است اشتباه کند. پاسخ‌ها را بررسی کنید.
        </p>

      </footer>

    </main>
  );
}