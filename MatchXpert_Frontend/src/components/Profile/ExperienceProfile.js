import React, { useState } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useAPI } from "../../contextAPI";
import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";
import { 
  FiBriefcase, 
  FiMapPin, 
  FiCalendar,
  FiEdit,
  FiSave,
  FiX,
  FiPlus,
  FiRefreshCw,
  FiCheck,
  FiFileText,
  FiTrash2
} from "react-icons/fi";

const Experience = ({ profileData }) => {
  const [formData, setFormData] = useState(profileData.experience || []);
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(
    profileData.experience?.map(exp => !exp.endDate) || []
  );
  const { createOrUpdateExperience, DeleteExperience } = useAPI();

  // Common job titles by category
  const jobTitles = [
    "Software Engineer",
    "Senior Software Engineer",
    "Full Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "Mobile App Developer",
    "DevOps Engineer",
    "Data Scientist",
    "Data Analyst",
    "Machine Learning Engineer",
    "UI/UX Designer",
    "Product Manager",
    "Project Manager",
    "IT Support Specialist",
    "System Administrator",
    "Database Administrator",
    "Cloud Architect",
    "Cybersecurity Analyst",
    "Business Analyst",
    "Marketing Manager",
    "Sales Manager",
    "Account Manager",
    "Operations Manager",
    "Human Resources Manager",
    "Financial Analyst",
    "Consultant",
    "Graphic Designer",
    "Content Writer",
    "Digital Marketing Specialist",
    "Customer Success Manager",
    "Research Scientist",
    "Teacher",
    "Intern",
    "Other (Custom)",
  ];

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedExperience = [...formData];

    // Handle job title dropdown
    if (name === "jobTitle") {
      if (value === "Other (Custom)") {
        updatedExperience[index][name] = "";
        updatedExperience[index].showCustomJobTitle = true;
      } else {
        updatedExperience[index][name] = value;
        updatedExperience[index].showCustomJobTitle = false;
      }
    } else {
      updatedExperience[index][name] = value;
    }

    setFormData(updatedExperience);
  };

  const handleCurrentlyWorkingChange = (index, checked) => {
    const updatedWorking = [...isCurrentlyWorking];
    updatedWorking[index] = checked;
    setIsCurrentlyWorking(updatedWorking);

    const updatedExperience = [...formData];
    if (checked) {
      updatedExperience[index].endDate = "";
    }
    setFormData(updatedExperience);
  };

  const handleAddExperience = () => {
    setFormData([
      ...formData,
      {
        jobTitle: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
        showCustomJobTitle: false,
      },
    ]);
    setIsCurrentlyWorking([...isCurrentlyWorking, false]);
  };

  const handleDeleteExperience = (index, experienceId) => {
    showConfirmToast(
      "Are you sure you want to delete this experience entry?",
      async () => {
        const deletedEntry = formData[index];
        const updatedExperience = formData.filter((_, i) => i !== index);
        const updatedWorking = isCurrentlyWorking.filter((_, i) => i !== index);

        setFormData(updatedExperience);
        setIsCurrentlyWorking(updatedWorking);

        if (experienceId) {
          try {
            const response = await DeleteExperience(experienceId);
            if (response.status === "success" || response) {
              showSuccessToast("Experience deleted successfully!");
            } else {
              showErrorToast("Failed to delete experience.");
              // Restore entry if deletion failed
              setFormData([
                ...updatedExperience.slice(0, index),
                deletedEntry,
                ...updatedExperience.slice(index),
              ]);
              setIsCurrentlyWorking([
                ...updatedWorking.slice(0, index),
                !deletedEntry.endDate,
                ...updatedWorking.slice(index),
              ]);
            }
          } catch (error) {
            console.error("Error deleting experience:", error);
            showErrorToast("An error occurred while deleting the experience.");
            // Restore entry if deletion failed
            setFormData([
              ...updatedExperience.slice(0, index),
              deletedEntry,
              ...updatedExperience.slice(index),
            ]);
            setIsCurrentlyWorking([
              ...updatedWorking.slice(0, index),
              !deletedEntry.endDate,
              ...updatedWorking.slice(index),
            ]);
          }
        } else {
          showSuccessToast("Experience entry removed.");
        }
      }
    );
  };

  const validateForm = () => {
    for (let i = 0; i < formData.length; i++) {
      const exp = formData[i];

      // Check required fields
      if (!exp.jobTitle || !exp.jobTitle.trim()) {
        showErrorToast(`Job title is required for experience entry ${i + 1}`);
        return false;
      }

      if (!exp.company || !exp.company.trim()) {
        showErrorToast(`Company name is required for experience entry ${i + 1}`);
        return false;
      }

      if (!exp.location || !exp.location.trim()) {
        showErrorToast(`Location is required for experience entry ${i + 1}`);
        return false;
      }

      if (!exp.startDate) {
        showErrorToast(`Start date is required for experience entry ${i + 1}`);
        return false;
      }

      // Validate description
      if (!exp.description || !exp.description.trim()) {
        showErrorToast(`Description is required for experience entry ${i + 1}`);
        return false;
      }

      if (exp.description.trim().length < 50) {
        showErrorToast(
          `Description should be at least 50 characters for experience entry ${i + 1}. Current: ${exp.description.trim().length}`
        );
        return false;
      }

      // Validate dates
      const startDate = new Date(exp.startDate);
      const currentDate = new Date();

      if (startDate > currentDate) {
        showErrorToast(
          `Start date cannot be in the future for experience entry ${i + 1}`
        );
        return false;
      }

      // Only validate end date if not currently working
      if (!isCurrentlyWorking[i] && exp.endDate) {
        const endDate = new Date(exp.endDate);

        if (endDate < startDate) {
          showErrorToast(
            `End date must be after start date for experience entry ${i + 1}`
          );
          return false;
        }

        if (endDate > currentDate) {
          showErrorToast(
            `End date cannot be in the future for experience entry ${i + 1}`
          );
          return false;
        }
      }

      // Check if currently working but end date is provided
      if (isCurrentlyWorking[i] && exp.endDate) {
        showErrorToast(
          `Please uncheck "Currently working here" if you want to add an end date for entry ${i + 1}`
        );
        return false;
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
          const cleanedData = formData.map((exp) => {
            const { showCustomJobTitle, ...rest } = exp;
            return rest;
          });

          const experienceData = Array.isArray(cleanedData)
            ? cleanedData
            : [cleanedData];

          const response = await createOrUpdateExperience(experienceData);
          
          if (
            response.status === 200 ||
            response.status === "success" ||
            response
          ) {
            showSuccessToast("Experience information updated successfully!");
            setEditingState(false);
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showErrorToast("Failed to update experience information.");
          }
        } catch (error) {
          console.error("Error updating experience:", error);
          showErrorToast(
            error?.response?.data?.message ||
              "An error occurred while updating experience."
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
        setFormData(profileData.experience || []);
        setIsCurrentlyWorking(
          profileData.experience?.map((exp) => !exp.endDate) || []
        );
        setEditingState(false);
        showSuccessToast("Changes discarded");
      }
    );
  };

  return (
    <div className="space-y-6 h-full">
      {/* Header Actions - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="mb-3 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-white">Work Experience</h3>
          <p className="text-sm sm:text-base text-gray-300">Manage your professional work history</p>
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
                  <span className="hidden sm:inline">Edit</span>
                </>
              ) : (
                <>
                  <FiPlus size={16} />
                  <span>Add Experience</span>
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
            <span className="hidden sm:inline">Refresh</span>
            <span className="sm:hidden">Reload</span>
          </button>
        </div>
      </div>

      {editingState ? (
        <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-1 hide-scrollbar">
          {formData.map((exp, index) => (
            <div
              key={index}
              className="bg-purple-900/20 border border-purple-500 rounded-xl p-4 sm:p-6 space-y-4"
            >
              {/* Card Header - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-700/50 rounded-lg">
                    <FiBriefcase className="text-purple-300" size={20} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Experience #{index + 1}
                  </h3>
                </div>
                <button
                  onClick={() => handleDeleteExperience(index, exp.id)}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-900/20 px-3 py-2 rounded-lg w-full sm:w-auto"
                >
                  <FiTrash2 size={16} />
                  <span>Delete Entry</span>
                </button>
              </div>

              {/* Job Title Dropdown */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Job Title <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="text-purple-400" size={18} />
                  </div>
                  <select
                    name="jobTitle"
                    value={
                      exp.showCustomJobTitle ? "Other (Custom)" : exp.jobTitle
                    }
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm"
                    required
                    disabled={isSubmitting}
                  >
                    <option value="" className="bg-purple-900">Select job title</option>
                    {jobTitles.map((title, idx) => (
                      <option key={idx} value={title} className="bg-purple-900">
                        {title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Job Title Input */}
              {exp.showCustomJobTitle && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Custom Job Title <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiBriefcase className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="text"
                      name="jobTitle"
                      value={exp.jobTitle}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                      placeholder="Enter your job title"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              )}

              {/* Company and Location - Stack on mobile */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Company <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiBriefcase className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="text"
                      name="company"
                      value={exp.company}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                      placeholder="Company name"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Location <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiMapPin className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="text"
                      name="location"
                      value={exp.location}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                      placeholder="City, Country"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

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
                      name="startDate"
                      value={exp.startDate ? exp.startDate.split("T")[0] : ""}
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
                      name="endDate"
                      value={exp.endDate ? exp.endDate.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      min={exp.startDate ? exp.startDate.split("T")[0] : ""}
                      max={new Date().toISOString().split("T")[0]}
                      disabled={isCurrentlyWorking[index] || isSubmitting}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Currently Working Checkbox */}
              <div className="flex items-center gap-3">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    id={`currently-working-${index}`}
                    checked={isCurrentlyWorking[index] || false}
                    onChange={(e) =>
                      handleCurrentlyWorkingChange(index, e.target.checked)
                    }
                    className="w-5 h-5 text-purple-600 bg-purple-900/50 border-purple-500 rounded focus:ring-purple-500 focus:ring-offset-0"
                    disabled={isSubmitting}
                  />
                  <label
                    htmlFor={`currently-working-${index}`}
                    className={`ml-3 text-sm text-gray-300 ${isSubmitting ? "opacity-50" : ""}`}
                  >
                    I currently work here
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Description <span className="text-red-400">*</span>
                  <span className="text-gray-400 text-xs ml-2">
                    (Min. 50 characters)
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <FiFileText className="text-purple-400" size={18} />
                  </div>
                  <textarea
                    name="description"
                    value={exp.description}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 resize-y text-sm"
                    placeholder="Describe your key responsibilities and achievements. Use bullet points with • for better readability."
                    rows="5"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs text-gray-400">
                    {exp.description?.length || 0} / 50 characters minimum
                  </div>
                  <div className="text-xs text-purple-300 bg-purple-900/50 px-2 py-1 rounded">
                    <strong>Tip:</strong> Use bullet points
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Action Buttons - Stack on mobile */}
          <div className="space-y-4 pt-6 pb-3 border-t border-purple-700">
            <button
              onClick={handleAddExperience}
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors text-sm ${
                isSubmitting 
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-green-700/50 to-green-900/50 text-white border border-green-500 hover:from-green-600/50 hover:to-green-800/50"
              }`}
            >
              <FiPlus size={18} />
              Add Another Experience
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
              {/* Experience Cards - Scrollbar hidden */}
              <div className="space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto pr-1 hide-scrollbar">
                {formData.map((exp, index) => (
                  <div
                    key={index}
                    className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
                  >
                    {/* Mobile Optimized Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                          <FiBriefcase className="text-purple-300" size={20} />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg sm:text-xl font-semibold text-white">
                            {exp.jobTitle}
                          </h4>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2">
                            <div className="flex items-center gap-1 text-purple-300">
                              <FiBriefcase size={14} />
                              <span className="text-sm">{exp.company}</span>
                            </div>
                            <div className="flex items-center gap-1 text-purple-300">
                              <FiMapPin size={14} />
                              <span className="text-sm">{exp.location}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-purple-800/50 px-3 py-1 rounded-lg self-start sm:self-center">
                        <span className="text-xs sm:text-sm text-purple-300">
                          {exp.startDate
                            ? new Date(exp.startDate).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}{" "}
                          -{" "}
                          {exp.endDate
                            ? new Date(exp.endDate).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "Present"}
                        </span>
                      </div>
                    </div>
                    
                    {/* Description */}
                    <div className="mt-4 p-3 sm:p-4 bg-purple-900/20 rounded-lg">
                      <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                        {exp.description}
                      </p>
                    </div>
                    
                    {/* Currently Working Badge */}
                    {isCurrentlyWorking[index] && (
                      <div className="mt-4 inline-flex items-center gap-2 bg-green-900/30 text-green-300 border border-green-500 px-3 py-1 rounded-lg text-sm">
                        <FiCheck size={14} />
                        <span>Currently Working Here</span>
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
                  Add More Experience
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-xl p-6 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiBriefcase className="text-purple-300" size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                No Experience Added Yet
              </h3>
              <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm sm:text-base">
                Add your work experience to showcase your professional background and enhance your CV.
              </p>
              <button
                onClick={() => setEditingState(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-6 py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={18} />
                Add Experience
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add custom CSS to hide scrollbars */}
      <style jsx>{`
        /* Hide scrollbar for Chrome, Safari and Opera */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        
        /* Hide scrollbar for IE, Edge and Firefox */
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        /* Ensure smooth scrolling */
        .hide-scrollbar {
          scroll-behavior: smooth;
        }
        
        /* Date input styling for mobile */
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0.6;
          filter: invert(1);
        }
        
        input[type="date"] {
          font-size: 14px;
        }
        
        /* Better touch targets on mobile */
        button, 
        input, 
        select, 
        textarea {
          min-height: 44px;
        }
        
        /* Mobile optimized form spacing */
        @media (max-width: 640px) {
          .space-y-2 > * + * {
            margin-top: 0.5rem;
          }
          
          .space-y-4 > * + * {
            margin-top: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Experience;