// import React, { useState } from "react";
// import Navbar from "./Header";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useAPI } from "../contextAPI";
// import { 
//   FiX, 
//   FiCheck, 
//   FiEdit3, 
//   FiAlertTriangle, 
//   FiAward, 
//   FiInfo,
//   FiHelpCircle,
//   FiArrowRight,
//   FiArrowLeft,
//   FiStar,
//   FiTrendingUp,
//   FiTarget,
//   FiFileText,
//   FiClipboard,
//   FiRefreshCw,
//   FiBookOpen,
//   FiCreditCard
// } from "react-icons/fi";

// const JobMatchAnalysis = ({ report = {} }) => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { credits } = useAPI(); // Get current credits from context
//   const [loading, setLoading] = useState(false);
//   const [showInstructions, setShowInstructions] = useState(false);
//   const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
//   const [showCreditInfo, setShowCreditInfo] = useState(false);
//   const [currentCredits, setCurrentCredits] = useState(credits); // Track current credits locally

//   // Update local credits when context credits change
//   React.useEffect(() => {
//     setCurrentCredits(credits);
//   }, [credits]);

//   // Extract data from location state
//   const points = location.state?.points || {};
//   const fileId = location.state?.fileId;
//   const resumeContent = points?.result?.CV_JSON?.resumeContent || [];
//   const missingSkills = points?.result?.Analysis?.MissingSkills || [];
//   const existingSkills = points?.result?.CV_JSON?.skills || [];

//   // Show instructions modal when user first visits the page
//   React.useEffect(() => {
//     const hasSeenAnalysisInstructions = localStorage.getItem('hasSeenAnalysisInstructions');
//     if (!hasSeenAnalysisInstructions) {
//       setShowInstructions(true);
//       localStorage.setItem('hasSeenAnalysisInstructions', 'true');
//     }
//   }, []);

//   const handleRewriteResumeClick = () => {
//   if (!fileId) {
//     console.error("File ID is missing!");
//     // toast.error("Unable to rewrite CV. File ID not found.");
//     return;
//   }

//   // Check if user has enough credits
//   if (currentCredits < 1) {
//     setShowCreditInfo(true);
//     return;
//   }

//   // Show loading state
//   setLoading(true);
  
//   // Navigate with all necessary data
//   navigate("/rewrite-cv", {
//     state: { 
//       fileId: fileId,
//       analysisData: points?.result,
//       originalCredits: currentCredits,
//       missingSkills: points?.result?.Analysis?.MissingSkills || [],
//       existingSkills: points?.result?.CV_JSON?.skills || []
//     }
//   });
  
//   // Don't setLoading(false) here as component will unmount
// };

//   const handleTutorialComplete = () => {
//     setShowInstructions(false);
//     localStorage.setItem('hasSeenAnalysisInstructions', 'true');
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

//   const handleBuyCredits = () => {
//     navigate("/buy-credits");
//   };

//   const tutorialSteps = [
//     {
//       title: "Understanding Your Analysis Report",
//       description: "This report compares your resume with the job description and provides actionable insights to improve your chances.",
//       icon: <FiTarget className="text-purple-500" size={32} />,
//       tips: [
//         "Get your overall hiring probability score",
//         "Identify exactly which skills you're missing",
//         "See your resume's strengths and weaknesses"
//       ],
//       creditInfo: null
//     },
//     {
//       title: "Missing Skills Analysis",
//       description: "These are the key skills mentioned in the job description that are not present in your current resume.",
//       icon: <FiAlertTriangle className="text-red-500" size={32} />,
//       tips: [
//         "Focus on acquiring these high-priority skills",
//         "Consider online courses or certifications",
//         "Highlight similar skills you already have"
//       ],
//       creditInfo: null
//     },
//     {
//       title: "Resume Strengths",
//       description: "These are the areas where your resume perfectly matches or exceeds the job requirements.",
//       icon: <FiAward className="text-green-500" size={32} />,
//       tips: [
//         "Emphasize these strengths in your cover letter",
//         "Be prepared to discuss these in interviews",
//         "Use these as your unique selling points"
//       ],
//       creditInfo: null
//     },
//     {
//       title: "Expert Feedback",
//       description: "Professional suggestions to improve your resume and make it more appealing to employers.",
//       icon: <FiInfo className="text-blue-500" size={32} />,
//       tips: [
//         "Implement these changes for better results",
//         "Focus on quantifiable achievements",
//         "Use industry-specific keywords"
//       ],
//       creditInfo: null
//     },
//     {
//       title: "Resume Rewriting Feature",
//       description: "Instantly generate an improved version of your CV with all the missing skills incorporated.",
//       icon: <FiEdit3 className="text-orange-500" size={32} />,
//       tips: [
//         "Automatically adds missing skills",
//         "Optimizes content for ATS systems",
//         "Professional formatting and templates"
//       ],
//       creditInfo: `Cost: 1 credit (You have: ${currentCredits} credits)`
//     },
//     {
//       title: "Next Steps",
//       description: "Use this analysis to strategically improve your job application approach.",
//       icon: <FiTrendingUp className="text-pink-500" size={32} />,
//       tips: [
//         "Rewrite your CV with our AI tool (1 credit)",
//         "Apply the feedback to other applications",
//         "Track your improvement over time"
//       ],
//       creditInfo: `Your credit balance: ${currentCredits}`
//     }
//   ];

