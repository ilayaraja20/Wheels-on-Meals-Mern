import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {

  const { user, loading } = useAuth();
  if(loading){
    return <div>Loading...</div>;
  }
  // If user not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Normalize role
  const role = user.role?.toLowerCase().trim();

  // If role not allowed
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;