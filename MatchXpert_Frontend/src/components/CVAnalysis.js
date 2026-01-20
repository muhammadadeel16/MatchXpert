// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAPI } from "../contextAPI";
// import { useProfile } from "../context/ProfileContext";
// import Header from "../components/Header";
// import Image from "../assets/JOB.png";
// import { toast } from "react-toastify";
// import { 
//   FiHelpCircle, 
//   FiX, 
//   FiArrowRight, 
//   FiArrowLeft, 
//   FiCheck, 
//   FiUpload, 
//   FiFileText, 
//   FiClipboard,
//   FiBriefcase,
//   FiRefreshCw,
//   FiBookOpen,
//   FiTrendingUp,
//   FiAward,
//   FiTarget,
//   FiCreditCard,
//   FiInfo
// } from "react-icons/fi";

// const AnalyzeCV = () => {
//   const { analyzeCV, user, Logout, credits, updateCredits } = useAPI(); // Added updateCredits
//   const { profileData, fetchProfileData } = useProfile();
//   const navigate = useNavigate();
//   const [jobDescription, setJobDescription] = useState("");
//   const [resume, setResume] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [showInstructions, setShowInstructions] = useState(false);
//   const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
//   const [profileProgress, setProfileProgress] = useState(0);
//   const [remainingCredits, setRemainingCredits] = useState(credits); // Track credits locally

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

//   // Show instructions modal when user first visits the page
//   useEffect(() => {
//     const hasSeenAnalyzeInstructions = localStorage.getItem('hasSeenAnalyzeInstructions');
//     if (!hasSeenAnalyzeInstructions) {
//       setShowInstructions(true);
//       localStorage.setItem('hasSeenAnalyzeInstructions', 'true');
//     }
    
//     // Fetch profile data if not already loaded
//     if (!profileData) {
//       fetchProfileData();
//     }
//   }, [profileData, fetchProfileData]);

//   useEffect(() => {
//     if (profileData) {
//       setProfileProgress(calculateProfileProgress());
//     }
//   }, [profileData]);

//   // Update local credits when context credits change
//   useEffect(() => {
//     setRemainingCredits(credits);
//   }, [credits]);

//   const handleAuthAction = () => {
//     if (user) {
//       Logout();
//       navigate("/login");
//     } else {
//       navigate("/login");
//     }
//   };

//   // Handle file uploads
//   const handleFileUpload = (event, type) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     if (type === "resume") {
//       setResume(file);
//     } else if (type === "jobDescription") {
//       const reader = new FileReader();
//       reader.onload = (e) => setJobDescription(e.target.result);
//       reader.readAsText(file);
//     }
//   };

//   // Analyze the CV
//   const handleAnalyzeCV = async () => {
//     if (!jobDescription || !resume) {
//       toast.error("Please upload both a resume and provide a job description.", {
//         position: "top-right",
//         autoClose: 3000,
//       });
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await analyzeCV(jobDescription, resume);

//       console.log("Response from analyzeCV:", response);
      
//       // Check if response structure matches what we expect
//       let ResumeId;
//       let analysisData;
//       let newCredits = remainingCredits - 3;
      
//       if (response && response.data) {
//         // Check different possible response structures
//         if (response.data.fileId) {
//           ResumeId = response.data.fileId;
//           analysisData = response.data;
//           newCredits = response.data.remainingCredits || newCredits;
//         } else if (response.data.data && response.data.data.fileId) {
//           // Nested data structure
//           ResumeId = response.data.data.fileId;
//           analysisData = response.data.data;
//           newCredits = response.data.data.remainingCredits || newCredits;
//         } else {
//           // Use the entire response as data
//           analysisData = response.data;
//           newCredits = response.data.remainingCredits || newCredits;
//         }
//       } else {
//         // Use the entire response as data if no data property
//         analysisData = response;
//         newCredits = response.remainingCredits || newCredits;
//       }
      
//       // Update local credits
//       setRemainingCredits(newCredits);
      
//       // Update credits in context
//       if (updateCredits) {
//         updateCredits(newCredits);
//       }
      
//       // Show success message with credit info
//       toast.success(
//         <div>
//           <strong>CV Analysis Complete!</strong>
//           <div className="text-sm mt-1">
//             3 credits deducted from your account. Remaining: {newCredits}
//           </div>
//         </div>,
//         {
//           position: "top-right",
//           autoClose: 5000,
//         }
//       );

//       // Navigate to reports page with the data
//       navigate("/user-reports", {
//         state: {
//           points: analysisData,
//           resumeContent: resume,
//           fileId: ResumeId,
//           jobDescription: jobDescription,
//         },
//       });
//     } catch (error) {
//       console.error("Error analyzing CV:", error);
      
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
//                     You need {data.requiredCredits} credits for CV analysis but only have {data.currentCredits}.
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
//             }
//             break;
          
