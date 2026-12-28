import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Field from "./Field.jsx";

const Input = ({ label, error, hint, className, type = "text", ...props }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(controlProps) => (
        <div className="relative">
          <input
            {...controlProps}
            {...props}
            type={isPassword && visible ? "text" : type}
            className={`field ${isPassword ? "pr-11" : ""}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="absolute inset-y-0 right-0 px-3 text-muted hover:text-text"
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          )}
        </div>
      )}
    </Field>
  );
};

export default Input;
