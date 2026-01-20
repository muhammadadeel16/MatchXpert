// import React, { useState, useEffect, useRef } from "react";

// import { useProfile } from "../../context/ProfileContext";
// import { Link, useNavigate, useLocation } from "react-router-dom";
// import { useAPI } from "../../contextAPI";
// import logo from "../../assets/logo.png";
// import image from "../../assets/default-profile.jpg";
// import UserInfo from "./UserInfoProfile";
// import Education from "./EducationProfile";
// import Experience from "./ExperienceProfile";
// import Certifications from "./CertificationsProfile";
// import Skills from "./SkillsProfile";
// import Projects from "./ProjectsProfile";
// import ProfileImporter from "../ProfileImporter";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";

// // Icon imports
// import {
//   FiHelpCircle,
//   FiX,
//   FiArrowRight,
//   FiArrowLeft,
//   FiCheck,
//   FiUser,
//   FiBook,
//   FiBriefcase,
//   FiAward,
//   FiCode,
//   FiFolder,
//   FiCamera,
//   FiFileText,
//   FiUpload,
//   FiHome,
//   FiBarChart2,
//   FiChevronDown,
//   FiChevronUp,
//   FiMenu,
//   FiLogOut,
//   FiSmile,
//   FiFile,
//   FiGrid,
//   FiTrendingUp,
//   FiDownload,
//   FiEdit3,
// } from "react-icons/fi";
// import { RiRocketLine } from "react-icons/ri";

// const ProfilePage = () => {
//   const { profileData, loading, fetchProfileData } = useProfile();
//   const { user, Logout, updateProfileImage, credits } = useAPI();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [openSection, setOpenSection] = useState("userInfo");
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [imagePreview, setImagePreview] = useState(null);
//   const [isUploading, setIsUploading] = useState(false);
//   const [showProfileTutorial, setShowProfileTutorial] = useState(false);
//   const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
//   const [profileProgress, setProfileProgress] = useState(0);
//   const [showImporter, setShowImporter] = useState(false);
//   const [importerType, setImporterType] = useState("resume");
//   const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
//   const [showProfileDropdown, setShowProfileDropdown] = useState(false);
//   const hasLoadedRef = useRef(false);
//   const hasTutorialShownRef = useRef(false);

//   // Tutorial steps with React Icons
//   const tutorialSteps = [
//     {
//       title: "Welcome to Your Profile",
//       description: "Build a complete profile to unlock powerful resume generation features.",
//       icon: <FiSmile className="text-white" size={24} />,
//       keyPoint: "Complete profiles get 3x more interviews"
//     },
//     {
//       title: "Smart Import",
//       description: "Import your resume or experience letters to save time.",
//       icon: <FiDownload className="text-white" size={24} />,
//       keyPoint: "AI extracts info with 95% accuracy"
//     },
//     {
//       title: "Profile Sections",
//       description: "Fill out each section to build a comprehensive profile.",
//       icon: <FiGrid className="text-white" size={24} />,
//       keyPoint: "6 easy-to-fill sections"
//     },
//     {
//       title: "Complete & Get Resume",
//       description: "Generate professional resumes instantly when your profile is complete.",
//       icon: <RiRocketLine className="text-white" size={24} />,
//       keyPoint: "Generate resumes in 2 minutes"
//     }
//   ];

//   // Calculate profile completion progress
//   const calculateProfileProgress = () => {
//     if (!profileData) return 0;
    
//     let completed = 0;
//     let total = 0;

//     // Personal Info
//     const userInfoFields = ['firstName', 'lastName', 'email', 'AboutMe', 'desiredJobTitle'];
//     total += userInfoFields.length;
//     userInfoFields.forEach(field => {
//       if (profileData.userInfo?.[field]?.toString().trim()) completed++;
//     });

//     // Education
//     if (profileData.education?.length > 0) completed++;
//     total++;

//     // Experience
//     if (profileData.experience?.length > 0) completed++;
//     total++;

//     // Skills
//     if (profileData.skills?.length > 0) completed++;
//     total++;

//     // Projects
//     if (profileData.projects?.length > 0) completed++;
//     total++;

//     // Certifications
//     if (profileData.certifications?.length > 0) completed++;
//     total++;

//     return Math.round((completed / total) * 100);
//   };

//   const getProgressColor = (percentage) => {
//     if (percentage < 30) return '#D7354B';
//     if (percentage < 60) return '#f59e0b';
//     if (percentage < 80) return '#3b82f6';
//     return '#10b981';
//   };

//   // Handle URL parameters for import
//   useEffect(() => {
//     const params = new URLSearchParams(location.search);
//     const importType = params.get("import");
    
//     if (importType === "resume" || importType === "experience") {
//       setImporterType(importType);
//       setShowImporter(true);
//       const cleanUrl = window.location.pathname;
//       window.history.replaceState({}, document.title, cleanUrl);
//     }
//   }, [location]);

//   useEffect(() => {
//     if (!hasLoadedRef.current) {
//       hasLoadedRef.current = true;
//       fetchProfileData();
//     }

//     // Check if tutorial has been shown during this session
//     if (!hasTutorialShownRef.current) {
//       // Check if user has EVER seen the tutorial
//       const hasEverSeenTutorial = localStorage.getItem('profileTutorialShown');
      
//       // Only show tutorial if NEVER seen before (first-time user on profile page)
//       if (!hasEverSeenTutorial) {
//         // Small delay to ensure everything is loaded
//         const timer = setTimeout(() => {
//           setShowProfileTutorial(true);
//           hasTutorialShownRef.current = true;
//         }, 1000);
//         return () => clearTimeout(timer);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     if (profileData?.userInfo?.profileUrl) {
//       setImagePreview(profileData.userInfo.profileUrl);
//     }
//     setProfileProgress(calculateProfileProgress());
//   }, [profileData]);

//   const handleAuthAction = () => {
//     showConfirmToast(
//       "Are you sure you want to logout?",
//       () => {
//         if (user) {
//           Logout();
//           navigate("/login");
//         } else {
//           navigate("/login");
//         }
//       }
//     );
//   };

//   const handleImageChange = async (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       if (file.size > 5 * 1024 * 1024) {
//         showErrorToast("Image size should be less than 5MB");
//         return;
//       }
      
//       const reader = new FileReader();
//       reader.onloadend = () => setImagePreview(reader.result);
//       reader.readAsDataURL(file);
      
//       await uploadImage(file);
//     }
//   };

//   const uploadImage = async (file) => {
//     setIsUploading(true);
//     const formData = new FormData();
//     formData.append("image", file);
    
