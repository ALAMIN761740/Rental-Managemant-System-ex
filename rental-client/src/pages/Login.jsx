import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Input from "../components/common/Input.jsx";
import Button from "../components/common/Button.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";

const Login = () => {
  const { login, error: sessionError } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = "Enter a valid email address";
    if (!values.password) found.password = "Enter your password";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await login(values); // GuestRoute then redirects automatically
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Welcome back</h1>
        <p className="text-sm text-muted">Log in to manage your listings.</p>
      </div>
      {(formError || sessionError) && <ErrorMessage message={formError || sessionError} />}
      <Input label="Email" type="email" name="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} />
      <Input label="Password" type="password" name="password" autoComplete="current-password" value={values.password} onChange={change} error={errors.password} />
      <Button type="submit" loading={submitting} className="w-full">Log in</Button>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link to="/register" state={location.state} className="font-semibold text-primary">Create an account</Link>
      </p>
    </form>
  );
};

export default Login;
