import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ allowedRoles = null }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Wait while the saved session is being restored.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading application...
          </p>
        </div>
      </div>
    );
  }

  // Redirect users who are not authenticated.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Redirect users who do not have the required role.
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    if (user?.role === "patient") {
      return <Navigate to="/patient-portal" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  // Render the protected child route.
  return <Outlet />;
}

export default ProtectedRoute;
