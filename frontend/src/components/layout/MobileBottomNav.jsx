import { NavLink } from "react-router-dom";
import { FiHome, FiFileText, FiBox, FiUsers, FiMenu } from "react-icons/fi";

import "./MobileBottomNav.css";

function MobileBottomNav() {
  return (
    <nav className="mobile-nav no-print" aria-label="Quick navigation">
      <NavLink to="/dashboard">
        <FiHome aria-hidden="true" />
        <span>Home</span>
      </NavLink>

      <NavLink to="/billing">
        <FiFileText aria-hidden="true" />
        <span>Billing</span>
      </NavLink>

      <NavLink to="/products">
        <FiBox aria-hidden="true" />
        <span>Products</span>
      </NavLink>

      <NavLink to="/customers">
        <FiUsers aria-hidden="true" />
        <span>Customers</span>
      </NavLink>

      <NavLink to="/due-report">
        <FiMenu aria-hidden="true" />
        <span>Due</span>
      </NavLink>
    </nav>
  );
}

export default MobileBottomNav;
