import { NavLink } from "react-router-dom";
import { Home, List, Plus, User } from "lucide-react";

const links = [
  { to: "/dashboard", label: "Overview", icon: Home, end: true },
  { to: "/dashboard/my-listings", label: "My listings", icon: List },
  { to: "/dashboard/add-listing", label: "Add listing", icon: Plus },
  { to: "/dashboard/profile", label: "Profile", icon: User },
];

const Sidebar = ({ onNavigate }) => (
  <nav aria-label="Dashboard" className="flex flex-col gap-1 lg:flex-row lg:justify-center">
    {links.map(({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onNavigate}
        viewTransition
        className={({ isActive }) =>
          `flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 ${isActive ? "bg-primary text-white" : "text-muted hover:bg-surface-2"}`
        }
      >
        <Icon className="size-4" aria-hidden="true" />
        {label}
      </NavLink>
    ))}
  </nav>
);

export default Sidebar;