//           case 400:
//             toast.error(data.message || "Invalid request. Please check your inputs.", {
//               position: "top-right",
//               autoClose: 4000,
//             });
//             break;
          
//           case 401:
//             toast.error("Session expired. Please login again.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//             navigate("/login");
//             break;
          
//           case 500:
//             toast.error("Server error. Please try again later.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//             break;
          
//           default:
//             toast.error(data.message || "Failed to analyze CV. Please try again.", {
//               position: "top-right",
//               autoClose: 3000,
//             });
//         }
//       } else if (error.message === "Network Error") {
//         toast.error("Network error. Please check your connection.", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       } else {
//         toast.error("An unexpected error occurred. Please try again.", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleTutorialComplete = () => {
//     setShowInstructions(false);
//     localStorage.setItem('hasSeenAnalyzeInstructions', 'true');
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

//   const tutorialSteps = [
//     {
//       title: "Welcome to CV Analysis",
//       description: "Analyze your resume against job descriptions to identify strengths and areas for improvement.",
//       icon: <FiTarget className="text-purple-500" size={36} />,
//       tips: [
//         "Get detailed analysis on job fit",
//         "Identify missing skills and keywords",
//         "Receive actionable improvement suggestions"
//       ],
//       creditsInfo: `Cost: 3 credits per analysis | You have: ${remainingCredits} credits`
//     },
//     {
//       title: "Credit Information",
//       description: "CV analysis requires credits to process. Make sure you have enough credits before starting.",
//       icon: <FiCreditCard className="text-yellow-500" size={36} />,
//       tips: [
//         "Each analysis costs 3 credits",
//         "You currently have " + remainingCredits + " credits",
//         "You can buy more credits if needed"
//       ],
//       creditsInfo: `Your balance: ${remainingCredits} credits`
//     },
//     {
//       title: "Job Description Upload",
//       description: "Start by uploading or pasting the job description you want to analyze your resume against.",
//       icon: <FiBookOpen className="text-indigo-500" size={36} />,
//       tips: [
//         "Copy-paste the entire job description",
//         "Upload PDF or DOC files directly",
//         "Include all requirements and responsibilities"
//       ]
//     },
//     {
//       title: "Resume Upload",
//       description: "Upload your current resume in PDF, DOC, or DOCX format for comprehensive analysis.",
//       icon: <FiUpload className="text-blue-500" size={36} />,
//       tips: [
//         "Use your most recent resume version",
//         "Ensure all sections are included",
//         "File size should be under 5MB"
//       ]
//     },
//     {
//       title: "Analysis Process",
//       description: "Our AI will compare your resume with the job description across multiple dimensions.",
//       icon: <FiTrendingUp className="text-green-500" size={36} />,
//       tips: [
//         "Skill matching analysis",
//         "Keyword optimization check",
//         "Experience relevance scoring",
//         "Missing qualifications identification"
//       ]
//     },
//     {
//       title: "Understanding Your Report",
//       description: "Receive a comprehensive report with actionable insights and improvement recommendations.",
//       icon: <FiAward className="text-orange-500" size={36} />,
//       tips: [
//         "Overall match percentage",
//         "Missing skills highlighted",
//         "Keyword optimization tips",
//         "Automatic CV rewriting option (1 credit)"
//       ]
//     },
//     {
//       title: "You're Ready to Start!",
//       description: "Begin your analysis to get personalized insights and improve your job application success.",
//       icon: <FiCheck className="text-green-500" size={36} />,
//       tips: [
//         "Complete analysis takes just a few minutes",
//         "Get instant rewrite options for your CV",
//         "Use insights to tailor your applications"
//       ],
//       creditsInfo: `3 credits will be deducted | Remaining: ${remainingCredits - 3}`
//     }
//   ];

//   // Instructions Modal Component
//   const InstructionsModal = () => (
//     <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
//           <div className="flex items-center justify-between">
//             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
//               <FiHelpCircle size={28} />
//               CV Analysis Guide
//             </h2>
//             <button
//               onClick={handleTutorialComplete}
//               className="text-white hover:text-gray-200 transition-colors"
//             >
//               <FiX size={24} />
//             </button>
//           </div>
//         </div>
        
//         <div className="p-6">
//           {/* Progress Bar */}
//           <div className="mb-6">
//             <div className="flex justify-between text-sm text-gray-600 mb-2">
//               <span>Step {currentTutorialStep + 1} of {tutorialSteps.length}</span>
//               <span>{Math.round(((currentTutorialStep + 1) / tutorialSteps.length) * 100)}%</span>
//             </div>
//             <div className="w-full bg-gray-200 rounded-full h-2">
//               <div 
//                 className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
//                 style={{ width: `${((currentTutorialStep + 1) / tutorialSteps.length) * 100}%` }}
//               ></div>
//             </div>
//           </div>

