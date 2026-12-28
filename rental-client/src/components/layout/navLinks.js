export const PUBLIC_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/listing", label: "Explore" },
];

export const navClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
    isActive ? "bg-surface-2 text-primary" : "text-muted hover:text-text"
  }`;