//   // Credit Warning Modal
//   const CreditWarningModal = () => (
//     <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl max-w-md w-full">
//         <div className="bg-gradient-to-r from-red-600 to-orange-600 p-6 rounded-t-2xl">
//           <div className="flex items-center justify-between">
//             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
//               <FiCreditCard size={28} />
//               Insufficient Credits
//             </h2>
//             <button
//               onClick={() => setShowCreditInfo(false)}
//               className="text-white hover:text-gray-200 transition-colors"
//             >
//               <FiX size={24} />
//             </button>
//           </div>
//         </div>
        
//         <div className="p-6">
//           <div className="text-center mb-6">
//             <div className="flex justify-center mb-4">
//               <FiCreditCard className="text-red-500" size={48} />
//             </div>
//             <h3 className="text-xl font-bold text-gray-800 mb-3">
//               Credit Required for Resume Rewriting
//             </h3>
//             <p className="text-gray-600 mb-4">
//               Resume rewriting requires 1 credit, but you only have {currentCredits} credits remaining.
//             </p>
            
//             <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
//               <div className="flex items-center gap-2 text-yellow-800 mb-2">
//                 <FiInfo size={20} />
//                 <span className="font-semibold">What you'll get:</span>
//               </div>
//               <ul className="text-sm text-yellow-700 space-y-1 text-left">
//                 <li className="flex items-start gap-2">
//                   <FiCheck className="text-green-500 mt-0.5" size={14} />
//                   <span>AI-powered resume optimization</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <FiCheck className="text-green-500 mt-0.5" size={14} />
//                   <span>Missing skills automatically added</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <FiCheck className="text-green-500 mt-0.5" size={14} />
//                   <span>Professional formatting and templates</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <FiCheck className="text-green-500 mt-0.5" size={14} />
//                   <span>ATS-optimized content</span>
//                 </li>
//               </ul>
//             </div>
//           </div>

//           <div className="flex flex-col sm:flex-row gap-3">
//             <button
//               onClick={() => setShowCreditInfo(false)}
//               className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
//             >
//               <FiX size={18} />
//               Cancel
//             </button>

//             <button
//               onClick={handleBuyCredits}
//               className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-colors"
//             >
//               <FiCreditCard size={18} />
//               Buy Credits
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   // Instructions Modal Component
//   const InstructionsModal = () => (
//     <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
//           <div className="flex items-center justify-between">
//             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
//               <FiHelpCircle size={28} />
//               Understanding Your Analysis Report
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
//             {tutorialSteps[currentTutorialStep].creditInfo && (
//               <div className="mb-4">
//                 <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-full">
//                   <FiCreditCard size={16} />
//                   <span className="font-semibold">{tutorialSteps[currentTutorialStep].creditInfo}</span>
//                 </div>
//               </div>
//             )}

//             {/* Tips */}
//             <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-left">
//               <h4 className="font-semibold text-purple-800 mb-2">Key Insights:</h4>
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
//                   View My Report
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
//     <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white flex flex-col items-center justify-start relative">
//       {/* Navbar */}
//       <div className="fixed left-0 w-full z-50 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700">
//         <Navbar />
//       </div>