//           {/* Current Step Content */}
//           <div className="text-center mb-6">
//             <div className="flex justify-center mb-4">
//               {tutorialSteps[currentTutorialStep].icon}
//             </div>
//             <h3 className="text-xl font-bold text-gray-800 mb-3">
//               {tutorialSteps[currentTutorialStep].title}
//             </h3>
//             <p className="text-gray-600 mb-6">
//               {tutorialSteps[currentTutorialStep].description}
//             </p>

//             {/* Credit Information */}
//             {tutorialSteps[currentTutorialStep].creditsInfo && (
//               <div className="mb-4">
//                 <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-full">
//                   <FiCreditCard size={16} />
//                   <span className="font-semibold">{tutorialSteps[currentTutorialStep].creditsInfo}</span>
//                 </div>
//               </div>
//             )}

//             {/* Tips */}
//             <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-left">
//               <h4 className="font-semibold text-purple-800 mb-2">Key Points:</h4>
//               <ul className="text-sm text-purple-700 space-y-1">
//                 {tutorialSteps[currentTutorialStep].tips.map((tip, index) => (
//                   <li key={index} className="flex items-start gap-2">
//                     <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
//                     <span>{tip}</span>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </div>

//           {/* Navigation Buttons */}
//           <div className="flex justify-between pt-4 border-t border-gray-200">
//             <button
//               onClick={handlePreviousStep}
//               disabled={currentTutorialStep === 0}
//               className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
//                 currentTutorialStep === 0
//                   ? "bg-gray-200 text-gray-400 cursor-not-allowed"
//                   : "bg-gray-200 text-gray-700 hover:bg-gray-300"
//               }`}
//             >
//               <FiArrowLeft size={18} />
//               Previous
//             </button>

//             <button
//               onClick={handleNextStep}
//               className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 transition-colors"
//             >
//               {currentTutorialStep === tutorialSteps.length - 1 ? (
//                 <>
//                   <FiCheck size={18} />
//                   Start Analysis
//                 </>
//               ) : (
//                 <>
//                   Next
//                   <FiArrowRight size={18} />
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Step Indicators */}
//           <div className="flex justify-center gap-2 mt-6">
//             {tutorialSteps.map((_, index) => (
//               <button
//                 key={index}
//                 onClick={() => setCurrentTutorialStep(index)}
//                 className={`w-3 h-3 rounded-full transition-colors ${
//                   index === currentTutorialStep
//                     ? "bg-purple-600"
//                     : "bg-gray-300 hover:bg-gray-400"
//                 }`}
//               />
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
//       {/* Header */}
//       <Header 
//         currentPage="cv-analysis"
//         title="CV Analysis"
//         showCredits={true}
//         profileData={profileData}
//         profileProgress={profileProgress}
//         onTutorialOpen={() => setShowInstructions(true)}
//         credits={remainingCredits} // Pass updated credits to Header
//       />

//       {/* Floating Help Button - Always visible */}
//       <button
//         onClick={() => setShowInstructions(true)}
//         className="fixed bottom-6 right-6 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-40"
//         aria-label="Open instructions"
//       >
//         <FiHelpCircle size={24} />
//       </button>

//       {/* Instructions Modal */}
//       {showInstructions && <InstructionsModal />}

//       {/* Purple Triangle */}
//       <div className="absolute left-0 top-1/2 transform -translate-y-1/2 hidden lg:block">
//         <div className="w-0 h-0 border-l-[200px] border-l-transparent border-b-[400px] border-b-purple-700 rotate-180 opacity-50"></div>
//       </div>

//       <div className="pt-14 sm:pt-16 px-4 sm:px-6 py-8 sm:py-12">
//         <div className="max-w-7xl mx-auto">
//           {/* Page Header */}
//           <div className="text-center mb-8 pt-4">
//             <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
//               Upload Job Description & Resume
//             </h1>
//             <p className="text-lg text-slate-300 max-w-2xl mx-auto">
//               Upload the job requirements and your resume to see how well they match.
//               Get instant insights on your job fit!
//             </p>
            
//             {/* Credit Info */}
//             <div className="mt-4 flex justify-center">
//               <div className="flex items-center gap-2 bg-gradient-to-r from-purple-800 to-indigo-900 text-white px-4 py-2 rounded-lg border border-purple-700">
//                 <FiCreditCard className="text-yellow-300" size={18} />
//                 <span className="text-sm font-medium">Cost: 3 Credits | You have: {remainingCredits} Credits</span>
//               </div>
//             </div>
//           </div>

