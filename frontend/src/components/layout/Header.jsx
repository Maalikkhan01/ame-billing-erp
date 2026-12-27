import { useNavigate } from "react-router-dom";

import "./Header.css";

function Header({ openSidebar, mobileOpen }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <header className="app-header no-print">
      <div className="header-left">
        <button type="button" className="menu-btn" onClick={openSidebar} aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="ame-sidebar">
          ☰
        </button>
        <span className="owner-badge">OWNER</span>
      </div>

      <div className="header-right">
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
