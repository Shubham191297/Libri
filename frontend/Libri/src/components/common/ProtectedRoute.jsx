
// import { Navigate, Outlet } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";

// function ProtectedRoute({ requiredRole, children }) {
//   const { user } = useAuth();

//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   if (requiredRole && user.role !== requiredRole) {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return children || <Outlet />;
// }

// export default ProtectedRoute;

import { Outlet } from "react-router-dom";

function ProtectedRoute({ children }) {
  // Temporary: allow access without login during development.
  return children || <Outlet />;
}

export default ProtectedRoute;