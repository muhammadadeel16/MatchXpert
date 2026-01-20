import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { 
  FiHelpCircle, 
  FiX, 
  FiArrowRight, 
  FiArrowLeft, 
  FiCheck, 
  FiUser, 
  FiFileText, 
  FiMapPin, 
  FiBriefcase,
  FiCamera,
  FiBook,
  FiAward,
  FiCode,
  FiFolder,
  FiStar
} from "react-icons/fi";

const UserInfoPage = () => {
  const { createUserInfo } = useAPI();
  const [isLoading, setIsLoading] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [currentTutorialStep, setCurrentTutorialStep] = useState(0);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm();

  // Show instructions modal when user first visits the page
  useEffect(() => {
    const hasSeenProfileInstructions = localStorage.getItem('hasSeenProfileInstructions');
    if (!hasSeenProfileInstructions) {
      setShowInstructions(true);
      localStorage.setItem('hasSeenProfileInstructions', 'true');
    }
  }, []);

  const onSubmit = async (formData) => {
    try {
      setIsLoading(true);

      const data = new FormData();

      if (formData.profileUrl && formData.profileUrl.length > 0) {
        data.append("image", formData.profileUrl[0]);
      }

      data.append("phoneNumber", formData.phoneNumber);
      data.append("Address", formData.Address);
      data.append("Position", formData.Position);
      data.append("AboutMe", formData.AboutMe || "");
      data.append("desiredJobTitle", formData.desiredJobTitle || "");
      data.append("desiredJobLocation", formData.desiredJobLocation || "");

      await createUserInfo(data);

      toast.success("Personal information saved successfully!");
      reset();

      setTimeout(() => {
        navigate("/education");
      }, 2000);
    } catch (error) {
      toast.error("Failed to save personal information. Please try again.");
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTutorialComplete = () => {
    setShowInstructions(false);
    localStorage.setItem('hasSeenProfileInstructions', 'true');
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
      title: "Welcome to Profile Builder",
      description: "Let's build your professional profile step by step. We'll guide you through each section to create a comprehensive CV.",
      icon: <FiStar className="text-purple-600" size={32} />,
      tips: [
        "Complete all sections for best results",
        "Your data will be used for CV generation",
        "You can update information anytime"
      ],
      currentPage: "Personal Information",
      nextPage: "Education"
    },
    {
      title: "Personal Information",
      description: "Start with your basic details - contact information, professional summary, and career preferences.",
      icon: <FiUser className="text-blue-600" size={32} />,
      tips: [
        "Write a compelling 'About Me' section",
        "Provide accurate contact details",
        "Specify your career preferences clearly"
      ],
      currentPage: "Personal Information",
      nextPage: "Education"
    },
    {
      title: "Education Background",
      description: "Next, you'll add your academic qualifications including degrees, institutions, and achievements.",
      icon: <FiBook className="text-green-600" size={32} />,
      tips: [
        "Add education in reverse chronological order",
        "Include relevant coursework and achievements",
        "Mention honors or awards if any"
      ],
      currentPage: "Education",
      nextPage: "Work Experience"
    },
    {
      title: "Work Experience",
      description: "Showcase your professional journey with detailed work experience, responsibilities, and accomplishments.",
      icon: <FiBriefcase className="text-orange-600" size={32} />,
      tips: [
        "Start with most recent job first",
        "Use action verbs to describe achievements",
        "Quantify your accomplishments with numbers"
      ],
      currentPage: "Work Experience",
      nextPage: "Certifications"
    },
    {
      title: "Certifications",
      description: "Add professional certifications that validate your skills and enhance your credibility.",
      icon: <FiAward className="text-red-600" size={32} />,
      tips: [
        "Include relevant professional certifications",
        "Mention issuing organizations and dates",
        "Add certification IDs if available"
      ],
      currentPage: "Certifications",
      nextPage: "Skills"
    },
    {
      title: "Skills & Competencies",
      description: "Highlight your technical and soft skills that make you the right candidate for your desired role.",
      icon: <FiCode className="text-indigo-600" size={32} />,
      tips: [
        "Categorize skills (Technical, Soft, Tools)",
        "Include industry-specific keywords",
        "Rate your proficiency levels"
      ],
      currentPage: "Skills",
      nextPage: "Projects"
    },
    {
      title: "Projects & Portfolio",
      description: "Showcase your practical experience through projects that demonstrate your capabilities.",
      icon: <FiFolder className="text-teal-600" size={32} />,
      tips: [
        "Include project descriptions and outcomes",
        "Mention technologies and tools used",
        "Add project links or GitHub repositories"
      ],
      currentPage: "Projects",
      nextPage: "Profile Review"
    },
    {
      title: "Profile Completion",
      description: "Review your complete profile and generate professional CVs with our templates.",
      icon: <FiCheck className="text-green-600" size={32} />,
      tips: [
        "Review all information for accuracy",
        "Use multiple CV templates",
        "Download in PDF format"
      ],
      currentPage: "Profile Review",
      nextPage: "CV Generation"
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
              Complete Profile Building Guide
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

            

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <h4 className="font-semibold text-blue-800 mb-2">Quick Tips:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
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
              className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
            >
              {currentTutorialStep === tutorialSteps.length - 1 ? (
                <>
                  <FiCheck size={18} />
                  Start Building Profile
                </>
              ) : (
                <>
                  Next: {tutorialSteps[currentTutorialStep].nextPage}
                  <FiArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {/* Step Indicators with Page Names */}
          <div className="flex justify-center gap-4 mt-6 flex-wrap">
            {tutorialSteps.map((step, index) => (
              <button
                key={index}
                onClick={() => setCurrentTutorialStep(index)}
                className={`flex flex-col items-center gap-1 transition-all duration-300 ${
                  index === currentTutorialStep
                    ? "scale-110"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <div className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentTutorialStep
                    ? "bg-purple-600"
                    : index < currentTutorialStep
                    ? "bg-green-500"
                    : "bg-gray-300"
                }`} />
                <span className={`text-xs font-medium ${
                  index === currentTutorialStep
                    ? "text-purple-600"
                    : index < currentTutorialStep
                    ? "text-green-600"
                    : "text-gray-500"
                }`}>
                  {step.currentPage.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>

          
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-800 to-indigo-900">
      {/* Navbar */}
      <div className="relative">
        <Navbar />
      </div>

      {/* Help Button */}
      <button
        onClick={() => setShowInstructions(true)}
        className="fixed top-24 right-6 z-40 bg-white text-purple-600 p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        title="Complete Profile Guide"
      >
        <FiHelpCircle size={24} />
      </button>

      {/* Instructions Modal */}
      {showInstructions && <InstructionsModal />}

      {/* Main Content */}
      <div className="flex items-center justify-center flex-grow px-4 py-8">
        <div className="bg-white shadow-xl rounded-2xl p-4 sm:p-6 md:p-8 w-full max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              Personal Information
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Tell us about yourself and your career goals
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* About Me - Full Width at Top */}
            <div className="space-y-2">
              <label className="block text-gray-700 text-sm font-semibold">
                About Me
              </label>
              <textarea
                {...register("AboutMe")}
                placeholder="A brief statement summarizing your experience, skills, and career goals..."
                rows="4"
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base resize-vertical"
                disabled={isLoading}
              />
            </div>

            {/* Position and Phone Number - Same width and height */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="block text-gray-700 text-sm font-semibold">
                  Current Position
                </label>
                <input
                  type="text"
                  {...register("Position")}
                  placeholder="e.g., Senior Software Engineer"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-gray-700 text-sm font-semibold">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className={`relative ${isLoading ? "opacity-50" : ""}`}>
                  <Controller
                    name="phoneNumber"
                    control={control}
                    rules={{
                      required: "Phone number is required",
                      validate: (value) =>
                        value.length >= 10 || "Phone number must be valid",
                    }}
                    render={({ field }) => (
                      <PhoneInput
                        {...field}
                        country={"us"}
                        enableSearch={true}
                        placeholder="Enter phone number"
                        inputStyle={{
                          width: "100%",
                          paddingLeft: "48px",
                          paddingRight: "12px",
                          paddingTop: "8px",
                          paddingBottom: "8px",
                          fontSize: "14px",
                          lineHeight: "1.5",
                          border: "1px solid #D1D5DB",
                          borderRadius: "8px",
                          backgroundColor: isLoading ? "#F3F4F6" : "white",
                          cursor: isLoading ? "not-allowed" : "text",
                        }}
                        buttonStyle={{
                          border: "1px solid #D1D5DB",
                          borderRight: "none",
                          borderRadius: "8px 0 0 8px",
                          backgroundColor: isLoading ? "#F3F4F6" : "white",
                          cursor: isLoading ? "not-allowed" : "pointer",
                        }}
                        dropdownStyle={{
                          fontSize: "14px",
                        }}
                        disabled={isLoading}
                      />
                    )}
                  />
                </div>
                {errors.phoneNumber && (
                  <span className="text-red-600 text-sm">
                    {errors.phoneNumber.message}
                  </span>
                )}
              </div>
            </div>

            {/* Address and Desired Job Title - Same width and height */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="block text-gray-700 text-sm font-semibold">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register("Address", { required: true })}
                  placeholder="e.g., New York, NY"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                  disabled={isLoading}
                />
                {errors.Address && (
                  <span className="text-red-600 text-sm">
                    This field is required
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-gray-700 text-sm font-semibold">
                  Desired Job Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register("desiredJobTitle", { required: true })}
                  placeholder="e.g., Full Stack Developer"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                  disabled={isLoading}
                />
                {errors.desiredJobTitle && (
                  <span className="text-red-600 text-sm">
                    This field is required
                  </span>
                )}
              </div>
            </div>

            {/* Desired Job Location - Full Width */}
            <div className="space-y-2">
              <label className="block text-gray-700 text-sm font-semibold">
                Desired Job Location <span className="text-red-500">*</span>
              </label>
              <select
                {...register("desiredJobLocation", { required: true })}
                className={`w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base ${
                  isLoading ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                disabled={isLoading}
              >
                <option value="">Select Location</option>
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
              {errors.desiredJobLocation && (
                <span className="text-red-600 text-sm">
                  This field is required
                </span>
              )}
            </div>

            {/* Profile Picture - Full Width at Bottom */}
            <div className="space-y-2">
              <label className="block text-gray-700 text-sm font-semibold">
                Profile Picture
              </label>
              <input
                type="file"
                {...register("profileUrl")}
                className={`w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base ${
                  isLoading ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                disabled={isLoading}
                accept="image/*"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                type="submit"
                className={`w-full sm:w-auto px-8 py-3 text-white font-semibold rounded-lg transition-all duration-300 transform text-sm sm:text-base ${
                  isLoading 
                    ? "bg-gray-400 cursor-not-allowed hover:scale-100" 
                    : "hover:scale-105"
                }`}
                style={{
                  background: isLoading 
                    ? "#9CA3AF" 
                    : "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)",
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.background = "linear-gradient(90deg, #8682AD 0%, #0F0A3D 100%)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.background = "linear-gradient(90deg, #D7354B 0%, #2A0202 100%)";
                  }
                }}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : (
                  "Save & Continue to Education"
                )}
              </button>
            </div>
          </form>

          {/* Progress Indicator */}
          

          {/* Next Link */}
          <div className="mt-6 text-right">
            <button
              onClick={() => navigate("/education")}
              className={`text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base transition-colors duration-200 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={isLoading}
            >
              Skip to Education →
            </button>
          </div>
        </div>
      </div>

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
      />
    </div>
  );
};

export default UserInfoPage;