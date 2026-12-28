import Field from "./Field.jsx";

// options: [{ value, label }]
const Select = ({ label, error, hint, className, options, placeholder, ...props }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    {(controlProps) => (
      <select {...controlProps} {...props} className="field">
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    )}
  </Field>
);

export default Select;
