import { CircleAlert } from "lucide-react";
import Button from "./Button.jsx";

const ErrorMessage = ({ message, onRetry, className = "" }) => (
  <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger ${className}`}>
    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
    <span className="flex-1">{message}</span>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

export default ErrorMessage;