//     try {
//       const response = await updateProfileImage(formData);
//       if (response.status === "success") {
//         showSuccessToast("Profile image updated!");
//         fetchProfileData();
//       }
//     } catch (error) {
//       showErrorToast("Failed to update profile image.");
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const handleSectionChange = (section) => {
//     setOpenSection(section);
//     setIsSidebarOpen(false);
//     setIsMobileDropdownOpen(false);
//   };

//   const handleTutorialComplete = () => {
//     setShowProfileTutorial(false);
//     // Mark as seen forever
//     localStorage.setItem('profileTutorialShown', 'true');
//   };

//   const handleManualTutorialOpen = () => {
//     // Reset to first step when manually opened
//     setCurrentTutorialStep(0);
//     setShowProfileTutorial(true);
//   };

//   const handleNextStep = () => {
//     if (currentTutorialStep < tutorialSteps.length - 1) {
//       setCurrentTutorialStep(currentTutorialStep + 1);
//     } else {
//       handleTutorialComplete();
//     }
//   };

//   const handlePreviousStep = () => {
//     if (currentTutorialStep > 0) {
//       setCurrentTutorialStep(currentTutorialStep - 1);
//     }
//   };

//   const handleImportResume = () => {
//     setImporterType("resume");
//     setShowImporter(true);
//     setIsSidebarOpen(false);
//   };

//   const handleImportExperience = () => {
//     setImporterType("experience");
//     setShowImporter(true);
//     setIsSidebarOpen(false);
//   };

//   const handleImporterSuccess = (result) => {
//     if (result.success || result.status === "success") {
//       fetchProfileData();
//       showSuccessToast("Data imported successfully!");
      
//       if (result.fileType === "resume") {
//         setOpenSection("userInfo");
//       } else if (result.fileType === "experience") {
//         setOpenSection("experience");
//       }
//     }
//   };

//   // Profile dropdown component for navbar
//   const ProfileDropdown = () => (
//     <div className="absolute right-0 mt-2 w-72 bg-gradient-to-b from-purple-900 to-indigo-900 border border-purple-700 rounded-xl shadow-xl z-50 overflow-hidden">
//       <div className="p-4 border-b border-purple-700">
//         <div className="flex items-center gap-3">
//           <div className="relative flex-shrink-0">
//             <div className="relative w-12 h-12">
//               <svg className="w-full h-full transform -rotate-90">
//                 <circle 
//                   cx="50%" 
//                   cy="50%" 
//                   r="46%" 
//                   stroke="#374151" 
//                   strokeWidth="2" 
//                   fill="transparent" 
//                 />
//                 <circle
//                   cx="50%"
//                   cy="50%"
//                   r="46%"
//                   stroke={getProgressColor(profileProgress)}
//                   strokeWidth="2"
//                   fill="transparent"
//                   strokeDasharray={283}
//                   strokeDashoffset={283 * (1 - profileProgress / 100)}
//                   className="transition-all duration-500"
//                   strokeLinecap="round"
//                 />
//               </svg>
//               <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden border-2 border-white bg-gray-800">
//                 <img
//                   src={imagePreview || profileData?.userInfo?.profileUrl || image}
//                   alt="Profile"
//                   className="w-full h-full object-cover"
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="flex-1 min-w-0">
//             <p className="text-sm font-medium text-white truncate">
//               {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
//             </p>
//             <p className="text-xs text-gray-300 truncate">{profileData?.email || "user@example.com"}</p>
//           </div>
//         </div>
//       </div>
      
//       <div className="p-4">
//         <div className="mb-4">
//           <div className="flex items-center justify-between mb-2">
//             <span className="text-xs text-gray-300">Profile Progress</span>
//             <span className="text-xs font-bold text-white">{profileProgress}%</span>
//           </div>
//           <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
//             <div 
//               className="h-full rounded-full transition-all duration-500"
//               style={{ 
//                 width: `${profileProgress}%`,
//                 backgroundColor: getProgressColor(profileProgress)
//               }}
//             />
//           </div>
//         </div>
        
//         <div className="space-y-2">
//           <button
//             onClick={() => {
//               setShowProfileDropdown(false);
//               navigate("/cv-preview");
//             }}
//             className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
//           >
//             <FiFileText size={16} />
//             <span>Resume Generator</span>
//           </button>
//           <button
//             onClick={() => {
//               setShowProfileDropdown(false);
//               navigate("/cv-analysis");
//             }}
//             className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
//           >
//             <FiBarChart2 size={16} />
//             <span>Resume Analysis</span>
//           </button>

//           {/* Buy Credits Section */}
//           <div className="pt-2 mt-2 border-t border-purple-700">
//             <button
//               onClick={() => {
//                 setShowProfileDropdown(false);
//                 navigate("/buy-credits");
//               }}
//               className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 rounded-lg transition-colors text-sm font-semibold"
//             >
//               <div className="flex items-center gap-2">
//                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
//                   <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
//                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
//                 </svg>
//                 <span>Buy Credits</span>
//               </div>
//               <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">{credits}</span>
//             </button>
//           </div>
//         </div>
//       </div>
      
//       <div className="border-t border-purple-700 p-4">
//         <button
//           onClick={handleAuthAction}
//           className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-2.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm font-medium"
//         >
//           <FiLogOut size={16} />
//           <span>Logout</span>
//         </button>
//       </div>
//     </div>
//   );

//   // Responsive tutorial modal
//   const ProfileTutorialModal = () => {
//     if (!tutorialSteps || tutorialSteps.length === 0 || currentTutorialStep >= tutorialSteps.length) {
//       return null;
//     }

//     const currentStep = tutorialSteps[currentTutorialStep];
//     const progress = ((currentTutorialStep + 1) / tutorialSteps.length) * 100;
//     const isFirstTime = !localStorage.getItem('profileTutorialShown');

//     return (
//       <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-2 sm:p-4">
//         <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl w-full max-w-md border border-gray-700 shadow-2xl mx-2 sm:mx-4">
//           {/* Header */}
//           <div className="p-4 sm:p-6 border-b border-gray-700">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-2 sm:p-3 rounded-lg">
//                   {currentStep.icon}
//                 </div>
//                 <div>
//                   <h2 className="text-lg sm:text-xl font-bold text-white">
//                     {isFirstTime ? "Welcome to Your Profile!" : "Profile Guide"}
//                   </h2>
//                   <p className="text-xs text-gray-400">Step {currentTutorialStep + 1} of {tutorialSteps.length}</p>
//                 </div>
//               </div>
//               <button
//                 onClick={handleTutorialComplete}
//                 className="text-gray-400 hover:text-white transition-colors p-1"
//                 aria-label="Close tutorial"
//               >
//                 <FiX size={20} />
//               </button>
//             </div>
            
//             {/* Progress Bar */}
//             <div className="mt-4">
//               <div className="flex items-center justify-between text-xs mb-1">
//                 <span className="text-gray-300">Progress</span>
//                 <span className="font-semibold text-white">{Math.round(progress)}%</span>
//               </div>
//               <div className="w-full bg-gray-700 rounded-full h-2">
//                 <div
//                   className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
//                   style={{ width: `${progress}%` }}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Content */}
//           <div className="p-4 sm:p-6">
//             <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3">
//               {currentStep.title}
//             </h3>
//             <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base">
//               {currentStep.description}
//             </p>
            
//             <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 sm:p-4">
//               <div className="flex items-start gap-3">
//                 <div className="mt-0.5">
//                   <FiTrendingUp className="text-green-400" size={18} />
//                 </div>
//                 <p className="text-sm sm:text-base text-gray-200">
//                   {currentStep.keyPoint}
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Navigation */}
//           <div className="p-4 sm:p-6 border-t border-gray-700">
//             <div className="flex items-center justify-between gap-3">
//               <button
//                 onClick={handlePreviousStep}
//                 disabled={currentTutorialStep === 0}
//                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
//                   currentTutorialStep === 0
//                     ? 'text-gray-500 cursor-not-allowed'
//                     : 'text-white hover:bg-gray-800 border border-gray-700'
//                 }`}
//               >
//                 <FiArrowLeft />
//                 <span className="hidden xs:inline">Previous</span>
//               </button>

