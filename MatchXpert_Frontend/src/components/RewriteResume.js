// import React, { useState, useRef, useEffect, useCallback } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useAPI } from "../contextAPI";
// import Header from "./Header"; // Changed from Navbar to Header
// import html2pdf from "html2pdf.js";
// import CVTemplate1 from "./Template/Cvtemplate1";
// import CVTemplate2 from "./Template/Cvtemplate2";
// import CVTemplate3 from "./Template/Cvtemplate3";
// import CVTemplate4 from "./Template/Cvtemplate4";
// import CVTemplate5 from "./Template/Cvtemplate5";
// import { 
//   FiFileText, 
//   FiDownload, 
//   FiArrowLeft, 
//   FiArrowRight,
//   FiCheck, 
//   FiHelpCircle, 
//   FiX, 
//   FiStar,
//   FiAward,
//   FiEdit3,
//   FiInfo,
//   FiTrendingUp,
//   FiRefreshCw,
//   FiBookOpen,
//   FiTarget,
//   FiClipboard,
//   FiBriefcase,
//   FiUser
// } from "react-icons/fi";

// const RewriteCV = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { ReWriteCV } = useAPI();
//   const [userData, setUserData] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(1);
//   const [showInstructions, setShowInstructions] = useState(false);
//   const cvRef = useRef();
//   const hasFetchedData = useRef(false); // To track if API has been called

//   // Get fileId from location state
//   const fileId = location.state?.fileId;

//   const templates = [
//     {
//       id: 1,
//       name: "Classic",
//       description: "Professional gradient design",
//       color: "from-purple-600 to-indigo-600",
//       icon: <FiFileText className="text-white" />,
//       premium: false
//     },
//     {
//       id: 2,
//       name: "Modern", 
//       description: "Clean minimalist layout",
//       color: "from-cyan-500 to-blue-600",
//       icon: <FiClipboard className="text-white" />,
//       premium: false
//     },
//     {
//       id: 3,
//       name: "Elegant",
//       description: "Sophisticated sidebar design", 
//       color: "from-emerald-500 to-green-600",
//       icon: <FiBriefcase className="text-white" />,
//       premium: false
//     },
//     {
//       id: 4,
//       name: "Bold",
//       description: "Dynamic two-column style",
//       color: "from-orange-500 to-red-500",
//       icon: <FiAward className="text-white" />,
//       premium: false
//     },
//     {
//       id: 5,
//       name: "Creative",
//       description: "Vibrant and colorful design",
//       color: "from-amber-500 to-orange-500",
//       icon: <FiStar className="text-white" />,
//       premium: true
//     }
//   ];

//   // Show instructions modal when user first visits the page
//   useEffect(() => {
//     const hasSeenRewriteInstructions = localStorage.getItem('hasSeenRewriteInstructions');
//     if (!hasSeenRewriteInstructions) {
//       setShowInstructions(true);
//       localStorage.setItem('hasSeenRewriteInstructions', 'true');
//     }
//   }, []);

//   // Memoized fetch function to prevent re-creation
//   const fetchCVData = useCallback(async () => {
//     if (!fileId || hasFetchedData.current) {
//       return;
//     }

//     setIsLoading(true);
//     hasFetchedData.current = true; // Mark as called
    
//     try {
//       const response = await ReWriteCV(fileId);
//       console.log("CV Data received:", response);
      
//       if (response && response.data) {
//         setUserData(response.data);
//       } else {
//         throw new Error("Invalid response format");
//       }
//     } catch (error) {
//       console.error("Error fetching CV data:", error);
//       hasFetchedData.current = false; // Reset on error
      
//       if (error.response?.status === 400) {
//         navigate("/user-pricing");
//         alert("Insufficient credit. Please purchase credits.");
//       } else {
//         alert("Failed to load CV data. Please try again.");
//         navigate("/user-reports");
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   }, [fileId, ReWriteCV, navigate]);

//   // Effect to fetch data - runs only once
//   useEffect(() => {
//     if (!fileId) {
//       alert("No CV data found. Redirecting...");
//       navigate("/user-reports");
//       return;
//     }

//     fetchCVData();

//     // Cleanup function
//     return () => {
//       // Optional cleanup if needed
//     };
//   }, [fileId, fetchCVData, navigate]);

//   const downloadPDF = () => {
//     const element = cvRef.current;
//     const templateName = templates.find((t) => t.id === selectedTemplate)?.name || "CV";
    
//     const options = {
//       margin: 0,
//       filename: `${userData.firstName}_${userData.lastName}_${templateName}_Rewritten.pdf`,
//       image: { type: 'jpeg', quality: 1 },
//       html2canvas: { 
//         scale: 4,
//         useCORS: true,
//         letterRendering: true,
//         logging: false
//       },
//       jsPDF: { 
//         unit: 'mm', 
//         format: 'a4', 
//         orientation: 'portrait',
//         compress: false
//       }
//     };
    
//     html2pdf().set(options).from(element).save();
//   };

