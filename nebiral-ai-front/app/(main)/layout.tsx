import ChatSidebar from "@/app/(main)/Aside/aside";
import ChatClient from "./chat/[uuid]/ChatClient";
import "./layout.css";

export default function ChatLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="chatLayout">
      <ChatSidebar />
      
      <main className="chatMain">
        {children}
      </main>
    </div>
  );
}