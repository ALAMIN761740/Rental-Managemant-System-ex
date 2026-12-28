import Field from "./Field.jsx";

const Textarea = ({ label, error, hint, className, rows = 4, ...props }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    {(controlProps) => <textarea {...controlProps} {...props} rows={rows} className="field resize-y" />}
  </Field>
);

export default Textarea;