//               <div className="flex items-center gap-2 sm:gap-3">
//                 <button
//                   onClick={handleTutorialComplete}
//                   className="text-sm text-gray-400 hover:text-white px-3 py-2.5"
//                 >
//                   {isFirstTime ? "Skip Tutorial" : "Close"}
//                 </button>
//                 <button
//                   onClick={handleNextStep}
//                   className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-4 sm:px-6 py-2.5 rounded-lg font-semibold transition-all"
//                 >
//                   {currentTutorialStep === tutorialSteps.length - 1 ? (
//                     <>
//                       <span>{isFirstTime ? "Get Started" : "Got it!"}</span>
//                       <FiCheck size={18} />
//                     </>
//                   ) : (
//                     <>
//                       <span className="hidden xs:inline">Next</span>
//                       <FiArrowRight />
//                     </>
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-t-4 border-b-4 border-white mx-auto mb-4" />
//           <p className="text-white font-semibold text-lg sm:text-xl">Loading your profile...</p>
//         </div>
//       </div>
//     );
//   }

//   const sectionIcons = {
//     userInfo: <FiUser className="text-white" size={18} />,
//     experience: <FiBriefcase className="text-white" size={18} />,
//     education: <FiBook className="text-white" size={18} />,
//     skills: <FiCode className="text-white" size={18} />,
//     projects: <FiFolder className="text-white" size={18} />,
//     certifications: <FiAward className="text-white" size={18} />,
//   };

//   const sectionLabels = {
//     userInfo: "Personal Info",
//     experience: "Experience",
//     education: "Education",
//     skills: "Skills",
//     projects: "Projects",
//     certifications: "Certifications",
//   };

//   // Navigation items for sidebar
//   const navItems = [
//     // Main Navigation Links
//     { id: "home", label: "Home", icon: <FiHome size={18} />, path: "/", type: "nav" },
//     { id: "cv-preview", label: "Resume Generator", icon: <FiFileText size={18} />, path: "/cv-preview", type: "nav" },
//     { id: "profile", label: "Profile", icon: <FiUser size={18} />, path: "/profile", type: "nav" },
//     { id: "cv-analysis", label: "Resume Analysis", icon: <FiBarChart2 size={18} />, path: "/cv-analysis", type: "nav" },
    
//     // Profile Sections
//     { id: "userInfo", label: "Personal Info", icon: <FiUser size={18} />, type: "section" },
//     { id: "experience", label: "Experience", icon: <FiBriefcase size={18} />, type: "section" },
//     { id: "education", label: "Education", icon: <FiBook size={18} />, type: "section" },
//     { id: "skills", label: "Skills", icon: <FiCode size={18} />, type: "section" },
//     { id: "projects", label: "Projects", icon: <FiFolder size={18} />, type: "section" },
//     { id: "certifications", label: "Certifications", icon: <FiAward size={18} />, type: "section" },
//   ];

//   // Profile component for mobile sidebar
//   const MobileProfileSection = () => (
//     <div className="p-4 border-b border-purple-700">
//       <div className="flex items-center gap-3 mb-3">
//         <div className="relative w-12 h-12">
//           <svg className="w-full h-full transform -rotate-90">
//             <circle 
//               cx="50%" 
//               cy="50%" 
//               r="46%" 
//               stroke="#374151" 
//               strokeWidth="2" 
//               fill="transparent" 
//             />
//             <circle
//               cx="50%"
//               cy="50%"
//               r="46%"
//               stroke={getProgressColor(profileProgress)}
//               strokeWidth="2"
//               fill="transparent"
//               strokeDasharray={283}
//               strokeDashoffset={283 * (1 - profileProgress / 100)}
//               className="transition-all duration-500"
//               strokeLinecap="round"
//             />
//           </svg>
//           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden border-2 border-white bg-gray-800">
//             <img
//               src={imagePreview || profileData?.userInfo?.profileUrl || image}
//               alt="Profile"
//               className="w-full h-full object-cover"
//             />
//           </div>
//         </div>
//         <div className="flex-1 min-w-0">
//           <p className="text-sm font-medium text-white truncate">
//             {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
//           </p>
//           <p className="text-xs text-gray-300 truncate">{profileData?.email || "user@example.com"}</p>
//         </div>
//       </div>
//       <div className="space-y-2">
//         <div className="flex items-center justify-between text-xs">
//           <span className="text-gray-300">Profile Progress</span>
//           <span className="font-bold text-white">{profileProgress}%</span>
//         </div>
//         <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
//           <div 
//             className="h-full rounded-full transition-all duration-500"
//             style={{ 
//               width: `${profileProgress}%`,
//               backgroundColor: getProgressColor(profileProgress)
//             }}
//           />
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
//       {/* Tutorial Modal - Shows automatically only for first-time users */}
//       {showProfileTutorial && <ProfileTutorialModal />}

//       {/* Importer Modal */}
//       {showImporter && (
//         <div className="fixed inset-0 z-[9999]">
//           <ProfileImporter
//             onSuccess={handleImporterSuccess}
//             onClose={() => setShowImporter(false)}
//             initialType={importerType}
//           />
//         </div>
//       )}

