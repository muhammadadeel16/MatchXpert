import React, { useState, useEffect } from "react";
import {
  FaGraduationCap,
  FaBriefcase,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaLightbulb,
  FaCertificate,
  FaEdit,
  FaPlus,
  FaTrash,
  FaSave,
  FaTimes,
  FaUser
} from "react-icons/fa";
import { useAPI } from "../../contextAPI";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CVTemplateElegant = ({ userData, cvRef, editMode = false, onUpdateData }) => {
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

  // Initialize with user data
  useEffect(() => {
    if (userData) {
      setEditableData(userData);
    }
  }, [userData]);

  // Save data to backend
  const saveToBackend = async (dataType, data) => {
    try {
      setIsSaving(true);
      let response;

      switch (dataType) {
        case 'userInfo':
          response = await updateUserInfo(data);
          break;
        case 'education':
          response = await createOrUpdateEducation(data);
          break;
        case 'experience':
          response = await createOrUpdateExperience(data);
          break;
        case 'certifications':
          response = await createOrUpdateCertificates(data);
          break;
        case 'skills':
          response = await createOrUpdateSkills(data);
          break;
        case 'projects':
          response = await createOrUpdateProjects(data);
          break;
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }

      if (response?.status === "success" || response?.status === 200) {
        toast.success("Changes saved successfully!");
        return response;
      } else {
        throw new Error("Failed to save data");
      }
    } catch (error) {
      console.error(`Error saving ${dataType}:`, error);
      toast.error(`Failed to save ${dataType}`);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  // Delete item from backend
  const deleteFromBackend = async (dataType, id) => {
    try {
      let response;
      
      const backendDataTypeMap = {
        'education': 'education',
        'experiences': 'experience',
        'certifications': 'certifications', 
        'skills': 'skills',
        'projects': 'projects'
      };

      const backendDataType = backendDataTypeMap[dataType];
      
      if (!backendDataType) {
        throw new Error(`Unknown data type: ${dataType}`);
      }

      switch (backendDataType) {
        case 'education':
          response = await DeleteEducation(id);
          break;
        case 'experience':
          response = await DeleteExperience(id);
          break;
        case 'certifications':
          response = await DeleteCertification(id);
          break;
        case 'skills':
          response = await DeleteSkill(id);
          break;
        case 'projects':
          response = await DeleteProject(id);
          break;
        default:
          throw new Error(`Unknown data type: ${backendDataType}`);
      }

      if (response?.status === "success") {
        toast.success("Item deleted successfully!");
        return response;
      } else {
        throw new Error("Failed to delete item");
      }
    } catch (error) {
      console.error(`Error deleting ${dataType}:`, error);
      toast.error(`Failed to delete item`);
      throw error;
    }
  };

  // Handle input changes
  const handleInputChange = (section, field, value, index = null) => {
    const updatedData = { ...editableData };
    
    if (index !== null) {
      if (!updatedData[section]) updatedData[section] = [];
      updatedData[section][index] = {
        ...updatedData[section][index],
        [field]: value
      };
    } else if (section === 'userInfo') {
      updatedData.userInfo = {
        ...updatedData.userInfo,
        [field]: value
      };
    } else {
      updatedData[field] = value;
    }

    setEditableData(updatedData);
    if (onUpdateData) {
      onUpdateData(updatedData);
    }
  };

  // Add new item to a section
  const handleAddItem = (section) => {
    const templates = {
      Education: {
        degree: "",
        institution: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        description: ""
      },
      Experiences: {
        jobTitle: "",
        company: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        description: ""
      },
      Certifications: {
        title: "",
        issuer: "",
        dateIssued: new Date().toISOString().split('T')[0],
        expiryDate: "",
        credentialId: "",
        credentialUrl: ""
      },
      Projects: {
        project_name: "",
        description: "",
        start_date: new Date().toISOString().split('T')[0],
        end_date: ""
      },
      Skills: {
        skillName: "",
        category: "",
        proficiency: "Intermediate"
      }
    };

    const updatedData = { ...editableData };
    if (!updatedData[section]) updatedData[section] = [];
    updatedData[section].push(templates[section]);
    
    setEditableData(updatedData);
    setActiveEditSection(section);
    setActiveEditIndex(updatedData[section].length - 1);
    
    if (onUpdateData) {
      onUpdateData(updatedData);
    }
  };

  // Delete item from a section
  const handleDeleteItem = async (section, index) => {
    const item = editableData[section]?.[index];
    if (!item) return;

    const confirmDelete = window.confirm(`Are you sure you want to delete this ${section.toLowerCase()} entry?`);
    if (!confirmDelete) return;

    try {
      if (item.id) {
        await deleteFromBackend(section.toLowerCase(), item.id);
      }

      const updatedData = { ...editableData };
      updatedData[section] = updatedData[section].filter((_, i) => i !== index);
      setEditableData(updatedData);
      
      if (onUpdateData) {
        onUpdateData(updatedData);
      }

      if (activeEditSection === section && activeEditIndex === index) {
        setActiveEditSection(null);
        setActiveEditIndex(null);
      }
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  // Save individual section
  const handleSaveSection = async (section) => {
    try {
      let dataToSave;
      let backendSection;

      switch (section) {
        case 'userInfo':
          dataToSave = editableData.userInfo || {};
          backendSection = 'userInfo';
          break;
        case 'Education':
          dataToSave = editableData.Education || [];
          backendSection = 'education';
          break;
        case 'Experiences':
          dataToSave = editableData.Experiences || [];
          backendSection = 'experience';
          break;
        case 'Certifications':
          dataToSave = editableData.Certifications || [];
          backendSection = 'certifications';
          break;
        case 'Skills':
          dataToSave = editableData.Skills || [];
          backendSection = 'skills';
          break;
        case 'Projects':
          dataToSave = editableData.Projects || [];
          backendSection = 'projects';
          break;
        default:
          return;
      }

      await saveToBackend(backendSection, dataToSave);
      setActiveEditSection(null);
      setActiveEditIndex(null);
    } catch (error) {
      console.error("Error saving section:", error);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setActiveEditSection(null);
    setActiveEditIndex(null);
    setEditableData(userData);
    if (onUpdateData) {
      onUpdateData(userData);
    }
  };

  // Render editable field
  const renderEditableField = (value, onChange, placeholder = "", type = "text", className = "") => {
    if (editMode && activeEditSection !== null) {
      return (
        <input
          type={type}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full p-1 border border-gray-300 rounded text-gray-900 text-sm ${className}`}
          disabled={isSaving}
        />
      );
    }
    return <span className={className}>{value || placeholder}</span>;
  };

  // Render editable textarea
  const renderEditableTextarea = (value, onChange, placeholder = "", className = "") => {
    if (editMode && activeEditSection !== null) {
      return (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className={`w-full p-1 border border-gray-300 rounded text-gray-900 text-sm ${className}`}
          disabled={isSaving}
        />
      );
    }
    return <span className={className}>{value || placeholder}</span>;
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: "short", year: "numeric" });
    } catch {
      return dateString;
    }
  };

  // Timeline component for Education, Experience, Certifications, Projects
  const renderTimeline = (items, title, Icon, arrayName) => {
    return (
      (items?.length > 0 || editMode) && (
        <section className="relative">
          {editMode && (
            <div className="absolute top-0 right-0 flex gap-2">
              <button
                onClick={() => setActiveEditSection(arrayName)}
                className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
              >
                <FaEdit size={14} />
              </button>
              <button
                onClick={() => handleAddItem(arrayName)}
                className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
              >
                <FaPlus size={14} />
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-2">
            <h2 className="flex items-center gap-2 text-[#2F5597] text-lg sm:text-xl font-semibold">
              <Icon /> {title}
            </h2>
          </div>
          <div className="h-[1.5px] bg-gray-300 my-2 sm:my-3"></div>

          <div className="relative ml-6">
            {/* Vertical line */}
            <div className="absolute left-3 top-0 w-[2px] sm:w-[3px] h-full bg-[#2F5597]"></div>

            <div className="space-y-6 sm:space-y-8">
              {items?.map((item, index) => (
                <div key={index} className="relative pl-8 group">
                  {/* Circle */}
                  <div className="absolute left-3 w-3 h-3 sm:w-4 sm:h-4 bg-[#2F5597] rounded-full -translate-x-1/2 top-2 sm:top-3"></div>

                  {/* Delete button */}
                  {editMode && activeEditSection === arrayName && (
                    <button
                      onClick={() => handleDeleteItem(arrayName, index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  )}

                  {/* Content */}
                  <div className="font-bold text-gray-800 text-sm sm:text-base">
                    {renderEditableField(
                      item.degree || item.jobTitle || item.title || item.project_name,
                      (value) => handleInputChange(
                        arrayName, 
                        item.degree ? 'degree' : item.jobTitle ? 'jobTitle' : item.title ? 'title' : 'project_name', 
                        value, 
                        index
                      ),
                      "Enter title...",
                      "text",
                      "font-bold text-gray-800 text-sm sm:text-base"
                    )}
                  </div>
                  
                  {(item.institution || item.company || item.issuer || editMode) && (
                    <div className="text-xs sm:text-sm text-gray-600">
                      {renderEditableField(
                        item.institution || item.company || item.issuer,
                        (value) => handleInputChange(
                          arrayName, 
                          item.institution ? 'institution' : item.company ? 'company' : 'issuer', 
                          value, 
                          index
                        ),
                        item.institution ? "Enter institution..." : item.company ? "Enter company..." : "Enter issuer...",
                        "text",
                        "text-xs sm:text-sm text-gray-600"
                      )}
                    </div>
                  )}
                  
                  {(item.startDate || editMode) && (
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {renderEditableField(
                        item.startDate ? `${formatDate(item.startDate)} – ${item.endDate ? formatDate(item.endDate) : "Present"}` : "Add dates...",
                        (value) => {}, // Date handling would need a more complex component
                        "Add dates...",
                        "text",
                        "text-[10px] sm:text-xs text-gray-500"
                      )}
                    </div>
                  )}
                  
                  {(item.description || editMode) && (
                    <div className="text-xs sm:text-sm text-gray-700 mt-1 bg-slate-100 p-2 rounded">
                      {renderEditableTextarea(
                        item.description,
                        (value) => handleInputChange(arrayName, 'description', value, index),
                        "Enter description...",
                        "text-xs sm:text-sm text-gray-700"
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Empty state for editing */}
              {editMode && (!items || items.length === 0) && (
                <div className="bg-slate-50 p-4 rounded border-2 border-dashed border-gray-300 text-center text-gray-500 text-sm">
                  No {title.toLowerCase()} added yet. Click + to create one.
                </div>
              )}
            </div>
          </div>
        </section>
      )
    );
  };

  const { Skills, Education, Experiences, Certifications, Projects, userInfo, firstName, lastName, email } = editableData || {};

  if (!editableData) {
    return <div className="flex justify-center items-center min-h-[297mm]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2F5597]"></div>
    </div>;
  }

  return (
    <div
      ref={cvRef}
      className="
        mx-auto bg-white shadow-xl font-sans rounded-xl overflow-hidden
        grid grid-cols-1 lg:grid-cols-[260px_1fr]
        w-full max-w-full min-h-[297mm] print:min-h-auto
      "
    >
      {/* Edit Mode Controls */}
      {editMode && (
        <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2">
          <FaEdit className="text-sm" />
          <span className="text-sm font-medium">Edit Mode</span>
          {activeEditSection && (
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => handleSaveSection(activeEditSection)}
                disabled={isSaving}
                className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 disabled:opacity-50 flex items-center gap-1"
              >
                <FaSave size={12} />
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600 disabled:opacity-50 flex items-center gap-1"
              >
                <FaTimes size={12} />
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* LEFT COLUMN */}
      <div className="relative bg-white">
        {/* BLUE TOP SECTION */}
        <div className="bg-[#2F5597] h-60 sm:h-60 w-full relative">
          {/* PROFILE IMAGE */}
          <div className="absolute inset-0 flex items-center justify-center translate-y-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-white shadow-xl bg-white flex items-center justify-center">
              {userInfo?.profileUrl ? (
                <img
                  src={userInfo.profileUrl}
                  className="w-full h-full rounded-full object-cover"
                  alt="Profile"
                />
              ) : (
                <div className="text-[#2F5597] text-center">
                  <FaUser className="text-2xl mx-auto mb-1" />
                  <span className="text-xs font-semibold">PROFILE</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* WHITE BOTTOM SECTION */}
        <div className="p-4 sm:p-6 flex flex-col gap-6">
          {/* NAME + TITLE */}
          <div className="text-center lg:text-left relative">
            {editMode && (
              <div className="absolute top-0 right-0 flex gap-2">
                <button
                  onClick={() => setActiveEditSection('userInfo')}
                  className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                >
                  <FaEdit size={14} />
                </button>
              </div>
            )}
            
            <h1 className="text-xl sm:text-2xl font-semibold text-[#2F5597]">
              {renderEditableField(
                `${firstName || ''} ${lastName || ''}`.trim(),
                (value) => {
                  const [firstName, ...lastNameParts] = value.split(' ');
                  const lastName = lastNameParts.join(' ');
                  handleInputChange(null, 'firstName', firstName || '');
                  handleInputChange(null, 'lastName', lastName || '');
                },
                "Full Name",
                "text",
                "text-xl sm:text-2xl font-semibold text-[#2F5597]"
              )}
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm">
              {renderEditableField(
                userInfo?.desiredJobTitle,
                (value) => handleInputChange('userInfo', 'desiredJobTitle', value),
                "Job Title",
                "text",
                "text-gray-600 text-xs sm:text-sm"
              )}
            </p>
          </div>

          {/* CONTACT */}
          <div className="relative">
            {editMode && (
              <div className="absolute top-0 right-0 flex gap-2">
                <button
                  onClick={() => setActiveEditSection('userInfo')}
                  className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                >
                  <FaEdit size={14} />
                </button>
              </div>
            )}
            
            <h2 className="flex items-center gap-2 text-[#2F5597] font-semibold text-sm sm:text-lg">
              <FaPhone /> Contact
            </h2>
            <div className="h-[1.5px] bg-gray-300 my-2"></div>
            <div className="text-xs sm:text-sm text-gray-700 space-y-2">
              {(userInfo?.phoneNumber || editMode) && (
                <p className="flex items-center gap-2">
                  <FaPhone className="text-[#2F5597]" />
                  {renderEditableField(
                    userInfo?.phoneNumber,
                    (value) => handleInputChange('userInfo', 'phoneNumber', value),
                    "Phone number",
                    "text",
                    "text-xs sm:text-sm"
                  )}
                </p>
              )}
              {(email || editMode) && (
                <p className="flex items-center gap-2">
                  <FaEnvelope className="text-[#2F5597]" />
                  {renderEditableField(
                    email,
                    (value) => handleInputChange(null, 'email', value),
                    "Email address",
                    "text",
                    "text-xs sm:text-sm"
                  )}
                </p>
              )}
              {(userInfo?.Address || editMode) && (
                <p className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-[#2F5597]" />
                  {renderEditableField(
                    userInfo?.Address,
                    (value) => handleInputChange('userInfo', 'Address', value),
                    "Address",
                    "text",
                    "text-xs sm:text-sm"
                  )}
                </p>
              )}
            </div>
          </div>

          {/* ABOUT ME */}
          {(userInfo?.AboutMe || editMode) && (
            <div className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('userInfo')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="flex items-center gap-2 text-[#2F5597] font-semibold text-sm sm:text-lg">
                <FaInfoCircle /> About Me
              </h2>
              <div className="h-[1.5px] bg-gray-300 my-2"></div>
              <div className="text-gray-700 text-xs sm:text-sm leading-relaxed bg-slate-100 p-3 rounded">
                {renderEditableTextarea(
                  userInfo?.AboutMe,
                  (value) => handleInputChange('userInfo', 'AboutMe', value),
                  "Write about yourself...",
                  "text-gray-700 text-xs sm:text-sm leading-relaxed"
                )}
              </div>
            </div>
          )}

          {/* SKILLS */}
          {(Skills?.length > 0 || editMode) && (
            <div className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('Skills')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleAddItem('Skills')}
                    className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="flex items-center gap-2 text-[#2F5597] font-semibold text-sm sm:text-lg">
                <FaLightbulb /> Skills
              </h2>
              <div className="h-[1.5px] bg-gray-300 my-2"></div>
              <ul className="text-xs sm:text-sm text-gray-700 space-y-1">
                {Skills?.map((skill, index) => (
                  <li key={index} className="relative flex items-center justify-between group">
                    <span>
                      •{" "}
                      {renderEditableField(
                        skill.skillName,
                        (value) => handleInputChange('Skills', 'skillName', value, index),
                        "Skill name",
                        "text",
                        "text-xs sm:text-sm"
                      )}
                    </span>
                    {editMode && activeEditSection === 'Skills' && (
                      <button
                        onClick={() => handleDeleteItem('Skills', index)}
                        className="text-red-500 hover:text-red-600 text-xs ml-2"
                      >
                        <FaTrash size={10} />
                      </button>
                    )}
                  </li>
                ))}
                
                {/* Empty state for editing */}
                {editMode && (!Skills || Skills.length === 0) && (
                  <li className="text-gray-500 text-xs italic">
                    No skills added. Click + to add skills.
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="p-4 sm:p-8 bg-[#F7F7F7] flex flex-col gap-8">
        {renderTimeline(Education, "Education", FaGraduationCap, "Education")}
        {renderTimeline(Experiences, "Experience", FaBriefcase, "Experiences")}
        {renderTimeline(Certifications, "Certifications", FaCertificate, "Certifications")}
        {renderTimeline(Projects, "Projects", FaLightbulb, "Projects")}
      </div>

      {/* Saving Indicator */}
      {isSaving && (
        <div className="fixed bottom-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          <span>Saving...</span>
        </div>
      )}
    </div>
  );
};

export default CVTemplateElegant;