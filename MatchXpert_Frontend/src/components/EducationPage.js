import React, { useState } from "react";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "react-datepicker/dist/react-datepicker.css";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from "react-router-dom";

const EducationPage = () => {
  const { createEducation } = useAPI();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false); // Loading state

  const [educations, setEducations] = useState([
    {
      institution: "",
      grade: "",
      degree: "",
      fieldOfStudy: "",
      startDate: null,
      endDate: null,
      resultType: "cgpa", // Default result type
      isCurrent: false, // New field for currently studying
    },
  ]);

  const handleChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    const updatedEducations = [...educations];
    
    if (type === "checkbox") {
      updatedEducations[index][name] = checked;
      
      // If marking as current education, clear end date
      if (name === "isCurrent" && checked) {
        updatedEducations[index].endDate = null;
      }
    } else {
      updatedEducations[index][name] = value;
    }
    
    // If degree changes, set appropriate default result type
    if (name === "degree") {
      switch (value) {
        case "Intermediate":
          updatedEducations[index].resultType = "marks";
          break;
        case "Bachelor":
        case "Master":
        case "PhD":
          updatedEducations[index].resultType = "cgpa";
          break;
        case "Diploma":
          updatedEducations[index].resultType = "grade";
          break;
        default:
          updatedEducations[index].resultType = "cgpa";
      }
    }
    
    setEducations(updatedEducations);
  };

  const handleDateChange = (index, date, isStartDate) => {
    const updatedEducations = [...educations];
    if (isStartDate) {
      updatedEducations[index].startDate = new Date(date);
    } else {
      updatedEducations[index].endDate = new Date(date);
    }
    setEducations(updatedEducations);
  };

  const handleAddEducation = () => {
    setEducations([
      ...educations,
      {
        institution: "",
        grade: "",
        degree: "",
        fieldOfStudy: "",
        startDate: null,
        endDate: null,
        resultType: "cgpa",
        isCurrent: false,
      },
    ]);
  };

  const handleDeleteEducation = (index) => {
    const updatedEducations = educations.filter((_, i) => i !== index);
    setEducations(updatedEducations);
  };

  const handleResultTypeChange = (index, resultType) => {
    const updatedEducations = [...educations];
    updatedEducations[index].resultType = resultType;
    setEducations(updatedEducations);
  };

  const getResultFieldConfig = (degree, resultType) => {
    const configs = {
      Intermediate: {
        marks: { label: "Marks", placeholder: "e.g., 850/1100" },
        percentage: { label: "Percentage", placeholder: "e.g., 77%" },
        grade: { label: "Grade", placeholder: "e.g., A, B, C" }
      },
      Bachelor: {
        cgpa: { label: "CGPA", placeholder: "e.g., 3.5/4.0" },
        percentage: { label: "Percentage", placeholder: "e.g., 80%" },
        grade: { label: "Grade", placeholder: "e.g., First Class" }
      },
      Master: {
        cgpa: { label: "CGPA", placeholder: "e.g., 3.8/4.0" },
        percentage: { label: "Percentage", placeholder: "e.g., 85%" },
        grade: { label: "Grade", placeholder: "e.g., Distinction" }
      },
      PhD: {
        cgpa: { label: "CGPA", placeholder: "e.g., 3.9/4.0" },
        percentage: { label: "Percentage", placeholder: "e.g., 88%" },
        grade: { label: "Grade", placeholder: "e.g., Excellent" }
      },
      Diploma: {
        marks: { label: "Marks", placeholder: "e.g., 450/500" },
        percentage: { label: "Percentage", placeholder: "e.g., 90%" },
        grade: { label: "Grade", placeholder: "e.g., A+" }
      }
    };

    return configs[degree]?.[resultType] || { label: "Grade", placeholder: "Enter grade" };
  };

  const getAvailableResultTypes = (degree) => {
    const types = {
      Intermediate: ["marks", "percentage", "grade"],
      Bachelor: ["cgpa", "percentage", "grade"],
      Master: ["cgpa", "percentage", "grade"],
      PhD: ["cgpa", "percentage", "grade"],
      Diploma: ["marks", "percentage", "grade"]
    };
    return types[degree] || ["cgpa", "percentage", "grade"];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Start loading
    
    try {
      const requestData = {
        educations: educations.map((education) => {
          const formattedStartDate = education.startDate
            ? education.startDate.toISOString().split("T")[0]
            : "";
          const formattedEndDate = education.endDate
            ? education.endDate.toISOString().split("T")[0]
            : "";

          return {
            ...education,
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          };
        }),
      };

      await createEducation(requestData);
      toast.success("Education information saved successfully!");

      setTimeout(() => {
        navigate("/experience");
      }, 2000);
    } catch (error) {
      toast.error("Failed to save education information. Please try again.");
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
              Education Information
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Add your educational qualifications
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {educations.map((education, index) => {
              const resultConfig = getResultFieldConfig(education.degree, education.resultType);
              const availableResultTypes = getAvailableResultTypes(education.degree);

              return (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-4 sm:p-6 mb-6 bg-gray-50 shadow-sm"
                >
                  {/* Header with Delete Button */}
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      Education #{index + 1}
                    </h3>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteEducation(index)}
                        className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors duration-200"
                        title="Delete education"
                      >
                        <RiDeleteBin6Line className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-4 sm:space-y-6">
                    {/* Degree and Institution */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          Degree <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="degree"
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={education.degree}
                          onChange={(e) => handleChange(index, e)}
                          required
                          disabled={isLoading} // Disable during loading
                        >
                          <option value="">Select Degree</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Bachelor">Bachelor</option>
                          <option value="Master">Master</option>
                          <option value="PhD">PhD</option>
                          <option value="Diploma">Diploma</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          Institution <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="institution"
                          placeholder="Institution name"
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={education.institution}
                          onChange={(e) => handleChange(index, e)}
                          required
                          disabled={isLoading} // Disable during loading
                        />
                      </div>
                    </div>

                    {/* Field of Study and Result */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          Field of Study <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="fieldOfStudy"
                          placeholder="e.g., Computer Science, Business Administration"
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={education.fieldOfStudy}
                          onChange={(e) => handleChange(index, e)}
                          required
                          disabled={isLoading} // Disable during loading
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="block text-gray-700 text-sm font-semibold">
                            {resultConfig.label}
                          </label>
                          {education.degree && (
                            <div className="flex space-x-2">
                              {availableResultTypes.map((type) => (
                                <button
                                  key={type}
                                  type="button"
                                  onClick={() => handleResultTypeChange(index, type)}
                                  className={`px-2 py-1 text-xs rounded-full transition-colors duration-200 ${
                                    education.resultType === type
                                      ? "bg-blue-600 text-white"
                                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                  } ${isLoading ? "cursor-not-allowed opacity-50" : ""}`}
                                  disabled={isLoading} // Disable during loading
                                >
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <input
                          type="text"
                          name="grade"
                          placeholder={resultConfig.placeholder}
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={education.grade}
                          onChange={(e) => handleChange(index, e)}
                          disabled={isLoading} // Disable during loading
                        />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <label className="block text-gray-700 text-sm font-semibold">
                          Start Date <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="startDate"
                          className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                          value={
                            education.startDate
                              ? education.startDate.toISOString().split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            handleDateChange(index, new Date(e.target.value), true)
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
                            education.isCurrent ? "bg-gray-100 cursor-not-allowed" : ""
                          } ${isLoading ? "cursor-not-allowed opacity-50" : ""}`}
                          value={
                            education.endDate
                              ? education.endDate.toISOString().split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            handleDateChange(index, new Date(e.target.value), false)
                          }
                          disabled={education.isCurrent || isLoading} // Disable during loading
                        />
                      </div>
                    </div>

                    {/* Currently Studying Checkbox */}
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="isCurrent"
                        id={`isCurrent-${index}`}
                        checked={education.isCurrent}
                        onChange={(e) => handleChange(index, e)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                        disabled={isLoading} // Disable during loading
                      />
                      <label 
                        htmlFor={`isCurrent-${index}`}
                        className={`text-sm font-medium text-gray-700 ${isLoading ? "opacity-50" : ""}`}
                      >
                        I am currently studying
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                type="button"
                onClick={handleAddEducation}
                className={`w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                  isLoading 
                    ? "bg-gray-400 cursor-not-allowed hover:scale-100" 
                    : "hover:bg-blue-700"
                }`}
                disabled={isLoading} // Disable during loading
              >
                + Add Another Education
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
              onClick={() => navigate("/experience")}
              className={`text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base transition-colors duration-200 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={isLoading} // Disable during loading
            >
              Skip to Experience →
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

export default EducationPage;