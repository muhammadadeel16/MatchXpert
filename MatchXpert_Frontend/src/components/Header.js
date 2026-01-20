// components/Header.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAPI } from "../contextAPI";
import logo from "../assets/logo.png";
import image from "../assets/default-profile.jpg";
import {
  FiFileText,
  FiUser,
  FiBarChart2,
  FiHome,
  FiCreditCard,
  FiLogOut,
  FiMenu,
  FiX,
  FiUpload,
  FiEdit3,
  FiChevronDown,
  FiHelpCircle,
  FiBookOpen,
  FiTarget
} from "react-icons/fi";

const Header = ({ 
  currentPage = "home", 
  title = "MatchXpert",
  showCredits = true,
  profileData,
  profileProgress,
  onTutorialOpen
}) => {
  const { user, Logout, credits } = useAPI();
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleAuthAction = () => {
    if (user) {
      Logout();
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage < 30) return '#D7354B';
    if (percentage < 60) return '#f59e0b';
    if (percentage < 80) return '#3b82f6';
    return '#10b981';
  };

  // Navigation items
  const navItems = [
    { id: "home", label: "Home", icon: <FiHome size={18} />, path: "/", type: "nav" },
    { id: "profile", label: "Profile", icon: <FiUser size={18} />, path: "/profile", type: "nav" },
    { id: "cv-preview", label: "Resume Generator", icon: <FiFileText size={18} />, path: "/cv-preview", type: "nav" },
    { id: "cv-analysis", label: "Resume Analysis", icon: <FiBarChart2 size={18} />, path: "/cv-analysis", type: "nav" },
  ];

  // Profile Dropdown Component
  const ProfileDropdown = () => (
    <div className="absolute right-0 mt-2 w-72 bg-gradient-to-b from-purple-900 to-indigo-900 border border-purple-700 rounded-xl shadow-xl z-50 overflow-hidden">
      <div className="p-4 border-b border-purple-700">
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="relative w-12 h-12">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="50%" 
                  cy="50%" 
                  r="46%" 
                  stroke="#374151" 
                  strokeWidth="2" 
                  fill="transparent" 
                />
                <circle
                  cx="50%"
                  cy="50%"
                  r="46%"
                  stroke={getProgressColor(profileProgress || 0)}
                  strokeWidth="2"
                  fill="transparent"
                  strokeDasharray={283}
                  strokeDashoffset={283 * (1 - (profileProgress || 0) / 100)}
                  className="transition-all duration-500"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden border-2 border-white bg-gray-800">
                <img
                  src={profileData?.userInfo?.profileUrl || image}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
            </p>
            <p className="text-xs text-gray-300 truncate">{profileData?.email || "user@example.com"}</p>
          </div>
        </div>
      </div>
      
      <div className="p-4">
        {profileProgress !== undefined && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-300">Profile Progress</span>
              <span className="text-xs font-bold text-white">{profileProgress || 0}%</span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${profileProgress || 0}%`,
                  backgroundColor: getProgressColor(profileProgress || 0)
                }}
              />
            </div>
          </div>
        )}
        
        <div className="space-y-2">
          <Link
            to="/cv-preview"
            onClick={() => setShowProfileDropdown(false)}
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
          >
            <FiFileText size={16} />
            <span>CV Generator</span>
          </Link>
          <Link
            to="/cv-analysis"
            onClick={() => setShowProfileDropdown(false)}
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
          >
            <FiBarChart2 size={16} />
            <span>CV Analysis</span>
          </Link>
          <Link
            to="/profile"
            onClick={() => setShowProfileDropdown(false)}
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
          >
            <FiUser size={16} />
            <span>Profile</span>
          </Link>

          {/* Buy Credits Section */}
          <div className="pt-2 mt-2 border-t border-purple-700">
            <Link
              to="/buy-credits"
              onClick={() => setShowProfileDropdown(false)}
              className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 rounded-lg transition-colors text-sm font-semibold"
            >
              <div className="flex items-center gap-2">
                <FiCreditCard size={16} />
                <span>Buy Credits</span>
              </div>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">{credits}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  // Mobile Sidebar Component
  const MobileSidebar = () => (
    <div className={`fixed top-14 sm:top-16 right-0 bottom-0 w-64 bg-gradient-to-b from-purple-900 to-indigo-900 border-l border-purple-700 transform transition-transform duration-300 z-40 lg:hidden ${
      isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
    }`}>
      <div className="h-full flex flex-col overflow-hidden">
      
        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors ${
                currentPage === item.id
                  ? "text-white bg-purple-700/30"
                  : "text-gray-300 hover:text-white hover:bg-purple-700/50"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        
          {/* Buy Credits Button */}
          {showCredits && (
            <div className="mt-4 pt-4 border-t border-purple-700">
              <Link
                to="/buy-credits"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-2">
                  <FiCreditCard size={18} />
                  <span className="font-semibold">Buy Credits</span>
                </div>
                <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs font-bold">{credits}</span>
              </Link>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <div className="p-4 border-t border-purple-700">
          <button
            onClick={() => {
              handleAuthAction();
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors font-medium"
          >
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Mobile Sidebar Overlay
  const MobileSidebarOverlay = () => (
    isMobileMenuOpen && (
      <div 
        className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        onClick={() => setIsMobileMenuOpen(false)}
      />
    )
  );

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700 shadow-lg">
        <div className="max-w-full mx-auto px-3 sm:px-4 lg:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Left: Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/" className="flex items-center">
                <img 
                  src={logo} 
                  alt="MatchXpert Logo" 
                  className="h-8 sm:h-10 w-auto" 
                />
                <span className="ml-2 text-lg sm:text-xl font-bold text-white hidden sm:inline">
                  {title}
                </span>
              </Link>
            </div>

            {/* Center: Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`${
                    currentPage === item.id 
                      ? "text-white font-medium border-b-2 border-white" 
                      : "text-gray-300 hover:text-white"
                  } transition-colors font-medium text-sm flex items-center gap-1.5`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* Right: Buttons and Mobile Menu */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop: Credits Display */}
              {showCredits && (
                <div className="hidden lg:flex items-center gap-2 bg-gradient-to-r from-purple-800 to-indigo-900 text-white px-3 py-1.5 rounded-lg border border-purple-700">
                  <FiCreditCard className="text-yellow-300" size={16} />
                  <span className="text-sm font-medium">{credits} Credits</span>
                </div>
              )}

              {/* Desktop: Logout Button */}
              <button
                onClick={handleAuthAction}
                className="hidden lg:flex items-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 py-1.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm font-medium"
              >
                <FiLogOut size={16} />
                <span>Logout</span>
              </button>

          

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden text-white p-1.5 sm:p-2 hover:bg-purple-700/30 rounded-lg transition-colors"
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <MobileSidebarOverlay />

      {/* Mobile Sidebar */}
      <MobileSidebar />
    </>
  );
};

export default Header;