//   const getTemplateComponent = (templateId) => {
//     switch (templateId) {
//       case 1:
//         return CVTemplate1;
//       case 2:
//         return CVTemplate2;
//       case 3:
//         return CVTemplate3;
//       case 4:
//         return CVTemplate4;
//       case 5:
//         return CVTemplate5;
//       default:
//         return CVTemplate1;
//     }
//   };

//   // Instructions Modal for CV Analysis
//   const InstructionsModal = () => (
//     <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
//           <div className="flex items-center justify-between">
//             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
//               <FiHelpCircle size={28} />
//               About Your Rewritten CV
//             </h2>
//             <button
//               onClick={() => setShowInstructions(false)}
//               className="text-white hover:text-gray-200 transition-colors"
//             >
//               <FiX size={24} />
//             </button>
//           </div>
//         </div>
        
//         <div className="p-6 space-y-6">
//           <div className="text-center mb-6">
//             <div className="flex justify-center mb-4">
//               <FiEdit3 className="text-purple-600" size={40} />
//             </div>
//             <h3 className="text-xl font-bold text-gray-800 mb-3">What's Different in Your Rewritten CV?</h3>
//             <p className="text-gray-600 mb-6">
//               Your CV has been optimized based on the analysis report to maximize your chances of getting hired.
//             </p>
//           </div>

//           <div className="space-y-4">
//             <div className="flex items-start gap-4 p-3 bg-purple-50 rounded-lg">
//               <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                 1
//               </div>
//               <div>
//                 <h4 className="font-semibold text-gray-800">Missing Skills Added</h4>
//                 <p className="text-gray-600 text-sm">We've automatically incorporated skills identified as missing from your original CV.</p>
//               </div>
//             </div>

//             <div className="flex items-start gap-4 p-3 bg-purple-50 rounded-lg">
//               <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                 2
//               </div>
//               <div>
//                 <h4 className="font-semibold text-gray-800">Content Optimized</h4>
//                 <p className="text-gray-600 text-sm">Your experience and education have been enhanced with better phrasing and industry keywords.</p>
//               </div>
//             </div>

//             <div className="flex items-start gap-4 p-3 bg-purple-50 rounded-lg">
//               <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                 3
//               </div>
//               <div>
//                 <h4 className="font-semibold text-gray-800">ATS Friendly</h4>
//                 <p className="text-gray-600 text-sm">The rewritten version is optimized for Applicant Tracking Systems with proper formatting.</p>
//               </div>
//             </div>

//             <div className="flex items-start gap-4 p-3 bg-purple-50 rounded-lg">
//               <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                 4
//               </div>
//               <div>
//                 <h4 className="font-semibold text-gray-800">Professional Templates</h4>
//                 <p className="text-gray-600 text-sm">Choose from multiple professional templates to best showcase your improved CV.</p>
//               </div>
//             </div>
//           </div>

//           <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
//             <h4 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
//               <FiCheck className="text-green-500" />
//               Key Improvements Made
//             </h4>
//             <ul className="text-sm text-purple-700 space-y-1">
//               <li className="flex items-start gap-2">
//                 <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
//                 <span>Added industry-relevant skills identified as missing</span>
//               </li>
//               <li className="flex items-start gap-2">
//                 <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
//                 <span>Enhanced action verbs and achievement-oriented language</span>
//               </li>
//               <li className="flex items-start gap-2">
//                 <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
//                 <span>Improved formatting for better readability</span>
//               </li>
//               <li className="flex items-start gap-2">
//                 <FiCheck className="text-green500 mt-0.5 flex-shrink-0" size={14} />
//                 <span>Optimized for both human readers and ATS systems</span>
//               </li>
//             </ul>
//           </div>

//           <div className="flex justify-center pt-4">
//             <button
//               onClick={() => setShowInstructions(false)}
//               className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl"
//             >
//               <FiFileText size={18} />
//               View My Rewritten CV
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const SelectedTemplateComponent = getTemplateComponent(selectedTemplate);

//   if (isLoading) {
//     return (
//       <div className="flex flex-col min-h-screen">
//         <div className="fixed left-0 w-full z-50 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700">
//           <Header /> {/* Changed from Navbar to Header */}
//         </div>
//         <div className="flex-1 bg-gradient-to-b from-purple-800 to-indigo-900 flex items-center justify-center pt-20">
//           <div className="text-center">
//             <div className="flex justify-center mb-4">
//               <FiRefreshCw className="animate-spin text-white h-16 w-16" />
//             </div>
//             <h2 className="text-2xl font-bold text-white mb-2">Loading Your Rewritten CV...</h2>
//             <p className="text-slate-300">Merging missing skills and optimizing your resume</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!userData) {
//     return (
//       <div className="flex flex-col min-h-screen">
//         <div className="fixed left-0 w-full z-50 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700">
//           <Header /> {/* Changed from Navbar to Header */}
//         </div>
//         <div className="flex-1 bg-gradient-to-b from-purple-800 to-indigo-900 flex items-center justify-center pt-20">
//           <div className="text-center">
//             <h2 className="text-2xl font-bold text-white mb-2">No CV Data Available</h2>
//             <p className="text-slate-300">Redirecting to analysis report...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col min-h-screen">
//       {/* Header with matching theme - Changed from Navbar to Header */}
//       <div className="fixed left-0 w-full z-50 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700">
//         <Header /> {/* Changed from Navbar to Header */}
//       </div>
      
