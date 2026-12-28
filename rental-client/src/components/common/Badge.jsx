const tones = {
  primary: "bg-surface-2 text-primary",
  success: "bg-green-100 text-success",
  warning: "bg-amber-100 text-warning",
  danger: "bg-red-100 text-danger",
  neutral: "bg-slate-100 text-muted",
};

const Badge = ({ tone = "neutral", children }) => (
  <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>
);

export default Badge;