//       {/* Navbar */}
//       <header className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700 shadow-lg">
//         <div className="max-w-full mx-auto px-3 sm:px-4 lg:px-6">
//           <div className="flex items-center justify-between h-14 sm:h-16">
//             {/* Left: Logo */}
//             <div className="flex items-center gap-2 sm:gap-3">
//               <Link to="/" className="flex items-center">
//                 <img 
//                   src={logo} 
//                   alt="MatchXpert Logo" 
//                   className="h-8 sm:h-10 w-auto" 
//                 />
//                 <span className="ml-2 text-lg sm:text-xl font-bold text-white hidden sm:inline">
//                   MatchXpert
//                 </span>
//               </Link>
//             </div>

//             {/* Center: Desktop Navigation - HIDDEN since we're moving to sidebar */}
//             <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6">
//               <Link 
//                 to="/" 
//                 className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
//               >
//                 <FiHome size={16} />
//                 <span>Home</span>
//               </Link>
//               <Link 
//                 to="/profile" 
//                 className="text-white font-medium border-b-2 border-white text-sm flex items-center gap-1.5"
//               >
//                 <FiUser size={16} />
//                 <span>Profile</span>
//               </Link>
//               <Link 
//                 to="/cv-preview" 
//                 className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
//               >
//                 <FiFileText size={16} />
//                 <span>Resume Generator</span>
//               </Link>
              
//               <Link 
//                 to="/cv-analysis" 
//                 className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
//               >
//                 <FiBarChart2 size={16} />
//                 <span>Resume Analysis</span>
//               </Link>
//             </nav>

//             {/* Right Side - Profile & Actions */}
//             <div className="flex items-center gap-2 sm:gap-3">
//               {/* Desktop Profile Display */}
//               <div className="hidden lg:flex items-center gap-3">
//                 {/* Import Button */}
//                 <button
//                   onClick={handleImportResume}
//                   className="flex items-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm"
//                 >
//                   <FiUpload size={16} />
//                   <span>Import Resume</span>
//                 </button>

//                 {/* Profile Dropdown Trigger */}
//                 <div className="relative">
//                   <button
//                     onClick={() => setShowProfileDropdown(!showProfileDropdown)}
//                     className="flex items-center gap-3 hover:bg-purple-700/30 p-2 rounded-lg transition-colors"
//                   >
//                     <div className="text-right hidden lg:block">
//                       <p className="text-sm font-medium text-white">
//                         {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
//                       </p>
//                       <p className="text-xs text-gray-300">Profile: {profileProgress}%</p>
//                     </div>
//                     <div className="relative w-10 h-10">
//                       <svg className="w-full h-full transform -rotate-90">
//                         <circle 
//                           cx="50%" 
//                           cy="50%" 
//                           r="45%" 
//                           stroke="#374151" 
//                           strokeWidth="2" 
//                           fill="transparent" 
//                         />
//                         <circle
//                           cx="50%"
//                           cy="50%"
//                           r="45%"
//                           stroke={getProgressColor(profileProgress)}
//                           strokeWidth="2"
//                           fill="transparent"
//                           strokeDasharray={283}
//                           strokeDashoffset={283 * (1 - profileProgress / 100)}
//                           className="transition-all duration-500"
//                           strokeLinecap="round"
//                         />
//                       </svg>
//                       <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full overflow-hidden border border-white bg-gray-800">
//                         <img
//                           src={imagePreview || profileData?.userInfo?.profileUrl || image}
//                           alt="Profile"
//                           className="w-full h-full object-cover"
//                         />
//                       </div>
//                     </div>
//                   </button>
                  
//                   {/* Profile Dropdown */}
//                   {showProfileDropdown && (
//                     <>
//                       <div 
//                         className="fixed inset-0 z-40"
//                         onClick={() => setShowProfileDropdown(false)}
//                       />
//                       <ProfileDropdown />
//                     </>
//                   )}
//                 </div>
//               </div>

//               {/* Mobile Menu Button */}
//               <button
//                 onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//                 className="lg:hidden text-white p-1.5 sm:p-2 hover:bg-purple-700/30 rounded-lg transition-colors"
//                 aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
//               >
//                 {isSidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
//               </button>
//             </div>
//           </div>
//         </div>

        
//       </header>
      

//       {/* Mobile Sidebar Overlay */}
//       {isSidebarOpen && (
//         <div 
//           className="fixed inset-0 bg-black/50 z-30 lg:hidden"
//           onClick={() => setIsSidebarOpen(false)}
//         />
        
//       )}
        
//       {/* Mobile Sidebar */}
//       <div className={`fixed top-14 sm:top-16 right-0 bottom-0 w-64 sm:w-72 bg-gradient-to-b from-purple-900 to-indigo-900 border-l border-purple-700 transform transition-transform duration-300 ease-in-out z-30 lg:hidden ${
//         isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
//       }`}>
//         <div className="h-full flex flex-col overflow-hidden">
//           {/* Profile Section at top */}
          
//           <MobileProfileSection />

//           {/* Import Buttons */}
//           <div className="p-4 border-b border-purple-700">
//             <div className="space-y-3">
//               <button
//                 onClick={handleImportResume}
//                 className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors"
//               >
//                 <FiUpload size={18} />
//                 <span className="font-medium">Import Resume</span>
//               </button>
//               <button
//                 onClick={handleImportExperience}
//                 className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#4030BB] to-[#160134] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#5030CC] hover:to-[#260154] transition-colors"
//               >
//                 <FiEdit3 size={18} />
//                 <span className="font-medium">Add Experience</span>
//               </button>

//               {/* Buy Credits Button */}
//               <button
//                 onClick={() => {
//                   setIsSidebarOpen(false);
//                   navigate("/buy-credits");
//                 }}
//                 className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 sm:p-3.5 rounded-lg transition-colors"
//               >
//                 <div className="flex items-center gap-2">
//                   <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
//                     <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
//                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
//                   </svg>
//                   <span className="font-semibold">Buy Credits</span>
//                 </div>
//                 <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs font-bold">{credits}</span>
//               </button>
//             </div>
//           </div>

//           {/* Navigation Links */}
//           <div className="flex-1 overflow-y-auto">
//             {/* Main Navigation */}
//             <div className="p-4">
//               <h3 className="text-xs uppercase text-gray-400 font-semibold mb-2">Navigation</h3>
//               <div className="space-y-1">
//                 {navItems
//                   .filter(item => item.type === "nav")
//                   .map((item) => (
//                     <Link
//                       key={item.id}
//                       to={item.path}
//                       className="flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors text-gray-300 hover:text-white hover:bg-purple-700/50"
//                       onClick={() => setIsSidebarOpen(false)}
//                     >
//                       {item.icon}
//                       <span className="font-medium">{item.label}</span>
//                     </Link>
//                   ))}
//               </div>
//             </div>