//           {/* Upload Sections */}
//           <div className="flex flex-col lg:flex-row justify-center gap-6 sm:gap-8 items-start mt-8">
//             {/* Job Description Section */}
//             <div className="bg-white text-black p-6 rounded-xl shadow-xl w-full lg:w-96 flex flex-col flex-1 min-h-[380px]">
//               <div className="flex items-center justify-center gap-3 mb-6">
//                 <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl">
//                   <FiBookOpen className="text-white" size={28} />
//                 </div>
//                 <div>
//                   <h2 className="text-2xl font-bold text-gray-800">
//                     Job Requirements
//                   </h2>
//                   <p className="text-sm text-gray-500">Upload or paste job description</p>
//                 </div>
//               </div>

//               <textarea
//                 placeholder="Paste the job description here..."
//                 className="w-full h-40 p-4 border border-gray-300 rounded-lg mb-6 text-gray-700 focus:ring-2 focus:ring-purple-600 focus:outline-none resize-none"
//                 value={jobDescription}
//                 onChange={(e) => setJobDescription(e.target.value)}
//               />

//               <div className="mt-auto">
//                 <div className="flex flex-col sm:flex-row gap-3">
//                   <label
//                     htmlFor="job-description-upload"
//                     className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 ease-in-out hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl"
//                   >
//                     <FiUpload size={18} />
//                     Upload File
//                   </label>
                  
//                   <button
//                     onClick={() => document.getElementById('job-description-upload').click()}
//                     className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
//                   >
//                     <FiFileText size={18} />
//                     Browse Files
//                   </button>
//                 </div>

//                 <input
//                   type="file"
//                   id="job-description-upload"
//                   accept=".txt,.pdf,.doc,.docx"
//                   onChange={(e) => handleFileUpload(e, "jobDescription")}
//                   className="hidden"
//                 />

//                 <div className="mt-4 text-center">
//                   <span className="text-sm text-gray-500 flex items-center justify-center gap-1">
//                     <FiCheck size={14} />
//                     Supported: .txt, .pdf, .doc, .docx
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Resume Section */}
//             <div className="bg-white p-6 text-black rounded-xl shadow-xl w-full lg:w-96 flex flex-col flex-1 min-h-[380px]">
//               <div className="flex items-center justify-center gap-3 mb-6">
//                 <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl">
//                   <FiFileText className="text-white" size={28} />
//                 </div>
//                 <div>
//                   <h2 className="text-2xl font-bold text-gray-800">
//                     Your Resume
//                   </h2>
//                   <p className="text-sm text-gray-500">Upload your CV or resume</p>
//                 </div>
//               </div>

//               <div className="text-center mb-8">
//                 <p className="text-lg text-gray-600">
//                   Upload your resume to assess how it aligns with the job requirements.
//                 </p>
//               </div>

//               <div className="mt-auto">
//                 <div className="flex flex-col sm:flex-row gap-3">
//                   <label
//                     htmlFor="resume-upload"
//                     className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 ease-in-out hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl"
//                   >
//                     <FiUpload size={18} />
//                     Upload Resume
//                   </label>
                  
//                   <button
//                     onClick={() => document.getElementById('resume-upload').click()}
//                     className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
//                   >
//                     <FiFileText size={18} />
//                     Browse Files
//                   </button>
//                 </div>

//                 <input
//                   type="file"
//                   id="resume-upload"
//                   accept=".pdf,.doc,.docx"
//                   onChange={(e) => handleFileUpload(e, "resume")}
//                   className="hidden"
//                 />

//                 {resume && (
//                   <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-2">
//                         <FiCheck size={18} className="text-green-600" />
//                         <span className="font-medium text-green-700">Uploaded Successfully</span>
//                       </div>
//                       <span className="text-sm text-green-600 truncate max-w-[150px]">{resume.name}</span>
//                     </div>
//                   </div>
//                 )}

//                 <div className="mt-4 text-center">
//                   <span className="text-sm text-gray-500 flex items-center justify-center gap-1">
//                     <FiCheck size={14} />
//                     Supported: .pdf, .doc, .docx
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Image and Info Section */}
//           <div className="flex flex-col lg:flex-row justify-center items-center gap-8 mt-8">
//             <div className="hidden lg:block flex-1 max-w-md">
//               <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//                 <img src={Image} alt="Job Analysis" className="w-full h-auto rounded-lg" />
//                 <p className="text-sm font-medium mt-4 leading-6 text-white text-center">
//                   Let us do the work! Share your resume, and we'll connect you with
//                   roles that match your skills and goals.
//                 </p>
//               </div>
//             </div>

