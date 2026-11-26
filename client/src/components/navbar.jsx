
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
      state: {
        message: "You have been logged out successfully.",
      },
    });
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        OpportunityHub
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/explore">Explore</Link>
        <Link to="/calendar">Calendar</Link>
        <Link to="/saved">Saved</Link>
        {token && <Link to="/applications">Applications</Link>}
      </div>

      <div className="nav-actions">
        {token ? (
          <>
            <span className="user-name">
              Hi, {user?.name || "User"}
            </span>

            <button
              type="button"
              className="signup-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <Link to="/register" className="signup-button">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
