import { LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "bg-surface-2 text-primary hover:bg-line",
  danger: "bg-danger text-white hover:brightness-110",
  ghost: "text-muted hover:bg-surface-2 hover:text-text",
};
const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2 text-base", lg: "px-7 py-3 text-lg" };

// Pass `to` to render a router link that looks like a button.
const Button = ({ variant = "primary", size = "md", loading, disabled, to, className = "", children, ...props }) => {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:scale-95 [a&]:hover:-translate-y-0.5 [a&]:hover:shadow-lg [a&]:active:scale-95 disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`;

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  return (
    <button type="button" className={classes} disabled={disabled || loading} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};

export default Button;
