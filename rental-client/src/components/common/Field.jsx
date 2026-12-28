import { useId } from "react";

// Label + control + error message. Used by Input, Select and Textarea.
const Field = ({ label, error, hint, className = "", children }) => {
  const id = useId();
  const messageId = `${id}-message`;
  const controlProps = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? messageId : undefined,
  };

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-muted">
          {label}
        </label>
      )}
      {children(controlProps)}
      {(error || hint) && (
        <p id={messageId} className={`mt-1 text-xs ${error ? "text-danger" : "text-muted"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
};

export default Field;
