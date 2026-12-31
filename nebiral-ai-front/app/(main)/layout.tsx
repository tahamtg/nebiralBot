import ChatSidebar from "@/app/(main)/Aside/aside";
import { Suspense } from "react";
import "./layout.css";

export default function ChatLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="chatLayout">
      <Suspense>
        <ChatSidebar />
        {children}
      </Suspense>
    </div>
  );
}