//       {/* Help Button - Consistent positioning */}
//       <button
//         onClick={() => setShowInstructions(true)}
//         className="fixed z-40 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
//         title="About Rewritten CV"
//         style={{
//           bottom: '1.5rem',
//           right: '1.5rem',
//         }}
//       >
//         <FiHelpCircle size={24} />
//       </button>

//       {/* Instructions Modal */}
//       {showInstructions && <InstructionsModal />}

//       {/* Purple Triangle Decoration */}
//       <div className="hidden lg:block absolute top-1/2 left-0 w-0 h-0 border-l-[200px] border-l-transparent border-b-[400px] border-b-purple-700 transform -translate-y-1/2 rotate-180 opacity-50"></div>

//       <div className="flex-1 bg-gradient-to-b from-purple-800 to-indigo-900 pt-24 pb-12 px-4 md:px-6">
//         <div className="max-w-[1800px] mx-auto">
//           {/* Header */}
//           <div className="text-center mb-8">
//             <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
//               Your Rewritten CV
//             </h1>
//             <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-6">
//               Your CV has been optimized with missing skills and professional improvements
//             </p>
            
//             <div className="flex flex-col sm:flex-row justify-center gap-3 mb-4">
//               <button
//                 onClick={() => navigate("/user-reports")}
//                 className="flex items-center gap-2 text-white hover:text-indigo-200 transition-colors justify-center"
//               >
//                 <FiArrowLeft size={18} />
//                 <span>Back to Analysis Report</span>
//               </button>
              
//               <div className="hidden sm:block text-slate-400">|</div>
              
//               <button
//                 onClick={() => navigate("/cv-analysis")}
//                 className="flex items-center gap-2 text-indigo-300 hover:text-white transition-colors justify-center"
//               >
//                 <FiRefreshCw size={18} />
//                 <span>New Analysis</span>
//               </button>
//             </div>
//           </div>

//           {/* Main Layout: CV Preview + Template Selector */}
//           <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
//             {/* CV Preview */}
//             <div className="order-2 lg:order-1">
//               <div className="bg-white rounded-xl shadow-2xl overflow-hidden relative border border-white/20">
//                 {/* Premium Badge */}
//                 {templates.find(t => t.id === selectedTemplate)?.premium && (
//                   <div className="absolute top-4 right-4 z-10">
//                     <div className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
//                       <FiStar size={12} />
//                       PREMIUM
//                     </div>
//                   </div>
//                 )}
//                 <SelectedTemplateComponent userData={userData} cvRef={cvRef} />
//               </div>

//               {/* Action Buttons Below CV */}
//               <div className="flex flex-wrap gap-4 justify-center mt-6">
//                 <button
//                   onClick={downloadPDF}
//                   className="flex items-center gap-3 px-6 py-3 rounded-lg text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl"
//                   style={{
//                     background: "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
//                     color: "white",
//                   }}
//                   onMouseEnter={(e) => {
//                     e.target.style.background = "linear-gradient(90deg, #B72A3D 0%, #1A0101 100%)";
//                     e.target.style.transform = "scale(1.05)";
//                   }}
//                   onMouseLeave={(e) => {
//                     e.target.style.background = "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)";
//                     e.target.style.transform = "scale(1)";
//                   }}
//                 >
//                   <FiDownload size={20} />
//                   <span>Download Rewritten CV</span>
//                   <FiArrowRight size={18} />
//                 </button>

//                 <button
//                   onClick={() => navigate("/user-reports")}
//                   className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl"
//                 >
//                   <FiArrowLeft size={18} />
//                   <span>Back to Analysis</span>
//                 </button>
//               </div>

             
//             </div>

//             {/* Template Selector Sidebar */}
//             <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit">
//               <div className="bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl p-5 shadow-xl">
//                 <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
//                   <FiFileText className="text-purple-300" />
//                   Choose Template
//                 </h2>

//                 <div className="space-y-3">
//                   {templates.map((template) => {
//                     const isSelected = selectedTemplate === template.id;
//                     return (
//                       <button
//                         key={template.id}
//                         onClick={() => setSelectedTemplate(template.id)}
//                         className={`w-full text-left p-4 rounded-lg transition-all duration-300 ${
//                           isSelected
//                             ? "bg-gradient-to-r " + template.color + " text-white shadow-lg scale-105"
//                             : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
//                         }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           {/* Icon */}
//                           <div className={`text-2xl ${isSelected ? "text-white" : "text-gray-300"}`}>
//                             {template.icon}
//                           </div>

//                           {/* Details */}
//                           <div className="flex-1">
//                             <div className="flex items-center gap-2">
//                               <h3 className={`text-base font-bold mb-0.5`}>
//                                 {template.name}
//                               </h3>
//                               {template.premium && (
//                                 <FiStar className="text-yellow-400" size={14} />
//                               )}
//                             </div>
//                             <p className={`text-xs ${isSelected ? "text-white/80" : "text-gray-400"}`}>
//                               {template.description}
//                             </p>
//                           </div>