//       {/* Credit Warning Modal */}
//       {showCreditInfo && <CreditWarningModal />}

//       {/* Help Button */}
//       <button
//         onClick={() => setShowInstructions(true)}
//         className="fixed z-40 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
//         title="Analysis Report Help"
//         style={{
//           bottom: '1.5rem',
//           right: '1.5rem',
//         }}
//       >
//         <FiHelpCircle size={24} />
//       </button>

//       {/* Instructions Modal */}
//       {showInstructions && <InstructionsModal />}

//       {/* Purple Triangle Decoration (Visible only on desktop) */}
//       <div className="hidden lg:block absolute top-1/2 left-0 w-0 h-0 border-l-[250px] border-l-transparent border-b-[400px] border-b-purple-700 transform -translate-y-1/2 rotate-180 opacity-50"></div>

//       {/* Main Content */}
//       <div className="text-center mt-36 mb-12 px-4">
//         <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Job Match Analysis</h1>
//         <p className="text-lg max-w-2xl mx-auto mb-8 text-slate-300">
//           Here's your personalized analysis! Discover the strengths that stand out,
//           the skills you're missing, and actionable tips to make your resume stronger.
//         </p>
        
//         {/* Credit Info */}
//         <div className="flex items-center justify-center gap-4 mb-6">
//           <div className="bg-gradient-to-r from-yellow-600/30 to-orange-600/30 backdrop-blur-sm rounded-xl p-3 border border-yellow-700/30">
//             <div className="flex items-center gap-2">
//               <FiCreditCard className="text-yellow-300" size={20} />
//               <span className="text-sm font-medium">Available Credits: {currentCredits}</span>
//             </div>
//           </div>
          
//           {/* Chances of Hiring */}
//           <div className="bg-gradient-to-r from-purple-700/30 to-indigo-800/30 backdrop-blur-sm rounded-xl p-3 border border-white/20">
//             <h2 className="text-sm font-bold flex items-center justify-center gap-2">
//               <FiTrendingUp className="text-green-400" size={18} />
//               <span>Chances of Hiring:</span>
//               <span className="text-green-400 ml-1">
//                 {points?.result?.Analysis?.ChancesOfHiring || "N/A"}
//               </span>
//             </h2>
//           </div>
//         </div>
//       </div>

//       {/* Resume Rewriting Button with Credit Info */}
//       <div className="text-center mb-8 px-4">
//         <div className="relative inline-block">
//           <button
//             onClick={handleRewriteResumeClick}
//             disabled={loading || currentCredits < 1}
//             className="flex items-center gap-3 text-white px-6 py-4 rounded-lg text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed relative group"
//             style={{
//               background: currentCredits >= 1 
//                 ? "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)"
//                 : "linear-gradient(90deg, #666 0%, #333 100%)",
//             }}
//             onMouseEnter={(e) => {
//               if (!loading && currentCredits >= 1) {
//                 e.target.style.background = "linear-gradient(90deg, #B72A3D 0%, #1A0101 100%)";
//                 e.target.style.transform = "scale(1.05)";
//               }
//             }}
//             onMouseLeave={(e) => {
//               if (!loading && currentCredits >= 1) {
//                 e.target.style.background = "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)";
//                 e.target.style.transform = "scale(1)";
//               }
//             }}
//           >
//             {loading ? (
//               <>
//                 <FiRefreshCw className="animate-spin" size={24} />
//                 Processing...
//               </>
//             ) : (
//               <>
//                 <FiEdit3 size={24} />
//                 Resume Rewriting (1 Credit)
//                 <FiArrowRight size={20} />
//               </>
//             )}
//           </button>
          
//           {/* Credit Info Tooltip */}
//           {currentCredits < 1 && (
//             <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-900 to-red-700 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap">
//               <div className="flex items-center gap-2">
//                 <FiInfo size={14} />
//                 <span>Need 1 credit to rewrite</span>
//               </div>
//               <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-3 h-3 bg-red-700"></div>
//             </div>
//           )}
          
//           {/* Credit Info Badge */}
//           <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
//             {currentCredits >= 1 ? `1 CREDIT` : `INSUFFICIENT`}
//           </div>
//         </div>
        
