import { Link } from "react-router-dom";
import { CATEGORIES, DISTRICTS } from "../../utils/constants.js";
import Logo from "./Logo.jsx";

const Column = ({ title, links }) => (
  <div>
    <h2 className="mb-3 text-base font-semibold text-primary">{title}</h2>
    <ul className="space-y-1.5 text-sm text-muted">
      {links.map((link) => (
        <li key={link.to}><Link to={link.to} className="inline-block transition hover:translate-x-1 hover:text-primary">{link.label}</Link></li>
      ))}
    </ul>
  </div>
);

const Footer = () => (
  <footer className="mt-24 rounded-t-[2.5rem] bg-surface-2 pt-12 pb-6">
    <div className="container-page grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <Logo />
        <p className="mt-3 max-w-xs text-sm text-muted">Rooms, flats and workspaces across Bangladesh.</p>
      </div>
      <Column title="Spaces" links={CATEGORIES.map((item) => ({ to: `/listing?category=${item.value}`, label: item.label }))} />
      <Column title="Cities" links={DISTRICTS.slice(0, 8).map((name) => ({ to: `/listing?district=${name}`, label: name }))} />
      <Column title="Account" links={[{ to: "/dashboard/add-listing", label: "Add your space" }, { to: "/register", label: "Create an account" }]} />
    </div>
    <p className="container-page pt-8 text-xs text-muted">© {new Date().getFullYear()} RentSpace BD</p>
  </footer>
);

export default Footer;