//             {/* Profile Sections */}
//             <div className="p-4">
//               <h3 className="text-xs uppercase text-gray-400 font-semibold mb-2">Profile Sections</h3>
//               <div className="space-y-1">
//                 {navItems
//                   .filter(item => item.type === "section")
//                   .map((item) => (
//                     <button
//                       key={item.id}
//                       onClick={() => handleSectionChange(item.id)}
//                       className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors ${
//                         openSection === item.id
//                           ? "bg-gradient-to-r from-[#4030BB] to-[#160134] text-white border border-purple-500"
//                           : "text-gray-300 hover:bg-purple-700/50 hover:text-white"
//                       }`}
//                     >
//                       {item.icon}
//                       <span className="font-medium">{item.label}</span>
//                       {openSection === item.id && (
//                         <div className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
//                       )}
//                     </button>
//                   ))}
//               </div>
//             </div>
//           </div>

//           {/* Logout Button */}
//           <div className="p-4 border-t border-purple-700">
//             <button
//               onClick={handleAuthAction}
//               className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors font-medium"
//             >
//               <FiLogOut size={18} />
//               <span>Logout</span>
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Desktop Sidebar */}
//       <div className="hidden lg:flex fixed top-16 left-0 bottom-0 w-64 bg-gradient-to-b from-purple-900 to-indigo-900 border-r border-purple-700 z-30">
//         <div className="w-full h-full flex flex-col overflow-hidden">
        
//           {/* Navigation Section */}
//           <div className="flex-1 overflow-y-auto">
            

//             {/* Profile Sections */}
//             <div className="p-4">
//               <h3 className="text-xs uppercase text-gray-400 font-semibold mb-3 px-2">Profile Sections</h3>
//               <div className="space-y-1.5">
//                 {navItems
//                   .filter(item => item.type === "section")
//                   .map((item) => (
//                     <button
//                       key={item.id}
//                       onClick={() => handleSectionChange(item.id)}
//                       className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
//                         openSection === item.id
//                           ? "bg-gradient-to-r from-[#4030BB] to-[#160134] text-white shadow-lg border border-purple-500"
//                           : "text-gray-300 hover:bg-purple-700/50 hover:text-white hover:translate-x-1"
//                       }`}
//                     >
//                       {item.icon}
//                       <span className="font-medium">{item.label}</span>
//                       {openSection === item.id && (
//                         <div className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
//                       )}
//                     </button>
//                   ))}
//               </div>
//             </div>
//           </div>

//           {/* Logout Button - Added to bottom */}
//           <div className="p-4 border-t border-purple-700">
//             <button
//               onClick={handleAuthAction}
//               className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors font-medium"
//             >
//               <FiLogOut size={18} />
//               <span>Logout</span>
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <main className="pt-14 sm:pt-16 min-h-screen lg:pl-64">
//         <div className="p-3 sm:p-4 md:p-5 lg:p-6">
//           {/* Section Content */}
//           <div className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-700/50 shadow-lg">
//             <div className="p-3 sm:p-4 md:p-5 lg:p-6">
//               {openSection === "userInfo" && <UserInfo profileData={profileData} />}
//               {openSection === "education" && <Education profileData={profileData} />}
//               {openSection === "experience" && <Experience profileData={profileData} />}
//               {openSection === "certifications" && <Certifications profileData={profileData} />}
//               {openSection === "skills" && <Skills profileData={profileData} />}
//               {openSection === "projects" && <Projects profileData={profileData} />}
//             </div>
//           </div>
//         </div>
//       </main>

//       {/* Floating Help Button - Allows users to manually open tutorial anytime */}
//       <button
//         onClick={handleManualTutorialOpen}
//         className="fixed z-40 bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
//         title="Open Profile Guide"
//         style={{
//           bottom: 'calc(4rem + env(safe-area-inset-bottom))',
//           right: '1rem',
//         }}
//         aria-label="Open profile tutorial"
//       >
//         <FiHelpCircle size={22} />
//       </button>

//       <ToastContainer 
//         position="top-right" 
//         autoClose={3000}
//         theme="dark"
//         className="mt-16"
//       />
//     </div>
//   );
// };

// export default ProfilePage;

import React, { useState, useEffect, useRef } from "react";
import { useProfile } from "../../context/ProfileContext";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAPI } from "../../contextAPI";
import logo from "../../assets/logo.png";
import image from "../../assets/default-profile.jpg";
import UserInfo from "./UserInfoProfile";
import Education from "./EducationProfile";
import Experience from "./ExperienceProfile";
import Certifications from "./CertificationsProfile";
import Skills from "./SkillsProfile";
import Projects from "./ProjectsProfile";
import ProfileImporter from "../ProfileImporter";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";

// Icon imports
import {
  FiHelpCircle,
  FiX,
  FiArrowRight,
  FiArrowLeft,
  FiCheck,
  FiUser,
  FiBook,
  FiBriefcase,
  FiAward,
  FiCode,
  FiFolder,
  FiCamera,
  FiFileText,
  FiUpload,
  FiHome,
  FiBarChart2,
  FiChevronDown,
  FiChevronUp,
  FiMenu,
  FiLogOut,
  FiSmile,
  FiFile,
  FiGrid,
  FiTrendingUp,
  FiDownload,
  FiEdit3,
} from "react-icons/fi";
import { RiRocketLine } from "react-icons/ri";

