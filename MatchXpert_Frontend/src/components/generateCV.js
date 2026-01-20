// import React, { useState, useRef, useEffect } from "react";
// import { useAPI } from "../contextAPI";
// import { useProfile } from "../context//ProfileContext"; // Add this import
// import html2pdf from "html2pdf.js";
// import ResumeTemplate1 from "./Template/Cvtemplate1";
// import ResumeTemplate2 from "./Template/Cvtemplate2";
// import ResumeTemplate5 from "./Template/Cvtemplate5";
// import img5 from "../assets/template5.png";
// import img1 from "../assets/Template1.jpeg";
// import img2 from "../assets/template2.jpeg";
// import { Link, useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import 'react-toastify/dist/ReactToastify.css';
// import Header from "../components/Header"; // Add this import
// import { 
//   FiFileText, 
//   FiDownload, 
//   FiRefreshCw, 
//   FiCheck, 
//   FiArrowRight, 
//   FiEdit, 
//   FiEye, 
//   FiStar, 
//   FiX, 
//   FiHelpCircle,
//   FiLogOut,
//   FiMenu,
//   FiHome,
//   FiUser,
//   FiBarChart2,
//   FiCreditCard,
//   FiInfo
// } from "react-icons/fi";

// const GenerateResume = () => {
//   const { createCV, user, Logout, credits, fetchUserData } = useAPI(); // Add fetchUserData
//   const { profileData, fetchProfileData } = useProfile(); // Get profile data
//   const navigate = useNavigate();
//   const [userData, setUserData] = useState(null);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(1);
//   const [showTemplateSelection, setShowTemplateSelection] = useState(true);
//   const [useAutoScaling, setUseAutoScaling] = useState(true);
//   const [editMode, setEditMode] = useState(false);
//   const [showInstructions, setShowInstructions] = useState(false);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState('free');
//   const cvRef = useRef();

//   const freeTemplates = [
//     {
//       id: 1,
//       name: "Starter",
//       description: "Professional minimalist design",
//       bgImage: img1,
//       overlay: "rgba(30, 41, 59, 0.85)",
//       premium: false,
//       creditCost: 0
//     }
//   ];

//   const premiumTemplates = [
//     {
//       id: 2,
//       name: "Executive",
//       description: "Clean contemporary layout",
//       bgImage: img2,
//       overlay: "rgba(15, 118, 110, 0.85)",
//       premium: true,
//       creditCost: 1
//     },
//     {
//       id: 5,
//       name: "Modern Professional",
//       description: "Vibrant and colorful design",
//       bgImage: img5,
//       overlay: "rgba(123, 63, 0, 0.85)",
//       premium: true,
//       creditCost: 1
//     },
//   ];

//   const allTemplates = [...freeTemplates, ...premiumTemplates];

//   // Calculate profile progress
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

//   const profileProgress = calculateProfileProgress();

//   // Show instructions modal when user first visits the page
//   useEffect(() => {
//     const hasSeenInstructions = localStorage.getItem('hasSeenResumeInstructions');
//     if (!hasSeenInstructions) {
//       setShowInstructions(true);
//       localStorage.setItem('hasSeenResumeInstructions', 'true');
//     }
    
//     // Fetch profile data if not already loaded
//     if (!profileData) {
//       fetchProfileData();
//     }
//   }, [profileData, fetchProfileData]);

//   // Auto-show generate button when template is selected
//   useEffect(() => {
//     if (selectedTemplate && showTemplateSelection) {
//       const generateButton = document.getElementById('generate-resume-button');
//       if (generateButton) {
//         generateButton.scrollIntoView({ 
//           behavior: 'smooth', 
//           block: 'center'
//         });
//       }
//     }
//   }, [selectedTemplate, showTemplateSelection]);

//   const handleGenerateResume = async () => {
//     setIsGenerating(true);
//     try {
//       const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
//       const type = selectedTemplateObj.premium ? "paid" : "free";
      
//       const response = await createCV(type);
      
//       if (response.status === "success") {
//         setUserData(response.data);
//         setShowTemplateSelection(false);
        
//         // Show success message with credit info
//         if (type === "paid") {
//           toast.success(`Premium Resume generated successfully! 1 credit deducted from your account.`, {
//             position: "top-right",
//             autoClose: 5000,
//           });
          
//           // Update user data to get latest credits
//           await fetchUserData();
//         } else {
//           toast.success(`Free Resume generated successfully! No credits deducted.`, {
//             position: "top-right",
//             autoClose: 3000,
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error generating Resume:", error);
      
//       // Handle specific error cases
//       if (error.response) {
//         const { status, data } = error.response;
        
//         switch (status) {
//           case 403:
//             if (data.message === "Insufficient credits") {
//               toast.error(
//                 <div>
//                   <strong>Insufficient Credits!</strong>
//                   <div className="text-sm mt-1">
//                     You need {data.requiredCredits} credit(s) but only have {data.currentCredits}.
//                   </div>
//                   <button 
//                     onClick={() => navigate("/buy-credits")}
//                     className="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
//                   >
//                     Buy Credits
//                   </button>
//                 </div>,
//                 {
//                   position: "top-right",
//                   autoClose: 6000,
//                   closeButton: true
//                 }
//               );
//             } else if (data.message === "Credit deduction failed") {
//               toast.error("Credit deduction failed. Please try again.", {
//                 position: "top-right",
//                 autoClose: 4000,
//               });
//             }
//             break;
          
//           case 400:
//             toast.error(data.message || "Please complete your profile first.", {
//               position: "top-right",
//               autoClose: 4000,
//             });
//             navigate("/profile");
//             break;
          
//           case 401:
//             toast.error("Session expired. Please login again.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//             navigate("/login");
//             break;
          
//           case 404:
//             toast.error("User not found. Please try again.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//             break;
          
//           case 500:
//             toast.error("Server error. Please try again later.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//             break;
          
