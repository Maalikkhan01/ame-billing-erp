import { NavLink } from "react-router-dom";

function Sidebar({ mobileOpen, closeSidebar }) {
  return (
    <aside id="ame-sidebar" className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-header">A M</div>

      <nav className="sidebar-menu">
        <NavLink
          onClick={closeSidebar}
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/billing"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Billing
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/hold-bills"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Hold Bills
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/bills"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Bills History
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/customers"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Customers
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/products"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Products
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/categories"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Category
        </NavLink>

        <div className="sidebar-section">Reports</div>

        <NavLink
          onClick={closeSidebar}
          to="/due-report"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Due Report
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/daily-report"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Daily Report
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/range-report"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Range Report
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/profit-report"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Profit Report
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/payment-report"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Payment Report
        </NavLink>

        <NavLink
          onClick={closeSidebar}
          to="/settings"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Settings
        </NavLink>

        <NavLink
          to="/security"
          onClick={closeSidebar}
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Security Center
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
