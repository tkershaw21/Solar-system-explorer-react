import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Feedback from "../components/Feedback";

export default function ProtectedRoute() {
  const { user, loading, error } = useAuth();
  const location = useLocation();
  if (error) return <Feedback kind="error">{error}</Feedback>;
  if (loading) return <Feedback kind="loading">Checking your sign-in…</Feedback>;
  if (!user) return <Navigate to="/" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}
