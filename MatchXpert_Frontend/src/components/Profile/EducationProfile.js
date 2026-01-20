import React, { useState } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useAPI } from "../../contextAPI";
import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";
import { 
  FiBook,
  FiMapPin,
  FiCalendar,
  FiAward,
  FiEdit,
  FiSave,
  FiX,
  FiPlus,
  FiRefreshCw,
  FiCheck,
  FiTrash2,
} from "react-icons/fi";
import { FaGraduationCap } from "react-icons/fa";

const Education = ({ profileData }) => {
  const [formData, setFormData] = useState(profileData.education || []);
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createOrUpdateEducation, DeleteEducation } = useAPI();

  // Common fields of study
  const fieldsOfStudy = [
    "Computer Science",
    "Information Technology",
    "Software Engineering",
    "Data Science",
    "Business Administration",
    "Marketing",
    "Finance",
    "Accounting",
    "Economics",
    "Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Medicine",
    "Nursing",
    "Psychology",
    "Education",
    "Law",
    "Arts",
    "Design",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Other (Custom)",
  ];

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedEducation = [...formData];
    
    // Handle field of study dropdown
    if (name === "fieldOfStudy") {
      if (value === "Other (Custom)") {
        updatedEducation[index][name] = "";
        updatedEducation[index].showCustomField = true;
      } else {
        updatedEducation[index][name] = value;
        updatedEducation[index].showCustomField = false;
      }
    } else {
      updatedEducation[index][name] = value;
    }
    
    setFormData(updatedEducation);
  };

  const handleAddEducation = () => {
    setFormData([
      ...formData,
      {
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        gradeType: "percentage",
        grade: "",
        showCustomField: false,
      },
    ]);
  };

  const handleDeleteEducation = (index, educationId) => {
    showConfirmToast(
      "Are you sure you want to delete this education entry?",
      async () => {
        setIsSubmitting(true);

        try {
          if (educationId) {
            await DeleteEducation(educationId);
            showSuccessToast("Education deleted successfully!");
          } else {
            showSuccessToast("Education entry removed.");
          }

          setFormData(prev => prev.filter((_, i) => i !== index));
        } catch (error) {
          console.error("Error deleting education:", error);
          showErrorToast(
            error?.message || "Failed to delete education. Please try again."
          );
        } finally {
          setIsSubmitting(false);
        }
      }
    );
  };

  const validateForm = () => {
    if (formData.length === 0) {
      showErrorToast("Please add at least one education entry.");
      return false;
    }

    for (let i = 0; i < formData.length; i++) {
      const edu = formData[i];

      // Check required fields
      if (!edu.institution || !edu.institution.trim()) {
        showErrorToast(`Institution is required for education entry ${i + 1}`);
        return false;
      }

      if (!edu.degree || !edu.degree.trim()) {
        showErrorToast(`Degree is required for education entry ${i + 1}`);
        return false;
      }

      if (!edu.fieldOfStudy || !edu.fieldOfStudy.trim()) {
        showErrorToast(`Field of Study is required for education entry ${i + 1}`);
        return false;
      }

      if (!edu.startDate) {
        showErrorToast(`Start date is required for education entry ${i + 1}`);
        return false;
      }

      // Validate dates
      const startDate = new Date(edu.startDate);
      const currentDate = new Date();

      if (startDate > currentDate) {
        showErrorToast(`Start date cannot be in the future for education entry ${i + 1}`);
        return false;
      }

      if (edu.endDate) {
        const endDate = new Date(edu.endDate);

        if (endDate < startDate) {
          showErrorToast(`End date must be after start date for education entry ${i + 1}`);
          return false;
        }

        if (endDate > currentDate) {
          showErrorToast(`End date cannot be in the future for education entry ${i + 1}`);
          return false;
        }
      }

      // Validate grade if provided
      if (edu.grade) {
        if (edu.gradeType === "cgpa") {
          const cgpa = parseFloat(edu.grade);
          if (isNaN(cgpa) || cgpa < 0 || cgpa > 4.0) {
            showErrorToast(`CGPA must be between 0 and 4.0 for education entry ${i + 1}`);
            return false;
          }
        } else if (edu.gradeType === "percentage") {
          const percentage = parseFloat(edu.grade);
          if (isNaN(percentage) || percentage < 0 || percentage > 100) {
            showErrorToast(`Percentage must be between 0 and 100 for education entry ${i + 1}`);
            return false;
          }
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
          // Clean up data before sending - remove showCustomField property
          const cleanedData = formData.map(edu => {
            const { showCustomField, ...rest } = edu;
            return rest;
          });

          const response = await createOrUpdateEducation(cleanedData);
          
          if (response.status === 200 || response.status === "success" || response) {
            showSuccessToast("Education information updated successfully!");
            setEditingState(false);
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showErrorToast("Failed to update education information.");
          }
        } catch (error) {
          console.error("Error updating education:", error);
          showErrorToast(error?.message || "An error occurred while updating education.");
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
        setFormData(profileData.education || []);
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
          <h3 className="text-xl sm:text-2xl font-bold text-white">Education</h3>
          <p className="text-sm sm:text-base text-gray-300">Manage your academic qualifications</p>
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
                  <span>Add Education</span>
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
          {formData.map((edu, index) => (
            <div
              key={index}
              className="bg-purple-900/20 border border-purple-500 rounded-xl p-4 sm:p-6 space-y-4"
            >
              {/* Card Header - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-700/50 rounded-lg">
                    <FaGraduationCap className="text-purple-300" size={20} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Education #{index + 1}
                  </h3>
                </div>
                <button
                  onClick={() => handleDeleteEducation(index, edu.id)}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-900/20 px-3 py-2 rounded-lg w-full sm:w-auto"
                >
                  <FiTrash2 size={16} />
                  <span>Delete Entry</span>
                </button>
              </div>

              {/* Institution */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Institution <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBook className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="institution"
                    value={edu.institution}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                    placeholder="University/School name"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Degree */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Degree <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaGraduationCap className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="degree"
                    value={edu.degree}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                    placeholder="e.g., BSc, MSc, PhD"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Field of Study */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Field of Study <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBook className="text-purple-400" size={18} />
                  </div>
                  <select
                    name="fieldOfStudy"
                    value={edu.showCustomField ? "Other (Custom)" : edu.fieldOfStudy}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm"
                    required
                    disabled={isSubmitting}
                  >
                    <option value="" className="bg-purple-900">Select field of study</option>
                    {fieldsOfStudy.map((field, idx) => (
                      <option key={idx} value={field} className="bg-purple-900">
                        {field}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Field of Study */}
              {edu.showCustomField && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Custom Field of Study <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiBook className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="text"
                      name="fieldOfStudy"
                      value={edu.fieldOfStudy}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                      placeholder="Enter your field of study"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              )}

              {/* Grade Type and Grade - Stack on mobile */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Grade Type
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiAward className="text-purple-400" size={18} />
                    </div>
                    <select
                      name="gradeType"
                      value={edu.gradeType || "percentage"}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm"
                      disabled={isSubmitting}
                    >
                      <option value="percentage" className="bg-purple-900">Percentage</option>
                      <option value="cgpa" className="bg-purple-900">CGPA</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Grade {edu.gradeType === "cgpa" ? "(0-4.0)" : "(0-100%)"}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiAward className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="number"
                      name="grade"
                      value={edu.grade || ""}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm"
                      placeholder={edu.gradeType === "cgpa" ? "e.g., 3.5" : "e.g., 85"}
                      min="0"
                      max={edu.gradeType === "cgpa" ? "4.0" : "100"}
                      step={edu.gradeType === "cgpa" ? "0.01" : "0.1"}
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
                      value={edu.startDate ? edu.startDate.split("T")[0] : ""}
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
                    End Date <span className="text-gray-400 text-xs">(Leave empty if ongoing)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="text-purple-400" size={18} />
                    </div>
                    <input
                      type="date"
                      name="endDate"
                      value={edu.endDate ? edu.endDate.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      min={edu.startDate ? edu.startDate.split("T")[0] : ""}
                      max={new Date().toISOString().split("T")[0]}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Action Buttons - Stack on mobile */}
          <div className="space-y-4 pt-6 border-t border-purple-700">
            <button
              onClick={handleAddEducation}
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors text-sm ${
                isSubmitting 
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-green-700/50 to-green-900/50 text-white border border-green-500 hover:from-green-600/50 hover:to-green-800/50"
              }`}
            >
              <FiPlus size={18} />
              Add Another Education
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
              {/* Education Cards - Mobile Optimized */}
              <div className="space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto pr-1 hide-scrollbar">
                {formData.map((edu, index) => (
                  <div
                    key={index}
                    className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
                  >
                    {/* Mobile Optimized Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                          <FaGraduationCap className="text-purple-300" size={20} />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg sm:text-xl font-semibold text-white">
                            {edu.degree}
                            {edu.fieldOfStudy && (
                              <span className="text-purple-300 ml-1 sm:ml-2 block sm:inline text-sm sm:text-base">
                                in {edu.fieldOfStudy}
                              </span>
                            )}
                          </h4>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center gap-2 text-purple-300">
                              <FiBook size={14} />
                              <span className="text-sm font-medium truncate max-w-[180px] sm:max-w-none">
                                {edu.institution}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-purple-800/50 px-3 py-1 rounded-lg self-start sm:self-center">
                        <span className="text-xs sm:text-sm text-purple-300">
                          {edu.startDate
                            ? new Date(edu.startDate).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}{" "}
                          -{" "}
                          {edu.endDate
                            ? new Date(edu.endDate).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "Present"}
                        </span>
                      </div>
                    </div>
                    
                    {/* Grade and Status - Stack on mobile */}
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
                      {edu.grade && (
                        <div className="bg-purple-800/50 px-4 py-2 rounded-lg w-full sm:w-auto">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <FiAward className="text-purple-300" size={16} />
                            <span className="text-white font-medium text-sm sm:text-base">
                              {edu.gradeType === "cgpa" 
                                ? `CGPA: ${edu.grade}/4.0` 
                                : `${edu.grade}%`}
                            </span>
                          </div>
                        </div>
                      )}
                      {!edu.endDate && (
                        <div className="bg-green-900/30 text-green-300 border border-green-500 px-3 py-1 rounded-lg text-sm text-center sm:text-left w-full sm:w-auto">
                          Currently Studying
                        </div>
                      )}
                    </div>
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
                  Add More Education
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-xl p-6 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaGraduationCap className="text-purple-300" size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                No Education Added Yet
              </h3>
              <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm sm:text-base">
                Add your academic qualifications to showcase your educational background and enhance your CV.
              </p>
              <button
                onClick={() => setEditingState(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-6 py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={18} />
                Add Education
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
          
          /* Custom scroll for mobile */
          .hide-scrollbar {
            -webkit-overflow-scrolling: touch;
          }
        }
      `}</style>
    </div>
  );
};

export default Education;