//                           {/* Selected Indicator */}
//                           {isSelected && (
//                             <div className="flex-shrink-0">
//                               <FiCheck size={20} />
//                             </div>
//                           )}
//                         </div>
//                       </button>
//                     );
//                   })}
//                 </div>

//                 {/* Info Box */}
//                 <div className="mt-5 p-3 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 rounded-lg border border-purple-500/30">
//                   <p className="text-sm text-white text-center font-semibold mb-2">
//                     <FiCheck className="inline mr-2 text-green-400" />
//                     Updated with missing skills and ATS optimization!
//                   </p>
//                   <div className="flex items-center justify-center gap-2 text-xs text-purple-200">
//                     <FiStar className="text-yellow-400" size={12} />
//                     <span>Premium templates available for enhanced designs</span>
//                   </div>
//                 </div>

//                 {/* Additional Actions */}
//                 <div className="mt-6 space-y-3">
//                   <button
//                     onClick={() => navigate("/cv-analysis")}
//                     className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors"
//                   >
//                     <FiRefreshCw size={16} />
//                     <span>Create New Analysis</span>
//                   </button>
                  
//                   <button
//                     onClick={() => navigate("/profile")}
//                     className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white px-4 py-3 rounded-lg hover:from-purple-800 hover:to-pink-700 transition-colors"
//                   >
//                     <FiUser size={16} />
//                     <span>Update Profile</span>
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>

       
//         </div>
//       </div>
//     </div>
//   );
// };

// export default RewriteCV;

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAPI } from "../contextAPI";
import Header from "./Header";
import { useProfile } from "../context/ProfileContext";
import html2pdf from "html2pdf.js";
import ResumeTemplate1 from "./Template/Cvtemplate1";
import ResumeTemplate2 from "./Template/Cvtemplate2";
import ResumeTemplate5 from "./Template/Cvtemplate5";
import img5 from "../assets/template5.png";
import img1 from "../assets/Template1.jpeg";
import img2 from "../assets/template2.jpeg";
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { 
  FiFileText, 
  FiDownload, 
  FiArrowLeft, 
  FiCheck, 
  FiHelpCircle, 
  FiX, 
  FiStar,
  FiEdit3,
  FiRefreshCw,
  FiUser,
  FiEye,
  FiEdit,
  FiCreditCard,
  FiAlertCircle,
  FiInfo
} from "react-icons/fi";

