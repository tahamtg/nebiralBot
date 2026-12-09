"use client";
import { useRouter } from "next/navigation";

export default function ChatSidebar() {
const router = useRouter();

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

      <button className="newChat" onClick={() => router.push("/")}>
        <span className="newChatIcon">＋</span>
        <span>گفتگوی جدید</span>
      </button>

      <div className="sidebarSection">

        <div className="sectionHeader">
          <span className="sectionTitle">گفتگوهای اخیر</span>
          <span className="sectionCount">01</span>
        </div>

        <div className="sidebarItem active">
          <span className="conversationIcon">◈</span>
          <span className="conversationTitle">گفتگوی جدید</span>
          <span className="activeIndicator"></span>
        </div>

      </div>

      <div className="sidebarFooter">

        <div className="userAvatar">
          T
        </div>

        <div className="userInfo">
          <p>Guest User</p>
          <span>Free Plan</span>
        </div>

        <button className="userMenu">
          ⋯
        </button>

      </div>

    </aside>
  );
}