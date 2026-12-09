"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};


export default function ChatClient() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const param = useParams<{ uuid: string }>()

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
      const response = await fetch(
        `http://localhost:8000/chat/res_from_bot/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: currentQuery,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Request failed");
      }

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

        {messages.length === 0 ? (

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
            disabled={loading}
          />

          <button
            className="sendButton"
            onClick={sendMessage}
            disabled={!query.trim() || loading}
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