//             {/* Generate Button Section */}
//             <div className="flex-1 max-w-md">
//               <div className="bg-gradient-to-r from-purple-700/30 to-indigo-800/30 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//                 <div className="text-center mb-6">
//                   <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-full mb-3">
//                     <FiTarget size={18} />
//                     <span className="font-medium">Ready to Analyze</span>
//                   </div>
//                   <p className="text-white/90">
//                     Click below to generate your personalized analysis report
//                   </p>
                  
//                   {/* Cost Warning */}
//                   {remainingCredits < 3 && (
//                     <div className="mt-3 p-2 bg-gradient-to-r from-red-900/40 to-red-800/30 rounded-lg border border-red-700">
//                       <div className="flex items-center gap-2">
//                         <FiInfo className="text-red-300" size={16} />
//                         <span className="text-red-300 text-sm">
//                           You need 3 credits but only have {remainingCredits}. 
//                           <button 
//                             onClick={() => navigate("/buy-credits")}
//                             className="ml-2 underline hover:text-red-200"
//                           >
//                             Buy Credits
//                           </button>
//                         </span>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className="flex justify-center">
//                   <button
//                     onClick={handleAnalyzeCV}
//                     disabled={loading || !jobDescription || !resume || remainingCredits < 3}
//                     className={`px-8 py-4 rounded-xl text-lg font-bold flex items-center gap-2 w-full justify-center ${
//                       loading
//                         ? "bg-gray-400 cursor-not-allowed"
//                         : !jobDescription || !resume || remainingCredits < 3
//                         ? "bg-gray-500 cursor-not-allowed"
//                         : "bg-gradient-to-r from-[#D7354B] to-[#2A0202] hover:from-[#8682AD] hover:to-[#0F0A3D] text-white"
//                     } transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl`}
//                   >
//                     {loading ? (
//                       <>
//                         <FiRefreshCw className="animate-spin h-5 w-5" />
//                         <span>Analyzing...</span>
//                       </>
//                     ) : (
//                       <>
//                         <FiTrendingUp size={20} />
//                         <span>Generate Analysis Report</span>
//                       </>
//                     )}
//                   </button>
//                 </div>

//                 <div className="mt-4 text-center">
//                   <p className="text-sm text-white/70">
//                     {!jobDescription || !resume 
//                       ? "Please upload both files to proceed" 
//                       : remainingCredits < 3
//                       ? "Insufficient credits for analysis"
//                       : "Click to start analysis"}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Mobile Image Section */}
//           <div className="lg:hidden mt-8 text-center">
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//               <img src={Image} alt="Job Analysis" className="w-48 mx-auto rounded-lg" />
//               <p className="text-sm font-medium mt-4 leading-6 text-white">
//                 Let us do the work! Share your resume, and we'll connect you with
//                 roles that match your skills and goals.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AnalyzeCV;


import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAPI } from "../contextAPI";
import { useProfile } from "../context/ProfileContext";
import Header from "../components/Header";
import Image from "../assets/JOB.png";
import { toast } from "react-toastify";
import { 
  FiHelpCircle, 
  FiX, 
  FiArrowRight, 
  FiArrowLeft, 
  FiCheck, 
  FiUpload, 
  FiFileText, 
  FiClipboard,
  FiBriefcase,
  FiRefreshCw,
  FiBookOpen,
  FiTrendingUp,
  FiAward,
  FiTarget,
  FiCreditCard,
  FiInfo
} from "react-icons/fi";

