import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAPI } from "../contextAPI"; // Import the useAPI hook

const ProtectedRoute = ({ element }) => {
  const { user } = useAPI();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user !== null) {
      setLoading(false); // Stop loading when user data is available
    }
  }, [user]);

  // If still loading user, return null to prevent rendering
  if (loading) return null;

  // If no user is found, redirect to login page
  if (!user) {
    return <Navigate to="/login" />;
  }

  return element; // If user exists, render the protected route
};

export default ProtectedRoute;
