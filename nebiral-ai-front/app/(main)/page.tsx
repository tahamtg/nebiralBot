import ChatSidebar from "@/app/(main)/Aside/aside";
import ChatClient from "./chat/[uuid]/ChatClient";
import "./layout.css";

export default function ChatLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

      <main className="chatMain">
        {children}
        <ChatClient />
      </main>

  );
}