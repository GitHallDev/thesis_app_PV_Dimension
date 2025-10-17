import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Loader } from "lucide-react";
import SolarSystemSpinner from "@/core/common/loader";

export default function ProtectedRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading)
    return (
      <SolarSystemSpinner />
    );

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