const RewriteResume = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { ReWriteCV, refreshCredits, credits } = useAPI();
  const { profileData } = useProfile();
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(1);
  const [showInstructions, setShowInstructions] = useState(false);
  const [useAutoScaling, setUseAutoScaling] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const cvRef = useRef();
  const hasFetchedData = useRef(false);
  
  // Track which templates have been used
  const [usedTemplates, setUsedTemplates] = useState(new Set([1])); // Start with template 1 used (free)
  const [processingTemplate, setProcessingTemplate] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [confirmTemplateId, setConfirmTemplateId] = useState(null);
  
  // Modal states
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplateInfo, setSelectedTemplateInfo] = useState(null);

  const fileId = location.state?.fileId;

  // Calculate profile progress
  const calculateProfileProgress = () => {
    if (!profileData) return 0;
    
    let completed = 0;
    let total = 0;

    const userInfoFields = ['firstName', 'lastName', 'email', 'AboutMe', 'desiredJobTitle'];
    total += userInfoFields.length;
    userInfoFields.forEach(field => {
      if (profileData.userInfo?.[field]?.toString().trim()) completed++;
    });

    if (profileData.education?.length > 0) completed++;
    total++;

    if (profileData.experience?.length > 0) completed++;
    total++;

    if (profileData.skills?.length > 0) completed++;
    total++;

    if (profileData.projects?.length > 0) completed++;
    total++;

    if (profileData.certifications?.length > 0) completed++;
    total++;

    return Math.round((completed / total) * 100);
  };

  const profileProgress = calculateProfileProgress();

  // Use the same templates as GenerateResume component
  const freeTemplates = [
    {
      id: 1,
      name: "Starter",
      description: "Professional minimalist design",
      bgImage: img1,
      premium: false,
      creditCost: 0,
      color: "from-purple-600 to-indigo-600",
      icon: <FiFileText className="text-white" />
    }
  ];

  const premiumTemplates = [
    {
      id: 2,
      name: "Executive",
      description: "Clean contemporary layout",
      bgImage: img2,
      premium: true,
      creditCost: 1,
      color: "from-blue-500 to-cyan-600",
      icon: <FiStar className="text-white" />
    },
    {
      id: 5,
      name: "Modern Pro",
      description: "Vibrant colorful design",
      bgImage: img5,
      premium: true,
      creditCost: 1,
      color: "from-amber-500 to-orange-500",
      icon: <FiStar className="text-white" />
    },
  ];

  const allTemplates = [...freeTemplates, ...premiumTemplates];

  useEffect(() => {
    const hasSeenRewriteInstructions = localStorage.getItem('hasSeenRewriteInstructions');
    if (!hasSeenRewriteInstructions) {
      setShowInstructions(true);
      localStorage.setItem('hasSeenRewriteInstructions', 'true');
    }
  }, []);

  const fetchResumeData = useCallback(async (templateId = 1) => {
    if (!fileId) return;

    setIsLoading(true);
    
    try {
      const response = await ReWriteCV(fileId);
      
      if (response && response.data) {
        // Store original data on first fetch
        if (!originalData) {
          setOriginalData(response.data);
        }
        setUserData(response.data);
        await refreshCredits();
        
        // Mark this template as used
        setUsedTemplates(prev => new Set([...prev, templateId]));
        
        toast.success(
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FiCheck className="text-green-400" size={18} />
              <strong>Resume Rewritten Successfully!</strong>
            </div>
            <div className="text-sm mt-1 text-green-700">
              1 credit deducted from your account.
            </div>
          </div>,
          {
            position: "top-right",
            autoClose: 5000,
            className: 'bg-green-50 border border-green-200',
            progressClassName: 'bg-gradient-to-r from-green-400 to-green-600',
          }
        );
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching Resume data:", error);
      
      if (error.response) {
        const { status, data } = error.response;
        
        switch (status) {
          case 400:
            if (data.message === "Insufficient credits") {
              toast.error(
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <FiAlertCircle className="text-red-500" size={18} />
                    <strong>Insufficient Credits!</strong>
                  </div>
                  <div className="text-sm mt-1 text-red-700">
                    You need 1 credit but only have {data.currentCredits}.
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button 
                      onClick={() => navigate("/buy-credits")}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white text-xs font-medium rounded hover:from-red-700 hover:to-red-800 transition-colors"
                    >
                      Buy Credits
                    </button>
                    <button 
                      onClick={() => toast.dismiss()}
                      className="px-3 py-2 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>,
                {
                  position: "top-right",
                  autoClose: false,
                  closeButton: false,
                  className: 'bg-red-50 border border-red-200',
                  progressClassName: 'bg-gradient-to-r from-red-400 to-red-600',
                }
              );
            }
            break;
          
          case 401:
            toast.error("Session expired. Please login again.", {
              position: "top-right",
              autoClose: 3000,
            });
            navigate("/login");
            break;
          
          case 404:
            toast.error("Resume data not found. Redirecting...", {
              position: "top-right",
              autoClose: 3000,
            });
            navigate("/user-reports");
            break;
          
          default:
            toast.error(data?.message || "Failed to load Resume data.", {
              position: "top-right",
              autoClose: 3000,
            });
            navigate("/user-reports");
        }
      } else if (error.message === "Network Error") {
        toast.error("Network error. Please check your connection.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } finally {
      setIsLoading(false);
      setProcessingTemplate(false);
      setConfirmTemplateId(null);
    }
  }, [fileId, ReWriteCV, navigate, refreshCredits, originalData]);

  useEffect(() => {
    if (!fileId) {
      toast.error("No Resume data found. Redirecting...", {
        position: "top-right",
        autoClose: 3000,
      });
      navigate("/user-reports");
      return;
    }
    
    // Only fetch initial data once
    if (!hasFetchedData.current) {
      hasFetchedData.current = true;
      fetchResumeData(1);
    }
  }, [fileId, fetchResumeData, navigate]);

  const handleTemplateChangeConfirmed = async (templateId) => {
    setProcessingTemplate(true);
    setConfirmTemplateId(templateId);
    setShowTemplateModal(false);
    
    try {
      await fetchResumeData(templateId);
      setSelectedTemplate(templateId);
      setSelectedTemplateInfo(null);
    } catch (error) {
      console.error("Error changing template:", error);
      toast.error("Failed to change template. Please try again.");
    } finally {
      setProcessingTemplate(false);
    }
  };

  const handleTemplateChange = async (templateId) => {
    const template = allTemplates.find(t => t.id === templateId);
    
    // If template is already used, just switch without API call
    if (usedTemplates.has(templateId)) {
      setSelectedTemplate(templateId);
      toast.info(
        <div className="flex items-center gap-2">
          <FiCheck className="text-green-500" />
          <span>Switched to <strong>{template.name}</strong> template</span>
        </div>,
        {
          position: "top-right",
          autoClose: 2000,
        }
      );
      return;
    }
    
    // If it's a premium template and not used yet, check credits and show confirmation modal
    if (template.premium && !usedTemplates.has(templateId)) {
      if (credits < template.creditCost) {
        // Show modal with insufficient credits
        setSelectedTemplateInfo({ id: templateId, ...template });
        setShowTemplateModal(true);
        return;
      }
      
      // Show confirmation modal
      setSelectedTemplateInfo({ id: templateId, ...template });
      setShowTemplateModal(true);
    } else {
      // Free template
      setSelectedTemplate(templateId);
    }
  };

  const downloadPDF = () => {
    if (!userData) return;
    
    const element = cvRef.current;
    const templateName = allTemplates.find((t) => t.id === selectedTemplate)?.name || "Resume";
    
    const options = {
      margin: 0,
      filename: `${userData.firstName}_${userData.lastName}_${templateName}_Rewritten_Resume.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { 
        scale: 4,
        useCORS: true,
        letterRendering: true,
        logging: false
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait',
        compress: false
      }
    };
    
    html2pdf().set(options).from(element).save();
    
    toast.success(
      <div className="flex items-center gap-2">
        <FiDownload className="text-green-500" />
        <span>Resume downloaded successfully!</span>
      </div>,
      {
        position: "top-right",
        autoClose: 3000,
      }
    );
  };

  const getTemplateComponent = (templateId) => {
    switch (templateId) {
      case 1:
        return ResumeTemplate1;
      case 2:
        return ResumeTemplate2;
      case 5:
        return ResumeTemplate5;
      default:
        return ResumeTemplate1;
    }
  };

  const InstructionsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <FiHelpCircle size={28} />
              About Your Rewritten Resume
            </h2>
            <button
              onClick={() => setShowInstructions(false)}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <FiEdit3 className="text-purple-600" size={40} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">What's Different?</h3>
            <p className="text-gray-600 mb-6">
              Your Resume has been optimized based on analysis to maximize hiring chances.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                title: "Missing Skills Added",
                desc: "Automatically incorporated skills identified as missing"
              },
              {
                title: "Content Optimized", 
                desc: "Enhanced with better phrasing and industry keywords"
              },
              {
                title: "ATS Friendly",
                desc: "Optimized for Applicant Tracking Systems"
              },
              {
                title: "Professional Templates",
                desc: "Multiple designs to showcase your improved Resume"
              },
              {
                title: "Template Credits",
                desc: "Each premium template costs 1 credit on first use"
              }
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-4 p-3 bg-purple-50 rounded-lg">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{item.title}</h4>
                  <p className="text-gray-600 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={() => setShowInstructions(false)}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors"
            >
              <FiFileText size={18} />
              View My Rewritten Resume
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const TemplateConfirmationModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-purple-900 to-indigo-900 rounded-2xl max-w-md w-full border border-white/20 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-purple-700 to-indigo-800 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <FiCreditCard className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-white">Confirm Template Change</h2>
            </div>
            <button
              onClick={() => {
                setShowTemplateModal(false);
                setSelectedTemplateInfo(null);
              }}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex-shrink-0">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${selectedTemplateInfo?.color} flex items-center justify-center`}>
                {selectedTemplateInfo?.icon}
              </div>
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">{selectedTemplateInfo?.name}</h3>
              <p className="text-indigo-200 text-sm">{selectedTemplateInfo?.description}</p>
            </div>
          </div>

          {/* Credit Info */}
          <div className="mb-6 p-4 bg-gradient-to-r from-yellow-900/30 to-yellow-800/20 rounded-xl border border-yellow-700/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FiCreditCard className="text-yellow-300" size={18} />
                <span className="text-yellow-200 font-medium">Credit Required</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-yellow-300">{selectedTemplateInfo?.creditCost}</span>
                <span className="text-yellow-300">credit</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiCreditCard className="text-green-300" size={16} />
                <span className="text-green-200 text-sm">Your Balance:</span>
              </div>
              <span className="text-lg font-bold text-green-300">{credits} credits</span>
            </div>
          </div>

          {/* Info Message */}
          <div className="mb-6 p-3 bg-gradient-to-r from-purple-800/20 to-indigo-800/20 rounded-lg border border-purple-700/30">
            <p className="text-sm text-purple-200 flex items-start gap-2">
              <FiInfo className="text-purple-300 mt-0.5 flex-shrink-0" size={16} />
              <span>This template requires <span className="font-bold text-white">1 credit</span> on first use. You can switch between used templates freely.</span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {credits >= (selectedTemplateInfo?.creditCost || 1) ? (
              <>
                <button
                  onClick={() => {
                    if (selectedTemplateInfo) {
                      handleTemplateChangeConfirmed(selectedTemplateInfo.id);
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
                >
                  <FiCheck size={18} />
                  Use {selectedTemplateInfo?.creditCost} Credit & Continue
                </button>
                
                <button
                  onClick={() => {
                    setShowTemplateModal(false);
                    setSelectedTemplateInfo(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white font-medium py-3 px-6 rounded-lg hover:bg-white/20 transition-colors border border-white/20"
                >
                  <FiX size={18} />
                  Cancel
                </button>
              </>
            ) : (
              <div className="w-full">
                <p className="text-center text-red-300 text-sm mb-3">
                  Insufficient credits for this template
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      navigate("/buy-credits");
                      setShowTemplateModal(false);
                      setSelectedTemplateInfo(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-pink-600 text-white font-medium py-3 px-6 rounded-lg hover:from-red-700 hover:to-pink-700 transition-colors"
                  >
                    <FiCreditCard size={18} />
                    Buy More Credits
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowTemplateModal(false);
                      setSelectedTemplateInfo(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white font-medium py-3 px-6 rounded-lg hover:bg-white/20 transition-colors border border-white/20"
                  >
                    <FiX size={18} />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const SelectedTemplateComponent = getTemplateComponent(selectedTemplate);

  if (isLoading && !userData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
        <Header 
          currentPage="rewrite-resume"
          profileData={profileData}
          profileProgress={profileProgress}
          credits={credits}
        />
        <div className="pt-14 sm:pt-16 flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <FiRefreshCw className="animate-spin h-16 w-16 mx-auto mb-4 text-white" />
            <p className="text-xl font-semibold">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
        <Header 
          currentPage="rewrite-resume"
          profileData={profileData}
          profileProgress={profileProgress}
          credits={credits}
        />
        <div className="pt-14 sm:pt-16 flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">No Resume Data Available</h2>
            <p className="text-slate-300">Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
      <Header 
        currentPage="rewrite-resume"
        profileData={profileData}
        profileProgress={profileProgress}
        credits={credits}
      />

      <div className="pt-14 sm:pt-16 pb-12 px-4 md:px-6">
        <div className="max-w-[1400px] mx-auto">
          {/* Compact Header */}
          <div className="mb-6">
            <div className="flex flex-col items-center gap-2 mb-4">
              <h1 className="text-2xl md:text-3xl font-bold text-white text-center">
                Your Rewritten Resume
              </h1>
              <p className="text-sm text-indigo-200 text-center">
                Preview and download your optimized resume
              </p>
            </div>

            {/* Compact Navigation */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <button
                onClick={() => navigate("/user-reports")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm text-white hover:text-indigo-200 transition-colors bg-white/5 hover:bg-white/10 rounded-lg"
              >
                <FiArrowLeft size={14} />
                <span>Back to Report</span>
              </button>
              
              <button
                onClick={() => navigate("/resume-analysis")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm text-indigo-300 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-lg"
              >
                <FiRefreshCw size={14} />
                <span>New Analysis</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Resume Preview */}
            <div className="lg:col-span-2">
              {/* Compact Controls */}
              <div className="flex flex-col sm:flex-row gap-3 justify-between items-center mb-4 p-3 bg-white/10 backdrop-blur-sm rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useAutoScaling}
                        onChange={() => setUseAutoScaling(!useAutoScaling)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-purple-600 transition-all duration-300"></div>
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-4"></div>
                    </label>
                    <span className="text-white text-sm font-medium flex items-center gap-1">
                      <FiEye size={12} />
                      Auto-fit
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editMode}
                        onChange={() => setEditMode(!editMode)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-all duration-300"></div>
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-4"></div>
                    </label>
                    <span className="text-white text-sm font-medium flex items-center gap-1">
                      <FiEdit size={12} />
                      Edit Mode
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
                    <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-900/40 to-yellow-800/30 px-2 py-1 rounded border border-yellow-700">
                      <FiStar className="text-yellow-300" size={12} />
                      <span className="text-yellow-300 text-xs">Premium</span>
                    </div>
                  )}
                  {processingTemplate && (
                    <div className="flex items-center gap-1.5 bg-gradient-to-r from-purple-900/40 to-purple-800/30 px-2 py-1 rounded border border-purple-700">
                      <FiRefreshCw className="animate-spin text-purple-300" size={12} />
                      <span className="text-purple-300 text-xs">Processing...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Resume Preview */}
              <div className={`
                bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 relative
                ${useAutoScaling ? 'w-full' : 'min-w-[210mm]'}
                ${editMode ? 'ring-2 ring-green-500 ring-opacity-50' : ''}
              `}>
                {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
                  <div className="absolute top-2 right-2 z-10">
                    <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      PREMIUM
                    </div>
                  </div>
                )}
                
                <SelectedTemplateComponent 
                  userData={userData} 
                  cvRef={cvRef} 
                  editMode={editMode}
                  onUpdateData={setUserData}
                />
              </div>

              {/* Compact Action Buttons */}
              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={downloadPDF}
                  disabled={processingTemplate}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white font-semibold px-4 py-2.5 rounded-lg shadow-lg hover:from-green-500 hover:to-emerald-600 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiDownload size={14} />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={() => navigate("/profile")}
                  disabled={processingTemplate}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white font-semibold px-4 py-2.5 rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-500 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiUser size={14} />
                  <span>Update Profile</span>
                </button>
              </div>
            </div>

            {/* Right Column - Template Selection */}
            <div className="lg:col-span-1">
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl p-4 shadow-xl sticky top-24">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FiFileText className="text-purple-300" />
                  Choose Template
                </h2>

                {/* Credit Info */}
                <div className="mb-4 p-3 bg-gradient-to-r from-yellow-900/20 to-yellow-800/10 rounded-lg border border-yellow-700/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FiCreditCard className="text-yellow-300" size={14} />
                      <span className="text-sm text-yellow-200">Your Credits:</span>
                    </div>
                    <span className="text-lg font-bold text-yellow-300">{credits}</span>
                  </div>
                  <p className="text-xs text-yellow-300/80">
                    {usedTemplates.has(selectedTemplate) && allTemplates.find(t => t.id === selectedTemplate)?.premium
                      ? "1 credit used for this template"
                      : "Each premium template costs 1 credit"}
                  </p>
                </div>

                {/* Template Cards */}
                <div className="space-y-3 mb-4">
                  {allTemplates.map((template) => {
                    const isSelected = selectedTemplate === template.id;
                    const isPremium = template.premium;
                    const isUsed = usedTemplates.has(template.id);
                    const isDisabled = processingTemplate || (isPremium && credits < template.creditCost && !isUsed);
                    
                    return (
                      <button
                        key={template.id}
                        onClick={() => handleTemplateChange(template.id)}
                        disabled={isDisabled}
                        className={`w-full cursor-pointer rounded-lg transition-all duration-200 p-3 text-left relative ${
                          isSelected
                            ? `bg-gradient-to-r ${template.color} text-white shadow-lg`
                            : "bg-white/5 hover:bg-white/10 border border-white/10"
                        } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {confirmTemplateId === template.id && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/10 backdrop-blur-sm rounded-lg z-10">
                            <div className="flex items-center gap-2">
                              <FiRefreshCw className="animate-spin text-white" size={16} />
                              <span className="text-white text-sm font-medium">Processing...</span>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              isSelected ? 'bg-white/20' : 'bg-white/10'
                            }`}>
                              {template.icon}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className={`font-bold text-sm truncate ${
                                isSelected ? 'text-white' : 'text-gray-200'
                              }`}>
                                {template.name}
                              </h3>
                              {isPremium && (
                                <FiStar className="text-yellow-400 flex-shrink-0" size={12} />
                              )}
                              {isUsed && isPremium && (
                                <div className="text-xs bg-green-900/30 text-green-300 px-1.5 py-0.5 rounded">
                                  Used
                                </div>
                              )}
                            </div>
                            <p className={`text-xs truncate ${
                              isSelected ? 'text-white/80' : 'text-gray-400'
                            }`}>
                              {template.description}
                            </p>
                            {isPremium && (
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-xs text-yellow-300">
                                  {template.creditCost} Credit Required
                                </p>
                                {credits < template.creditCost && !isUsed && (
                                  <FiAlertCircle className="text-red-400" size={12} />
                                )}
                              </div>
                            )}
                          </div>

                          {isSelected && (
                            <div className="flex-shrink-0">
                              <FiCheck size={16} />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Current Template Info */}
                <div className="mb-4 p-3 bg-black/20 rounded-lg border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300">Current Template:</span>
                    <span className="text-sm font-bold text-white">
                      {allTemplates.find(t => t.id === selectedTemplate)?.name}
                    </span>
                  </div>
                  {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
                    <div className="flex items-center gap-2 text-xs text-yellow-300">
                      <FiCreditCard size={12} />
                      <span>
                        {usedTemplates.has(selectedTemplate)
                          ? "Premium template (1 credit used)"
                          : "Premium template (requires 1 credit)"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Template Usage Info */}
                <div className="mb-4 p-3 bg-gradient-to-r from-purple-900/20 to-purple-800/10 rounded-lg border border-purple-700/30">
                  <h4 className="font-semibold text-purple-200 text-sm mb-2 flex items-center gap-2">
                    <FiInfo className="text-purple-400" size={14} />
                    Template Usage
                  </h4>
                  <p className="text-xs text-purple-300/80">
                    • First template (Starter) is free<br/>
                    • Premium templates cost 1 credit each<br/>
                    • Credits are deducted only on first use<br/>
                    • You can switch between used templates freely
                  </p>
                </div>

                {/* Improvements Info */}
                <div className="p-3 bg-gradient-to-r from-green-900/20 to-green-800/10 rounded-lg border border-green-700/30">
                  <h4 className="font-semibold text-green-200 text-sm mb-2 flex items-center gap-2">
                    <FiCheck className="text-green-400" size={14} />
                    Resume Optimized
                  </h4>
                  <ul className="text-xs text-green-300/80 space-y-1">
                    <li className="flex items-start gap-1.5">
                      <FiCheck className="text-green-400 mt-0.5 flex-shrink-0" size={10} />
                      <span>Missing skills added</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FiCheck className="text-green-400 mt-0.5 flex-shrink-0" size={10} />
                      <span>ATS optimized</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FiCheck className="text-green-400 mt-0.5 flex-shrink-0" size={10} />
                      <span>Enhanced formatting</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Help Button */}
      <button
        onClick={() => setShowInstructions(true)}
        className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        title="About Rewritten Resume"
        style={{
          bottom: '1.5rem',
          right: '1.5rem',
        }}
      >
        <FiHelpCircle size={20} />
      </button>

      {/* Instructions Modal */}
      {showInstructions && <InstructionsModal />}
      
      {/* Template Confirmation Modal */}
      {showTemplateModal && <TemplateConfirmationModal />}
    </div>
  );
};

export default RewriteResume;