//         {/* Credit Warning Message */}
//         {currentCredits < 1 && (
//           <div className="mt-4 p-3 bg-gradient-to-r from-red-900/30 to-red-800/20 rounded-lg border border-red-700/30 max-w-md mx-auto">
//             <div className="flex items-center justify-center gap-2">
//               <FiInfo className="text-red-300" size={16} />
//               <span className="text-red-300 text-sm">
//                 You need 1 credit to rewrite your resume. 
//                 <button 
//                   onClick={handleBuyCredits}
//                   className="ml-2 underline hover:text-red-200 font-medium"
//                 >
//                   Buy Credits Now
//                 </button>
//               </span>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Grid with increased width and height */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 md:px-6 py-6 w-full max-w-7xl">
//         {/* Missing Skills */}
//         <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
//           <div className="mb-4">
//             <h2 className="text-xl font-bold text-center text-red-600 flex items-center justify-center gap-2 mb-2">
//               <FiAlertTriangle size={24} />
//               Missing Skills
//             </h2>
//             <p className="text-sm text-gray-500 text-center">Skills required but not found in your resume</p>
//           </div>
//           <div className="overflow-y-auto h-[calc(100%-80px)]">
//             <ul className="space-y-3">
//               {points?.result?.Analysis?.MissingSkills?.length > 0 ? (
//                 points?.result?.Analysis?.MissingSkills?.map((skill, index) => (
//                   <li
//                     key={index}
//                     className="flex items-center text-red-700 bg-red-50 p-3 rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
//                   >
//                     <FiX className="text-red-600 mr-3 flex-shrink-0" size={18} />
//                     <span className="font-medium">{skill}</span>
//                   </li>
//                 ))
//               ) : (
//                 <li className="text-center py-8">
//                   <FiCheck className="text-green-500 mx-auto mb-3" size={40} />
//                   <p className="text-green-600 font-medium">No missing skills found!</p>
//                   <p className="text-gray-500 text-sm mt-1">Your resume has all required skills</p>
//                 </li>
//               )}
//             </ul>
//           </div>
//         </div>

//         {/* Resume Strengths */}
//         <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
//           <div className="mb-4">
//             <h2 className="text-xl font-bold text-center text-green-600 flex items-center justify-center gap-2 mb-2">
//               <FiAward size={24} />
//               Resume Strengths
//             </h2>
//             <p className="text-sm text-gray-500 text-center">Areas where your resume excels</p>
//           </div>
//           <div className="overflow-y-auto h-[calc(100%-80px)]">
//             <ul className="space-y-3">
//               {points?.result?.Analysis?.Strengths?.length > 0 ? (
//                 points?.result?.Analysis?.Strengths?.map((strength, index) => (
//                   <li
//                     key={index}
//                     className="flex items-center text-green-700 bg-green-50 p-3 rounded-lg border border-green-100 hover:bg-green-100 transition-colors"
//                   >
//                     <FiCheck className="text-green-600 mr-3 flex-shrink-0" size={18} />
//                     <span className="font-medium">{strength}</span>
//                   </li>
//                 ))
//               ) : (
//                 <li className="text-center py-8">
//                   <FiTarget className="text-yellow-500 mx-auto mb-3" size={40} />
//                   <p className="text-yellow-600 font-medium">Analyzing strengths...</p>
//                   <p className="text-gray-500 text-sm mt-1">Review in progress</p>
//                 </li>
//               )}
//             </ul>
//           </div>
//         </div>

//         {/* Feedback */}
//         <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
//           <div className="mb-4">
//             <h2 className="text-xl font-bold text-center text-blue-600 flex items-center justify-center gap-2 mb-2">
//               <FiInfo size={24} />
//               Expert Feedback
//             </h2>
//             <p className="text-sm text-gray-500 text-center">Professional suggestions for improvement</p>
//           </div>
//           <div className="overflow-y-auto h-[calc(100%-80px)]">
//             {typeof points?.result?.Analysis?.Feedback === "string" ? (
//               <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
//                 <p className="text-blue-700 flex items-start gap-3">
//                   <FiInfo className="text-blue-600 mt-1 flex-shrink-0" size={18} />
//                   <span>{points.result.Analysis.Feedback}</span>
//                 </p>
//               </div>
//             ) : points?.result?.Analysis?.Feedback?.length > 0 ? (
//               <ul className="space-y-3">
//                 {points.result.Analysis.Feedback.map((feedback, index) => (
//                   <li
//                     key={index}
//                     className="flex items-start text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
//                   >
//                     <FiInfo className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={18} />
//                     <span className="font-medium">{feedback}</span>
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <div className="text-center py-8">
//                 <FiBookOpen className="text-gray-400 mx-auto mb-3" size={40} />
//                 <p className="text-gray-600 font-medium">No feedback available</p>
//                 <p className="text-gray-500 text-sm mt-1">Complete analysis to get feedback</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

    

