import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import Button from "../common/Button.jsx";
import Logo from "./Logo.jsx";
import MobileMenu from "./MobileMenu.jsx";
import { PUBLIC_LINKS, navClass } from "./navLinks.js";

const Navbar = () => {
  const { user, logout, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      setLogoutError("");
      // Leave protected pages first, so they do not redirect to /login.
      await navigate("/", { flushSync: true });
      await logout();
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  return (
    <header className="site-header sticky top-0 z-30 px-3 pt-3">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 rounded-full bg-surface/95 px-4 shadow-[0_8px_30px_rgb(22_104_197/0.14)] backdrop-blur">
        <Logo />
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 md:flex">
          {PUBLIC_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} viewTransition className={navClass}>{link.label}</NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!loading && !user && (
            <>
              <Button to="/login" variant="ghost">Log in</Button>
              <Button to="/register" variant="secondary">Register</Button>
            </>
          )}
          {user && (
            <>
              <Link to="/dashboard" viewTransition className="rounded-full px-3 py-2 text-sm font-semibold text-primary hover:bg-surface-2">{user.fullName.split(" ")[0]}</Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
              <Button to="/dashboard/add-listing" size="sm">Add your space</Button>
            </>
          )}
        </div>

        <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="ml-auto p-2 md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {logoutError && <p role="alert" className="container-page pb-2 text-sm text-danger">{logoutError}</p>}
      {menuOpen && <MobileMenu user={user} onLogout={handleLogout} onClose={() => setMenuOpen(false)} />}
    </header>
  );
};

export default Navbar;
