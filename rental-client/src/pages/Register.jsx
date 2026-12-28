import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Input from "../components/common/Input.jsx";
import Select from "../components/common/Select.jsx";
import Button from "../components/common/Button.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";
import { PHONE_PATTERN, PROFESSIONS, capitalize } from "../utils/constants.js";

const validate = (values) => {
  const errors = {};
  if (values.fullName.trim().length < 3) errors.fullName = "Enter at least 3 characters";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "Enter a valid email address";
  if (values.password.length < 8) errors.password = "Use at least 8 characters";
  if (values.confirmPassword !== values.password) errors.confirmPassword = "Passwords do not match";
  if (values.phone && !PHONE_PATTERN.test(values.phone.trim())) errors.phone = "Use a number like 01712345678";
  return errors;
};

const Register = () => {
  const { register } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ fullName: "", email: "", phone: "", profession: "other", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const data = { ...values };
      delete data.confirmPassword; // only needed for the check above
      await register(data);
    } catch (error) {
      setErrors(error.errors);
      setFormError(error.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        <p className="text-sm text-muted">It takes less than a minute.</p>
      </div>
      {formError && <ErrorMessage message={formError} />}
      <Input label="Full name" autoComplete="name" {...bind("fullName")} />
      <Input label="Email" type="email" autoComplete="email" {...bind("email")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Phone (optional)" type="tel" autoComplete="tel" {...bind("phone")} />
        <Select label="Profession" {...bind("profession")} options={PROFESSIONS.map((value) => ({ value, label: capitalize(value) }))} />
      </div>
      <Input label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...bind("password")} />
      <Input label="Confirm password" type="password" autoComplete="new-password" {...bind("confirmPassword")} />
      <Button type="submit" loading={submitting} className="w-full">Create account</Button>
      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" state={location.state} className="font-semibold text-primary">Log in</Link>
      </p>
    </form>
  );
};

export default Register;