//       {/* Quick Actions */}
//       <div className="mt-4 mb-12 px-4 md:px-6 max-w-4xl w-full">
//         <div className="flex flex-col sm:flex-row justify-center gap-4">
//           <button
//             onClick={() => navigate("/cv-analysis")}
//             className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
//           >
//             <FiRefreshCw size={18} />
//             New Analysis
//           </button>
//           <button
//             onClick={() => navigate("/profile")}
//             className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-800 hover:to-pink-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
//           >
//             <FiFileText size={18} />
//             Update Profile
//           </button>
//           <button
//             onClick={handleBuyCredits}
//             className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-6 py-3 rounded-lg hover:from-yellow-700 hover:to-orange-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
//           >
//             <FiCreditCard size={18} />
//             Buy Credits
//           </button>
//           <button
//             onClick={() => navigate("/cv-preview")}
//             className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
//           >
//             <FiClipboard size={18} />
//             CV Generator
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default JobMatchAnalysis;



import React, { useState } from "react";
import Navbar from "./Header";
import { useLocation, useNavigate } from "react-router-dom";
import { useAPI } from "../contextAPI";
import { 
  FiX, 
  FiCheck, 
  FiEdit3, 
  FiAlertTriangle, 
  FiAward, 
  FiInfo,
  FiHelpCircle,
  FiArrowRight,
  FiArrowLeft,
  FiStar,
  FiTrendingUp,
  FiTarget,
  FiFileText,
  FiClipboard,
  FiRefreshCw,
  FiBookOpen,
  FiCreditCard
} from "react-icons/fi";

