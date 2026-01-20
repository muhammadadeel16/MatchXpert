import React, { useState, useEffect } from "react";
import image from "../assets/default-profile.jpg";
import { useAPI } from "../contextAPI";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaUser,
  FaGraduationCap,
  FaBriefcase,
  FaAward,
  FaLightbulb,
  FaFolder,
  FaCamera,
  FaCrown
} from "react-icons/fa";
import { calculateProfileProgress, getProgressColor } from "../components/utils/profileProgress";

const Sidebar = ({ profileData, setOpenSection, openSection }) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const { updateProfileImage } = useAPI();

  const progress = calculateProfileProgress(profileData);
  const progressColor = getProgressColor(progress);

  useEffect(() => {
    if (profileData?.userInfo?.profileUrl) {
      setImagePreview(profileData?.userInfo?.profileUrl);
    }
  }, [profileData]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please upload a valid image file");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      await uploadImage(file);
    }
  };

  const uploadImage = async (file) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await updateProfileImage(formData);
      if (response.status === "success") {
        toast.success("Profile image updated successfully!");
        setImagePreview(response.data.profileUrl);
        if (profileData?.userInfo) {
          profileData.userInfo.profileUrl = response.data.profileUrl;
        }
      } else {
        toast.error("Failed to update profile image.");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        error?.response?.data?.message || "Failed to update profile image."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const menuItems = [
    {
      id: "userInfo",
      label: "Personal Information",
      icon: <FaUser className="w-5 h-5" />,
    },
    {
      id: "education",
      label: "Education",
      icon: <FaGraduationCap className="w-5 h-5" />,
    },
    {
      id: "experience",
      label: "Experience",
      icon: <FaBriefcase className="w-5 h-5" />,
    },
    {
      id: "certifications",
      label: "Certifications",
      icon: <FaAward className="w-5 h-5" />,
    },
    {
      id: "skills",
      label: "Skills",
      icon: <FaLightbulb className="w-5 h-5" />,
    },
    {
      id: "projects",
      label: "Projects",
      icon: <FaFolder className="w-5 h-5" />,
    },
  ];

  return (
    <div className="h-full bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900 text-white flex flex-col shadow-2xl overflow-y-auto custom-scrollbar">
      {/* Profile Section */}
      <div className="flex flex-col items-center p-6 border-b border-golden/30 bg-gradient-to-r from-indigo-800 to-purple-800">
        {/* Profile Image with Progress Circle */}
        <div className="relative">
          <div className="relative w-32 h-32">
            {/* Circular Progress Bar */}
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              {/* Background Circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="4"
                fill="none"
              />
              {/* Progress Circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={progressColor}
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * progress) / 100}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            
            {/* Profile Image */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full border-4 border-golden shadow-2xl overflow-hidden bg-gray-200 transition-all duration-300 hover:border-golden-light hover:shadow-golden">
                <img
                  src={imagePreview || profileData?.userInfo?.profileUrl || image}
                  alt="Profile"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                />
                {isUploading && (
                  <div className="absolute inset-0 flex justify-center items-center bg-black/70 backdrop-blur-sm">
                    <div className="w-8 h-8 border-4 border-t-4 border-golden border-solid rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Percentage */}
            <div className="absolute -bottom-2 -left-2 bg-gray-800 rounded-full w-10 h-10 flex items-center justify-center border-2 border-white shadow-lg">
              <span className="text-xs font-bold text-white">{progress}%</span>
            </div>

            {/* Upload Button */}
            <label
              htmlFor="imageUpload"
              className="absolute -bottom-2 -right-2 bg-gradient-to-r from-golden to-yellow-500 hover:from-yellow-400 hover:to-golden text-white rounded-full p-3 cursor-pointer shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-golden group"
              title="Upload new profile picture"
            >
              <FaCamera className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <input
                type="file"
                id="imageUpload"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
                disabled={isUploading}
              />
            </label>
          </div>
        </div>

        {/* User Info */}
        <div className="mt-4 text-center">
          <h3 className="text-xl font-bold bg-gradient-to-r from-golden to-yellow-200 bg-clip-text text-transparent">
            {profileData?.firstName} {profileData?.lastName}
          </h3>
          <p className="text-gray-300 text-sm mt-2 break-words max-w-full px-2">
            {profileData?.email}
          </p>
          
          {/* Progress Text */}
          <div className="mt-3">
            <div className="flex items-center justify-center gap-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: progressColor }}
              ></div>
              <span className="text-xs text-gray-300">
                Profile {progress}% Complete
              </span>
            </div>
          </div>
        </div>

        {/* Premium Badge */}
        <div className="mt-3 flex items-center gap-2 bg-gradient-to-r from-golden/20 to-yellow-500/20 border border-golden/30 rounded-full px-4 py-1.5">
          <FaCrown className="w-3 h-3 text-golden" />
          <span className="text-xs font-semibold text-golden">PREMIUM USER</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <div className="mb-4 px-2">
          <h4 className="text-xs font-semibold text-golden/80 uppercase tracking-wider">
            Dashboard Menu
          </h4>
        </div>
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex items-center gap-3 text-sm font-medium group relative overflow-hidden ${
                  openSection === item.id
                    ? "bg-gradient-to-r from-golden/20 to-yellow-500/20 text-golden shadow-lg border border-golden/30 transform scale-105"
                    : "text-gray-300 hover:bg-white/5 hover:text-white hover:transform hover:scale-102"
                }`}
                onClick={() => setOpenSection(item.id)}
              >
                {/* Active indicator */}
                {openSection === item.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-golden to-yellow-400 rounded-r-full"></div>
                )}
                
                {/* Icon with golden effect when active */}
                <div className={`transition-all duration-300 ${
                  openSection === item.id 
                    ? "text-golden transform scale-110" 
                    : "text-gray-400 group-hover:text-golden"
                }`}>
                  {item.icon}
                </div>
                
                <span className="font-medium">{item.label}</span>
                
                {/* Hover arrow */}
                <div className={`ml-auto transition-all duration-300 ${
                  openSection === item.id 
                    ? "text-golden opacity-100" 
                    : "text-gray-400 opacity-0 group-hover:opacity-100"
                }`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-golden/20 bg-gradient-to-r from-indigo-800 to-purple-800">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-2 h-2 bg-golden rounded-full animate-pulse"></div>
            <p className="text-xs text-golden font-semibold">Online</p>
          </div>
          <p className="text-xs text-gray-400">© 2024 MatchXpert</p>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(99, 102, 241, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #fbbf24, #f59e0b);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #f59e0b, #d97706);
        }
        
        /* Golden text gradient */
        .text-golden {
          color: #fbbf24;
        }
        
        .border-golden {
          border-color: #fbbf24;
        }
        
        .bg-golden {
          background-color: #fbbf24;
        }
        
        .shadow-golden {
          box-shadow: 0 0 20px rgba(251, 191, 36, 0.3);
        }
        
        .text-golden-light {
          color: #fef3c7;
        }
        
        .border-golden-light {
          border-color: #fef3c7;
        }
      `}</style>
    </div>
  );
};

export default Sidebar;