import React, { useState } from "react";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from "react-router-dom";

const ProjectsPage = () => {
  const { createProjects } = useAPI();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false); // Loading state
  const [projects, setProjects] = useState([
    {
      project_name: "",
      start_date: "",
      end_date: "",
      description: "",
      isCurrent: false, // New field for current project
    },
  ]);

  const handleChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    const updatedProjects = [...projects];
    
    if (type === "checkbox") {
      updatedProjects[index][name] = checked;
      
      // If marking as current project, clear end date
      if (name === "isCurrent" && checked) {
        updatedProjects[index].end_date = "";
      }
    } else {
      updatedProjects[index][name] = value;
    }
    
    setProjects(updatedProjects);
  };

  const handleAddProject = () => {
    setProjects([
      ...projects,
      { 
        project_name: "", 
        start_date: "", 
        end_date: "", 
        description: "",
        isCurrent: false,
      },
    ]);
  };

  const handleDeleteProject = (index) => {
    const updatedProjects = projects.filter((_, i) => i !== index);
    setProjects(updatedProjects);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Start loading
    
    const validProjects = projects
      .map((project) => {
        if (project.project_name.trim() && project.description.trim()) {
          return { ...project };
        }
        return null; // Exclude invalid projects
      })
      .filter(Boolean); // Remove null entries if any

    if (validProjects.length > 0) {
      try {
        await createProjects({ projects: validProjects });
        toast.success("Projects saved successfully!");

        setTimeout(() => {
          navigate("/profile");
        }, 2000);
      } catch (error) {
        toast.error("Failed to save projects. Please try again.");
        console.error("Error:", error);
      } finally {
        setIsLoading(false); // Stop loading regardless of success or error
      }
    } else {
      toast.error("Please provide valid project information.");
      setIsLoading(false); // Stop loading if validation fails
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
              Projects
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Add your professional and personal projects
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {projects.map((project, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl p-4 sm:p-6 mb-6 bg-gray-50 shadow-sm"
              >
                {/* Header with Delete Button */}
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Project #{index + 1}
                  </h3>
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(index)}
                      className={`text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors duration-200 ${
                        isLoading ? "cursor-not-allowed opacity-50" : ""
                      }`}
                      title="Delete project"
                      disabled={isLoading} // Disable during loading
                    >
                      <RiDeleteBin6Line className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="space-y-4 sm:space-y-6">
                  {/* Project Name - Full Width */}
                  <div className="space-y-2">
                    <label className="block text-gray-700 text-sm font-semibold">
                      Project Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="project_name"
                      placeholder="e.g., E-commerce Website, Mobile App"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                      value={project.project_name}
                      onChange={(e) => handleChange(index, e)}
                      required
                      disabled={isLoading} // Disable during loading
                    />
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="start_date"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={project.start_date}
                        onChange={(e) => handleChange(index, e)}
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
                        name="end_date"
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base ${
                          project.isCurrent ? "bg-gray-100 cursor-not-allowed" : ""
                        } ${isLoading ? "cursor-not-allowed opacity-50" : ""}`}
                        value={project.end_date}
                        onChange={(e) => handleChange(index, e)}
                        disabled={project.isCurrent || isLoading} // Disable during loading or if current project
                      />
                    </div>
                  </div>

                  {/* Currently Working Checkbox */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="isCurrent"
                      id={`isCurrent-${index}`}
                      checked={project.isCurrent}
                      onChange={(e) => handleChange(index, e)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      disabled={isLoading} // Disable during loading
                    />
                    <label 
                      htmlFor={`isCurrent-${index}`}
                      className={`text-sm font-medium text-gray-700 ${isLoading ? "opacity-50" : ""}`}
                    >
                      I am currently working on this project
                    </label>
                  </div>

                  {/* Description - Full Width at Bottom */}
                  <div className="space-y-2">
                    <label className="block text-gray-700 text-sm font-semibold">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      placeholder="Describe the project, your role, technologies used, key features, and accomplishments..."
                      rows="4"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base resize-vertical"
                      value={project.description}
                      onChange={(e) => handleChange(index, e)}
                      required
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
                onClick={handleAddProject}
                className={`w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                  isLoading 
                    ? "bg-gray-400 cursor-not-allowed hover:scale-100" 
                    : "hover:bg-blue-700"
                }`}
                disabled={isLoading} // Disable during loading
              >
                + Add Another Project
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
              onClick={() => navigate("/profile")}
              className={`text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base transition-colors duration-200 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={isLoading} // Disable during loading
            >
              Skip to Profile →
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

export default ProjectsPage;