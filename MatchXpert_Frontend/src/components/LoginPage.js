// src/components/LoginPage.js
import React, { useState } from "react";
import { useAPI } from "../contextAPI";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import Navbar from "./Navbar";

const LoginPage = () => {
  const { Login } = useAPI();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const data = {
    email,
    password,
  };

  // Enhanced function to extract error message from backend responses
  const getErrorMessage = (error) => {
    console.log("Login Error Object:", error);
    
    // Handle network errors
    if (error?.code === 'ECONNABORTED' || error?.message === 'Network Error') {
      return "Network error. Please check your internet connection.";
    }
    
    // Check for axios error structure
    if (error?.response?.data) {
      const responseData = error.response.data;
      
      // Check for backend error structure from your code
      if (responseData.error) {
        return responseData.error;
      }
      
      // Check for status error structure
      if (responseData.status === "failed" && responseData.error) {
        return responseData.error;
      }
      
      // Check for message field
      if (responseData.message) {
        return responseData.message;
      }
      
      // If response.data is a string
      if (typeof responseData === 'string') {
        return responseData;
      }
    }
    
    // Check for error message directly
    if (error?.message) {
      return error.message;
    }
    
    return "Login failed. Please try again.";
  };

  // Function to determine if error is related to credentials
  const isCredentialError = (errorMessage) => {
    if (!errorMessage) return false;
    
    const credentialErrorKeywords = [
      "invalid email",
      "invalid password",
      "invalid credentials",
      "user not found",
      "incorrect password",
      "no account found",
      "email not found",
      "authentication failed",
      "wrong password",
      "wrong email"
    ];
    
    const lowerCaseMessage = errorMessage.toLowerCase();
    return credentialErrorKeywords.some(keyword => lowerCaseMessage.includes(keyword));
  };

  // Handle form submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Basic validation
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      setLoading(false);
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    try {
      const res = await Login(data);
      console.log("Response of login: ", res);
      
      if (res) {
        toast.success("Login successful!");
        navigate("/profile"); // Always navigate to profile page
      } else {
        // Handle case where res is undefined or null
        toast.error("Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login failed: ", error);
      
      // Extract and display error message
      const errorMessage = getErrorMessage(error);
      
      // Check if error is related to credentials and show generic message
      if (isCredentialError(errorMessage)) {
        toast.error("Invalid email or password. Please check your credentials.");
      } else {
        toast.error(errorMessage);
      }
      
      // Additional error handling based on status codes
      if (error?.response?.status === 400) {
        const errorData = error.response.data;
        if (errorData.error === "Email and password are required") {
          toast.error("Email and password are required.");
        } else if (errorData.error === "Email and password must be strings") {
          toast.error("Invalid input format. Please check your credentials.");
        }
      } else if (error?.response?.status === 401) {
        // Already handled by isCredentialError function
      } else if (error?.response?.status === 500) {
        const errorData = error.response.data;
        if (errorData.status === "failed" && errorData.error) {
          if (!isCredentialError(errorData.error)) {
            toast.error(errorData.error);
          }
        } else {
          toast.error("Server error. Please try again later.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-800 to-indigo-900">
        {/* Navbar */}
        <Navbar />
        
        {/* Centered Form Section */}
        <div className="flex flex-1 items-center justify-center px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white p-6 sm:p-8 md:p-10 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md">
            <h2 className="text-xl sm:text-2xl md:text-3xl text-center text-gray-800 poppins-semibold mb-6 sm:mb-8">
              Sign in to MatchXpert
            </h2>
            
            <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6" autoComplete="off">
              {/* Email Field */}
              <div>
                <label className="block text-gray-700 text-sm sm:text-base lato-black mb-2">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 sm:py-3 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="username"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-gray-700 text-sm sm:text-base lato-black mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full px-4 py-2 sm:py-3 pr-12 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm sm:text-base"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    minLength={6}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={togglePasswordVisibility}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <AiFillEyeInvisible size={20} className="sm:w-6 sm:h-6" />
                    ) : (
                      <AiFillEye size={20} className="sm:w-6 sm:h-6" />
                    )}
                  </button>
                </div>
                <div className="text-right mt-2">
                  <Link
                    to="/forgot-password"
                    className="text-xs sm:text-sm lato-bold text-gray-600 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                className={`w-full py-2 sm:py-3 text-white font-semibold rounded-lg transition duration-200 ${
                  loading ? "opacity-50 cursor-not-allowed" : "transform hover:scale-105"
                } text-sm sm:text-base`}
                style={{
                  background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                }}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            {/* Login Link */}
            <p className="text-center lato-bold mt-6 sm:mt-8 text-xs sm:text-sm md:text-base text-gray-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-red-500 lato-bold hover:underline"
              >
                Register now
              </Link>
            </p>
          </div>
        </div>

        {/* Toast Container for popup notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          style={{
            fontSize: '14px',
          }}
        />
      </div>
    </>
  );
};

export default LoginPage;