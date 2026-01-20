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
  FiLayers,
  FiTrendingUp,
  FiCheck,
  FiAward,
  FiTrash2
} from "react-icons/fi";

const Skills = ({ profileData }) => {
  const [formData, setFormData] = useState(profileData.skills || []);
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createOrUpdateSkills, DeleteSkill } = useAPI();

  // Skill categories with popular skills
  const skillCategories = {
    "Programming Languages": [
      "JavaScript", "Python", "Java", "C++", "C#", "Ruby", "Go", "Swift", 
      "Kotlin", "TypeScript", "PHP", "Rust", "Scala", "R"
    ],
    "Web Development": [
      "React", "Angular", "Vue.js", "Node.js", "HTML", "CSS", "Next.js",
      "Express.js", "Django", "Flask", "Spring Boot", "ASP.NET", "jQuery"
    ],
    "Mobile Development": [
      "React Native", "Flutter", "iOS Development", "Android Development",
      "Xamarin", "Swift UI", "Kotlin"
    ],
    "Database & Data": [
      "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Oracle",
      "Data Analysis", "Data Visualization", "Power BI", "Tableau"
    ],
    "Cloud & DevOps": [
      "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "CI/CD",
      "Jenkins", "Git", "GitHub", "GitLab", "Terraform", "Linux"
    ],
    "AI & Machine Learning": [
      "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch",
      "Natural Language Processing", "Computer Vision", "Data Science"
    ],
    "Design & Creative": [
      "UI/UX Design", "Figma", "Adobe XD", "Photoshop", "Illustrator",
      "Wireframing", "Prototyping", "Graphic Design"
    ],
    "Business & Management": [
      "Project Management", "Agile", "Scrum", "Leadership", "Communication",
      "Team Management", "Strategic Planning", "Business Analysis"
    ],
    "Other": []
  };

  const proficiencyLevels = ["Beginner", "Intermediate", "Advanced", "Expert"];

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedSkills = [...formData];
    updatedSkills[index][name] = value;
    setFormData(updatedSkills);
  };

  const handleAddSkill = () => {
    setFormData([
      ...formData,
      {
        skillName: "",
        category: "",
        proficiency: "Intermediate",
      },
    ]);
  };

  const handleDeleteSkill = (index, skillId) => {
    showConfirmToast(
      "Are you sure you want to delete this skill?",
      async () => {
        const deletedEntry = formData[index];
        const updatedSkills = formData.filter((_, i) => i !== index);
        setFormData(updatedSkills);

        if (skillId) {
          try {
            const response = await DeleteSkill(skillId);
            if (response.status === "success") {
              showSuccessToast("Skill deleted successfully!");
            } else {
              showErrorToast(response.error || "Failed to delete skill.");
              // Rollback
              setFormData([
                ...updatedSkills.slice(0, index),
                deletedEntry,
                ...updatedSkills.slice(index),
              ]);
            }
          } catch (error) {
            console.error("Error deleting skill:", error);
            showErrorToast(error.message || "An error occurred while deleting the skill.");
            // Rollback
            setFormData([
              ...updatedSkills.slice(0, index),
              deletedEntry,
              ...updatedSkills.slice(index),
            ]);
          }
        } else {
          showSuccessToast("Skill entry removed.");
        }
      }
    );
  };

  const validateForm = () => {
    for (let i = 0; i < formData.length; i++) {
      const skill = formData[i];

      if (!skill.skillName || !skill.skillName.trim()) {
        showErrorToast(`Skill name is required for skill ${i + 1}`);
        return false;
      }

      if (skill.skillName.trim().length < 2) {
        showErrorToast(`Skill name must be at least 2 characters for skill ${i + 1}`);
        return false;
      }

      if (!skill.category || !skill.category.trim()) {
        showErrorToast(`Category is required for skill ${i + 1}`);
        return false;
      }

      if (!skill.proficiency) {
        showErrorToast(`Proficiency level is required for skill ${i + 1}`);
        return false;
      }
    }

    // Check for duplicate skills
    const skillNames = formData.map(s => s.skillName.toLowerCase().trim());
    const duplicates = skillNames.filter((name, index) => skillNames.indexOf(name) !== index);
    
    if (duplicates.length > 0) {
      showErrorToast(`Duplicate skill found: ${duplicates[0]}. Please remove duplicates.`);
      return false;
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
          const skillsData = Array.isArray(formData) ? formData : [formData];

          const response = await createOrUpdateSkills(skillsData);
          if (response.status === 200 || response.status === "success" || response) {
            showSuccessToast("Skills updated successfully!");
            setEditingState(false);
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showErrorToast("Failed to update skills.");
          }
        } catch (error) {
          console.error("Error updating skills:", error);
          showErrorToast(
            error?.response?.data?.message || "An error occurred while updating skills."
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
        setFormData(profileData.skills || []);
        setEditingState(false);
        showSuccessToast("Changes discarded");
      }
    );
  };

  // Group skills by category for display
  const groupedSkills = formData.reduce((acc, skill) => {
    const category = skill.category || "Other";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(skill);
    return acc;
  }, {});

  const getProficiencyColor = (proficiency) => {
    switch (proficiency) {
      case "Expert":
        return "bg-gradient-to-r from-green-700/30 to-green-900/30 text-green-300 border border-green-500";
      case "Advanced":
        return "bg-gradient-to-r from-blue-700/30 to-blue-900/30 text-blue-300 border border-blue-500";
      case "Intermediate":
        return "bg-gradient-to-r from-yellow-700/30 to-yellow-900/30 text-yellow-300 border border-yellow-500";
      case "Beginner":
        return "bg-gradient-to-r from-gray-700/30 to-gray-900/30 text-gray-300 border border-gray-500";
      default:
        return "bg-gradient-to-r from-gray-700/30 to-gray-900/30 text-gray-300 border border-gray-500";
    }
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
        }
      `}</style>

      {/* Header Actions - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="mb-3 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-white">Skills</h3>
          <p className="text-sm sm:text-base text-gray-300">Manage your technical and professional skills</p>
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
                  <span className="hidden xs:inline">Edit Skills</span>
                </>
              ) : (
                <>
                  <FiPlus size={16} />
                  <span>Add Skills</span>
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
          {formData.map((skill, index) => (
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
                    Skill #{index + 1}
                  </h3>
                </div>
                <button
                  onClick={() => handleDeleteSkill(index, skill.id)}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-900/20 px-3 py-2 rounded-lg w-full sm:w-auto"
                >
                  <FiTrash2 size={16} />
                  <span>Delete Skill</span>
                </button>
              </div>

              {/* Skill Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Skill Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiCode className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="skillName"
                    value={skill.skillName}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="e.g., React, Python, Project Management"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Category and Proficiency - Stack on mobile */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Category <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiLayers className="text-purple-400" size={18} />
                    </div>
                    <select
                      name="category"
                      value={skill.category || ""}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm sm:text-base"
                      required
                      disabled={isSubmitting}
                    >
                      <option value="" className="bg-purple-900">Select category</option>
                      {Object.keys(skillCategories).map((category) => (
                        <option key={category} value={category} className="bg-purple-900">
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Proficiency Level <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiTrendingUp className="text-purple-400" size={18} />
                    </div>
                    <select
                      name="proficiency"
                      value={skill.proficiency || "Intermediate"}
                      onChange={(e) => handleChange(e, index)}
                      className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm sm:text-base"
                      required
                      disabled={isSubmitting}
                    >
                      {proficiencyLevels.map((level) => (
                        <option key={level} value={level} className="bg-purple-900">
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Suggested Skills */}
              {skill.category && skillCategories[skill.category]?.length > 0 && (
                <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 p-4 rounded-lg border border-purple-500">
                  <p className="text-sm font-medium text-gray-300 mb-2">
                    Popular skills in this category:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {skillCategories[skill.category].slice(0, 6).map((suggestedSkill) => (
                      <button
                        key={suggestedSkill}
                        type="button"
                        onClick={() => {
                          const updatedSkills = [...formData];
                          updatedSkills[index].skillName = suggestedSkill;
                          setFormData(updatedSkills);
                        }}
                        disabled={isSubmitting}
                        className={`text-xs px-3 py-1 bg-purple-800/30 border border-purple-500 text-purple-300 rounded-full transition-colors whitespace-nowrap ${
                          isSubmitting 
                            ? "opacity-50 cursor-not-allowed" 
                            : "hover:bg-purple-700/50 hover:border-purple-400"
                        }`}
                      >
                        {suggestedSkill}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Action Buttons - Stack on mobile */}
          <div className="space-y-4 pt-6 border-t border-purple-700">
            <button
              onClick={handleAddSkill}
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors text-sm ${
                isSubmitting 
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-green-700/50 to-green-900/50 text-white border border-green-500 hover:from-green-600/50 hover:to-green-800/50"
              }`}
            >
              <FiPlus size={18} />
              Add Another Skill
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
              {/* Grouped by Category - Mobile Optimized */}
              <div className="space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto pr-1 hide-scrollbar">
                {Object.keys(groupedSkills).map((category) => (
                  <div key={category} className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 sm:p-6">
                    <div className="flex items-center gap-3 mb-4 pb-3 border-b border-purple-700">
                      <div className="p-2 bg-purple-700/50 rounded-lg">
                        <FiLayers className="text-purple-400" size={20} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg sm:text-xl font-semibold text-white">
                          {category} <span className="text-purple-400 text-sm ml-2">({groupedSkills[category].length})</span>
                        </h3>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {groupedSkills[category].map((skill, index) => (
                        <div
                          key={index}
                          className={`inline-flex flex-col sm:flex-row sm:items-center px-3 py-2 rounded-lg text-sm font-medium min-w-[100px] sm:min-w-0 ${getProficiencyColor(
                            skill.proficiency
                          )}`}
                        >
                          <span className="font-semibold text-center sm:text-left truncate">{skill.skillName}</span>
                          <span className="text-xs opacity-75 mt-1 sm:mt-0 sm:ml-2 text-center sm:text-left">
                            • {skill.proficiency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add More Button in View Mode - Mobile Optimized */}
              <div className="pt-4 border-t border-purple-700">
                <button
                  onClick={() => setEditingState(true)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B]/50 to-[#2A0202]/50 text-white border border-purple-500 px-4 py-3 rounded-lg font-medium hover:from-[#8682AD]/50 hover:to-[#0F0A3D]/50 transition-colors text-sm sm:text-base"
                >
                  <FiPlus size={18} />
                  Add More Skills
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-xl p-6 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCode className="text-purple-300" size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                No Skills Added Yet
              </h3>
              <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm sm:text-base">
                Add your technical and professional skills to showcase your expertise and enhance your CV.
              </p>
              <button
                onClick={() => setEditingState(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-6 py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={18} />
                Add Skills
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Skills;