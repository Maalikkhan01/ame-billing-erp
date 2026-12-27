import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileBottomNav from "./MobileBottomNav";

import "./layout.css";

function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();

  const isDraftPreview =
    location.pathname.startsWith("/hold-bills/") &&
    location.pathname.endsWith("/preview");
  const hideBottomNav = location.pathname.startsWith("/invoice") || isDraftPreview;
  return (
    <div className={`main-layout${hideBottomNav ? " ame-document-layout" : ""}${isDraftPreview ? " ame-draft-layout" : ""}`}>
      <Sidebar
        mobileOpen={mobileOpen}
        closeSidebar={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <div className="layout-content">
        <Header openSidebar={() => setMobileOpen((open) => !open)} mobileOpen={mobileOpen} />

        <div className="page-content">{children}</div>
      </div>

      {!hideBottomNav && <MobileBottomNav />}
    </div>
  );
}

export default MainLayout;
