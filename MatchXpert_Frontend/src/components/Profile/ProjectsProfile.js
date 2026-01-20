import React, { useState } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useAPI } from "../../contextAPI";
import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";
import {
  FiEdit,
  FiSave,
  FiX,
  FiPlus,
  FiRefreshCw,
  FiCode,
  FiCalendar,
  FiLink,
  FiTool,
  FiBookOpen,
  FiAward,
  FiLayers,
  FiCheck,
  FiExternalLink,
  FiBriefcase,
  FiTrash2,
  FiGlobe
} from "react-icons/fi";

const Projects = ({ profileData }) => {
  const [formData, setFormData] = useState(profileData.projects || []);
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOngoing, setIsOngoing] = useState(
    profileData.projects?.map(project => !project.end_date) || []
  );
  const { createOrUpdateProjects, DeleteProject } = useAPI();

  // Common project roles
  const projectRoles = [
    "Full Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "Team Lead",
    "Project Manager",
    "UI/UX Designer",
    "Mobile Developer",
    "DevOps Engineer",
    "Data Scientist",
    "Machine Learning Engineer",
    "Software Engineer",
    "Technical Lead",
    "Individual Contributor",
    "Other (Custom)",
  ];

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedProjects = [...formData];

    // Handle role dropdown
    if (name === "role") {
      if (value === "Other (Custom)") {
        updatedProjects[index][name] = "";
        updatedProjects[index].showCustomRole = true;
      } else {
        updatedProjects[index][name] = value;
        updatedProjects[index].showCustomRole = false;
      }
    } else {
      updatedProjects[index][name] = value;
    }

    setFormData(updatedProjects);
  };

  const handleOngoingChange = (index, checked) => {
    const updatedOngoing = [...isOngoing];
    updatedOngoing[index] = checked;
    setIsOngoing(updatedOngoing);

    const updatedProjects = [...formData];
    if (checked) {
      updatedProjects[index].end_date = "";
    }
    setFormData(updatedProjects);
  };

  const handleAddProject = () => {
    setFormData([
      ...formData,
      {
        project_name: "",
        role: "",
        start_date: "",
        end_date: "",
        description: "",
        technologies: "",
        project_url: "",
        showCustomRole: false,
      },
    ]);
    setIsOngoing([...isOngoing, false]);
  };

  const handleDeleteProject = (index, projectId) => {
    showConfirmToast(
      "Are you sure you want to delete this project?",
      async () => {
        const deletedEntry = formData[index];
        const updatedProjects = formData.filter((_, i) => i !== index);
        const updatedOngoing = isOngoing.filter((_, i) => i !== index);

        // Optimistically update UI
        setFormData(updatedProjects);
        setIsOngoing(updatedOngoing);

        // Delete from backend if project already exists in DB
        if (projectId) {
          try {
            const response = await DeleteProject(projectId);
            if (response.status === "success" || response) {
              showSuccessToast("Project deleted successfully!");
            } else {
              throw new Error("Deletion failed");
            }
          } catch (error) {
            console.error("Error deleting project:", error);
            showErrorToast(
              error?.response?.data?.error || "An error occurred while deleting the project."
            );

            // Rollback UI if deletion fails
            setFormData([
              ...updatedProjects.slice(0, index),
              deletedEntry,
              ...updatedProjects.slice(index),
            ]);
            setIsOngoing([
              ...updatedOngoing.slice(0, index),
              !deletedEntry.end_date,
              ...updatedOngoing.slice(index),
            ]);
          }
        } else {
          showSuccessToast("Project entry removed.");
        }
      }
    );
  };

  const validateForm = () => {
    for (let i = 0; i < formData.length; i++) {
      const project = formData[i];

      // Check required fields
      if (!project.project_name || !project.project_name.trim()) {
        showErrorToast(`Project name is required for project ${i + 1}`);
        return false;
      }

      if (project.project_name.trim().length < 3) {
        showErrorToast(`Project name must be at least 3 characters for project ${i + 1}`);
        return false;
      }

      if (!project.role || !project.role.trim()) {
        showErrorToast(`Your role is required for project ${i + 1}`);
        return false;
      }

      if (!project.description || !project.description.trim()) {
        showErrorToast(`Description is required for project ${i + 1}`);
        return false;
      }

      if (project.description.trim().length < 50) {
        showErrorToast(
          `Description should be at least 50 characters for project ${i + 1}. Current: ${project.description.trim().length}`
        );
        return false;
      }

      if (!project.start_date) {
        showErrorToast(`Start date is required for project ${i + 1}`);
        return false;
      }

      // Validate dates
      const startDate = new Date(project.start_date);
      const currentDate = new Date();

      if (startDate > currentDate) {
        showErrorToast(`Start date cannot be in the future for project ${i + 1}`);
        return false;
      }

      // Only validate end date if not ongoing
      if (!isOngoing[i] && project.end_date) {
        const endDate = new Date(project.end_date);

        if (endDate < startDate) {
          showErrorToast(`End date must be after start date for project ${i + 1}`);
          return false;
        }

        if (endDate > currentDate) {
          showErrorToast(`End date cannot be in the future for project ${i + 1}`);
          return false;
        }
      }

      // Check if ongoing but end date is provided
      if (isOngoing[i] && project.end_date) {
        showErrorToast(
          `Please uncheck "Currently working on this" if you want to add an end date for project ${i + 1}`
        );
        return false;
      }

      // Validate URL if provided
      if (project.project_url && project.project_url.trim()) {
        const urlPattern = /^(https?:\/\/)?([\w\-]+(\.[\w\-]+)+)([\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?$/;
        if (!urlPattern.test(project.project_url.trim())) {
          showErrorToast(`Please enter a valid URL for project ${i + 1}`);
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    showConfirmToast(
      "Are you sure you want to save all changes?",
      async () => {
        setIsSubmitting(true);

        try {
          // Clean up data before sending
          const cleanedData = formData.map((project) => {
            const { showCustomRole, ...rest } = project;
            return rest;
          });

          // Remove the { projects: cleanedData } wrapper - send the array directly
          const response = await createOrUpdateProjects(cleanedData);
          
          if (response.status === 200 || response.status === "success" || response) {
            showSuccessToast("Projects updated successfully!");
            setEditingState(false);
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showErrorToast("Failed to update projects.");
          }
        } catch (error) {
          console.error("Error updating projects:", error);
          showErrorToast(
            error?.response?.data?.message ||
              "An error occurred while updating projects."
          );
        } finally {
          setIsSubmitting(false);
        }
      }
    );
  };

  const handleCancel = () => {
    showConfirmToast(
      "Are you sure you want to cancel? All unsaved changes will be lost.",
      () => {
        setFormData(profileData.projects || []);
        setIsOngoing(
          profileData.projects?.map((project) => !project.end_date) || []
        );
        setEditingState(false);
        showSuccessToast("Changes discarded");
      }
    );
  };

  return (
    <div className="space-y-6 h-full">
      {/* Custom CSS to hide scrollbars */}
      <style jsx>{`
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        
        /* Mobile optimizations */
        @media (max-width: 640px) {
          button, 
          input, 
          select, 
          textarea {
            min-height: 44px;
          }
          
          .space-y-2 > * + * {
            margin-top: 0.5rem;
          }
          
          .space-y-4 > * + * {
            margin-top: 1rem;
          }
          
          .space-y-6 > * + * {
            margin-top: 1.5rem;
          }
          
          /* Date input styling for mobile */
          input[type="date"] {
            font-size: 14px;
          }
          
          /* Improve textarea scrolling on mobile */
          textarea {
            -webkit-overflow-scrolling: touch;
          }
        }
      `}</style>

      {/* Header Actions - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="mb-3 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-white">Projects</h3>
          <p className="text-sm sm:text-base text-gray-300">Showcase your professional and personal projects</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editingState ? (
            <button
              onClick={() => setEditingState(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base min-w-[120px]"
            >
              {formData.length > 0 ? (
                <>
                  <FiEdit size={16} />
                  <span className="hidden xs:inline">Edit Projects</span>
                </>
              ) : (
                <>
                  <FiPlus size={16} />
                  <span>Add Projects</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleCancel}
              disabled={isSubmitting}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gray-700 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm sm:text-base min-w-[100px]"
            >
              <FiX size={16} />
              <span>Cancel</span>
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-purple-900/50 text-white border border-purple-500 px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:bg-purple-800/50 transition-colors text-sm sm:text-base min-w-[100px]"
          >
            <FiRefreshCw size={16} />
            <span className="hidden xs:inline">Refresh</span>
            <span className="xs:hidden">Reload</span>
          </button>
        </div>
      </div>

      {editingState ? (
        <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-1 hide-scrollbar">
          {formData.map((project, index) => (
            <div
              key={index}
              className="bg-purple-900/20 border border-purple-500 rounded-xl p-4 sm:p-6 space-y-4"
            >
              {/* Card Header - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-700/50 rounded-lg">
                    <FiCode className="text-purple-300" size={20} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Project #{index + 1}
                  </h3>
                </div>
                <button
                  onClick={() => handleDeleteProject(index, project.id)}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-900/20 px-3 py-2 rounded-lg w-full sm:w-auto"
                >
                  <FiTrash2 size={16} />
                  <span>Delete Project</span>
                </button>
              </div>

              {/* Project Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Project Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiCode className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="project_name"
                    value={project.project_name}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="E-Commerce Platform, Mobile Banking App"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Role */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Your Role <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="text-purple-400" size={18} />
                  </div>
                  <select
                    name="role"
                    value={project.showCustomRole ? "Other (Custom)" : project.role}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm sm:text-base"
                    required
                    disabled={isSubmitting}
                  >
                    <option value="" className="bg-purple-900">Select your role</option>
                    {projectRoles.map((role, idx) => (
                      <option key={idx} value={role} className="bg-purple-900">
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Role */}
              {project.showCustomRole && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Custom Role <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiBriefcase className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="text"
                      name="role"
                      value={project.role}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                      placeholder="Enter your role"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              )}

              {/* Dates - Stack on mobile */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Start Date <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="date"
                      name="start_date"
                      value={project.start_date ? project.start_date.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      max={new Date().toISOString().split("T")[0]}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    End Date
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="date"
                      name="end_date"
                      value={project.end_date ? project.end_date.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      min={project.start_date ? project.start_date.split("T")[0] : ""}
                      max={new Date().toISOString().split("T")[0]}
                      disabled={isOngoing[index] || isSubmitting}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm disabled:bg-purple-900/20 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Currently Working Checkbox */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id={`ongoing-${index}`}
                  checked={isOngoing[index] || false}
                  onChange={(e) => handleOngoingChange(index, e.target.checked)}
                  disabled={isSubmitting}
                  className="w-5 h-5 text-purple-600 bg-purple-900/30 border-purple-500 rounded focus:ring-purple-500 focus:ring-2 disabled:bg-purple-900/20 disabled:cursor-not-allowed"
                />
                <label
                  htmlFor={`ongoing-${index}`}
                  className="text-sm text-gray-300"
                >
                  Currently working on this project
                </label>
              </div>

              {/* Technologies Used */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Technologies Used{" "}
                  <span className="text-gray-400 text-xs sm:text-sm">(Comma-separated)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiTool className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="technologies"
                    value={project.technologies || ""}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="React, Node.js, MongoDB, AWS, Docker"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Project URL */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Project URL{" "}
                  <span className="text-gray-400 text-xs sm:text-sm">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLink className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="url"
                    name="project_url"
                    value={project.project_url || ""}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="https://github.com/username/project"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Project Description <span className="text-red-400">*</span>
                  <span className="text-gray-400 text-xs sm:text-sm ml-2">
                    (Min. 50 characters)
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                    <FiBookOpen className="text-purple-400" size={18} />
                  </div>
                  <textarea
                    name="description"
                    value={project.description}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 resize-y text-sm sm:text-base"
                    placeholder="Describe the project objectives, your contributions, and key achievements."
                    rows="5"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm text-gray-400">
                    {project.description?.length || 0} / 50 characters minimum
                  </div>
                  <div className="text-xs sm:text-sm text-purple-300 bg-gradient-to-r from-purple-900/30 to-blue-900/30 p-2 rounded-lg border border-purple-500">
                    <strong className="text-white">Tip:</strong> Focus on impact and results
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Action Buttons - Stack on mobile */}
          <div className="space-y-4 pt-6 border-t border-purple-700">
            <button
              onClick={handleAddProject}
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors text-sm ${
                isSubmitting 
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-green-700/50 to-green-900/50 text-white border border-green-500 hover:from-green-600/50 hover:to-green-800/50"
              }`}
            >
              <FiPlus size={18} />
              Add Another Project
            </button>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || formData.length === 0}
                className={`w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm ${
                  isSubmitting || formData.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave size={18} />
                    Save All Changes
                  </>
                )}
              </button>
              <button
                onClick={handleCancel}
                disabled={isSubmitting}
                className={`w-full flex items-center justify-center gap-2 bg-gray-700 text-white py-3 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm ${
                  isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <FiX size={18} />
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {formData.length > 0 ? (
            <>
              {/* Project Cards - Mobile Optimized */}
              <div className="space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto pr-1 hide-scrollbar">
                {formData.map((project, index) => (
                  <div
                    key={index}
                    className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
                  >
                    {/* Mobile Optimized Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                          <FiCode className="text-purple-300" size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-lg sm:text-xl font-semibold text-white truncate">
                            {project.project_name}
                          </h4>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center gap-2 text-purple-300">
                              <FiBriefcase size={14} />
                              <span className="text-sm font-medium truncate max-w-[150px] sm:max-w-none">
                                {project.role}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 self-start">
                        <div className="bg-purple-800/50 px-3 py-1 rounded-lg">
                          <span className="text-xs sm:text-sm text-purple-300">
                            {project.start_date
                              ? new Date(project.start_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  year: "numeric",
                                })
                              : "N/A"}{" "}
                            -{" "}
                            {project.end_date
                              ? new Date(project.end_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  year: "numeric",
                                })
                              : "Present"}
                          </span>
                        </div>
                        {isOngoing[index] && (
                          <span className="bg-gradient-to-r from-green-700/30 to-green-900/30 text-green-300 border border-green-500 text-xs px-3 py-1 rounded-full whitespace-nowrap">
                            Ongoing
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Technologies - Wrap properly on mobile */}
                    {project.technologies && (
                      <div className="flex flex-wrap gap-2 mt-4 mb-4">
                        {project.technologies.split(",").slice(0, 5).map((tech, idx) => (
                          <span
                            key={idx}
                            className="inline-block px-3 py-1 text-xs sm:text-sm bg-gradient-to-r from-blue-900/30 to-purple-900/30 text-blue-300 border border-blue-500 rounded-lg truncate max-w-[120px]"
                            title={tech.trim()}
                          >
                            {tech.trim()}
                          </span>
                        ))}
                        {project.technologies.split(",").length > 5 && (
                          <span className="inline-block px-3 py-1 text-xs sm:text-sm bg-gradient-to-r from-purple-900/30 to-indigo-900/30 text-purple-300 border border-purple-500 rounded-lg">
                            +{project.technologies.split(",").length - 5} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    <div className="mt-4">
                      <p className="text-gray-300 whitespace-pre-wrap leading-relaxed text-sm sm:text-base line-clamp-3">
                        {project.description}
                      </p>
                    </div>

                    {/* Project URL */}
                    {project.project_url && (
                      <div className="mt-4 pt-4 border-t border-purple-700">
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 text-purple-300 hover:text-purple-200 hover:underline transition-colors text-sm sm:text-base w-full sm:w-auto bg-purple-900/30 hover:bg-purple-900/50 px-3 py-2 rounded-lg"
                        >
                          <FiExternalLink size={16} />
                          <span>View Project</span>
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Add More Button in View Mode */}
              <div className="pt-4 border-t border-purple-700">
                <button
                  onClick={() => setEditingState(true)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B]/50 to-[#2A0202]/50 text-white border border-purple-500 px-4 py-3 rounded-lg font-medium hover:from-[#8682AD]/50 hover:to-[#0F0A3D]/50 transition-colors text-sm sm:text-base"
                >
                  <FiPlus size={18} />
                  Add More Projects
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-xl p-6 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCode className="text-purple-300" size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                No Projects Added Yet
              </h3>
              <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm sm:text-base">
                Showcase your work by adding projects that demonstrate your skills, experience, and achievements.
              </p>
              <button
                onClick={() => setEditingState(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-6 py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={18} />
                Add Projects
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Projects;