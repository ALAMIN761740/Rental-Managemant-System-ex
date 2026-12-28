import { NavLink } from "react-router-dom";
import Button from "../common/Button.jsx";
import { PUBLIC_LINKS, navClass } from "./navLinks.js";

const MobileMenu = ({ user, onLogout, onClose }) => (
  <nav aria-label="Mobile" className="drop-in container-page flex flex-col gap-1 border-t border-line py-3 md:hidden">
    {PUBLIC_LINKS.map((link) => (
      <NavLink key={link.to} to={link.to} end={link.end} onClick={onClose} className={navClass}>
        {link.label}
      </NavLink>
    ))}
    {user ? (
      <>
        <NavLink to="/dashboard" end onClick={onClose} className={navClass}>Dashboard</NavLink>
        <NavLink to="/dashboard/add-listing" onClick={onClose} className={navClass}>Add listing</NavLink>
        <Button variant="secondary" onClick={onLogout} className="mt-2">Log out</Button>
      </>
    ) : (
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button to="/login" variant="secondary" onClick={onClose}>Log in</Button>
        <Button to="/register" onClick={onClose}>Register</Button>
      </div>
    )}
  </nav>
);

export default MobileMenu;