const JobMatchAnalysis = ({ report = {} }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { credits, refreshCredits } = useAPI(); // Added refreshCredits
  const [loading, setLoading] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
  const [showCreditInfo, setShowCreditInfo] = useState(false);

  // Show instructions modal when user first visits the page
  React.useEffect(() => {
    const hasSeenAnalysisInstructions = localStorage.getItem('hasSeenAnalysisInstructions');
    if (!hasSeenAnalysisInstructions) {
      setShowInstructions(true);
      localStorage.setItem('hasSeenAnalysisInstructions', 'true');
    }
  }, []);

  const handleRewriteResumeClick = async () => {
    if (!fileId) {
      console.error("File ID is missing!");
      return;
    }

    // Check if user has enough credits
    if (credits < 1) {
      setShowCreditInfo(true);
      return;
    }

    // Show loading state
    setLoading(true);
    
    // IMPORTANT: Refresh credits before navigating to ensure UI is updated
    await refreshCredits();
    
    // Navigate with all necessary data
    navigate("/rewrite-cv", {
      state: { 
        fileId: fileId,
        analysisData: points?.result,
        missingSkills: points?.result?.Analysis?.MissingSkills || [],
        existingSkills: points?.result?.CV_JSON?.skills || []
      }
    });
  };

  const handleTutorialComplete = () => {
    setShowInstructions(false);
    localStorage.setItem('hasSeenAnalysisInstructions', 'true');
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

  const handleBuyCredits = () => {
    navigate("/buy-credits");
  };

  const tutorialSteps = [
    {
      title: "Understanding Your Analysis Report",
      description: "This report compares your resume with the job description and provides actionable insights to improve your chances.",
      icon: <FiTarget className="text-purple-500" size={32} />,
      tips: [
        "Get your overall hiring probability score",
        "Identify exactly which skills you're missing",
        "See your resume's strengths and weaknesses"
      ],
      creditInfo: null
    },
    {
      title: "Missing Skills Analysis",
      description: "These are the key skills mentioned in the job description that are not present in your current resume.",
      icon: <FiAlertTriangle className="text-red-500" size={32} />,
      tips: [
        "Focus on acquiring these high-priority skills",
        "Consider online courses or certifications",
        "Highlight similar skills you already have"
      ],
      creditInfo: null
    },
    {
      title: "Resume Strengths",
      description: "These are the areas where your resume perfectly matches or exceeds the job requirements.",
      icon: <FiAward className="text-green-500" size={32} />,
      tips: [
        "Emphasize these strengths in your cover letter",
        "Be prepared to discuss these in interviews",
        "Use these as your unique selling points"
      ],
      creditInfo: null
    },
    {
      title: "Expert Feedback",
      description: "Professional suggestions to improve your resume and make it more appealing to employers.",
      icon: <FiInfo className="text-blue-500" size={32} />,
      tips: [
        "Implement these changes for better results",
        "Focus on quantifiable achievements",
        "Use industry-specific keywords"
      ],
      creditInfo: null
    },
    {
      title: "Resume Rewriting Feature",
      description: "Instantly generate an improved version of your Resume with all the missing skills incorporated.",
      icon: <FiEdit3 className="text-orange-500" size={32} />,
      tips: [
        "Automatically adds missing skills",
        "Optimizes content for ATS systems",
        "Professional formatting and templates"
      ],
      creditInfo: `Cost: 1 credit (You have: ${credits} credits)`
    },
    {
      title: "Next Steps",
      description: "Use this analysis to strategically improve your job application approach.",
      icon: <FiTrendingUp className="text-pink-500" size={32} />,
      tips: [
        "Rewrite your Resume with our AI tool (1 credit)",
        "Apply the feedback to other applications",
        "Track your improvement over time"
      ],
      creditInfo: `Your credit balance: ${credits}`
    }
  ];

  // Extract data from location state
  const points = location.state?.points || {};
  const fileId = location.state?.fileId;

  // Credit Warning Modal
  const CreditWarningModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="bg-gradient-to-r from-red-600 to-orange-600 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <FiCreditCard size={28} />
              Insufficient Credits
            </h2>
            <button
              onClick={() => setShowCreditInfo(false)}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <FiCreditCard className="text-red-500" size={48} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Credit Required for Resume Rewriting
            </h3>
            <p className="text-gray-600 mb-4">
              Resume rewriting requires 1 credit, but you only have {credits} credits remaining.
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-yellow-800 mb-2">
                <FiInfo size={20} />
                <span className="font-semibold">What you'll get:</span>
              </div>
              <ul className="text-sm text-yellow-700 space-y-1 text-left">
                <li className="flex items-start gap-2">
                  <FiCheck className="text-green-500 mt-0.5" size={14} />
                  <span>AI-powered resume optimization</span>
                </li>
                <li className="flex items-start gap-2">
                  <FiCheck className="text-green-500 mt-0.5" size={14} />
                  <span>Missing skills automatically added</span>
                </li>
                <li className="flex items-start gap-2">
                  <FiCheck className="text-green-500 mt-0.5" size={14} />
                  <span>Professional formatting and templates</span>
                </li>
                <li className="flex items-start gap-2">
                  <FiCheck className="text-green-500 mt-0.5" size={14} />
                  <span>ATS-optimized content</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowCreditInfo(false)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              <FiX size={18} />
              Cancel
            </button>

            <button
              onClick={handleBuyCredits}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-colors"
            >
              <FiCreditCard size={18} />
              Buy Credits
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Instructions Modal Component
  const InstructionsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <FiHelpCircle size={28} />
              Understanding Your Analysis Report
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
            {tutorialSteps[currentTutorialStep].creditInfo && (
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-full">
                  <FiCreditCard size={16} />
                  <span className="font-semibold">{tutorialSteps[currentTutorialStep].creditInfo}</span>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-left">
              <h4 className="font-semibold text-purple-800 mb-2">Key Insights:</h4>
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
                  View My Report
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
    <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white flex flex-col items-center justify-start relative">
      {/* Navbar */}
      <div className="fixed left-0 w-full z-50 bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-700">
        <Navbar />
      </div>

      {/* Credit Warning Modal */}
      {showCreditInfo && <CreditWarningModal />}

      {/* Help Button */}
      <button
        onClick={() => setShowInstructions(true)}
        className="fixed z-40 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        title="Analysis Report Help"
        style={{
          bottom: '1.5rem',
          right: '1.5rem',
        }}
      >
        <FiHelpCircle size={24} />
      </button>

      {/* Instructions Modal */}
      {showInstructions && <InstructionsModal />}

      {/* Purple Triangle Decoration (Visible only on desktop) */}
      <div className="hidden lg:block absolute top-1/2 left-0 w-0 h-0 border-l-[250px] border-l-transparent border-b-[400px] border-b-purple-700 transform -translate-y-1/2 rotate-180 opacity-50"></div>

      {/* Main Content */}
      <div className="text-center mt-36 mb-12 px-4">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Job Match Analysis</h1>
        <p className="text-lg max-w-2xl mx-auto mb-8 text-slate-300">
          Here's your personalized analysis! Discover the strengths that stand out,
          the skills you're missing, and actionable tips to make your resume stronger.
        </p>
        
        {/* Credit Info */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="bg-gradient-to-r from-yellow-600/30 to-orange-600/30 backdrop-blur-sm rounded-xl p-3 border border-yellow-700/30">
            <div className="flex items-center gap-2">
              <FiCreditCard className="text-yellow-300" size={20} />
              <span className="text-sm font-medium">Available Credits: {credits}</span>
            </div>
          </div>
          
          {/* Chances of Hiring */}
          <div className="bg-gradient-to-r from-purple-700/30 to-indigo-800/30 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <h2 className="text-sm font-bold flex items-center justify-center gap-2">
              <FiTrendingUp className="text-green-400" size={18} />
              <span>Chances of Hiring:</span>
              <span className="text-green-400 ml-1">
                {points?.result?.Analysis?.ChancesOfHiring || "N/A"}
              </span>
            </h2>
          </div>
        </div>
      </div>

      {/* Resume Rewriting Button with Credit Info */}
      <div className="text-center mb-8 px-4">
        <div className="relative inline-block">
          <button
            onClick={handleRewriteResumeClick}
            disabled={loading || credits < 1}
            className="flex items-center gap-3 text-white px-6 py-4 rounded-lg text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed relative group"
            style={{
              background: credits >= 1 
                ? "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)"
                : "linear-gradient(90deg, #666 0%, #333 100%)",
            }}
            onMouseEnter={(e) => {
              if (!loading && credits >= 1) {
                e.target.style.background = "linear-gradient(90deg, #B72A3D 0%, #1A0101 100%)";
                e.target.style.transform = "scale(1.05)";
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && credits >= 1) {
                e.target.style.background = "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)";
                e.target.style.transform = "scale(1)";
              }
            }}
          >
            {loading ? (
              <>
                <FiRefreshCw className="animate-spin" size={24} />
                Processing...
              </>
            ) : (
              <>
                <FiEdit3 size={24} />
                Resume Rewriting (1 Credit)
                <FiArrowRight size={20} />
              </>
            )}
          </button>
          
          {/* Credit Info Tooltip */}
          {credits < 1 && (
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-900 to-red-700 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap">
              <div className="flex items-center gap-2">
                <FiInfo size={14} />
                <span>Need 1 credit to rewrite</span>
              </div>
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-3 h-3 bg-red-700"></div>
            </div>
          )}
          
          {/* Credit Info Badge */}
          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
            {credits >= 1 ? `1 CREDIT` : `INSUFFICIENT`}
          </div>
        </div>
        
        {/* Credit Warning Message */}
        {credits < 1 && (
          <div className="mt-4 p-3 bg-gradient-to-r from-red-900/30 to-red-800/20 rounded-lg border border-red-700/30 max-w-md mx-auto">
            <div className="flex items-center justify-center gap-2">
              <FiInfo className="text-red-300" size={16} />
              <span className="text-red-300 text-sm">
                You need 1 credit to rewrite your resume. 
                <button 
                  onClick={handleBuyCredits}
                  className="ml-2 underline hover:text-red-200 font-medium"
                >
                  Buy Credits Now
                </button>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Grid with increased width and height */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 md:px-6 py-6 w-full max-w-7xl">
        {/* Missing Skills */}
        <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-center text-red-600 flex items-center justify-center gap-2 mb-2">
              <FiAlertTriangle size={24} />
              Missing Skills
            </h2>
            <p className="text-sm text-gray-500 text-center">Skills required but not found in your resume</p>
          </div>
          <div className="overflow-y-auto h-[calc(100%-80px)]">
            <ul className="space-y-3">
              {points?.result?.Analysis?.MissingSkills?.length > 0 ? (
                points?.result?.Analysis?.MissingSkills?.map((skill, index) => (
                  <li
                    key={index}
                    className="flex items-center text-red-700 bg-red-50 p-3 rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
                  >
                    <FiX className="text-red-600 mr-3 flex-shrink-0" size={18} />
                    <span className="font-medium">{skill}</span>
                  </li>
                ))
              ) : (
                <li className="text-center py-8">
                  <FiCheck className="text-green-500 mx-auto mb-3" size={40} />
                  <p className="text-green-600 font-medium">No missing skills found!</p>
                  <p className="text-gray-500 text-sm mt-1">Your resume has all required skills</p>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Resume Strengths */}
        <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-center text-green-600 flex items-center justify-center gap-2 mb-2">
              <FiAward size={24} />
              Resume Strengths
            </h2>
            <p className="text-sm text-gray-500 text-center">Areas where your resume excels</p>
          </div>
          <div className="overflow-y-auto h-[calc(100%-80px)]">
            <ul className="space-y-3">
              {points?.result?.Analysis?.Strengths?.length > 0 ? (
                points?.result?.Analysis?.Strengths?.map((strength, index) => (
                  <li
                    key={index}
                    className="flex items-center text-green-700 bg-green-50 p-3 rounded-lg border border-green-100 hover:bg-green-100 transition-colors"
                  >
                    <FiCheck className="text-green-600 mr-3 flex-shrink-0" size={18} />
                    <span className="font-medium">{strength}</span>
                  </li>
                ))
              ) : (
                <li className="text-center py-8">
                  <FiTarget className="text-yellow-500 mx-auto mb-3" size={40} />
                  <p className="text-yellow-600 font-medium">Analyzing strengths...</p>
                  <p className="text-gray-500 text-sm mt-1">Review in progress</p>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Feedback */}
        <div className="bg-white text-black p-6 rounded-xl shadow-xl h-[380px] transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-center text-blue-600 flex items-center justify-center gap-2 mb-2">
              <FiInfo size={24} />
              Expert Feedback
            </h2>
            <p className="text-sm text-gray-500 text-center">Professional suggestions for improvement</p>
          </div>
          <div className="overflow-y-auto h-[calc(100%-80px)]">
            {typeof points?.result?.Analysis?.Feedback === "string" ? (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <p className="text-blue-700 flex items-start gap-3">
                  <FiInfo className="text-blue-600 mt-1 flex-shrink-0" size={18} />
                  <span>{points.result.Analysis.Feedback}</span>
                </p>
              </div>
            ) : points?.result?.Analysis?.Feedback?.length > 0 ? (
              <ul className="space-y-3">
                {points.result.Analysis.Feedback.map((feedback, index) => (
                  <li
                    key={index}
                    className="flex items-start text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                  >
                    <FiInfo className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={18} />
                    <span className="font-medium">{feedback}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8">
                <FiBookOpen className="text-gray-400 mx-auto mb-3" size={40} />
                <p className="text-gray-600 font-medium">No feedback available</p>
                <p className="text-gray-500 text-sm mt-1">Complete analysis to get feedback</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 mb-12 px-4 md:px-6 max-w-4xl w-full">
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button
            onClick={() => navigate("/cv-analysis")}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
          >
            <FiRefreshCw size={18} />
            New Analysis
          </button>
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-800 hover:to-pink-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
          >
            <FiFileText size={18} />
            Update Profile
          </button>
          <button
            onClick={handleBuyCredits}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-6 py-3 rounded-lg hover:from-yellow-700 hover:to-orange-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
          >
            <FiCreditCard size={18} />
            Buy Credits
          </button>
          <button
            onClick={() => navigate("/cv-preview")}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-colors shadow-lg hover:shadow-xl flex-1 max-w-xs"
          >
            <FiClipboard size={18} />
            Resume Generator
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobMatchAnalysis;