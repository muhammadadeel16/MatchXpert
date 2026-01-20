import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAPI } from "../contextAPI"; // Import the context
import logo from "../assets/logo.png"; // Import the logo image

const Navbar = () => {
  const { user, Logout, credits } = useAPI(); // Get user state, credits, and Logout function from context
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false); // State to manage the menu toggle

  // Handle Login/Logout
  const handleAuthAction = () => {
    if (user) {
      Logout(); // Log out if the user is logged in
      navigate("/login");
    } else {
      navigate("/login"); // Navigate to login page if user is not logged in
    }
  };

  return (
    <header className="bg-gradient-to-b from-red-400 to-indigo-900 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Container */}
        <div>
          <Link to="/">
            <img
              src={logo}
              alt="MatchXpert Logo"
              className="h-16 w-auto md:h-20 lg:h-24"
            />
          </Link>
        </div>

        {/* Hamburger Icon (Visible on Mobile) */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-white text-2xl mr-4"
          >
            {isMenuOpen ? "✖" : "☰"} {/* Toggle between open/close icons */}
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          className={`
            ${isMenuOpen ? "block" : "hidden"} 
            md:flex md:space-x-8 text-white lato-bold text-center items-center mr-5
          `}
        >
        <Link
  to={user ? "/profile" : "#"} // Only navigate if logged in
  className={`hover:text-orange-400 ${!user ? "pointer-events-none opacity-50" : ""}`}
  title={!user ? "Please login to access this" : ""} // Optional tooltip
>
  Profile
</Link>

          {/* <Link to="/cv-preview" className="hover:text-orange-400">
            Resume Generator
          </Link>
           */}
          {/* <Link to="/user-reports" className="hover:text-orange-400">
            Report
          </Link> */}
          <Link
            to={user ? "/cv-preview" : "#"} // Only allow navigation if logged in
            className={`hover:text-orange-400 ${!user ? "pointer-events-none opacity-50" : ""}`}
          >
            Resume Generator
          </Link>

          <Link
            to={user ? "/cv-analysis" : "#"}
            className={`hover:text-orange-400 ${!user ? "pointer-events-none opacity-50" : ""}`}
          >
            Resume Analysis
          </Link>

          {/* <Link to="/user-pricing" className="hover:text-orange-400">
            Pricing
          </Link> */}

          {/* Credits Display */}
          {user && (
            <Link to="/buy-credits" className="flex items-center bg-white/20 px-4 py-2 rounded-full hover:bg-white/30 transition">
              <svg className="w-5 h-5 text-yellow-300 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
              </svg>
              <span className="font-bold">{credits}</span>
              <span className="ml-1 text-sm">Credits</span>
              {credits < 5 && (
                <svg className="w-4 h-4 ml-2 text-red-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
            </Link>
          )}

          {/* Combined Login/Logout Button */}
          <button
            onClick={handleAuthAction}
            className="py-2  px-4 md:px-6 text-white rounded-[29px] transition duration-200 transform hover:scale-105"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
            }}
            onMouseEnter={(e) =>
            (e.currentTarget.style.background =
              "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)")
            }
            onMouseLeave={(e) =>
            (e.currentTarget.style.background =
              "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)")
            }
          >
            {user ? "Logout" : "Login"}
          </button>
        </nav>
      </div>

      {/* Mobile Menu (Full-screen overlay when opened) */}
      {isMenuOpen && (
        <div className="md:hidden fixed top-0 left-0 w-full h-full bg-gradient-to-b from-red-400 to-indigo-900 z-50 flex flex-col items-center p-6 overflow-hidden">
          <button
            onClick={() => setIsMenuOpen(false)}
            className="text-white text-2xl mb-6 self-end"
          >
            ✖
          </button>
          <Link to="/profile" className="text-white hover:text-orange-400 mb-4">
            Profile
          </Link>
          <Link to="/cv-preview" className="text-white hover:text-orange-400 mb-4">
            Resume Generator
          </Link>

          <Link to="/cv-analysis" className="text-white hover:text-orange-400 mb-4">
            Resume Analysis
          </Link>

          {/* Credits Display in Mobile Menu */}
          {user && (
            <Link to="/buy-credits" className="flex items-center bg-white/20 px-4 py-2 rounded-full mb-4 hover:bg-white/30 transition" onClick={() => setIsMenuOpen(false)}>
              <svg className="w-5 h-5 text-yellow-300 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
              </svg>
              <span className="font-bold">{credits}</span>
              <span className="ml-1 text-sm">Credits</span>
              {credits < 5 && (
                <svg className="w-4 h-4 ml-2 text-red-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
            </Link>
          )}

          <button
            onClick={handleAuthAction}
            className="py-2 px-4 md:px-10 text-white rounded-[29px] transition duration-200 transform hover:scale-105"
            style={{
              background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
            }}
            onMouseEnter={(e) =>
            (e.currentTarget.style.background =
              "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)")
            }
            onMouseLeave={(e) =>
            (e.currentTarget.style.background =
              "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)")
            }
          >
            {user ? "Logout" : "Login"}
          </button>
        </div>
      )}

    </header>
  );
};

export default Navbar;