//           default:
//             toast.error(data.message || "Failed to generate Resume. Please try again.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//         }
//       } else {
//         toast.error("Network error. Please check your connection.", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       }
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleRefreshResume = async () => {
//     setIsGenerating(true);
//     try {
//       const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
//       const type = selectedTemplateObj.premium ? "paid" : "free";
      
//       const response = await createCV(type);
      
//       if (response.status === "success") {
//         setUserData(response.data);
        
//         // Show refresh message
//         if (type === "paid") {
//           toast.info(`Resume refreshed! 1 credit deducted from your account.`, {
//             position: "top-right",
//             autoClose: 4000,
//           });
          
//           // Update user data to get latest credits
//           await fetchUserData();
//         } else {
//           toast.success(`Resume refreshed successfully!`, {
//             position: "top-right",
//             autoClose: 3000,
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error refreshing Resume:", error);
      
//       if (error.response?.status === 403 && error.response?.data?.message === "Insufficient credits") {
//         toast.error(
//           <div>
//             <strong>Insufficient Credits!</strong>
//             <div className="text-sm mt-1">
//               You need 1 credit to refresh this premium Resume but only have {error.response.data.currentCredits}.
//             </div>
//           </div>,
//           {
//             position: "top-right",
//             autoClose: 5000,
//           }
//         );
//       } else {
//         toast.error("Failed to refresh Resume. Please try again.", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       }
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const downloadPDF = () => {
//     if (!userData) return;
    
//     const element = cvRef.current;
//     const templateName = allTemplates.find((t) => t.id === selectedTemplate)?.name || "Resume";

//     const options = {
//       margin: 0,
//       filename: `${userData.firstName}_${userData.lastName}_${templateName}_Resume.pdf`,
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
    
//     toast.success("Resume downloaded successfully!", {
//       position: "top-right",
//       autoClose: 3000,
//     });
//   };

//   const getTemplateComponent = (templateId) => {
//     switch (templateId) {
//       case 1:
//         return ResumeTemplate1;
//       case 2:
//         return ResumeTemplate2;
//       case 5:
//         return ResumeTemplate5;
//       default:
//         return ResumeTemplate1;
//     }
//   };

//   const SelectedTemplateComponent = getTemplateComponent(selectedTemplate);

//   // Instructions Modal Component
//   const InstructionsModal = () => (
//     <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
//           <div className="flex items-center justify-between">
//             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
//               <FiHelpCircle size={28} />
//               How to Generate Your Resume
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
//           <div className="space-y-4">
//             <h3 className="text-lg font-semibold text-gray-800">Step-by-Step Guide</h3>
            
//             <div className="space-y-3">
//               <div className="flex items-start gap-4">
//                 <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                   1
//                 </div>
//                 <div>
//                   <h4 className="font-semibold text-gray-800">Select Template Type</h4>
//                   <p className="text-gray-600 text-sm">
//                     Choose between <span className="font-semibold text-purple-600">Free</span> or <span className="font-semibold text-yellow-600">Premium</span> templates.
//                   </p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-4">
//                 <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                   2
//                 </div>
//                 <div>
//                   <h4 className="font-semibold text-gray-800">Choose Your Template</h4>
//                   <p className="text-gray-600 text-sm">Select a professionally designed Resume template that best represents your style and industry.</p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-4">
//                 <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                   3
//                 </div>
//                 <div>
//                   <h4 className="font-semibold text-gray-800">Generate Your Resume</h4>
//                   <p className="text-gray-600 text-sm">
//                     <strong>Free:</strong> No credits deducted<br />
//                     <strong>Premium:</strong> 1 credit will be deducted from your account
//                   </p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-4">
//                 <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
//                   4
//                 </div>
//                 <div>
//                   <h4 className="font-semibold text-gray-800">Preview & Download</h4>
//                   <p className="text-gray-600 text-sm">Review your Resume, make adjustments if needed, and download as PDF.</p>
//                 </div>
//               </div>
//             </div>
//           </div>


//           <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
//             <h4 className="font-semibold text-yellow-800 mb-2">Important Notes</h4>
//             <ul className="text-sm text-yellow-700 space-y-1">
//               <li>• Ensure your profile is complete before generating Resume</li>
//               <li>• Check your credit balance before selecting premium templates</li>
//               <li>• You can buy more credits if you run out</li>
//               <li>• Preview your Resume before downloading</li>
//             </ul>
//           </div>

//           <div className="flex justify-center pt-4">
//             <button
//               onClick={() => setShowInstructions(false)}
//               className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl"
//             >
//               Let's Get Started!
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   // Template Selection Screen (Before Generation)
//   if (showTemplateSelection && !userData) {
//     const currentTemplates = activeTab === 'free' ? freeTemplates : premiumTemplates;
//     const isSingleTemplate = currentTemplates.length === 1;
//     const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
    
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
//         {/* Use the Header component */}
//         <Header 
//           currentPage="cv-preview"
//           profileData={profileData}
//           profileProgress={profileProgress}
//           credits={credits}
//         />

//         {/* Main Content */}
//         <div className="pt-14 sm:pt-16 px-6 py-12">
//           <div className="max-w-7xl mx-auto w-full">
//             {/* Header */}
//             <div className="text-center mb-8">
//               <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 mt-4">
//                 Select Your Professional Resume Template
//               </h1>
//               <p className="text-lg text-slate-300">
//                 Choose a design that represents your professional brand
//               </p>
//             </div>

//             {/* Tab Selection */}
//             <div className="flex justify-center mb-6">
//               <div className="bg-white/10 backdrop-blur-sm rounded-xl p-1 inline-flex">
//                 <button
//                   onClick={() => setActiveTab('free')}
//                   className={`px-5 py-2 rounded-lg font-semibold transition-all duration-300 text-sm flex items-center gap-2 ${
//                     activeTab === 'free'
//                       ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
//                       : 'text-gray-300 hover:text-white'
//                   }`}
//                 >
//                   <span>Free Resume</span>
//                   <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">No Credits</span>
//                 </button>
//                 <button
//                   onClick={() => setActiveTab('premium')}
//                   className={`px-5 py-2 rounded-lg font-semibold transition-all duration-300 text-sm flex items-center gap-2 ${
//                     activeTab === 'premium'
//                       ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg'
//                       : 'text-gray-300 hover:text-white'
//                   }`}
//                 >
//                   <FiStar size={14} />
//                   <span>Premium Resume</span>
//                   <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">1 Credit</span>
//                 </button>
//               </div>
//             </div>

//             {/* Credit Warning for Premium Tab */}
//             {activeTab === 'premium' && credits < 1 && (
//               <div className="max-w-md mx-auto mb-6">
//                 <div className="bg-gradient-to-r from-red-900/50 to-red-800/30 border border-red-700 rounded-xl p-4">
//                   <div className="flex items-center gap-3">
//                     <FiInfo className="text-red-300" size={20} />
//                     <div>
//                       <h4 className="font-semibold text-red-200">Insufficient Credits</h4>
//                       <p className="text-sm text-red-300 mt-1">
//                         You need at least 1 credit to generate a premium Resume. You have {credits} credits.
//                       </p>
//                       <button
//                         onClick={() => navigate("/buy-credits")}
//                         className="mt-2 px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white text-sm rounded-lg font-medium hover:from-yellow-700 hover:to-yellow-800 transition-colors"
//                       >
//                         Buy Credits
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Template Grid */}
//             <div className={`${isSingleTemplate ? 'flex justify-center' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2'} gap-8 max-w-3xl mx-auto mb-8`}>
//               {currentTemplates.map((template) => (
//                 <TemplateCard 
//                   key={template.id}
//                   template={template}
//                   selectedTemplate={selectedTemplate}
//                   setSelectedTemplate={setSelectedTemplate}
//                   activeTab={activeTab}
//                   isSingleTemplate={isSingleTemplate}
//                   userCredits={credits}
//                 />
//               ))}
//             </div>

//             {/* Cost Summary and Generate Button */}
//             <div className="mt-12 mb-8 px-6">
//               <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-2xl max-w-md mx-auto">
//                 {/* Cost Summary */}
//                 {selectedTemplateObj && (
//                   <div className="mb-6 text-center">
//                     <div className="inline-flex items-center gap-2 bg-black/30 px-4 py-2 rounded-lg">
//                       <span className="text-sm text-gray-300">Cost:</span>
//                       <span className={`text-lg font-bold ${selectedTemplateObj.premium ? 'text-yellow-300' : 'text-green-300'}`}>
//                         {selectedTemplateObj.premium ? '1 Credit' : 'FREE'}
//                       </span>
//                       {selectedTemplateObj.premium && (
//                         <span className="text-sm text-gray-400">
//                           (You have {credits} credits)
//                         </span>
//                       )}
//                     </div>
                    
//                     {selectedTemplateObj.premium && credits < 1 && (
//                       <p className="text-red-300 text-sm mt-2">
//                         You don't have enough credits for this template
//                       </p>
//                     )}
//                   </div>
//                 )}
                
//                 {/* Generate Button */}
//                 <button
//                   id="generate-resume-button"
//                   onClick={handleGenerateResume}
//                   disabled={isGenerating || (selectedTemplateObj?.premium && credits < 1)}
//                   className={`w-full inline-flex items-center justify-center gap-3 text-base font-semibold px-8 py-4 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
//                     selectedTemplateObj?.premium 
//                       ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white' 
//                       : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white'
//                   }`}
//                 >
//                   {isGenerating ? (
//                     <>
//                       <FiRefreshCw className="animate-spin h-5 w-5" />
//                       <span>Generating Your Resume...</span>
//                     </>
//                   ) : (
//                     <>
//                       <span>
//                         {selectedTemplateObj?.premium 
//                           ? `Generate Premium Resume (1 Credit)` 
//                           : `Generate Free Resume`}
//                       </span>
//                       <FiArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
//                     </>
//                   )}
//                 </button>
                
//                 {/* Selection Indicator */}
//                 <div className="text-center mt-3">
//                   <span className="text-white/70 text-xs font-medium">
//                     {selectedTemplate ? `${selectedTemplateObj?.name} template selected` : 'No template selected'}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Help Button */}
//         <button
//           onClick={() => setShowInstructions(true)}
//           className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
//           title="How to generate Resume"
//           style={{
//             bottom: '1.5rem',
//             right: '1.5rem',
//           }}
//         >
//           <FiHelpCircle size={24} />
//         </button>

//         {/* Instructions Modal */}
//         {showInstructions && <InstructionsModal />}
//       </div>
//     );
//   }

//   // Resume Preview Screen (After Generation)
//   if (userData && !showTemplateSelection) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
//         {/* Use the Header component */}
//         <Header 
//           currentPage="cv-preview"
//           profileData={profileData}
//           profileProgress={profileProgress}
//           credits={credits}
//         />

//         <div className="pt-14 sm:pt-16 pb-12 px-4 md:px-6">
//           <div className="max-w-[1400px] mx-auto">
//             {/* Header */}
//             <div className="text-center mb-6">
//               <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 p-4">
//                 Your Resume is Ready
//               </h1>
//               <p className="text-sm text-indigo-200">
//                 Preview and download your professional Resume
//               </p>
//             </div>

//             {/* Main Content */}
//             <div>
//               {/* Control Buttons Above Resume */}
//               <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-4 p-4 bg-white/10 backdrop-blur-sm rounded-lg">
//                 {/* Left: Toggle Controls */}
//                 <div className="flex flex-wrap gap-4 items-center">
//                   {/* Auto-fit Toggle */}
//                   <div className="flex items-center gap-2">
//                     <label className="relative inline-flex items-center cursor-pointer">
//                       <input
//                         type="checkbox"
//                         checked={useAutoScaling}
//                         onChange={() => setUseAutoScaling(!useAutoScaling)}
//                         className="sr-only peer"
//                       />
//                       <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-purple-600 transition-all duration-300"></div>
//                       <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-5"></div>
//                     </label>
//                     <span className="text-white text-sm font-medium flex items-center gap-1">
//                       <FiEye size={14} />
//                       Auto-fit
//                     </span>
//                   </div>

//                   {/* Edit Mode Toggle */}
//                   <div className="flex items-center gap-2">
//                     <label className="relative inline-flex items-center cursor-pointer">
//                       <input
//                         type="checkbox"
//                         checked={editMode}
//                         onChange={() => setEditMode(!editMode)}
//                         className="sr-only peer"
//                       />
//                       <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-all duration-300"></div>
//                       <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-5"></div>
//                     </label>
//                     <span className="text-white text-sm font-medium flex items-center gap-1">
//                       <FiEdit size={14} />
//                       Edit Mode
//                     </span>
//                   </div>
//                 </div>

//                 {/* Right: Template Info */}
//                 <div className="flex items-center gap-3">
//                   {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
//                     <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-900/40 to-yellow-800/30 px-3 py-1.5 rounded-lg border border-yellow-700">
//                       <FiStar className="text-yellow-300" size={14} />
//                       <span className="text-yellow-300 text-sm font-medium">Premium Template</span>
//                       <span className="text-yellow-400 text-xs">(1 Credit Used)</span>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Resume Preview Container */}
//               <div className={`
//                 bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 relative mx-auto
//                 ${useAutoScaling ? 'w-full max-w-4xl' : 'w-[210mm]'}
//                 ${editMode ? 'ring-2 ring-green-500 ring-opacity-50' : ''}
//               `}>
//                 {/* Premium Badge on Resume Preview */}
//                 {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
//                   <div className="absolute top-3 right-3 z-10">
//                     <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
//                       <FiStar size={10} />
//                       PREMIUM
//                     </div>
//                   </div>
//                 )}
                
//                 <SelectedTemplateComponent 
//                   userData={userData} 
//                   cvRef={cvRef} 
//                   editMode={editMode}
//                   onUpdateData={setUserData}
//                 />
//               </div>

//               {/* Action Buttons Below Resume */}
//               <div className="flex flex-wrap gap-3 justify-center mt-6">
//                 <button
//                   onClick={downloadPDF}
//                   className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white font-semibold px-5 py-2.5 rounded-lg shadow-lg hover:from-green-500 hover:to-emerald-600 transition-all duration-300 hover:scale-105 text-sm"
//                 >
//                   <FiDownload size={16} />
//                   <span>Download PDF</span>
//                 </button>

//                 <button
//                   onClick={handleRefreshResume}
//                   disabled={isGenerating || (allTemplates.find(t => t.id === selectedTemplate)?.premium && credits < 1)}
//                   className={`flex items-center gap-2 font-semibold px-5 py-2.5 rounded-lg shadow-lg transition-all duration-300 hover:scale-105 text-sm ${
//                     allTemplates.find(t => t.id === selectedTemplate)?.premium
//                       ? 'bg-gradient-to-r from-yellow-600 to-yellow-700 text-white hover:from-yellow-500 hover:to-yellow-600'
//                       : 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-500 hover:to-indigo-600'
//                   } disabled:opacity-50 disabled:cursor-not-allowed`}
//                 >
//                   <FiRefreshCw size={16} className={isGenerating ? 'animate-spin' : ''} />
//                   <span>
//                     {allTemplates.find(t => t.id === selectedTemplate)?.premium
//                       ? `Refresh Resume (1 Credit)`
//                       : 'Refresh Resume'}
//                   </span>
//                 </button>

//                 <button
//                   onClick={() => {
//                     setUserData(null);
//                     setShowTemplateSelection(true);
//                     setEditMode(false);
//                     setUseAutoScaling(true);
//                   }}
//                   className="flex items-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white font-semibold px-5 py-2.5 rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-500 transition-all duration-300 hover:scale-105 text-sm"
//                 >
//                   <FiRefreshCw size={16} />
//                   <span>New Resume</span>
//                 </button>
//               </div>

            
//             </div>
//           </div>
//         </div>

//         {/* Help Button */}
//         <button
//           onClick={() => setShowInstructions(true)}
//           className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
//           title="How to generate Resume"
//           style={{
//             bottom: '1.5rem',
//             right: '1.5rem',
//           }}
//         >
//           <FiHelpCircle size={24} />
//         </button>

//         {/* Instructions Modal */}
//         {showInstructions && <InstructionsModal />}
//       </div>
//     );
//   }

//   // Loading State
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
//       {/* Use the Header component even in loading state */}
//       <Header 
//         currentPage="cv-preview"
//         profileData={profileData}
//         profileProgress={profileProgress}
//         credits={credits}
//       />
      
//       <div className="pt-14 sm:pt-16 flex items-center justify-center h-[calc(100vh-64px)]">
//         <div className="text-center">
//           <FiRefreshCw className="animate-spin h-16 w-16 mx-auto mb-4 text-white" />
//           <p className="text-xl font-semibold">Loading...</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// // TemplateCard Component
// const TemplateCard = ({ template, selectedTemplate, setSelectedTemplate, activeTab, isSingleTemplate, userCredits }) => {
//   const isDisabled = template.premium && userCredits < 1;
  
//   return (
//     <div
//       onClick={() => !isDisabled && setSelectedTemplate(template.id)}
//       className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer 
//         transform transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative
//         ${selectedTemplate === template.id ? "ring-2 ring-purple-500 ring-opacity-100 shadow-lg" : "border border-gray-200"}
//         ${isSingleTemplate ? 'w-full max-w-sm' : 'w-full'}
//         ${isDisabled ? 'opacity-70 cursor-not-allowed' : ''}`}
//       style={{ height: '480px' }}
//       title={isDisabled ? 'Insufficient credits for premium template' : ''}
//     >
//       {/* Premium Ribbon */}
//       {template.premium && (
//         <div className="absolute top-2 right-2 z-10">
//           <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-semibold px-2 py-1 rounded shadow-md flex items-center gap-1">
//             <FiStar size={10} />
//             <span>Premium - {template.creditCost} Credit</span>
//           </div>
//         </div>
//       )}

//       {/* Insufficient Credits Overlay */}
//       {isDisabled && (
//         <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center">
//           <div className="text-center p-4">
//             <FiCreditCard className="mx-auto mb-2 text-yellow-300" size={24} />
//             <p className="text-white font-semibold">Insufficient Credits</p>
//             <p className="text-white/80 text-sm mt-1">You need {template.creditCost} credit</p>
//           </div>
//         </div>
//       )}

//       {/* Preview Image Container */}
//       <div className="relative h-80 overflow-hidden flex items-center justify-center bg-gray-100">
//         <img
//           src={template.bgImage}
//           alt={template.name}
//           className="w-full h-full object-contain transition-transform duration-500 hover:scale-105"
//           style={{ 
//             maxWidth: '100%',
//             maxHeight: '100%',
//             width: 'auto',
//             height: 'auto'
//           }}
//         />

//         {/* Dark overlay for better text readability */}
//         <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

//         {/* Selected Badge */}
//         {selectedTemplate === template.id && (
//           <div className="absolute top-2 left-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs px-3 py-1.5 rounded-full font-semibold z-10 shadow-md flex items-center gap-1">
//             <FiCheck size={12} />
//             Selected
//           </div>
//         )}

//         {/* Template name on image */}
//         <div className="absolute bottom-4 left-4 right-4 text-white">
//           <h3 className="text-lg font-bold drop-shadow-lg">{template.name}</h3>
//           <p className="text-xs text-white/90 drop-shadow-md mt-1">{template.description}</p>
//           {template.premium && (
//             <div className="flex items-center gap-1 mt-2">
//               <FiCreditCard size={12} className="text-yellow-300" />
//               <span className="text-xs text-yellow-300 drop-shadow-md">{template.creditCost} Credit</span>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Details Section */}
//       <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col justify-between" style={{ height: '120px' }}>
//         <div className="flex items-center justify-between mb-3">
//           <div>
//             <p className="text-sm text-gray-600 font-medium">
//               {template.premium ? 'Premium Template' : 'Free Template'}
//             </p>
//             <p className="text-xs text-gray-500">
//               {template.premium ? `${template.creditCost} credit required` : 'No credits required'}
//             </p>
//           </div>
//           {template.premium && (
//             <FiStar className="text-yellow-500" size={16} />
//           )}
//         </div>

//         {/* Select Button */}
//         <button
//           disabled={isDisabled}
//           className={`w-full py-2.5 rounded-md text-white font-medium transition-all duration-300 flex items-center justify-center gap-2 text-sm
//             ${isDisabled 
//               ? 'bg-gray-400 cursor-not-allowed' 
//               : selectedTemplate === template.id 
//                 ? "bg-gradient-to-r from-purple-700 to-indigo-700 shadow-md" 
//                 : template.premium 
//                   ? "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 shadow-sm hover:shadow-md" 
//                   : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-sm hover:shadow-md"}`}
//         >
//           {template.premium && <FiStar size={14} />}
//           {isDisabled ? (
//             'Insufficient Credits'
//           ) : selectedTemplate === template.id ? (
//             <>
//               <FiCheck size={14} />
//               Selected
//             </>
//           ) : (
//             "Select This Template"
//           )}
//         </button>
//       </div>
//     </div>
//   );
// };

// export default GenerateResume;



import React, { useState, useRef, useEffect } from "react";
import { useAPI } from "../contextAPI";
import { useProfile } from "../context//ProfileContext";
import html2pdf from "html2pdf.js";
import ResumeTemplate1 from "./Template/Cvtemplate1";
import ResumeTemplate2 from "./Template/Cvtemplate2";
import ResumeTemplate5 from "./Template/Cvtemplate5";
import img5 from "../assets/template5.png";
import img1 from "../assets/Template1.jpeg";
import img2 from "../assets/template2.jpeg";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import Header from "../components/Header";
import { 
  FiFileText, 
  FiDownload, 
  FiRefreshCw, 
  FiCheck, 
  FiArrowRight, 
  FiEdit, 
  FiEye, 
  FiStar, 
  FiX, 
  FiHelpCircle,
  FiLogOut,
  FiMenu,
  FiHome,
  FiUser,
  FiBarChart2,
  FiCreditCard,
  FiInfo
} from "react-icons/fi";

const GenerateResume = () => {
  const { createCV, user, Logout, credits, refreshCredits } = useAPI();
  const { profileData, fetchProfileData } = useProfile();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(1);
  const [showTemplateSelection, setShowTemplateSelection] = useState(true);
  const [useAutoScaling, setUseAutoScaling] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('free');
  const cvRef = useRef();

  const freeTemplates = [
    {
      id: 1,
      name: "Starter",
      description: "Professional minimalist design",
      bgImage: img1,
      overlay: "rgba(30, 41, 59, 0.85)",
      premium: false,
      creditCost: 0
    }
  ];

  const premiumTemplates = [
    {
      id: 2,
      name: "Executive",
      description: "Clean contemporary layout",
      bgImage: img2,
      overlay: "rgba(15, 118, 110, 0.85)",
      premium: true,
      creditCost: 1
    },
    {
      id: 5,
      name: "Modern Professional",
      description: "Vibrant and colorful design",
      bgImage: img5,
      overlay: "rgba(123, 63, 0, 0.85)",
      premium: true,
      creditCost: 1
    },
  ];

  const allTemplates = [...freeTemplates, ...premiumTemplates];

  // Calculate profile progress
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

  const profileProgress = calculateProfileProgress();

  // Show instructions modal when user first visits the page
  useEffect(() => {
    const hasSeenInstructions = localStorage.getItem('hasSeenResumeInstructions');
    if (!hasSeenInstructions) {
      setShowInstructions(true);
      localStorage.setItem('hasSeenResumeInstructions', 'true');
    }
    
    // Fetch profile data if not already loaded
    if (!profileData) {
      fetchProfileData();
    }
  }, [profileData, fetchProfileData]);

  // Auto-show generate button when template is selected
  useEffect(() => {
    if (selectedTemplate && showTemplateSelection) {
      const generateButton = document.getElementById('generate-resume-button');
      if (generateButton) {
        generateButton.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center'
        });
      }
    }
  }, [selectedTemplate, showTemplateSelection]);

  // Check if generate button should be enabled
  const isGenerateButtonEnabled = () => {
    const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
    
    // If no template selected, disable button
    if (!selectedTemplateObj) return false;
    
    // If template is premium and user has insufficient credits, disable button
    if (selectedTemplateObj.premium && credits < selectedTemplateObj.creditCost) {
      return false;
    }
    
    // Otherwise, enable button
    return true;
  };

  // Handle template selection with credit check
  const handleTemplateSelect = (templateId) => {
    const template = allTemplates.find(t => t.id === templateId);
    
    // Check if template is premium and user has insufficient credits
    if (template.premium && credits < template.creditCost) {
      toast.error(
        <div>
          <strong>Insufficient Credits!</strong>
          <div className="text-sm mt-1">
            You need {template.creditCost} credit(s) for this premium template.
          </div>
          <button 
            onClick={() => navigate("/buy-credits")}
            className="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
          >
            Buy Credits
          </button>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          closeButton: true
        }
      );
      return; // Don't select the template
    }
    
    setSelectedTemplate(templateId);
  };

  const handleGenerateResume = async () => {
    // Double check credit availability before proceeding
    const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
    
    if (selectedTemplateObj.premium && credits < selectedTemplateObj.creditCost) {
      toast.error(
        <div>
          <strong>Insufficient Credits!</strong>
          <div className="text-sm mt-1">
            You need {selectedTemplateObj.creditCost} credit(s) for this premium template.
          </div>
          <button 
            onClick={() => navigate("/buy-credits")}
            className="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
          >
            Buy Credits
          </button>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          closeButton: true
        }
      );
      return;
    }

    setIsGenerating(true);
    try {
      const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
      const type = selectedTemplateObj.premium ? "paid" : "free";
      
      const response = await createCV(type);
      
      if (response.status === "success") {
        setUserData(response.data);
        setShowTemplateSelection(false);
        
        // Refresh credits immediately after successful generation
        await refreshCredits();
        
        // Show success message with credit info
        if (type === "paid") {
          toast.success(`Premium Resume generated successfully! 1 credit deducted from your account.`, {
            position: "top-right",
            autoClose: 5000,
          });
        } else {
          toast.success(`Free Resume generated successfully! No credits deducted.`, {
            position: "top-right",
            autoClose: 3000,
          });
        }
      }
    } catch (error) {
      console.error("Error generating Resume:", error);
      
      // Handle specific error cases
      if (error.response) {
        const { status, data } = error.response;
        
        switch (status) {
          case 403:
            if (data.message === "Insufficient credits") {
              toast.error(
                <div>
                  <strong>Insufficient Credits!</strong>
                  <div className="text-sm mt-1">
                    You need {data.requiredCredits} credit(s) but only have {data.currentCredits}.
                  </div>
                  <button 
                    onClick={() => navigate("/buy-credits")}
                    className="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                  >
                    Buy Credits
                  </button>
                </div>,
                {
                  position: "top-right",
                  autoClose: 6000,
                  closeButton: true
                }
              );
            } else if (data.message === "Credit deduction failed") {
              toast.error("Credit deduction failed. Please try again.", {
                position: "top-right",
                autoClose: 4000,
              });
            }
            break;
          
          case 400:
            toast.error(data.message || "Please complete your profile first.", {
              position: "top-right",
              autoClose: 4000,
            });
            navigate("/profile");
            break;
          
          case 401:
            toast.error("Session expired. Please login again.", {
              position: "top-right",
              autoClose: 3000,
            });
            navigate("/login");
            break;
          
          case 404:
            toast.error("User not found. Please try again.", {
              position: "top-right",
              autoClose: 3000,
            });
            break;
          
          case 500:
            toast.error("Server error. Please try again later.", {
              position: "top-right",
              autoClose: 3000,
            });
            break;
          
          default:
            toast.error(data.message || "Failed to generate Resume. Please try again.", {
              position: "top-right",
              autoClose: 3000,
            });
        }
      } else {
        toast.error("Network error. Please check your connection.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefreshResume = async () => {
    // Double check credit availability before proceeding
    const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
    
    if (selectedTemplateObj.premium && credits < selectedTemplateObj.creditCost) {
      toast.error(
        <div>
          <strong>Insufficient Credits!</strong>
          <div className="text-sm mt-1">
            You need {selectedTemplateObj.creditCost} credit(s) to refresh this premium Resume.
          </div>
          <button 
            onClick={() => navigate("/buy-credits")}
            className="mt-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
          >
            Buy Credits
          </button>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          closeButton: true
        }
      );
      return;
    }

    setIsGenerating(true);
    try {
      const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
      const type = selectedTemplateObj.premium ? "paid" : "free";
      
      const response = await createCV(type);
      
      if (response.status === "success") {
        setUserData(response.data);
        
        // Refresh credits immediately after successful refresh
        await refreshCredits();
        
        // Show refresh message
        if (type === "paid") {
          toast.info(`Resume refreshed! 1 credit deducted from your account.`, {
            position: "top-right",
            autoClose: 4000,
          });
        } else {
          toast.success(`Resume refreshed successfully!`, {
            position: "top-right",
            autoClose: 3000,
          });
        }
      }
    } catch (error) {
      console.error("Error refreshing Resume:", error);
      
      if (error.response?.status === 403 && error.response?.data?.message === "Insufficient credits") {
        toast.error(
          <div>
            <strong>Insufficient Credits!</strong>
            <div className="text-sm mt-1">
              You need 1 credit to refresh this premium Resume but only have {error.response.data.currentCredits}.
            </div>
          </div>,
          {
            position: "top-right",
            autoClose: 5000,
          }
        );
      } else {
        toast.error("Failed to refresh Resume. Please try again.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

 const downloadPDF = () => {
  if (!userData) return;
  
  const element = cvRef.current;
  const templateName = allTemplates.find((t) => t.id === selectedTemplate)?.name || "Resume";

  // Clone the element to avoid affecting the visible DOM
  const clonedElement = element.cloneNode(true);
  
  // Apply page break styles to the cloned element
  clonedElement.style.width = '210mm'; // A4 width
  clonedElement.style.minHeight = '0'; // Reset min height
  
  // Add CSS for page breaks
  const style = document.createElement('style');
  style.innerHTML = `
    @media print {
      .resume-page {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .education-item, .experience-item, .project-item, .certification-item {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      /* Ensure sections don't split across pages */
      .section-container {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      /* Add margins between pages */
      .resume-container {
        margin: 0;
        padding: 0;
      }
    }
    
    /* For HTML2PDF */
    .page-break {
      page-break-before: always;
      break-before: page;
    }
    
    /* Prevent content splitting */
    .no-split {
      page-break-inside: avoid;
      break-inside: avoid;
    }
  `;
  
  clonedElement.appendChild(style);

  const options = {
    margin: [10, 10, 10, 10], // Top, Right, Bottom, Left margins
    filename: `${userData.firstName}_${userData.lastName}_${templateName}_Resume.pdf`,
    image: { 
      type: 'jpeg', 
      quality: 0.98,
    },
    html2canvas: {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      letterRendering: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 794, // A4 width in pixels (210mm * 3.78)
      width: 794,
      height: clonedElement.scrollHeight,
      onclone: function(clonedDoc) {
        // Ensure all elements have proper styles for PDF
        const allElements = clonedDoc.querySelectorAll('*');
        allElements.forEach(el => {
          el.style.boxSizing = 'border-box';
        });
        
        // Add page break handling
        const sections = clonedDoc.querySelectorAll('.education-item, .experience-item, .project-item, .certification-item');
        sections.forEach(section => {
          section.classList.add('no-split');
        });
      }
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
      compress: true,
      hotfixes: ['px_scaling']
    },
    pagebreak: {
      mode: ['avoid-all', 'css', 'legacy'],
      before: '.page-break',
      after: '.page-break-after',
      avoid: ['.no-split', 'img', 'table', '.section', '.resume-page']
    }
  };

  // Create a temporary container for PDF generation
  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.left = '-9999px';
  tempContainer.appendChild(clonedElement);
  document.body.appendChild(tempContainer);

  try {
    html2pdf()
      .set(options)
      .from(clonedElement)
      .toPdf()
      .get('pdf')
      .then((pdf) => {
        const totalPages = pdf.internal.getNumberOfPages();
        console.log(`PDF generated with ${totalPages} pages`);
        
        // Remove temporary container
        document.body.removeChild(tempContainer);
        
        toast.success(`Resume downloaded successfully! (${totalPages} page${totalPages > 1 ? 's' : ''})`, {
          position: "top-right",
          autoClose: 3000,
        });
      })
      .save();
  } catch (error) {
    console.error('PDF generation error:', error);
    document.body.removeChild(tempContainer);
    
    toast.error("Failed to download PDF. Please try again.", {
      position: "top-right",
      autoClose: 3000,
    });
  }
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

  const SelectedTemplateComponent = getTemplateComponent(selectedTemplate);

  // Instructions Modal Component
  const InstructionsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <FiHelpCircle size={28} />
              How to Generate Your Resume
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
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Step-by-Step Guide</h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-4">
                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Select Template Type</h4>
                  <p className="text-gray-600 text-sm">
                    Choose between <span className="font-semibold text-purple-600">Free</span> or <span className="font-semibold text-yellow-600">Premium</span> templates.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Choose Your Template</h4>
                  <p className="text-gray-600 text-sm">Select a professionally designed Resume template that best represents your style and industry.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Generate Your Resume</h4>
                  <p className="text-gray-600 text-sm">
                    <strong>Free:</strong> No credits deducted<br />
                    <strong>Premium:</strong> 1 credit will be deducted from your account
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                  4
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Preview & Download</h4>
                  <p className="text-gray-600 text-sm">Review your Resume, make adjustments if needed, and download as PDF.</p>
                </div>
              </div>
            </div>
          </div>


          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 mb-2">Important Notes</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Ensure your profile is complete before generating Resume</li>
              <li>• Check your credit balance before selecting premium templates</li>
              <li>• You can buy more credits if you run out</li>
              <li>• Preview your Resume before downloading</li>
            </ul>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={() => setShowInstructions(false)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl"
            >
              Let's Get Started!
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Template Selection Screen (Before Generation)
  if (showTemplateSelection && !userData) {
    const currentTemplates = activeTab === 'free' ? freeTemplates : premiumTemplates;
    const isSingleTemplate = currentTemplates.length === 1;
    const selectedTemplateObj = allTemplates.find(t => t.id === selectedTemplate);
    
    // Determine if generate button should be enabled
    const isGenerateEnabled = isGenerateButtonEnabled();
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
        {/* Use the Header component */}
        <Header 
          currentPage="cv-preview"
          profileData={profileData}
          profileProgress={profileProgress}
          credits={credits}
        />

        {/* Main Content */}
        <div className="pt-14 sm:pt-16 px-6 py-12">
          <div className="max-w-7xl mx-auto w-full">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 mt-4">
                Select Your Professional Resume Template
              </h1>
              <p className="text-lg text-slate-300">
                Choose a design that represents your professional brand
              </p>
            </div>

            {/* Tab Selection */}
            <div className="flex justify-center mb-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-1 inline-flex">
                <button
                  onClick={() => {
                    setActiveTab('free');
                    setSelectedTemplate(1); // Default to free template
                  }}
                  className={`px-5 py-2 rounded-lg font-semibold transition-all duration-300 text-sm flex items-center gap-2 ${
                    activeTab === 'free'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <span>Free Resume</span>
                  <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">No Credits</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('premium');
                    // Select first premium template that user can afford
                    const firstAvailable = premiumTemplates.find(t => 
                      credits >= t.creditCost
                    ) || premiumTemplates[0];
                    setSelectedTemplate(firstAvailable.id);
                  }}
                  className={`px-5 py-2 rounded-lg font-semibold transition-all duration-300 text-sm flex items-center gap-2 ${
                    activeTab === 'premium'
                      ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <FiStar size={14} />
                  <span>Premium Resume</span>
                  <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">1 Credit</span>
                </button>
              </div>
            </div>

            {/* Credit Warning for Premium Tab */}
            {activeTab === 'premium' && credits < 1 && (
              <div className="max-w-md mx-auto mb-6">
                <div className="bg-gradient-to-r from-red-900/50 to-red-800/30 border border-red-700 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <FiInfo className="text-red-300" size={20} />
                    <div>
                      <h4 className="font-semibold text-red-200">Insufficient Credits</h4>
                      <p className="text-sm text-red-300 mt-1">
                        You need at least 1 credit to generate a premium Resume. You have {credits} credits.
                      </p>
                      <button
                        onClick={() => navigate("/buy-credits")}
                        className="mt-2 px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white text-sm rounded-lg font-medium hover:from-yellow-700 hover:to-yellow-800 transition-colors"
                      >
                        Buy Credits
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Template Grid */}
            <div className={`${isSingleTemplate ? 'flex justify-center' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2'} gap-8 max-w-3xl mx-auto mb-8`}>
              {currentTemplates.map((template) => (
                <TemplateCard 
                  key={template.id}
                  template={template}
                  selectedTemplate={selectedTemplate}
                  setSelectedTemplate={handleTemplateSelect} // Use the new handler
                  activeTab={activeTab}
                  isSingleTemplate={isSingleTemplate}
                  userCredits={credits}
                />
              ))}
            </div>

            {/* Cost Summary and Generate Button */}
            <div className="mt-12 mb-8 px-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-2xl max-w-md mx-auto">
                {/* Cost Summary */}
                {selectedTemplateObj && (
                  <div className="mb-6 text-center">
                    <div className="inline-flex items-center gap-2 bg-black/30 px-4 py-2 rounded-lg">
                      <span className="text-sm text-gray-300">Cost:</span>
                      <span className={`text-lg font-bold ${selectedTemplateObj.premium ? 'text-yellow-300' : 'text-green-300'}`}>
                        {selectedTemplateObj.premium ? '1 Credit' : 'FREE'}
                      </span>
                      {selectedTemplateObj.premium && (
                        <span className="text-sm text-gray-400">
                          (You have {credits} credits)
                        </span>
                      )}
                    </div>
                    
                    {selectedTemplateObj.premium && credits < 1 && (
                      <p className="text-red-300 text-sm mt-2">
                        You don't have enough credits for this template
                      </p>
                    )}
                  </div>
                )}
                
                {/* Generate Button */}
                <button
                  id="generate-resume-button"
                  onClick={handleGenerateResume}
                  disabled={isGenerating || !isGenerateEnabled}
                  className={`w-full inline-flex items-center justify-center gap-3 text-base font-semibold px-8 py-4 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                    !isGenerateEnabled 
                      ? 'bg-gradient-to-r from-gray-500 to-gray-600 cursor-not-allowed' 
                      : selectedTemplateObj?.premium 
                        ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white' 
                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <FiRefreshCw className="animate-spin h-5 w-5" />
                      <span>Generating Your Resume...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {!isGenerateEnabled 
                          ? 'Insufficient Credits' 
                          : selectedTemplateObj?.premium 
                            ? `Generate Premium Resume (1 Credit)` 
                            : `Generate Free Resume`}
                      </span>
                      {isGenerateEnabled && (
                        <FiArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      )}
                    </>
                  )}
                </button>
                
                {/* Selection Indicator */}
                <div className="text-center mt-3">
                  <span className="text-white/70 text-xs font-medium">
                    {selectedTemplate ? `${selectedTemplateObj?.name} template selected` : 'No template selected'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Help Button */}
        <button
          onClick={() => setShowInstructions(true)}
          className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
          title="How to generate Resume"
          style={{
            bottom: '1.5rem',
            right: '1.5rem',
          }}
        >
          <FiHelpCircle size={24} />
        </button>

        {/* Instructions Modal */}
        {showInstructions && <InstructionsModal />}
      </div>
    );
  }

  // Resume Preview Screen (After Generation)
  if (userData && !showTemplateSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
        {/* Use the Header component */}
        <Header 
          currentPage="cv-preview"
          profileData={profileData}
          profileProgress={profileProgress}
          credits={credits}
        />

        <div className="pt-14 sm:pt-16 pb-12 px-4 md:px-6">
          <div className="max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 p-4">
                Your Resume is Ready
              </h1>
              <p className="text-sm text-indigo-200">
                Preview and download your professional Resume
              </p>
            </div>

            {/* Main Content */}
            <div>
              {/* Control Buttons Above Resume */}
              <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-4 p-4 bg-white/10 backdrop-blur-sm rounded-lg">
                {/* Left: Toggle Controls */}
                <div className="flex flex-wrap gap-4 items-center">
                  {/* Auto-fit Toggle */}
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useAutoScaling}
                        onChange={() => setUseAutoScaling(!useAutoScaling)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-purple-600 transition-all duration-300"></div>
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-5"></div>
                    </label>
                    <span className="text-white text-sm font-medium flex items-center gap-1">
                      <FiEye size={14} />
                      Auto-fit
                    </span>
                  </div>

                  {/* Edit Mode Toggle */}
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editMode}
                        onChange={() => setEditMode(!editMode)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-all duration-300"></div>
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 peer-checked:translate-x-5"></div>
                    </label>
                    <span className="text-white text-sm font-medium flex items-center gap-1">
                      <FiEdit size={14} />
                      Edit Mode
                    </span>
                  </div>
                </div>

                {/* Right: Template Info */}
                <div className="flex items-center gap-3">
                  {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
                    <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-900/40 to-yellow-800/30 px-3 py-1.5 rounded-lg border border-yellow-700">
                      <FiStar className="text-yellow-300" size={14} />
                      <span className="text-yellow-300 text-sm font-medium">Premium Template</span>
                      <span className="text-yellow-400 text-xs">(1 Credit Used)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Resume Preview Container */}
              <div className={`
                bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 relative mx-auto
                ${useAutoScaling ? 'w-full max-w-4xl' : 'w-[210mm]'}
                ${editMode ? 'ring-2 ring-green-500 ring-opacity-50' : ''}
              `}>
                {/* Premium Badge on Resume Preview */}
                {allTemplates.find(t => t.id === selectedTemplate)?.premium && (
                  <div className="absolute top-3 right-3 z-10">
                    <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <FiStar size={10} />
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

              {/* Action Buttons Below Resume */}
              <div className="flex flex-wrap gap-3 justify-center mt-6">
                <button
                  onClick={downloadPDF}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white font-semibold px-5 py-2.5 rounded-lg shadow-lg hover:from-green-500 hover:to-emerald-600 transition-all duration-300 hover:scale-105 text-sm"
                >
                  <FiDownload size={16} />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={handleRefreshResume}
                  disabled={isGenerating || (allTemplates.find(t => t.id === selectedTemplate)?.premium && credits < 1)}
                  className={`flex items-center gap-2 font-semibold px-5 py-2.5 rounded-lg shadow-lg transition-all duration-300 hover:scale-105 text-sm ${
                    allTemplates.find(t => t.id === selectedTemplate)?.premium && credits < 1
                      ? 'bg-gradient-to-r from-gray-500 to-gray-600 cursor-not-allowed text-white'
                      : allTemplates.find(t => t.id === selectedTemplate)?.premium
                        ? 'bg-gradient-to-r from-yellow-600 to-yellow-700 text-white hover:from-yellow-500 hover:to-yellow-600'
                        : 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-500 hover:to-indigo-600'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <FiRefreshCw size={16} className={isGenerating ? 'animate-spin' : ''} />
                  <span>
                    {allTemplates.find(t => t.id === selectedTemplate)?.premium && credits < 1
                      ? 'Insufficient Credits'
                      : allTemplates.find(t => t.id === selectedTemplate)?.premium
                        ? `Refresh Resume (1 Credit)`
                        : 'Refresh Resume'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setUserData(null);
                    setShowTemplateSelection(true);
                    setEditMode(false);
                    setUseAutoScaling(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white font-semibold px-5 py-2.5 rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-500 transition-all duration-300 hover:scale-105 text-sm"
                >
                  <FiRefreshCw size={16} />
                  <span>New Resume</span>
                </button>
              </div>

            
            </div>
          </div>
        </div>

        {/* Help Button */}
        <button
          onClick={() => setShowInstructions(true)}
          className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
          title="How to generate Resume"
          style={{
            bottom: '1.5rem',
            right: '1.5rem',
          }}
        >
          <FiHelpCircle size={24} />
        </button>

        {/* Instructions Modal */}
        {showInstructions && <InstructionsModal />}
      </div>
    );
  }

  // Loading State
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
      {/* Use the Header component even in loading state */}
      <Header 
        currentPage="cv-preview"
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
};

// TemplateCard Component
const TemplateCard = ({ template, selectedTemplate, setSelectedTemplate, activeTab, isSingleTemplate, userCredits }) => {
  const isDisabled = template.premium && userCredits < 1;
  
  return (
    <div
      onClick={() => !isDisabled && setSelectedTemplate(template.id)}
      className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer 
        transform transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative
        ${selectedTemplate === template.id ? "ring-2 ring-purple-500 ring-opacity-100 shadow-lg" : "border border-gray-200"}
        ${isSingleTemplate ? 'w-full max-w-sm' : 'w-full'}
        ${isDisabled ? 'opacity-70 cursor-not-allowed' : ''}`}
      style={{ height: '480px' }}
      title={isDisabled ? 'Insufficient credits for premium template' : ''}
    >
      {/* Premium Ribbon */}
      {template.premium && (
        <div className="absolute top-2 right-2 z-10">
          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-semibold px-2 py-1 rounded shadow-md flex items-center gap-1">
            <FiStar size={10} />
            <span>Premium - {template.creditCost} Credit</span>
          </div>
        </div>
      )}

      {/* Insufficient Credits Overlay */}
      {isDisabled && (
        <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center">
          <div className="text-center p-4">
            <FiCreditCard className="mx-auto mb-2 text-yellow-300" size={24} />
            <p className="text-white font-semibold">Insufficient Credits</p>
            <p className="text-white/80 text-sm mt-1">You need {template.creditCost} credit</p>
          </div>
        </div>
      )}

      {/* Preview Image Container */}
      <div className="relative overflow-hidden flex items-center justify-center bg-gray-100">
  <img
    src={template.bgImage}
    alt={template.name}
    className="block transition-transform duration-500 hover:scale-105"
    style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
  />





        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

        {/* Selected Badge */}
        {selectedTemplate === template.id && (
          <div className="absolute top-2 left-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs px-3 py-1.5 rounded-full font-semibold z-10 shadow-md flex items-center gap-1">
            <FiCheck size={12} />
            Selected
          </div>
        )}

        {/* Template name on image */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="text-lg font-bold drop-shadow-lg">{template.name}</h3>
          <p className="text-xs text-white/90 drop-shadow-md mt-1">{template.description}</p>
          {template.premium && (
            <div className="flex items-center gap-1 mt-2">
              <FiCreditCard size={12} className="text-yellow-300" />
              <span className="text-xs text-yellow-300 drop-shadow-md">{template.creditCost} Credit</span>
            </div>
          )}
        </div>
      </div>

      {/* Details Section */}
      <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col justify-between" style={{ height: '120px' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-600 font-medium">
              {template.premium ? 'Premium Template' : 'Free Template'}
            </p>
            <p className="text-xs text-gray-500">
              {template.premium ? `${template.creditCost} credit required` : 'No credits required'}
            </p>
          </div>
          {template.premium && (
            <FiStar className="text-yellow-500" size={16} />
          )}
        </div>

        {/* Select Button */}
        <button
          disabled={isDisabled}
          className={`w-full py-2.5 rounded-md text-white font-medium transition-all duration-300 flex items-center justify-center gap-2 text-sm
            ${isDisabled 
              ? 'bg-gradient-to-r from-gray-500 to-gray-600 cursor-not-allowed' 
              : selectedTemplate === template.id 
                ? "bg-gradient-to-r from-purple-700 to-indigo-700 shadow-md" 
                : template.premium 
                  ? "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 shadow-sm hover:shadow-md" 
                  : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-sm hover:shadow-md"}`}
        >
          {template.premium && <FiStar size={14} />}
          {isDisabled ? (
            'Insufficient Credits'
          ) : selectedTemplate === template.id ? (
            <>
              <FiCheck size={14} />
              Selected
            </>
          ) : (
            "Select This Template"
          )}
        </button>
      </div>
    </div>
  );
};

export default GenerateResume;