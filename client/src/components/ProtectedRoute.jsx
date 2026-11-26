
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
  const token = localStorage.getItem("opportunityhub_token");
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          message: "Please sign in to access this page.",
          from: location,
        }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
