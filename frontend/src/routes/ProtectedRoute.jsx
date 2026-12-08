
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaHeart } from "react-icons/fa";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until existing login session has been checked
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-dark px-5 text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10">
          <FaHeart className="animate-pulse text-3xl text-brand" />
        </div>

        <p className="text-sm text-gray-400">
          Verifying your LastLink session...
        </p>

        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
        </div>
      </div>
    );
  }

  // Redirect visitors who haven't signed in
  if (!user) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // Allow authenticated member to access child routes
  return <Outlet />;
}
