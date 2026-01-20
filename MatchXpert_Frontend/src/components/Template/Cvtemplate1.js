// EditableCVTemplate1.jsx (Updated Responsive Component)
import React, { useState, useEffect, useRef } from "react";
import {
  FaEdit,
  FaPlus,
  FaTrash,
  FaSave,
  FaTimes,
  FaGraduationCap,
  FaBriefcase,
  FaCertificate,
  FaLightbulb,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaChevronDown,
  FaChevronUp,
  FaCheck,
  FaExclamationCircle,
  FaCalendar,
  FaMapPin,
  FaEllipsisV,
  FaBars,
  FaDesktop,
  FaMobile
} from "react-icons/fa";
import { FiEdit, FiTrash2, FiSave, FiX, FiPlus, FiRefreshCw, FiBriefcase as FiBriefcaseIcon, FiMapPin, FiCalendar as FiCalendarIcon, FiFileText } from "react-icons/fi";
import { useAPI } from "../../contextAPI";
import { showConfirmToast, showSuccessToast, showErrorToast } from "../Profile/ConfirmToast";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";

const EditableCVTemplate1 = ({ userData, cvRef, editMode = false, onUpdateData }) => {
  const { 
    updateUserInfo, 
    createOrUpdateEducation, 
    createOrUpdateExperience, 
    createOrUpdateCertificates, 
    createOrUpdateSkills, 
    createOrUpdateProjects,
    DeleteEducation,
    DeleteExperience,
    DeleteCertification,
    DeleteSkill,
    DeleteProject
  } = useAPI();

  const [editableData, setEditableData] = useState(userData || {});
  const [isSaving, setIsSaving] = useState(false);
  const [activeEditSection, setActiveEditSection] = useState(null);
  const [activeEditIndex, setActiveEditIndex] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [tempData, setTempData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  // New state for inline editing of experiences
  const [editingExperiences, setEditingExperiences] = useState(false);
  const [experiencesFormData, setExperiencesFormData] = useState([]);
  const [isCurrentlyWorking, setIsCurrentlyWorking] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Responsive state
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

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

  // Check for mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize with user data
  useEffect(() => {
    if (userData) {
      const initialData = {
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        userInfo: userData.userInfo || {},
        Education: userData.Education || [],
        Experiences: userData.Experiences || [],
        Certifications: userData.Certifications || [],
        Skills: userData.Skills || [],
        Projects: userData.Projects || []
      };
      setEditableData(initialData);
      setTempData(initialData);
      
      // Initialize experiences form data
      if (userData.Experiences) {
        setExperiencesFormData(userData.Experiences);
        setIsCurrentlyWorking(userData.Experiences.map(exp => !exp.endDate));
      }
    }
  }, [userData]);

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Start editing a specific item (for other sections)
  const startEditItem = (section, index) => {
    setActiveEditSection(section);
    setActiveEditIndex(index);
    
    // Set temporary data for editing
    const itemData = editableData[section]?.[index] || getEmptyItem(section);
    setTempData(prev => ({
      ...prev,
      [section]: itemData
    }));
    setValidationErrors({});
    setShowMobileMenu(false);
  };

  // Start adding a new item (for other sections)
  const startAddItem = (section) => {
    setActiveEditSection(section);
    setActiveEditIndex(-1); // -1 indicates new item
    
    // Create empty item
    const emptyItem = getEmptyItem(section);
    setTempData(prev => ({
      ...prev,
      [section]: emptyItem
    }));
    setValidationErrors({});
    setShowMobileMenu(false);
  };

  // Cancel editing (for other sections)
  const cancelEdit = () => {
    setActiveEditSection(null);
    setActiveEditIndex(null);
    setTempData(editableData);
    setValidationErrors({});
    setShowMobileMenu(false);
  };

  // Start inline editing for experiences
  const startEditExperiences = () => {
    setEditingExperiences(true);
    setExperiencesFormData(editableData.Experiences || []);
    setIsCurrentlyWorking((editableData.Experiences || []).map(exp => !exp.endDate));
    setShowMobileMenu(false);
  };

  // Cancel inline editing for experiences
  const cancelEditExperiences = () => {
    showConfirmToast(
      "Are you sure you want to cancel? All unsaved changes will be lost.",
      () => {
        setEditingExperiences(false);
        setExperiencesFormData(editableData.Experiences || []);
        setIsCurrentlyWorking((editableData.Experiences || []).map(exp => !exp.endDate));
        toast.success("Changes discarded");
      }
    );
  };

  // Handle experience change (inline editing)
  const handleExperienceChange = (e, index) => {
    const { name, value } = e.target;
    const updatedExperiences = [...experiencesFormData];

    // Handle job title dropdown
    if (name === "jobTitle") {
      if (value === "Other (Custom)") {
        updatedExperiences[index][name] = "";
        updatedExperiences[index].showCustomJobTitle = true;
      } else {
        updatedExperiences[index][name] = value;
        updatedExperiences[index].showCustomJobTitle = false;
      }
    } else {
      updatedExperiences[index][name] = value;
    }

    setExperiencesFormData(updatedExperiences);
  };

  // Handle currently working checkbox for inline editing
  const handleCurrentlyWorkingChange = (index, checked) => {
    const updatedWorking = [...isCurrentlyWorking];
    updatedWorking[index] = checked;
    setIsCurrentlyWorking(updatedWorking);

    const updatedExperience = [...experiencesFormData];
    if (checked) {
      updatedExperience[index].endDate = "";
    }
    setExperiencesFormData(updatedExperience);
  };

  // Add new experience in inline editing
  const handleAddExperience = () => {
    setExperiencesFormData([
      ...experiencesFormData,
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

  // Delete experience in inline editing
  const handleDeleteExperience = (index, experienceId) => {
    showConfirmToast(
      "Are you sure you want to delete this experience entry?",
      async () => {
        const deletedEntry = experiencesFormData[index];
        const updatedExperience = experiencesFormData.filter((_, i) => i !== index);
        const updatedWorking = isCurrentlyWorking.filter((_, i) => i !== index);

        setExperiencesFormData(updatedExperience);
        setIsCurrentlyWorking(updatedWorking);

        if (experienceId) {
          try {
            const response = await DeleteExperience(experienceId);
            if (response?.status === "success" || response?.success) {
              toast.success(
                <div className="flex items-center gap-2">
                  <FaCheck className="text-green-400" />
                  Experience deleted successfully!
                </div>
              );
            } else {
              toast.error("Failed to delete experience.");
              // Restore entry if deletion failed
              setExperiencesFormData([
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
            toast.error("An error occurred while deleting the experience.");
            // Restore entry if deletion failed
            setExperiencesFormData([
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
          toast.success("Experience entry removed.");
        }
      }
    );
  };

  // Validate experiences form (inline editing)
  const validateExperiences = () => {
    const errors = [];

    for (let i = 0; i < experiencesFormData.length; i++) {
      const exp = experiencesFormData[i];

      // Check required fields
      if (!exp.jobTitle || !exp.jobTitle.trim()) {
        errors.push(`Job title is required for experience entry ${i + 1}`);
      }

      if (!exp.company || !exp.company.trim()) {
        errors.push(`Company name is required for experience entry ${i + 1}`);
      }

      if (!exp.startDate) {
        errors.push(`Start date is required for experience entry ${i + 1}`);
      }

      // Validate description
      if (!exp.description || !exp.description.trim()) {
        errors.push(`Description is required for experience entry ${i + 1}`);
      } else if (exp.description.trim().length < 50) {
        errors.push(
          `Description should be at least 50 characters for experience entry ${i + 1}. Current: ${exp.description.trim().length}`
        );
      }

      // Validate dates
      const startDate = new Date(exp.startDate);
      const currentDate = new Date();

      if (startDate > currentDate) {
        errors.push(
          `Start date cannot be in the future for experience entry ${i + 1}`
        );
      }

      // Only validate end date if not currently working
      if (!isCurrentlyWorking[i] && exp.endDate) {
        const endDate = new Date(exp.endDate);

        if (endDate < startDate) {
          errors.push(
            `End date must be after start date for experience entry ${i + 1}`
          );
        }

        if (endDate > currentDate) {
          errors.push(
            `End date cannot be in the future for experience entry ${i + 1}`
          );
        }
      }

      // Check if currently working but end date is provided
      if (isCurrentlyWorking[i] && exp.endDate) {
        errors.push(
          `Please uncheck "Currently working here" if you want to add an end date for entry ${i + 1}`
        );
      }
    }

    return errors;
  };

  // Save experiences (inline editing)
  const handleSaveExperiences = async () => {
    const errors = validateExperiences();
    if (errors.length > 0) {
      // Show detailed validation errors in toast
      toast.error(
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <FaExclamationCircle className="text-red-400" />
            Please fix the following errors:
          </div>
          <div className="text-xs space-y-1 pl-2">
            {errors.map((err, idx) => (
              <div key={idx} className="text-gray-300">• {err}</div>
            ))}
          </div>
        </div>,
        {
          position: isMobile ? "top-center" : "top-right",
          autoClose: 8000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark"
        }
      );
      return;
    }

    showConfirmToast(
      "Are you sure you want to save all changes?",
      async () => {
        setIsSubmitting(true);

        try {
          // Clean up data before sending
          const cleanedData = experiencesFormData.map((exp) => {
            const { showCustomJobTitle, ...rest } = exp;
            return rest;
          });

          const experienceData = Array.isArray(cleanedData)
            ? cleanedData
            : [cleanedData];

          const response = await createOrUpdateExperience(experienceData);
          
          if (
            response?.status === 200 ||
            response?.status === "success" ||
            response?.success
          ) {
            // Update local state
            const updatedData = { ...editableData };
            updatedData.Experiences = cleanedData;
            setEditableData(updatedData);
            
            if (onUpdateData) onUpdateData(updatedData);
            
            toast.success(
              <div className="flex items-center gap-2">
                <FaCheck className="text-green-400" />
                Experience information updated successfully!
              </div>
            );
            setEditingExperiences(false);
          } else {
            toast.error("Failed to update experience information.");
          }
        } catch (error) {
          console.error("Error updating experience:", error);
          toast.error(
            error?.response?.data?.message ||
              "An error occurred while updating experience."
          );
        } finally {
          setIsSubmitting(false);
        }
      }
    );
  };

  // Validate form data for other sections
  const validateItem = (section, data) => {
    const errors = {};

    switch(section) {
      case 'Education':
        if (!data.degree?.trim()) errors.degree = "Degree is required";
        if (!data.institution?.trim()) errors.institution = "Institution is required";
        if (!data.startDate) errors.startDate = "Start date is required";
        break;
      case 'Certifications':
        if (!data.title?.trim()) errors.title = "Certification title is required";
        if (!data.issuer?.trim()) errors.issuer = "Issuer is required";
        if (!data.dateIssued) errors.dateIssued = "Issue date is required";
        break;
      case 'Skills':
        if (!data.skillName?.trim()) errors.skillName = "Skill name is required";
        if (!data.category?.trim()) errors.category = "Category is required";
        break;
      case 'Projects':
        if (!data.project_name?.trim()) errors.project_name = "Project name is required";
        if (!data.description?.trim()) errors.description = "Description is required";
        break;
      case 'userInfo':
        if (!data.firstName?.trim()) errors.firstName = "First name is required";
        if (!data.lastName?.trim()) errors.lastName = "Last name is required";
        if (!data.desiredJobTitle?.trim()) errors.desiredJobTitle = "Job title is required";
        if (data.AboutMe && data.AboutMe.trim().length < 50) 
          errors.AboutMe = "About Me should be at least 50 characters";
        break;
    }

    return errors;
  };

  // Save individual item (for other sections)
  const saveItem = async () => {
    const section = activeEditSection;
    const itemData = tempData[section];
    
    // Skip experience section as it's handled inline
    if (section === 'Experiences') {
      toast.error("Experience editing is done inline. Please use the edit button in the experience section.");
      return;
    }
    
    // Validate
    const errors = validateItem(section, itemData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      
      // Show detailed validation errors in toast
      toast.error(
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <FaExclamationCircle className="text-red-400" />
            Please fix the following errors:
          </div>
          <div className="text-xs space-y-1 pl-2">
            {Object.values(errors).map((err, idx) => (
              <div key={idx} className="text-gray-300">• {err}</div>
            ))}
          </div>
        </div>,
        {
          position: isMobile ? "top-center" : "top-right",
          autoClose: 8000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark"
        }
      );
      return;
    }

    try {
      setIsSaving(true);
      
      let response;
      const isNewItem = activeEditIndex === -1;
      
      switch(section) {
        case 'Education':
          const eduData = isNewItem ? 
            [...(editableData.Education || []), itemData] : 
            (editableData.Education || []).map((item, idx) => 
              idx === activeEditIndex ? itemData : item
            );
          response = await createOrUpdateEducation(eduData);
          break;
          
        case 'Certifications':
          const certData = isNewItem ?
            [...(editableData.Certifications || []), itemData] :
            (editableData.Certifications || []).map((item, idx) =>
              idx === activeEditIndex ? itemData : item
            );
          response = await createOrUpdateCertificates(certData);
          break;
          
        case 'Skills':
          const skillData = isNewItem ?
            [...(editableData.Skills || []), itemData] :
            (editableData.Skills || []).map((item, idx) =>
              idx === activeEditIndex ? itemData : item
            );
          response = await createOrUpdateSkills(skillData);
          break;
          
        case 'Projects':
          const projData = isNewItem ?
            [...(editableData.Projects || []), itemData] :
            (editableData.Projects || []).map((item, idx) =>
              idx === activeEditIndex ? itemData : item
            );
          response = await createOrUpdateProjects(projData);
          break;
          
        case 'userInfo':
          response = await updateUserInfo(itemData);
          break;
      }

      if (response?.status === "success" || response?.status === 200 || response?.success) {
        // Update local state
        const updatedData = { ...editableData };
        if (section === 'userInfo') {
          updatedData.userInfo = { ...updatedData.userInfo, ...itemData };
          updatedData.firstName = itemData.firstName || updatedData.firstName;
          updatedData.lastName = itemData.lastName || updatedData.lastName;
        } else if (isNewItem) {
          updatedData[section] = [...(updatedData[section] || []), itemData];
        } else {
          updatedData[section][activeEditIndex] = itemData;
        }
        
        setEditableData(updatedData);
        if (onUpdateData) onUpdateData(updatedData);
        
        toast.success(
          <div className="flex items-center gap-2">
            <FaCheck className="text-green-400" />
            {getSectionName(section)} saved successfully!
          </div>,
          {
            position: isMobile ? "top-center" : "top-right",
            autoClose: 3000,
            hideProgressBar: false,
          }
        );
        cancelEdit();
      } else {
        // Show API error response
        const errorMsg = response?.message || response?.error || "Failed to save data";
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error(`Error saving ${section}:`, error);
      
      // Show detailed error message
      toast.error(
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <FaExclamationCircle className="text-red-400" />
            Failed to save {getSectionName(section).toLowerCase()}
          </div>
          <div className="text-xs text-gray-300">
            {error.message || "Please try again or contact support if the problem persists."}
          </div>
        </div>,
        {
          position: isMobile ? "top-center" : "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "dark"
        }
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete item with confirmation (for other sections)
  const deleteItem = (section, index, itemId) => {
    showConfirmToast(
      `Are you sure you want to delete this ${getSectionName(section).toLowerCase()}?`,
      async () => {
        try {
          let response;
          
          switch(section) {
            case 'Education':
              response = await DeleteEducation(itemId);
              break;
            case 'Certifications':
              response = await DeleteCertification(itemId);
              break;
            case 'Skills':
              response = await DeleteSkill(itemId);
              break;
            case 'Projects':
              response = await DeleteProject(itemId);
              break;
          }

          if (response?.status === "success" || response?.success) {
            // Remove from local state
            const updatedData = { ...editableData };
            updatedData[section] = (updatedData[section] || []).filter((_, idx) => idx !== index);
            setEditableData(updatedData);
            if (onUpdateData) onUpdateData(updatedData);
            
            toast.success(
              <div className="flex items-center gap-2">
                <FaCheck className="text-green-400" />
                {getSectionName(section)} deleted successfully!
              </div>,
              {
                position: isMobile ? "top-center" : "top-right",
                autoClose: 3000,
                hideProgressBar: false,
              }
            );
          } else {
            const errorMsg = response?.message || response?.error || "Deletion failed";
            throw new Error(errorMsg);
          }
        } catch (error) {
          console.error(`Error deleting ${section}:`, error);
          toast.error(
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <FaExclamationCircle className="text-red-400" />
                Failed to delete {getSectionName(section).toLowerCase()}
              </div>
              <div className="text-xs text-gray-300">
                {error.message || "Please try again."}
              </div>
            </div>,
            {
              position: isMobile ? "top-center" : "top-right",
              autoClose: 5000,
              hideProgressBar: false,
            }
          );
        }
      }
    );
  };

  // Handle input change in edit form (for other sections)
  const handleInputChange = (field, value) => {
    setTempData(prev => ({
      ...prev,
      [activeEditSection]: {
        ...prev[activeEditSection],
        [field]: value
      }
    }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Get empty item for a section
  const getEmptyItem = (section) => {
    const templates = {
      Education: {
        degree: "",
        institution: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        description: ""
      },
      Experiences: {
        jobTitle: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
        showCustomJobTitle: false
      },
      Certifications: {
        title: "",
        issuer: "",
        dateIssued: "",
        expiryDate: "",
        credentialId: "",
        credentialUrl: ""
      },
      Skills: {
        skillName: "",
        category: "",
        proficiency: "Intermediate"
      },
      Projects: {
        project_name: "",
        description: "",
        start_date: "",
        end_date: "",
        technologies: "",
        role: ""
      },
      userInfo: {
        firstName: editableData.firstName || "",
        lastName: editableData.lastName || "",
        email: editableData.email || "",
        phoneNumber: editableData.userInfo?.phoneNumber || "",
        Address: editableData.userInfo?.Address || "",
        desiredJobTitle: editableData.userInfo?.desiredJobTitle || "",
        AboutMe: editableData.userInfo?.AboutMe || ""
      }
    };
    
    return templates[section] || {};
  };

  // Get section display name
  const getSectionName = (section) => {
    const names = {
      Education: "Education",
      Experiences: "Experience",
      Certifications: "Certification",
      Skills: "Skill",
      Projects: "Project",
      userInfo: "Personal Information"
    };
    return names[section] || section;
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Parse description into bullet points
  const parseDescription = (description) => {
    if (!description) return [];
    return description.split('\n').filter(point => point.trim() !== '');
  };

  // Render edit form based on active section (for other sections)
  const renderEditForm = () => {
    if (!activeEditSection) return null;
    
    // Skip experience section as it's handled inline
    if (activeEditSection === 'Experiences') return null;
    
    const itemData = tempData[activeEditSection] || {};
    const isNew = activeEditIndex === -1;
    
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          {/* Form Header */}
          <div className="p-4 sm:p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg">
                  {getSectionIcon(activeEditSection)}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {isNew ? 'Add New' : 'Edit'} {getSectionName(activeEditSection)}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-400">
                    {isNew ? 'Create a new entry' : 'Update existing entry'}
                  </p>
                </div>
              </div>
              <button
                onClick={cancelEdit}
                className="text-gray-400 hover:text-white transition-colors p-1 sm:p-2"
              >
                <FiX size={isMobile ? 18 : 20} />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-4 sm:p-6">
            <form className="space-y-3 sm:space-y-4" onSubmit={(e) => { e.preventDefault(); saveItem(); }}>
              {renderFormFields(activeEditSection, itemData)}
            </form>
          </div>

          {/* Form Footer */}
          <div className="p-4 sm:p-6 border-t border-gray-700">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                onClick={cancelEdit}
                disabled={isSaving}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 text-sm sm:text-base"
              >
                <FiX size={isMobile ? 16 : 18} />
                Cancel
              </button>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {activeEditIndex >= 0 && !isNew && (
                  <button
                    type="button"
                    onClick={() => {
                      const section = activeEditSection;
                      const itemId = editableData[section]?.[activeEditIndex]?.id;
                      deleteItem(section, activeEditIndex, itemId);
                      cancelEdit();
                    }}
                    disabled={isSaving}
                    className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                  >
                    <FiTrash2 size={isMobile ? 16 : 18} />
                    Delete
                  </button>
                )}
                <button
                  onClick={saveItem}
                  disabled={isSaving}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {isSaving ? (
                    <>
                      <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave size={isMobile ? 16 : 18} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render form fields based on section (for other sections)
  const renderFormFields = (section, data) => {
    const fields = {
      Education: [
        { name: 'degree', label: 'Degree', type: 'text', required: true },
        { name: 'institution', label: 'Institution', type: 'text', required: true },
        { name: 'fieldOfStudy', label: 'Field of Study', type: 'text' },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea' }
      ],
      Experiences: [
        { name: 'jobTitle', label: 'Job Title', type: 'text', required: true },
        { name: 'company', label: 'Company', type: 'text', required: true },
        { name: 'location', label: 'Location', type: 'text' },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea', required: true }
      ],
      Certifications: [
        { name: 'title', label: 'Certification Title', type: 'text', required: true },
        { name: 'issuer', label: 'Issuing Organization', type: 'text', required: true },
        { name: 'dateIssued', label: 'Issue Date', type: 'date', required: true },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date' },
        { name: 'credentialId', label: 'Credential ID', type: 'text' },
        { name: 'credentialUrl', label: 'Credential URL', type: 'url' }
      ],
      Skills: [
        { name: 'skillName', label: 'Skill Name', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'text', required: true },
        { name: 'proficiency', label: 'Proficiency', type: 'select', 
          options: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] }
      ],
      Projects: [
        { name: 'project_name', label: 'Project Name', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'start_date', label: 'Start Date', type: 'date' },
        { name: 'end_date', label: 'End Date', type: 'date' },
        { name: 'technologies', label: 'Technologies', type: 'text' },
        { name: 'role', label: 'Your Role', type: 'text' }
      ],
      userInfo: [
        { name: 'firstName', label: 'First Name', type: 'text', required: true },
        { name: 'lastName', label: 'Last Name', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
        { name: 'Address', label: 'Address', type: 'text' },
        { name: 'desiredJobTitle', label: 'Job Title', type: 'text', required: true },
        { name: 'AboutMe', label: 'About Me', type: 'textarea' }
      ]
    };

    return fields[section]?.map((field) => (
      <div key={field.name} className="space-y-1 sm:space-y-2">
        <label className="block text-xs sm:text-sm font-medium text-gray-300">
          {field.label}
          {field.required && <span className="text-red-400 ml-1">*</span>}
        </label>
        {field.type === 'textarea' ? (
          <textarea
            value={data[field.name] || ''}
            onChange={(e) => handleInputChange(field.name, e.target.value)}
            className={`w-full p-2 sm:p-3 text-sm sm:text-base bg-gray-800/50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white ${
              validationErrors[field.name] ? 'border-red-500' : 'border-gray-700'
            }`}
            rows={isMobile ? 3 : 4}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        ) : field.type === 'select' ? (
          <select
            value={data[field.name] || ''}
            onChange={(e) => handleInputChange(field.name, e.target.value)}
            className={`w-full p-2 sm:p-3 text-sm sm:text-base bg-gray-800/50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white ${
              validationErrors[field.name] ? 'border-red-500' : 'border-gray-700'
            }`}
          >
            <option value="">Select {field.label}</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        ) : (
          <input
            type={field.type}
            value={data[field.name] || ''}
            onChange={(e) => handleInputChange(field.name, e.target.value)}
            className={`w-full p-2 sm:p-3 text-sm sm:text-base bg-gray-800/50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white ${
              validationErrors[field.name] ? 'border-red-500' : 'border-gray-700'
            }`}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        )}
        {validationErrors[field.name] && (
          <p className="text-xs text-red-400 flex items-center gap-1 mt-1">
            <FaExclamationCircle size={10} />
            {validationErrors[field.name]}
          </p>
        )}
      </div>
    ));
  };

  // Get section icon
  const getSectionIcon = (section) => {
    const icons = {
      Education: <FaGraduationCap className="text-white" size={isMobile ? 20 : 24} />,
      Experiences: <FaBriefcase className="text-white" size={isMobile ? 20 : 24} />,
      Certifications: <FaCertificate className="text-white" size={isMobile ? 20 : 24} />,
      Skills: <FaLightbulb className="text-white" size={isMobile ? 20 : 24} />,
      Projects: <FaBriefcase className="text-white" size={isMobile ? 20 : 24} />,
      userInfo: <FaUser className="text-white" size={isMobile ? 20 : 24} />
    };
    return icons[section] || <FaEdit className="text-white" size={isMobile ? 20 : 24} />;
  };

  // Render experiences section with inline editing
  const renderExperiencesSection = () => {
    const experiences = editableData.Experiences || [];
    const items = editingExperiences ? experiencesFormData : experiences;
    
    return (
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-purple-700/50 rounded-lg">
              <FaBriefcase className="text-[#1f6e68]" size={isMobile ? 16 : 20} />
            </div>
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1f6e68] border-b border-gray-300 pb-1 tracking-wider uppercase">
              Work Experience
            </h2>
          </div>
          
          {editMode && !editingExperiences && (
            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={startEditExperiences}
                className="flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:from-green-700 hover:to-green-800 transition-colors text-xs sm:text-sm"
                title="Edit Experiences"
              >
                <FaEdit size={isMobile ? 12 : 14} />
                <span className="hidden xs:inline sm:inline">Edit All</span>
              </button>
              {experiences.length > 0 && (
                <button
                  onClick={() => toggleSection('Experiences')}
                  className="flex items-center gap-1 sm:gap-2 bg-purple-700/50 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:bg-purple-700/70 transition-colors text-xs sm:text-sm"
                >
                  {expandedSections['Experiences'] ? 
                    <FaChevronUp size={isMobile ? 12 : 14} /> : 
                    <FaChevronDown size={isMobile ? 12 : 14} />
                  }
                  <span className="hidden xs:inline sm:inline">
                    {expandedSections['Experiences'] ? 'Collapse' : 'Expand'}
                  </span>
                </button>
              )}
            </div>
          )}
          
          {editMode && editingExperiences && (
            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={handleAddExperience}
                disabled={isSubmitting}
                className="flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:from-green-700 hover:to-green-800 transition-colors text-xs sm:text-sm disabled:opacity-50"
                title="Add Experience"
              >
                <FaPlus size={isMobile ? 12 : 14} />
                <span className="hidden xs:inline sm:inline">Add</span>
              </button>
              <button
                onClick={cancelEditExperiences}
                disabled={isSubmitting}
                className="flex items-center gap-1 sm:gap-2 bg-gray-600 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:bg-gray-700 transition-colors text-xs sm:text-sm disabled:opacity-50"
                title="Cancel"
              >
                <FaTimes size={isMobile ? 12 : 14} />
              </button>
            </div>
          )}
        </div>
        
        <div>
          {editingExperiences ? (
            // Inline Edit Mode
            <div className="space-y-3 sm:space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-6 sm:py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <p className="text-gray-500 text-sm sm:text-base mb-2 sm:mb-3">No experience added yet</p>
                  <button
                    onClick={handleAddExperience}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-[#1f6e68] to-[#1a5954] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:from-[#1a5954] hover:to-[#154941] transition-colors disabled:opacity-50 text-sm sm:text-base"
                  >
                    <FaPlus size={isMobile ? 12 : 14} />
                    Add Experience
                  </button>
                </div>
              ) : (
                <div className={`space-y-3 sm:space-y-4 ${!expandedSections['Experiences'] && items.length > 3 ? 'max-h-64 sm:max-h-96 overflow-y-auto' : ''}`}>
                  {items.slice(0, expandedSections['Experiences'] ? items.length : 3).map((exp, index) => (
                    <div key={index} className="bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
                      {/* Experience Header */}
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs sm:text-sm font-bold text-purple-700">Experience #{index + 1}</h3>
                        <button
                          onClick={() => handleDeleteExperience(index, exp.id)}
                          disabled={isSubmitting}
                          className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50"
                          title="Delete"
                        >
                          <FiTrash2 size={isMobile ? 12 : 14} />
                        </button>
                      </div>
                      
                      {/* Job Title Dropdown */}
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-gray-700">
                          Job Title <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                            <FiBriefcaseIcon className="text-purple-400" size={isMobile ? 12 : 14} />
                          </div>
                          <select
                            name="jobTitle"
                            value={exp.showCustomJobTitle ? "Other (Custom)" : exp.jobTitle}
                            onChange={(e) => handleExperienceChange(e, index)}
                            className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800"
                            required
                            disabled={isSubmitting}
                          >
                            <option value="">Select job title</option>
                            {jobTitles.map((title, idx) => (
                              <option key={idx} value={title}>
                                {title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      {/* Custom Job Title Input */}
                      {exp.showCustomJobTitle && (
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-700">
                            Custom Job Title <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                              <FiBriefcaseIcon className="text-purple-400" size={isMobile ? 12 : 14} />
                            </div>
                            <input
                              type="text"
                              name="jobTitle"
                              value={exp.jobTitle}
                              onChange={(e) => handleExperienceChange(e, index)}
                              className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 placeholder-gray-400"
                              placeholder="Enter your job title"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>
                      )}
                      
                      {/* Company and Location */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-700">
                            Company <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                              <FiBriefcaseIcon className="text-purple-400" size={isMobile ? 12 : 14} />
                            </div>
                            <input
                              type="text"
                              name="company"
                              value={exp.company}
                              onChange={(e) => handleExperienceChange(e, index)}
                              className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 placeholder-gray-400"
                              placeholder="Company name"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-700">
                            Location <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                              <FiMapPin className="text-purple-400" size={isMobile ? 12 : 14} />
                            </div>
                            <input
                              type="text"
                              name="location"
                              value={exp.location}
                              onChange={(e) => handleExperienceChange(e, index)}
                              className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 placeholder-gray-400"
                              placeholder="City, Country"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* Dates */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-700">
                            Start Date <span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                              <FiCalendarIcon className="text-purple-400" size={isMobile ? 12 : 14} />
                            </div>
                            <input
                              type="date"
                              name="startDate"
                              value={exp.startDate ? exp.startDate.split("T")[0] : ""}
                              onChange={(e) => handleExperienceChange(e, index)}
                              max={new Date().toISOString().split("T")[0]}
                              className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-700">
                            End Date
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                              <FiCalendarIcon className="text-purple-400" size={isMobile ? 12 : 14} />
                            </div>
                            <input
                              type="date"
                              name="endDate"
                              value={exp.endDate ? exp.endDate.split("T")[0] : ""}
                              onChange={(e) => handleExperienceChange(e, index)}
                              min={exp.startDate ? exp.startDate.split("T")[0] : ""}
                              max={new Date().toISOString().split("T")[0]}
                              disabled={isCurrentlyWorking[index] || isSubmitting}
                              className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 disabled:opacity-50"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* Currently Working Checkbox */}
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`currently-working-${index}`}
                          checked={isCurrentlyWorking[index] || false}
                          onChange={(e) => handleCurrentlyWorkingChange(index, e.target.checked)}
                          className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600 bg-white border-purple-300 rounded focus:ring-purple-500"
                          disabled={isSubmitting}
                        />
                        <label
                          htmlFor={`currently-working-${index}`}
                          className={`text-xs text-gray-700 ${isSubmitting ? "opacity-50" : ""}`}
                        >
                          I currently work here
                        </label>
                      </div>
                      
                      {/* Description */}
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-gray-700">
                          Description <span className="text-red-400">*</span>
                          <span className="text-gray-500 text-xs ml-1">(Min. 50 characters)</span>
                        </label>
                        <div className="relative">
                          <div className="absolute top-2 left-2 pointer-events-none">
                            <FiFileText className="text-purple-400" size={isMobile ? 12 : 14} />
                          </div>
                          <textarea
                            name="description"
                            value={exp.description}
                            onChange={(e) => handleExperienceChange(e, index)}
                            className="pl-7 sm:pl-8 w-full p-1.5 sm:p-2 text-xs sm:text-sm bg-white border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-800 placeholder-gray-400 resize-y"
                            placeholder="Describe your key responsibilities and achievements..."
                            rows={isMobile ? 2 : 3}
                            required
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="text-xs text-gray-500">
                          {exp.description?.length || 0} / 50 characters minimum
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Save/Cancel Buttons */}
                  <div className="pt-3 sm:pt-4 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={handleSaveExperiences}
                        disabled={isSubmitting || items.length === 0}
                        className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 bg-gradient-to-r from-[#1f6e68] to-[#1a5954] text-white py-2 rounded-lg font-medium hover:from-[#1a5954] hover:to-[#154941] transition-colors text-sm ${
                          isSubmitting || items.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <FiSave size={isMobile ? 12 : 14} />
                            Save All Changes
                          </>
                        )}
                      </button>
                      <button
                        onClick={cancelEditExperiences}
                        disabled={isSubmitting}
                        className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 bg-gray-600 text-white py-2 rounded-lg font-medium hover:bg-gray-700 transition-colors text-sm ${
                          isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        <FiX size={isMobile ? 12 : 14} />
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // View Mode
            <div>
              {experiences.length > 0 ? (
                <div className={`space-y-3 sm:space-y-4 ${!expandedSections['Experiences'] && experiences.length > 3 ? 'max-h-64 sm:max-h-96 overflow-y-auto' : ''}`}>
                  {experiences.slice(0, expandedSections['Experiences'] ? experiences.length : 3).map((exp, index) => (
                    <div key={index} className="relative border-l-4 border-[#1f6e68] pl-3 sm:pl-4 py-2 sm:py-3 hover:bg-gray-50 transition-colors group">
                      {editMode && (
                        <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 flex gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={startEditExperiences}
                            className="p-1 sm:p-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded hover:from-blue-600 hover:to-blue-700 transition-colors shadow-md"
                            title="Edit All Experiences"
                          >
                            <FiEdit size={isMobile ? 10 : 12} />
                          </button>
                        </div>
                      )}
                      
                      {/* Experience content in view mode */}
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center">
                        <p className="font-semibold text-gray-900 text-sm sm:text-base">{exp.jobTitle}</p>
                        <p className="text-gray-600 text-xs sm:text-sm">
                          {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                        </p>
                      </div>
                      <p className="text-gray-700 font-medium text-sm sm:text-base">{exp.company}</p>
                      {exp.location && (
                        <p className="text-gray-600 text-xs sm:text-sm">{exp.location}</p>
                      )}
                      {exp.description && (
                        <p className="text-gray-600 text-xs sm:text-sm mt-1 sm:mt-2">{exp.description}</p>
                      )}
                    </div>
                  ))}
                  
                  {!expandedSections['Experiences'] && experiences.length > 3 && (
                    <div className="text-center pt-2">
                      <button
                        onClick={() => toggleSection('Experiences')}
                        className="text-[#1f6e68] hover:text-[#1a5954] text-xs sm:text-sm font-medium flex items-center justify-center gap-1"
                      >
                        Show {experiences.length - 3} more items
                        <FaChevronDown size={isMobile ? 10 : 12} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <p className="text-gray-500 text-sm sm:text-base mb-2 sm:mb-3">No experience added yet</p>
                  {editMode && (
                    <button
                      onClick={startEditExperiences}
                      className="inline-flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-[#1f6e68] to-[#1a5954] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:from-[#1a5954] hover:to-[#154941] transition-colors text-sm sm:text-base"
                    >
                      <FaPlus size={isMobile ? 12 : 14} />
                      Add Experience
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render section with edit controls (for other sections)
 // Render section with edit controls (for other sections)
const renderSection = (title, section, data, icon, isSidebar = false) => {
  const items = Array.isArray(data) ? data : [];
  
  return (
    <div className={`${isSidebar ? 'mb-6 sm:mb-8' : 'mb-6 sm:mb-12'}`}>
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/10 rounded">
            {icon}
          </div>
          <h2 className={`${isSidebar ? 'text-sm' : 'text-base sm:text-lg md:text-xl'} font-semibold uppercase border-b ${isSidebar ? 'border-white/20' : 'border-gray-200'} pb-1`}>
            {title}
          </h2>
        </div>
        
        {editMode && (
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => startAddItem(section)}
              className="flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-green-600 to-green-700 text-white px-2 py-1.5 rounded text-xs hover:from-green-700 hover:to-green-800 transition-colors"
              title={`Add ${title.slice(0, -1)}`}
            >
              <FaPlus size={isMobile ? 12 : 12} />
              <span className="hidden xs:inline sm:inline">Add</span>
            </button>
            {items.length > 0 && (
              <button
                onClick={() => toggleSection(section)}
                className="flex items-center gap-1 sm:gap-1.5 bg-white/10 text-white px-2 py-1.5 rounded text-xs hover:bg-white/20 transition-colors"
                title={expandedSections[section] ? 'Collapse' : 'Expand'}
              >
                {expandedSections[section] ? 
                  <FaChevronUp size={isMobile ? 12 : 12} /> : 
                  <FaChevronDown size={isMobile ? 12 : 12} />
                }
              </button>
            )}
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <div className={`space-y-2 ${!expandedSections[section] && items.length > 3 ? 'max-h-48 sm:max-h-48 overflow-y-auto pr-1' : ''}`}>
          {items.slice(0, expandedSections[section] ? items.length : 3).map((item, index) => (
            <div key={index} className={`relative ${isSidebar ? 'bg-white/5 rounded p-2 hover:bg-white/10 transition-colors group' : 'border-l-2 border-slate-700 pl-3 py-2 hover:bg-gray-50 transition-colors group'}`}>
              {/* REMOVE opacity-0 group-hover:opacity-100 - ALWAYS SHOW BUTTONS */}
              {editMode && section !== 'Experiences' && (
                <div className="absolute top-1 right-1 flex gap-1">
                  <button
                    onClick={() => startEditItem(section, index)}
                    className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-md"
                    title="Edit"
                  >
                    <FiEdit size={isMobile ? 10 : 10} />
                  </button>
                  <button
                    onClick={() => deleteItem(section, index, item.id)}
                    className="p-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors shadow-md"
                    title="Delete"
                  >
                    <FiTrash2 size={isMobile ? 10 : 10} />
                  </button>
                </div>
              )}
              
              {/* Render item content based on section */}
              {renderItemContent(section, item, isSidebar)}
            </div>
          ))}
          
          {!expandedSections[section] && items.length > 3 && (
            <div className="text-center pt-1">
              <button
                onClick={() => toggleSection(section)}
                className={`text-xs ${isSidebar ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-800'} flex items-center justify-center gap-1`}
              >
                Show {items.length - 3} more items
                <FaChevronDown size={isMobile ? 10 : 10} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={`text-center py-4 border-2 border-dashed ${isSidebar ? 'border-white/20 text-white/50' : 'border-gray-300 text-gray-500'} rounded-lg`}>
          <p className="text-xs mb-2">No {title.toLowerCase()} added yet</p>
          {editMode && (
            <button
              onClick={() => startAddItem(section)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs ${isSidebar ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
            >
              <FaPlus size={isMobile ? 10 : 10} />
              Add {title.slice(0, -1)}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
  // Render item content based on section type (for other sections)
  const renderItemContent = (section, item) => {
    switch(section) {
      case 'Education':
        return (
          <>
            <div className="flex flex-col md:flex-row md:justify-between md:items-center">
              <p className="font-semibold text-gray-900 text-sm sm:text-base">{item.degree}</p>
              <p className="text-gray-600 text-xs sm:text-sm">
                {formatDate(item.startDate)} - {formatDate(item.endDate)}
              </p>
            </div>
            <p className="text-gray-700 font-medium text-sm sm:text-base">{item.institution}</p>
            {item.fieldOfStudy && (
              <p className="text-gray-600 text-xs sm:text-sm">Field: {item.fieldOfStudy}</p>
            )}
            {item.description && (
              <p className="text-gray-600 text-xs sm:text-sm mt-1 sm:mt-2">{item.description}</p>
            )}
          </>
        );
        
      case 'Certifications':
        return (
          <>
            <p className="font-semibold text-gray-900 text-sm sm:text-base">{item.title}</p>
            <p className="text-gray-700 font-medium text-sm sm:text-base">{item.issuer}</p>
            <p className="text-gray-600 text-xs sm:text-sm">
              Issued: {formatDate(item.dateIssued)}
              {item.expiryDate && ` | Expires: ${formatDate(item.expiryDate)}`}
            </p>
          </>
        );
        
      case 'Skills':
        return (
          <div className="flex items-center justify-between">
            <p className="font-semibold text-gray-900 text-sm sm:text-base">{item.skillName}</p>
            <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs bg-gray-200 text-gray-700 rounded">
              {item.proficiency || 'Intermediate'}
            </span>
          </div>
        );
        
      case 'Projects':
        return (
          <>
            <p className="font-semibold text-gray-900 text-sm sm:text-base">{item.project_name}</p>
            {item.role && (
              <p className="text-gray-700 font-medium text-sm sm:text-base">Role: {item.role}</p>
            )}
            {item.description && (
              <p className="text-gray-600 text-xs sm:text-sm mt-1 sm:mt-2">{item.description}</p>
            )}
          </>
        );
        
      default:
        return null;
    }
  };

  // Mobile edit menu
  const renderMobileEditMenu = () => {
    if (!isMobile || !editMode) return null;

    return (
      <>
        {/* Floating Action Button */}
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg z-50 flex items-center justify-center"
        >
          {showMobileMenu ? <FaTimes size={20} /> : <FaEdit size={20} />}
        </button>

        {/* Edit Menu */}
        {showMobileMenu && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-end">
            <div className="bg-white w-full rounded-t-xl p-4 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Edit CV Sections</h3>
                <button
                  onClick={() => setShowMobileMenu(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes size={20} />
                </button>
              </div>
              
              <div className="space-y-2">
                <button
                  onClick={() => { startEditItem('userInfo', 0); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaUser className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Personal Info</span>
                </button>
                
                <button
                  onClick={() => { startAddItem('Education'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaGraduationCap className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Add Education</span>
                </button>
                
                <button
                  onClick={() => { startEditExperiences(); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaBriefcase className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Edit Experience</span>
                </button>
                
                <button
                  onClick={() => { startAddItem('Skills'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaLightbulb className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Add Skill</span>
                </button>
                
                <button
                  onClick={() => { startAddItem('Certifications'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaCertificate className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Add Certification</span>
                </button>
                
                <button
                  onClick={() => { startAddItem('Projects'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left"
                >
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaBriefcase className="text-purple-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-900">Add Project</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  const { Skills = [], Education = [], Experiences = [], Certifications = [], Projects = [], userInfo = {} } = editableData;

  return (
    <div
      ref={cvRef}
      className="font-sans w-full min-h-[297mm] bg-white text-gray-900 text-[12px] sm:text-[13px] md:text-[14px] leading-relaxed flex flex-col relative"
    >
      {/* Edit Mode Indicator */}
      {editMode && !isMobile && (
        <div className="fixed top-4 right-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2">
          <FaEdit className="text-sm" />
          <span className="text-sm font-medium">Edit Mode</span>
        </div>
      )}

      {/* Mobile Edit Mode Indicator */}
      {editMode && isMobile && (
        <div className="fixed top-4 right-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-lg z-50 flex items-center gap-2 text-xs">
          <FaEdit className="text-xs" />
          <span className="text-xs font-medium">Edit Mode</span>
        </div>
      )}

      {/* Mobile Edit Menu */}
      {renderMobileEditMenu()}

      {/* Edit Form Modal (for other sections) */}
      {activeEditSection && renderEditForm()}

      {/* HEADER */}
      <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 border-b border-gray-300 relative">
        {editMode && !isMobile && (
          <button
            onClick={() => startEditItem('userInfo', 0)}
            className="absolute top-4 right-4 p-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-colors shadow-md group"
            title="Edit Personal Information"
          >
            <FaEdit size={16} />
            <span className="absolute -top-8 right-0 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Edit Personal Info
            </span>
          </button>
        )}
        
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1f6e68] tracking-wider uppercase">
            {editableData.firstName || ''} {editableData.lastName || ''}
          </h1>

          {userInfo?.desiredJobTitle && (
            <p className="text-sm sm:text-base md:text-lg mt-1 text-gray-700 tracking-widest uppercase font-medium">
              {userInfo.desiredJobTitle}
            </p>
          )}
        </div>

        {/* CONTACT ROW */}
        <div className="flex flex-col items-center sm:flex-row sm:justify-center sm:space-x-4 md:space-x-10 mt-4 sm:mt-6 text-xs sm:text-sm text-gray-700 space-y-1 sm:space-y-0">
          {editableData.email && (
            <p className="flex items-center justify-center">
              <span className="text-[#1f6e68] font-semibold">Email:</span>{" "}
              <span className="ml-1 truncate max-w-[200px] sm:max-w-none">{editableData.email}</span>
            </p>
          )}

          {userInfo?.phoneNumber && (
            <p className="flex items-center justify-center">
              <span className="text-[#1f6e68] font-semibold">Phone:</span>{" "}
              <span className="ml-1">{userInfo.phoneNumber}</span>
            </p>
          )}

          {userInfo?.Address && (
            <p className="flex items-center justify-center">
              <span className="text-[#1f6e68] font-semibold">Address:</span>{" "}
              <span className="ml-1 truncate max-w-[200px] sm:max-w-none">{userInfo.Address}</span>
            </p>
          )}
        </div>
      </div>

      {/* CONTENT */}
      <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 flex-1 flex flex-col">
        {/* PROFILE SUMMARY */}
        {userInfo?.AboutMe && (
          <div className="mb-6 sm:mb-8 relative group">
            {editMode && !isMobile && (
              <button
                onClick={() => startEditItem('userInfo', 0)}
                className="absolute top-0 right-0 p-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-colors opacity-0 group-hover:opacity-100 shadow-md"
                title="Edit Profile Summary"
              >
                <FaEdit size={14} />
              </button>
            )}
            
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1f6e68] border-b border-gray-300 pb-1 tracking-wider uppercase">
              Profile Summary
            </h2>
            <div className="mt-2 sm:mt-3 text-gray-700 leading-relaxed text-justify whitespace-pre-line text-sm sm:text-base">
              {userInfo.AboutMe}
            </div>
          </div>
        )}

        {/* GRID (Left + Right Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 flex-1">
          {/* LEFT COLUMN */}
          <div className="md:col-span-8 space-y-8 sm:space-y-10">
            {/* EDUCATION */}
            {renderSection(
              'Education',
              'Education',
              Education,
              <FaGraduationCap className="text-[#1f6e68]" size={isMobile ? 16 : 20} />
            )}

            {/* EXPERIENCE - Using new inline editing */}
            {renderExperiencesSection()}

            {/* PROJECTS */}
            {renderSection(
              'Projects',
              'Projects',
              Projects,
              <FaBriefcase className="text-[#1f6e68]" size={isMobile ? 16 : 20} />
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="md:col-span-4 space-y-8 sm:space-y-10">
            {/* SKILLS */}
            {renderSection(
              'Skills',
              'Skills',
              Skills,
              <FaLightbulb className="text-[#1f6e68]" size={isMobile ? 16 : 20} />
            )}

            {/* CERTIFICATIONS */}
            {renderSection(
              'Certifications',
              'Certifications',
              Certifications,
              <FaCertificate className="text-[#1f6e68]" size={isMobile ? 16 : 20} />
            )}
          </div>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer 
        position={isMobile ? "top-center" : "top-right"}
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick={true}
        pauseOnHover={true}
        draggable={true}  
        theme="dark"
        className="z-[10000]"
        style={{ zIndex: 10000 }}
      />
    </div>
  );
};

export default EditableCVTemplate1;