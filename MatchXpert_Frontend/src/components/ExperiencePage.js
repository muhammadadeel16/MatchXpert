import React, { useState } from "react";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from "react-router-dom";

const ExperiencePage = () => {
  const { createExperience } = useAPI();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false); // Loading state

  const [experiences, setExperiences] = useState([
    {
      company: "",
      jobTitle: "",
      location: "",
      startDate: null,
      endDate: null,
      description: "",
      isCurrent: false, // New field for current job
    },
  ]);

  const handleChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    const newExperiences = [...experiences];
    
    if (type === "checkbox") {
      newExperiences[index][name] = checked;
      
      // If marking as current job, clear end date
      if (name === "isCurrent" && checked) {
        newExperiences[index].endDate = null;
      }
    } else {
      newExperiences[index][name] = value;
    }
    
    setExperiences(newExperiences);
  };

  const handleDateChange = (index, value, isStartDate) => {
    const newExperiences = [...experiences];
    const parsedDate = value ? new Date(value) : null;
    if (isStartDate) {
      newExperiences[index].startDate = parsedDate;
    } else {
      newExperiences[index].endDate = parsedDate;
    }
    setExperiences(newExperiences);
  };

  const handleAddExperience = () => {
    setExperiences([
      ...experiences,
      {
        company: "",
        jobTitle: "",
        location: "",
        startDate: null,
        endDate: null,
        description: "",
        isCurrent: false,
      },
    ]);
  };

  const handleDeleteExperience = (index) => {
    const updatedExperiences = experiences.filter((_, i) => i !== index);
    setExperiences(updatedExperiences);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Start loading
    
    try {
      const requestData = {
        experiences: experiences.map((experience) => {
          const formattedStartDate = experience.startDate
            ? experience.startDate.toISOString().split("T")[0]
            : null;
          const formattedEndDate = experience.endDate
            ? experience.endDate.toISOString().split("T")[0]
            : null;

          return {
            ...experience,
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          };
        }),
      };

      await createExperience(requestData);
      toast.success("Work experience saved successfully!");

      setTimeout(() => {
        navigate("/certifications");
      }, 2000);
    } catch (error) {
      toast.error("Failed to save work experience. Please try again.");
      console.error("Error:", error);
    } finally {
      setIsLoading(false); // Stop loading regardless of success or error
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-purple-800 to-indigo-900">
      {/* Navbar */}
      <div className="relative">
        <Navbar />
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-center flex-grow px-4 py-8">
        <div className="bg-white shadow-xl rounded-2xl p-4 sm:p-6 md:p-8 w-full max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              Work Experience
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Add your professional work experience
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {experiences.map((experience, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl p-4 sm:p-6 mb-6 bg-gray-50 shadow-sm"
              >
                {/* Header with Delete Button */}
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Experience #{index + 1}
                  </h3>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteExperience(index)}
                      className={`text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors duration-200 ${
                        isLoading ? "cursor-not-allowed opacity-50" : ""
                      }`}
                      title="Delete experience"
                      disabled={isLoading} // Disable during loading
                    >
                      <RiDeleteBin6Line className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="space-y-4 sm:space-y-6">
                  {/* Job Title and Company */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Job Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="jobTitle"
                        placeholder="e.g., Software Engineer"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={experience.jobTitle}
                        onChange={(e) => handleChange(index, e)}
                        required
                        disabled={isLoading} // Disable during loading
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Company <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="company"
                        placeholder="Company Name"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={experience.company}
                        onChange={(e) => handleChange(index, e)}
                        required
                        disabled={isLoading} // Disable during loading
                      />
                    </div>
                  </div>

                  {/* Location and Dates */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        placeholder="e.g., New York, NY"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={experience.location}
                        onChange={(e) => handleChange(index, e)}
                        disabled={isLoading} // Disable during loading
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          Start Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="startDate"
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={
                            experience.startDate
                              ? experience.startDate.toISOString().split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            handleDateChange(index, e.target.value, true)
                          }
                          required
                          disabled={isLoading} // Disable during loading
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          End Date
                        </label>
                        <input
                          type="date"
                          name="endDate"
                          className={`w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base ${
                            experience.isCurrent ? "bg-gray-100 cursor-not-allowed" : ""
                          } ${isLoading ? "cursor-not-allowed opacity-50" : ""}`}
                          value={
                            experience.endDate
                              ? experience.endDate.toISOString().split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            handleDateChange(index, e.target.value, false)
                          }
                          disabled={experience.isCurrent || isLoading} // Disable during loading
                        />
                      </div>
                    </div>
                  </div>

                  {/* Currently Working Checkbox */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="isCurrent"
                      id={`isCurrent-${index}`}
                      checked={experience.isCurrent}
                      onChange={(e) => handleChange(index, e)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      disabled={isLoading} // Disable during loading
                    />
                    <label 
                      htmlFor={`isCurrent-${index}`}
                      className={`text-sm font-medium text-gray-700 ${isLoading ? "opacity-50" : ""}`}
                    >
                      I currently working
                    </label>
                  </div>

                  {/* Description - Full Width */}
                  <div className="space-y-2">
                    <label className="block text-gray-700 text-sm font-semibold">
                      Description
                    </label>
                    <textarea
                      name="description"
                      placeholder="Describe your responsibilities, achievements, and key contributions..."
                      rows="4"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base resize-vertical"
                      value={experience.description}
                      onChange={(e) => handleChange(index, e)}
                      disabled={isLoading} // Disable during loading
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                type="button"
                onClick={handleAddExperience}
                className={`w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                  isLoading 
                    ? "bg-gray-400 cursor-not-allowed hover:scale-100" 
                    : "hover:bg-blue-700"
                }`}
                disabled={isLoading} // Disable during loading
              >
                + Add Another Experience
              </button>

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
                disabled={isLoading} // Disable during loading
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
                  "Save & Continue"
                )}
              </button>
            </div>
          </form>

          {/* Next Link */}
          <div className="mt-6 text-right">
            <button
              onClick={() => navigate("/certifications")}
              className={`text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base transition-colors duration-200 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={isLoading} // Disable during loading
            >
              Skip to Certifications →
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

export default ExperiencePage;