const ProfilePage = () => {
  const { profileData, loading, fetchProfileData } = useProfile();
  const { user, Logout, updateProfileImage, credits, refreshCredits } = useAPI();
  const navigate = useNavigate();
  const location = useLocation();
  const [openSection, setOpenSection] = useState("userInfo");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showProfileTutorial, setShowProfileTutorial] = useState(false);
  const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
  const [profileProgress, setProfileProgress] = useState(0);
  const [showImporter, setShowImporter] = useState(false);
  const [importerType, setImporterType] = useState("resume");
  const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const hasLoadedRef = useRef(false);
  const hasTutorialShownRef = useRef(false);

  // Tutorial steps with React Icons - Updated with credit info
  const tutorialSteps = [
    {
      title: "Welcome to Your Profile",
      description: "Build a complete profile to unlock powerful resume generation features.",
      icon: <FiSmile className="text-white" size={24} />,
      keyPoint: "Complete profiles get 3x more interviews"
    },
    {
      title: "Smart Import",
      description: "Manually enter details for free, or use credits to import your resume (2 credit) or experience letters (1 credit) to save time.",
      icon: <FiDownload className="text-white" size={24} />,
      keyPoint: "AI extracts info with 95% accuracy"
    },
    {
      title: "Profile Sections",
      description: "Fill out each section to build a comprehensive profile. All manual entry is completely free!",
      icon: <FiGrid className="text-white" size={24} />,
      keyPoint: "6 easy-to-fill sections"
    },
    {
      title: "Complete & Get Resume",
      description: "Generate professional resumes instantly when your profile is complete.",
      icon: <RiRocketLine className="text-white" size={24} />,
      keyPoint: "Generate resumes in 2 minutes"
    }
  ];

  // Check if user has seen tutorial on first login
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchProfileData();
    }

    // Check if tutorial has been shown during this session
    if (!hasTutorialShownRef.current) {
      // Check if user has EVER seen the tutorial
      const hasEverSeenTutorial = localStorage.getItem('profileTutorialShown');

      // Only show tutorial if NEVER seen before (first-time user on profile page)
      if (!hasEverSeenTutorial) {
        // Small delay to ensure everything is loaded
        const timer = setTimeout(() => {
          setShowProfileTutorial(true);
          hasTutorialShownRef.current = true;
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Calculate profile completion progress
  const calculateProfileProgress = () => {
    if (!profileData) return 0;

    let completed = 0;
    let total = 0;

    // Personal Info
    const userInfoFields = ['firstName', 'lastName', 'email', 'AboutMe', 'desiredJobTitle'];
    total += userInfoFields.length;
    userInfoFields.forEach(field => {
      if (profileData.userInfo?.[field]?.toString().trim()) completed++;
    });

    // Education
    if (profileData.education?.length > 0) completed++;
    total++;

    // Experience
    if (profileData.experience?.length > 0) completed++;
    total++;

    // Skills
    if (profileData.skills?.length > 0) completed++;
    total++;

    // Projects
    if (profileData.projects?.length > 0) completed++;
    total++;

    // Certifications
    if (profileData.certifications?.length > 0) completed++;
    total++;

    return Math.round((completed / total) * 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage < 30) return '#D7354B';
    if (percentage < 60) return '#f59e0b';
    if (percentage < 80) return '#3b82f6';
    return '#10b981';
  };

  // Handle URL parameters for import
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const importType = params.get("import");

    if (importType === "resume" || importType === "experience") {
      setImporterType(importType);
      setShowImporter(true);
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, [location]);

  useEffect(() => {
    if (profileData?.userInfo?.profileUrl) {
      setImagePreview(profileData.userInfo.profileUrl);
    }
    setProfileProgress(calculateProfileProgress());
  }, [profileData]);

  const handleAuthAction = () => {
    showConfirmToast(
      "Are you sure you want to logout?",
      () => {
        if (user) {
          Logout();
          navigate("/login");
        } else {
          navigate("/login");
        }
      }
    );
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showErrorToast("Image size should be less than 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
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
        showSuccessToast("Profile image updated!");
        fetchProfileData();
      }
    } catch (error) {
      showErrorToast("Failed to update profile image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSectionChange = (section) => {
    setOpenSection(section);
    setIsSidebarOpen(false);
    setIsMobileDropdownOpen(false);
  };

  const handleTutorialComplete = () => {
    setShowProfileTutorial(false);
    // Mark as seen forever
    localStorage.setItem('profileTutorialShown', 'true');
  };

  const handleManualTutorialOpen = () => {
    // Reset to first step when manually opened
    setCurrentTutorialStep(0);
    setShowProfileTutorial(true);
  };

  const handleNextStep = () => {
    if (currentTutorialStep < tutorialSteps.length - 1) {
      setCurrentTutorialStep(currentTutorialStep + 1);
    } else {
      handleTutorialComplete();
    }
  };

  const handlePreviousStep = () => {
    if (currentTutorialStep > 0) {
      setCurrentTutorialStep(currentTutorialStep - 1);
    }
  };

  const handleImportResume = () => {
    setImporterType("resume");
    setShowImporter(true);
    setIsSidebarOpen(false);
  };

  const handleImportExperience = () => {
    setImporterType("experience");
    setShowImporter(true);
    setIsSidebarOpen(false);
  };

  const handleImporterSuccess = (result) => {
    if (result.success || result.status === "success") {
      fetchProfileData();
      // Refresh credits after successful import
      refreshCredits();
      
      showSuccessToast("Data imported successfully!");

      if (result.fileType === "resume") {
        setOpenSection("userInfo");
      } else if (result.fileType === "experience") {
        setOpenSection("experience");
      }
    }
  };

  // Profile dropdown component for navbar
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
                  stroke={getProgressColor(profileProgress)}
                  strokeWidth="2"
                  fill="transparent"
                  strokeDasharray={283}
                  strokeDashoffset={283 * (1 - profileProgress / 100)}
                  className="transition-all duration-500"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden border-2 border-white bg-gray-800">
                <img
                  src={imagePreview || profileData?.userInfo?.profileUrl || image}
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
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-300">Profile Progress</span>
            <span className="text-xs font-bold text-white">{profileProgress}%</span>
          </div>
          <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${profileProgress}%`,
                backgroundColor: getProgressColor(profileProgress)
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => {
              setShowProfileDropdown(false);
              navigate("/cv-preview");
            }}
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
          >
            <FiFileText size={16} />
            <span>Resume Generator</span>
          </button>
          <button
            onClick={() => {
              setShowProfileDropdown(false);
              navigate("/cv-analysis");
            }}
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white hover:bg-purple-700/50 p-2 rounded-lg transition-colors text-sm"
          >
            <FiBarChart2 size={16} />
            <span>Resume Analysis</span>
          </button>

          {/* Buy Credits Section */}
          <div className="pt-2 mt-2 border-t border-purple-700">
            <button
              onClick={() => {
                setShowProfileDropdown(false);
                navigate("/buy-credits");
              }}
              className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 rounded-lg transition-colors text-sm font-semibold"
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                </svg>
                <span>Buy Credits</span>
              </div>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">{credits}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-purple-700 p-4">
        <button
          onClick={handleAuthAction}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-2.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm font-medium"
        >
          <FiLogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  // Updated ProfileTutorialModal component with clearer credit information
  const ProfileTutorialModal = () => {
    if (!tutorialSteps || tutorialSteps.length === 0 || currentTutorialStep >= tutorialSteps.length) {
      return null;
    }

    const currentStep = tutorialSteps[currentTutorialStep];
    const progress = ((currentTutorialStep + 1) / tutorialSteps.length) * 100;
    const isFirstTime = !localStorage.getItem('profileTutorialShown');

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-2 sm:p-4">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl w-full max-w-md border border-gray-700 shadow-2xl mx-2 sm:mx-4">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-2 sm:p-3 rounded-lg">
                  {currentStep.icon}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {isFirstTime ? "Welcome to Your Profile!" : "Profile Guide"}
                  </h2>
                  <p className="text-xs text-gray-400">Step {currentTutorialStep + 1} of {tutorialSteps.length}</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfileTutorial(false)}
                className="text-gray-400 hover:text-white transition-colors p-1"
                aria-label="Close tutorial"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-300">Progress</span>
                <span className="font-semibold text-white">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 sm:p-6">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3">
              {currentStep.title}
            </h3>
            <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base">
              {currentStep.description}
            </p>

            {currentTutorialStep === 1 && (
              <div className="mb-4 sm:mb-6 p-4 bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-700/50 rounded-lg">
                <h4 className="font-bold text-white mb-2 text-sm">Credit Information:</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">Manually entering details:</span>
                    <span className="text-green-400 font-bold">FREE</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">Importing a resume:</span>
                    <span className="text-yellow-400 font-bold">2 credit</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">Importing experience letters:</span>
                    <span className="text-yellow-400 font-bold">1 credit</span>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 sm:p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <FiTrendingUp className="text-green-400" size={18} />
                </div>
                <p className="text-sm sm:text-base text-gray-200">
                  {currentStep.keyPoint}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-4 sm:p-6 border-t border-gray-700">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setCurrentTutorialStep(currentTutorialStep - 1)}
                disabled={currentTutorialStep === 0}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
                  currentTutorialStep === 0
                    ? 'text-gray-500 cursor-not-allowed'
                    : 'text-white hover:bg-gray-800 border border-gray-700'
                }`}
              >
                <FiArrowLeft />
                <span className="hidden xs:inline">Previous</span>
              </button>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={handleTutorialComplete}
                  className="text-sm text-gray-400 hover:text-white px-3 py-2.5"
                >
                  {isFirstTime ? "Skip Tutorial" : "Close"}
                </button>
                <button
                  onClick={() => setCurrentTutorialStep(currentTutorialStep + 1)}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-4 sm:px-6 py-2.5 rounded-lg font-semibold transition-all"
                >
                  {currentTutorialStep === tutorialSteps.length - 1 ? (
                    <>
                      <span>{isFirstTime ? "Get Started" : "Got it!"}</span>
                      <FiCheck size={18} />
                    </>
                  ) : (
                    <>
                      <span className="hidden xs:inline">Next</span>
                      <FiArrowRight />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-t-4 border-b-4 border-white mx-auto mb-4" />
          <p className="text-white font-semibold text-lg sm:text-xl">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const sectionIcons = {
    userInfo: <FiUser className="text-white" size={18} />,
    experience: <FiBriefcase className="text-white" size={18} />,
    education: <FiBook className="text-white" size={18} />,
    skills: <FiCode className="text-white" size={18} />,
    projects: <FiFolder className="text-white" size={18} />,
    certifications: <FiAward className="text-white" size={18} />,
  };

  const sectionLabels = {
    userInfo: "Personal Info",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    certifications: "Certifications",
  };

  // Navigation items for sidebar - UPDATED with Resume instead of CV
  const navItems = [
    // Main Navigation Links
    { id: "home", label: "Home", icon: <FiHome size={18} />, path: "/", type: "nav" },
    { id: "resume-preview", label: "Resume Generator", icon: <FiFileText size={18} />, path: "/cv-preview", type: "nav" },
    { id: "profile", label: "Profile", icon: <FiUser size={18} />, path: "/profile", type: "nav" },
    { id: "resume-analysis", label: "Resume Analysis", icon: <FiBarChart2 size={18} />, path: "/cv-analysis", type: "nav" },

    // Profile Sections
    { id: "userInfo", label: "Personal Info", icon: <FiUser size={18} />, type: "section" },
    { id: "experience", label: "Experience", icon: <FiBriefcase size={18} />, type: "section" },
    { id: "education", label: "Education", icon: <FiBook size={18} />, type: "section" },
    { id: "skills", label: "Skills", icon: <FiCode size={18} />, type: "section" },
    { id: "projects", label: "Projects", icon: <FiFolder size={18} />, type: "section" },
    { id: "certifications", label: "Certifications", icon: <FiAward size={18} />, type: "section" },
  ];

  // Profile component for mobile sidebar
  const MobileProfileSection = () => (
    <div className="p-4 border-b border-purple-700">
      <div className="flex items-center gap-3 mb-3">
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
              stroke={getProgressColor(profileProgress)}
              strokeWidth="2"
              fill="transparent"
              strokeDasharray={283}
              strokeDashoffset={283 * (1 - profileProgress / 100)}
              className="transition-all duration-500"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden border-2 border-white bg-gray-800">
            <img
              src={imagePreview || profileData?.userInfo?.profileUrl || image}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
          </p>
          <p className="text-xs text-gray-300 truncate">{profileData?.email || "user@example.com"}</p>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-300">Profile Progress</span>
          <span className="font-bold text-white">{profileProgress}%</span>
        </div>
        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${profileProgress}%`,
              backgroundColor: getProgressColor(profileProgress)
            }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
      {/* Tutorial Modal - Shows automatically only for first-time users */}
      {showProfileTutorial && <ProfileTutorialModal />}

      {/* Importer Modal */}
      {showImporter && (
        <div className="fixed inset-0 z-[9999]">
          <ProfileImporter
            onSuccess={handleImporterSuccess}
            onClose={() => setShowImporter(false)}
            initialType={importerType}
            onBuyCredits={() => navigate("/buy-credits")}
          />
        </div>
      )}

      {/* Navbar */}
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
                  MatchXpert
                </span>
              </Link>
            </div>

            {/* Center: Desktop Navigation - UPDATED with Resume instead of CV */}
            <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              <Link
                to="/"
                className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
              >
                <FiHome size={16} />
                <span>Home</span>
              </Link>
              <Link
                to="/profile"
                className="text-white font-medium border-b-2 border-white text-sm flex items-center gap-1.5"
              >
                <FiUser size={16} />
                <span>Profile</span>
              </Link>
              <Link
                to="/cv-preview"
                className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
              >
                <FiFileText size={16} />
                <span>Resume Generator</span>
              </Link>

              <Link
                to="/cv-analysis"
                className="text-gray-300 hover:text-white transition-colors font-medium text-sm flex items-center gap-1.5"
              >
                <FiBarChart2 size={16} />
                <span>Resume Analysis</span>
              </Link>
            </nav>

            {/* Right Side - Profile & Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop Profile Display */}
              <div className="hidden lg:flex items-center gap-3">
                {/* Import Button */}
                <button
                  onClick={handleImportResume}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm"
                >
                  <FiUpload size={16} />
                  <span>Import Resume</span>
                </button>

                {/* Profile Dropdown Trigger */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center gap-3 hover:bg-purple-700/30 p-2 rounded-lg transition-colors"
                  >
                    <div className="text-right hidden lg:block">
                      <p className="text-sm font-medium text-white">
                        {profileData?.userInfo?.firstName || "User"} {profileData?.userInfo?.lastName || ""}
                      </p>
                      <p className="text-xs text-gray-300">Profile: {profileProgress}%</p>
                    </div>
                    <div className="relative w-10 h-10">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="50%"
                          cy="50%"
                          r="45%"
                          stroke="#374151"
                          strokeWidth="2"
                          fill="transparent"
                        />
                        <circle
                          cx="50%"
                          cy="50%"
                          r="45%"
                          stroke={getProgressColor(profileProgress)}
                          strokeWidth="2"
                          fill="transparent"
                          strokeDasharray={283}
                          strokeDashoffset={283 * (1 - profileProgress / 100)}
                          className="transition-all duration-500"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full overflow-hidden border border-white bg-gray-800">
                        <img
                          src={imagePreview || profileData?.userInfo?.profileUrl || image}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </button>

                  {/* Profile Dropdown */}
                  {showProfileDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowProfileDropdown(false)}
                      />
                      <ProfileDropdown />
                    </>
                  )}
                </div>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden text-white p-1.5 sm:p-2 hover:bg-purple-700/30 rounded-lg transition-colors"
                aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
              >
                {isSidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed top-14 sm:top-16 right-0 bottom-0 w-64 sm:w-72 bg-gradient-to-b from-purple-900 to-indigo-900 border-l border-purple-700 transform transition-transform duration-300 ease-in-out z-30 lg:hidden ${
        isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="h-full flex flex-col overflow-hidden">
          {/* Profile Section at top */}
          <MobileProfileSection />

          {/* Import Buttons */}
          <div className="p-4 border-b border-purple-700">
            <div className="space-y-3">
              <button
                onClick={handleImportResume}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors"
              >
                <FiUpload size={18} />
                <span className="font-medium">Import Resume</span>
              </button>
              <button
                onClick={handleImportExperience}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#4030BB] to-[#160134] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#5030CC] hover:to-[#260154] transition-colors"
              >
                <FiEdit3 size={18} />
                <span className="font-medium">Add Experience</span>
              </button>

              {/* Buy Credits Button */}
              <button
                onClick={() => {
                  setIsSidebarOpen(false);
                  navigate("/buy-credits");
                }}
                className="w-full flex items-center justify-between gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white p-3 sm:p-3.5 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold">Buy Credits</span>
                </div>
                <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs font-bold">{credits}</span>
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto">
            {/* Main Navigation */}
            <div className="p-4">
              <h3 className="text-xs uppercase text-gray-400 font-semibold mb-2">Navigation</h3>
              <div className="space-y-1">
                {navItems
                  .filter(item => item.type === "nav")
                  .map((item) => (
                    <Link
                      key={item.id}
                      to={item.path}
                      className="flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors text-gray-300 hover:text-white hover:bg-purple-700/50"
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  ))}
              </div>
            </div>

            {/* Profile Sections */}
            <div className="p-4">
              <h3 className="text-xs uppercase text-gray-400 font-semibold mb-2">Profile Sections</h3>
              <div className="space-y-1">
                {navItems
                  .filter(item => item.type === "section")
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSectionChange(item.id)}
                      className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors ${
                        openSection === item.id
                          ? "bg-gradient-to-r from-[#4030BB] to-[#160134] text-white border border-purple-500"
                          : "text-gray-300 hover:bg-purple-700/50 hover:text-white"
                      }`}
                    >
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                      {openSection === item.id && (
                        <div className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      )}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <div className="p-4 border-t border-purple-700">
            <button
              onClick={handleAuthAction}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 sm:p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors font-medium"
            >
              <FiLogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex fixed top-16 left-0 bottom-0 w-64 bg-gradient-to-b from-purple-900 to-indigo-900 border-r border-purple-700 z-30">
        <div className="w-full h-full flex flex-col overflow-hidden">
          {/* Navigation Section */}
          <div className="flex-1 overflow-y-auto">
            {/* Profile Sections */}
            <div className="p-4">
              <h3 className="text-xs uppercase text-gray-400 font-semibold mb-3 px-2">Profile Sections</h3>
              <div className="space-y-1.5">
                {navItems
                  .filter(item => item.type === "section")
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSectionChange(item.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
                        openSection === item.id
                          ? "bg-gradient-to-r from-[#4030BB] to-[#160134] text-white shadow-lg border border-purple-500"
                          : "text-gray-300 hover:bg-purple-700/50 hover:text-white hover:translate-x-1"
                      }`}
                    >
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                      {openSection === item.id && (
                        <div className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      )}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Logout Button - Added to bottom */}
          <div className="p-4 border-t border-purple-700">
            <button
              onClick={handleAuthAction}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3.5 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors font-medium"
            >
              <FiLogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="pt-14 sm:pt-16 min-h-screen lg:pl-64">
        <div className="p-3 sm:p-4 md:p-5 lg:p-6">
          {/* Section Content */}
          <div className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-700/50 shadow-lg">
            <div className="p-3 sm:p-4 md:p-5 lg:p-6">
              {openSection === "userInfo" && <UserInfo profileData={profileData} />}
              {openSection === "education" && <Education profileData={profileData} />}
              {openSection === "experience" && <Experience profileData={profileData} />}
              {openSection === "certifications" && <Certifications profileData={profileData} />}
              {openSection === "skills" && <Skills profileData={profileData} />}
              {openSection === "projects" && <Projects profileData={profileData} />}
            </div>
          </div>
        </div>
      </main>

      {/* Floating Help Button - Allows users to manually open tutorial anytime */}
      <button
        onClick={handleManualTutorialOpen}
        className="fixed z-40 bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
        title="Open Profile Guide"
        style={{
          bottom: 'calc(4rem + env(safe-area-inset-bottom))',
          right: '1rem',
        }}
        aria-label="Open profile tutorial"
      >
        <FiHelpCircle size={22} />
      </button>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="dark"
        className="mt-16"
      />
    </div>
  );
};

export default ProfilePage;