const AnalyzeCV = () => {
  // CORRECTED: Use refreshCredits instead of updateCredits
  const { analyzeCV, user, Logout, credits, refreshCredits } = useAPI();
  const { profileData, fetchProfileData } = useProfile();
  const navigate = useNavigate();
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
  const [profileProgress, setProfileProgress] = useState(0);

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

  // Show instructions modal when user first visits the page
  useEffect(() => {
    const hasSeenAnalyzeInstructions = localStorage.getItem('hasSeenAnalyzeInstructions');
    if (!hasSeenAnalyzeInstructions) {
      setShowInstructions(true);
      localStorage.setItem('hasSeenAnalyzeInstructions', 'true');
    }
    
    // Fetch profile data if not already loaded
    if (!profileData) {
      fetchProfileData();
    }
  }, [profileData, fetchProfileData]);

  useEffect(() => {
    if (profileData) {
      setProfileProgress(calculateProfileProgress());
    }
  }, [profileData]);

  const handleAuthAction = () => {
    if (user) {
      Logout();
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  // Handle file uploads
  const handleFileUpload = (event, type) => {
    const file = event.target.files[0];
    if (!file) return;

    if (type === "resume") {
      setResume(file);
    } else if (type === "jobDescription") {
      const reader = new FileReader();
      reader.onload = (e) => setJobDescription(e.target.result);
      reader.readAsText(file);
    }
  };

  // Analyze the CV
  const handleAnalyzeCV = async () => {
    if (!jobDescription || !resume) {
      toast.error("Please upload both a resume and provide a job description.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    setLoading(true);

    try {
      const response = await analyzeCV(jobDescription, resume);

      console.log("Response from analyzeCV:", response);
      
      // Check if response structure matches what we expect
      let ResumeId;
      let analysisData;
      
      if (response && response.data) {
        // Check different possible response structures
        if (response.data.fileId) {
          ResumeId = response.data.fileId;
          analysisData = response.data;
        } else if (response.data.data && response.data.data.fileId) {
          // Nested data structure
          ResumeId = response.data.data.fileId;
          analysisData = response.data.data;
        } else {
          // Use the entire response as data
          analysisData = response.data;
        }
      } else {
        // Use the entire response as data if no data property
        analysisData = response;
      }
      
      // IMPORTANT: Refresh credits immediately after successful analysis
      await refreshCredits();
      
      // Show success message with credit info
      toast.success(
        <div>
          <strong>CV Analysis Complete!</strong>
          <div className="text-sm mt-1">
            3 credits deducted from your account.
          </div>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
        }
      );

      // Navigate to reports page with the data
      navigate("/user-reports", {
        state: {
          points: analysisData,
          resumeContent: resume,
          fileId: ResumeId,
          jobDescription: jobDescription,
        },
      });
    } catch (error) {
      console.error("Error analyzing CV:", error);
      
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
                    You need {data.requiredCredits} credits for CV analysis but only have {data.currentCredits}.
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
            }
            break;
          
          case 400:
            toast.error(data.message || "Invalid request. Please check your inputs.", {
              position: "top-right",
              autoClose: 4000,
            });
            break;
          
          case 401:
            toast.error("Session expired. Please login again.", {
              position: "top-right",
              autoClose: 3000,
            });
            navigate("/login");
            break;
          
          case 500:
            toast.error("Server error. Please try again later.", {
              position: "top-right",
              autoClose: 3000,
            });
            break;
          
          default:
            toast.error(data.message || "Failed to analyze CV. Please try again.", {
              position: "top-right",
              autoClose: 3000,
            });
        }
      } else if (error.message === "Network Error") {
        toast.error("Network error. Please check your connection.", {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        toast.error("An unexpected error occurred. Please try again.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTutorialComplete = () => {
    setShowInstructions(false);
    localStorage.setItem('hasSeenAnalyzeInstructions', 'true');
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

  const tutorialSteps = [
    {
      title: "Welcome to Resume Analysis",
      description: "Analyze your resume against job descriptions to identify strengths and areas for improvement.",
      icon: <FiTarget className="text-purple-500" size={36} />,
      tips: [
        "Get detailed analysis on job fit",
        "Identify missing skills and keywords",
        "Receive actionable improvement suggestions"
      ],
      creditsInfo: `Cost: 3 credits per analysis | You have: ${credits} credits`
    },
    {
      title: "Credit Information",
      description: "Resume analysis requires credits to process. Make sure you have enough credits before starting.",
      icon: <FiCreditCard className="text-yellow-500" size={36} />,
      tips: [
        "Each analysis costs 3 credits",
        "You currently have " + credits + " credits",
        "You can buy more credits if needed"
      ],
      creditsInfo: `Your balance: ${credits} credits`
    },
    {
      title: "Job Description Upload",
      description: "Start by uploading or pasting the job description you want to analyze your resume against.",
      icon: <FiBookOpen className="text-indigo-500" size={36} />,
      tips: [
        "Copy-paste the entire job description",
        "Upload PDF or DOC files directly",
        "Include all requirements and responsibilities"
      ]
    },
    {
      title: "Resume Upload",
      description: "Upload your current resume in PDF, DOC, or DOCX format for comprehensive analysis.",
      icon: <FiUpload className="text-blue-500" size={36} />,
      tips: [
        "Use your most recent resume version",
        "Ensure all sections are included",
        "File size should be under 5MB"
      ]
    },
    {
      title: "Analysis Process",
      description: "Our AI will compare your resume with the job description across multiple dimensions.",
      icon: <FiTrendingUp className="text-green-500" size={36} />,
      tips: [
        "Skill matching analysis",
        "Keyword optimization check",
        "Experience relevance scoring",
        "Missing qualifications identification"
      ]
    },
    {
      title: "Understanding Your Report",
      description: "Receive a comprehensive report with actionable insights and improvement recommendations.",
      icon: <FiAward className="text-orange-500" size={36} />,
      tips: [
        "Overall match percentage",
        "Missing skills highlighted",
        "Keyword optimization tips",
        "Automatic Resume rewriting option (1 credit)"
      ]
    },
    {
      title: "You're Ready to Start!",
      description: "Begin your analysis to get personalized insights and improve your job application success.",
      icon: <FiCheck className="text-green-500" size={36} />,
      tips: [
        "Complete analysis takes just a few minutes",
        "Get instant rewrite options for your Resume",
        "Use insights to tailor your applications"
      ],
      creditsInfo: `3 credits will be deducted | Remaining: ${Math.max(0, credits - 3)}`
    }
  ];

  // Instructions Modal Component
  const InstructionsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <FiHelpCircle size={28} />
              Resume Analysis Guide
            </h2>
            <button
              onClick={handleTutorialComplete}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Step {currentTutorialStep + 1} of {tutorialSteps.length}</span>
              <span>{Math.round(((currentTutorialStep + 1) / tutorialSteps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentTutorialStep + 1) / tutorialSteps.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Current Step Content */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              {tutorialSteps[currentTutorialStep].icon}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              {tutorialSteps[currentTutorialStep].title}
            </h3>
            <p className="text-gray-600 mb-6">
              {tutorialSteps[currentTutorialStep].description}
            </p>

            {/* Credit Information */}
            {tutorialSteps[currentTutorialStep].creditsInfo && (
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-full">
                  <FiCreditCard size={16} />
                  <span className="font-semibold">{tutorialSteps[currentTutorialStep].creditsInfo}</span>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-left">
              <h4 className="font-semibold text-purple-800 mb-2">Key Points:</h4>
              <ul className="text-sm text-purple-700 space-y-1">
                {tutorialSteps[currentTutorialStep].tips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t border-gray-200">
            <button
              onClick={handlePreviousStep}
              disabled={currentTutorialStep === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                currentTutorialStep === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              <FiArrowLeft size={18} />
              Previous
            </button>

            <button
              onClick={handleNextStep}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 transition-colors"
            >
              {currentTutorialStep === tutorialSteps.length - 1 ? (
                <>
                  <FiCheck size={18} />
                  Start Analysis
                </>
              ) : (
                <>
                  Next
                  <FiArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {tutorialSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentTutorialStep(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentTutorialStep
                    ? "bg-purple-600"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
      {/* Header */}
      <Header 
        currentPage="cv-analysis"
        title="Resume Analysis"
        showCredits={true}
        profileData={profileData}
        profileProgress={profileProgress}
        onTutorialOpen={() => setShowInstructions(true)}
      />

      {/* Floating Help Button - Always visible */}
      <button
        onClick={() => setShowInstructions(true)}
        className="fixed bottom-6 right-6 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-40"
        aria-label="Open instructions"
      >
        <FiHelpCircle size={24} />
      </button>

      {/* Instructions Modal */}
      {showInstructions && <InstructionsModal />}

      {/* Purple Triangle */}
      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 hidden lg:block">
        <div className="w-0 h-0 border-l-[200px] border-l-transparent border-b-[400px] border-b-purple-700 rotate-180 opacity-50"></div>
      </div>

      <div className="pt-14 sm:pt-16 px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8 pt-4">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
              Upload Job Description & Resume
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Upload the job requirements and your resume to see how well they match.
              Get instant insights on your job fit!
            </p>
            
            {/* Credit Info */}
            <div className="mt-4 flex justify-center">
              <div className="flex items-center gap-2 bg-gradient-to-r from-purple-800 to-indigo-900 text-white px-4 py-2 rounded-lg border border-purple-700">
                <FiCreditCard className="text-yellow-300" size={18} />
                <span className="text-sm font-medium">Cost: 3 Credits | You have: {credits} Credits</span>
              </div>
            </div>
          </div>

          {/* Upload Sections */}
          <div className="flex flex-col lg:flex-row justify-center gap-6 sm:gap-8 items-start mt-8">
            {/* Job Description Section */}
            <div className="bg-white text-black p-6 rounded-xl shadow-xl w-full lg:w-96 flex flex-col flex-1 min-h-[380px]">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl">
                  <FiBookOpen className="text-white" size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Job Requirements
                  </h2>
                  <p className="text-sm text-gray-500">Upload or paste job description</p>
                </div>
              </div>

              <textarea
                placeholder="Paste the job description here..."
                className="w-full h-40 p-4 border border-gray-300 rounded-lg mb-6 text-gray-700 focus:ring-2 focus:ring-purple-600 focus:outline-none resize-none"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />

              <div className="mt-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label
                    htmlFor="job-description-upload"
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 ease-in-out hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl"
                  >
                    <FiUpload size={18} />
                    Upload File
                  </label>
                  
                  <button
                    onClick={() => document.getElementById('job-description-upload').click()}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <FiFileText size={18} />
                    Browse Files
                  </button>
                </div>

                <input
                  type="file"
                  id="job-description-upload"
                  accept=".txt,.pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload(e, "jobDescription")}
                  className="hidden"
                />

                <div className="mt-4 text-center">
                  <span className="text-sm text-gray-500 flex items-center justify-center gap-1">
                    <FiCheck size={14} />
                    Supported: .txt, .pdf, .doc, .docx
                  </span>
                </div>
              </div>
            </div>

            {/* Resume Section */}
            <div className="bg-white p-6 text-black rounded-xl shadow-xl w-full lg:w-96 flex flex-col flex-1 min-h-[380px]">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl">
                  <FiFileText className="text-white" size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Your Resume
                  </h2>
                  <p className="text-sm text-gray-500">Upload your Resume</p>
                </div>
              </div>

              <div className="text-center mb-8">
                <p className="text-lg text-gray-600">
                  Upload your resume to assess how it aligns with the job requirements.
                </p>
              </div>

              <div className="mt-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label
                    htmlFor="resume-upload"
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 ease-in-out hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl"
                  >
                    <FiUpload size={18} />
                    Upload Resume
                  </label>
                  
                  <button
                    onClick={() => document.getElementById('resume-upload').click()}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <FiFileText size={18} />
                    Browse Files
                  </button>
                </div>

                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload(e, "resume")}
                  className="hidden"
                />

                {resume && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FiCheck size={18} className="text-green-600" />
                        <span className="font-medium text-green-700">Uploaded Successfully</span>
                      </div>
                      <span className="text-sm text-green-600 truncate max-w-[150px]">{resume.name}</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 text-center">
                  <span className="text-sm text-gray-500 flex items-center justify-center gap-1">
                    <FiCheck size={14} />
                    Supported: .pdf, .doc, .docx
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Image and Info Section */}
          <div className="flex flex-col lg:flex-row justify-center items-center gap-8 mt-8">
            <div className="hidden lg:block flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <img src={Image} alt="Job Analysis" className="w-full h-auto rounded-lg" />
                <p className="text-sm font-medium mt-4 leading-6 text-white text-center">
                  Let us do the work! Share your resume, and we'll connect you with
                  roles that match your skills and goals.
                </p>
              </div>
            </div>

            {/* Generate Button Section */}
            <div className="flex-1 max-w-md">
              <div className="bg-gradient-to-r from-purple-700/30 to-indigo-800/30 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-full mb-3">
                    <FiTarget size={18} />
                    <span className="font-medium">Ready to Analyze</span>
                  </div>
                  <p className="text-white/90">
                    Click below to generate your personalized analysis report
                  </p>
                  
                  {/* Cost Warning */}
                  {credits < 3 && (
                    <div className="mt-3 p-2 bg-gradient-to-r from-red-900/40 to-red-800/30 rounded-lg border border-red-700">
                      <div className="flex items-center gap-2">
                        <FiInfo className="text-red-300" size={16} />
                        <span className="text-red-300 text-sm">
                          You need 3 credits but only have {credits}. 
                          <button 
                            onClick={() => navigate("/buy-credits")}
                            className="ml-2 underline hover:text-red-200"
                          >
                            Buy Credits
                          </button>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleAnalyzeCV}
                    disabled={loading || !jobDescription || !resume || credits < 3}
                    className={`px-8 py-4 rounded-xl text-lg font-bold flex items-center gap-2 w-full justify-center ${
                      loading
                        ? "bg-gray-400 cursor-not-allowed"
                        : !jobDescription || !resume || credits < 3
                        ? "bg-gray-500 cursor-not-allowed"
                        : "bg-gradient-to-r from-[#D7354B] to-[#2A0202] hover:from-[#8682AD] hover:to-[#0F0A3D] text-white"
                    } transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl`}
                  >
                    {loading ? (
                      <>
                        <FiRefreshCw className="animate-spin h-5 w-5" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <FiTrendingUp size={20} />
                        <span>Generate Analysis Report</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 text-center">
                  <p className="text-sm text-white/70">
                    {!jobDescription || !resume 
                      ? "Please upload both files to proceed" 
                      : credits < 3
                      ? "Insufficient credits for analysis"
                      : "Click to start analysis"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Image Section */}
          <div className="lg:hidden mt-8 text-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <img src={Image} alt="Job Analysis" className="w-48 mx-auto rounded-lg" />
              <p className="text-sm font-medium mt-4 leading-6 text-white">
                Let us do the work! Share your resume, and we'll connect you with
                roles that match your skills and goals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyzeCV;