import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import Loader from "../components/common/Loader.jsx";

// Only logged-in users may pass. The wanted page is remembered for after login.
export const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader label="Checking your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
};

// Login and register pages: a logged-in user is sent onward.
export const GuestRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  // Read the destination once. The location changes while redirecting.
  const [destination] = useState(() => location.state?.from || "/dashboard");

  if (loading) return <Loader label="Checking your session" />;
  if (user) return <Navigate to={destination} replace />;
  return <Outlet />;
};
