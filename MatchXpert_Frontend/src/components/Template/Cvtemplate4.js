import React, { useState, useEffect } from "react";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaUser,
  FaGlobe,
  FaGraduationCap,
  FaBriefcase,
  FaInfoCircle,
  FaLightbulb,
  FaCertificate,
  FaEdit,
  FaPlus,
  FaTrash,
  FaSave,
  FaTimes
} from "react-icons/fa";
import { useAPI } from "../../contextAPI";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ElegantCVTemplate = ({ userData, cvRef, editMode = false, onUpdateData }) => {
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
      return date.getFullYear();
    } catch {
      return dateString;
    }
  };

  const { Skills, Education, Experiences, Certifications, Projects, userInfo, firstName, lastName, email } = editableData || {};

  if (!editableData) {
    return <div className="flex justify-center items-center min-h-[1000px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3498db]"></div>
    </div>;
  }

  return (
    <div
      ref={cvRef}
      className="w-full max-w-full mx-auto bg-white shadow-xl font-sans text-gray-800"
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

      {/* -------------------- HEADER (Name + Image only) -------------------- */}
      <div className="bg-[#2c3e50] text-white px-6 sm:px-8 py-6 sm:py-8 mt-4">
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4 sm:gap-6">
          {/* Name */}
          <div className="flex-1 text-center sm:text-left pt-2 sm:pt-4 relative">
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
            
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 tracking-wide">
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
                "text-3xl sm:text-4xl font-bold mb-2 tracking-wide text-white"
              )}
            </h1>
            {(userInfo?.desiredJobTitle || editMode) && (
              <p className="text-lg sm:text-xl opacity-90 mb-2 border-b-2 border-[#3498db] pb-1 inline-block">
                {renderEditableField(
                  userInfo?.desiredJobTitle,
                  (value) => handleInputChange('userInfo', 'desiredJobTitle', value),
                  "Job Title",
                  "text",
                  "text-lg sm:text-xl opacity-90"
                )}
              </p>
            )}
          </div>

          {/* Profile Photo */}
          <div className="w-28 h-28 sm:w-36 sm:h-36 bg-gradient-to-br from-[#3498db] to-[#2c3e50] rounded-full overflow-hidden border-4 border-white shadow-2xl flex-shrink-0 mx-auto sm:mx-0">
            {userInfo?.profileUrl ? (
              <img
                src={userInfo.profileUrl}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#3498db] to-[#2c3e50] flex items-center justify-center text-white">
                <div className="text-center">
                  <FaUser className="text-3xl sm:text-4xl mx-auto mb-2" />
                  <span className="text-xs font-semibold">PROFILE</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* -------------------- BODY -------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 min-h-[1000px]">

        {/* ---------------- LEFT SIDEBAR ---------------- */}
        <div className="bg-[#f8f9fa] p-4 sm:p-6 col-span-1 border-t sm:border-t-0 sm:border-r border-gray-200 space-y-6">
          {/* Contact Info */}
          <section className="mb-6 sm:mb-8 relative">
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
            
            <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
              Contact
            </h2>
            <div className="space-y-2 text-sm">
              {(userInfo?.phoneNumber || editMode) && (
                <div className="flex items-center gap-3">
                  <FaPhone className="text-[#3498db]" />
                  <span>
                    {renderEditableField(
                      userInfo?.phoneNumber,
                      (value) => handleInputChange('userInfo', 'phoneNumber', value),
                      "Phone number",
                      "text",
                      "text-sm"
                    )}
                  </span>
                </div>
              )}
              {(email || editMode) && (
                <div className="flex items-center gap-3">
                  <FaEnvelope className="text-[#3498db]" />
                  <span>
                    {renderEditableField(
                      email,
                      (value) => handleInputChange(null, 'email', value),
                      "Email address",
                      "text",
                      "text-sm"
                    )}
                  </span>
                </div>
              )}
              {(userInfo?.website || editMode) && (
                <div className="flex items-center gap-3">
                  <FaGlobe className="text-[#3498db]" />
                  <span>
                    {renderEditableField(
                      userInfo?.website,
                      (value) => handleInputChange('userInfo', 'website', value),
                      "Website",
                      "text",
                      "text-sm"
                    )}
                  </span>
                </div>
              )}
              {(userInfo?.Address || editMode) && (
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-[#3498db]" />
                  <span>
                    {renderEditableField(
                      userInfo?.Address,
                      (value) => handleInputChange('userInfo', 'Address', value),
                      "Address",
                      "text",
                      "text-sm"
                    )}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Skills */}
          {(Skills?.length > 0 || editMode) && (
            <section className="mb-6 sm:mb-8 relative">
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
              
              <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
                Skills
              </h2>
              <ul className="text-sm text-gray-700 space-y-1">
                {Skills?.map((skill, index) => (
                  <li key={index} className="relative flex items-center justify-between group">
                    <span>
                      •{" "}
                      {renderEditableField(
                        skill.skillName,
                        (value) => handleInputChange('Skills', 'skillName', value, index),
                        "Skill name",
                        "text",
                        "text-sm"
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
                
                {editMode && (!Skills || Skills.length === 0) && (
                  <li className="text-gray-500 text-sm italic">
                    No skills added. Click + to add skills.
                  </li>
                )}
              </ul>
            </section>
          )}

          {/* Certifications */}
          {(Certifications?.length > 0 || editMode) && (
            <section className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('Certifications')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleAddItem('Certifications')}
                    className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
                Certifications
              </h2>
              <ul className="text-sm text-gray-700 space-y-2">
                {Certifications?.map((cert, index) => (
                  <li key={index} className="relative flex items-center justify-between group">
                    <div>
                      <span className="font-medium">
                        {renderEditableField(
                          cert.title,
                          (value) => handleInputChange('Certifications', 'title', value, index),
                          "Certification title",
                          "text",
                          "font-medium"
                        )}
                      </span>
                      {" - "}
                      <span>
                        {renderEditableField(
                          cert.issuer,
                          (value) => handleInputChange('Certifications', 'issuer', value, index),
                          "Issuer",
                          "text",
                          "text-sm"
                        )}
                      </span>
                    </div>
                    {editMode && activeEditSection === 'Certifications' && (
                      <button
                        onClick={() => handleDeleteItem('Certifications', index)}
                        className="text-red-500 hover:text-red-600 text-xs ml-2"
                      >
                        <FaTrash size={10} />
                      </button>
                    )}
                  </li>
                ))}
                
                {editMode && (!Certifications || Certifications.length === 0) && (
                  <li className="text-gray-500 text-sm italic">
                    No certifications added. Click + to add certifications.
                  </li>
                )}
              </ul>
            </section>
          )}
        </div>

        {/* ---------------- RIGHT CONTENT ---------------- */}
        <div className="p-4 sm:p-8 col-span-2 space-y-8">
          {/* Profile Summary */}
          {(userInfo?.AboutMe || editMode) && (
            <section className="relative">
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
              
              <h2 className="text-xl font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-4 uppercase tracking-wide">
                Profile Summary
              </h2>
              <div className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {renderEditableTextarea(
                  userInfo?.AboutMe,
                  (value) => handleInputChange('userInfo', 'AboutMe', value),
                  "Write about yourself...",
                  "text-sm sm:text-base text-gray-700 leading-relaxed"
                )}
              </div>
            </section>
          )}

          {/* Education */}
          {(Education?.length > 0 || editMode) && (
            <section className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('Education')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleAddItem('Education')}
                    className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="text-xl font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
                Education
              </h2>
              <div className="space-y-5">
                {Education?.map((edu, index) => (
                  <div key={index} className="relative group border-l-4 border-[#3498db] pl-4 py-1">
                    {editMode && activeEditSection === 'Education' && (
                      <button
                        onClick={() => handleDeleteItem('Education', index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    )}
                    <div className="flex justify-between flex-wrap">
                      <p className="font-semibold text-gray-900">
                        {renderEditableField(
                          edu.degree || edu.major,
                          (value) => handleInputChange('Education', 'degree', value, index),
                          "Degree/Major",
                          "text",
                          "font-semibold text-gray-900"
                        )}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {renderEditableField(
                          edu.startDate ? `${new Date(edu.startDate).getFullYear()} - ` : "",
                          (value) => handleInputChange('Education', 'startDate', value, index),
                          "Start Date",
                          "date",
                          "text-gray-600 text-sm"
                        )}
                        {renderEditableField(
                          edu.endDate ? new Date(edu.endDate).getFullYear() : "Present",
                          (value) => handleInputChange('Education', 'endDate', value, index),
                          "End Date",
                          "date",
                          "text-gray-600 text-sm"
                        )}
                      </p>
                    </div>
                    <p className="text-gray-700 font-medium">
                      {renderEditableField(
                        edu.institution,
                        (value) => handleInputChange('Education', 'institution', value, index),
                        "Institution",
                        "text",
                        "text-gray-700 font-medium"
                      )}
                    </p>
                    {(edu.description || editMode) && (
                      <p className="text-gray-600 text-sm mt-1">
                        {renderEditableTextarea(
                          edu.description,
                          (value) => handleInputChange('Education', 'description', value, index),
                          "Description",
                          "text-gray-600 text-sm"
                        )}
                      </p>
                    )}
                  </div>
                ))}
                
                {editMode && (!Education || Education.length === 0) && (
                  <div className="bg-gray-50 p-4 rounded border-2 border-dashed border-gray-300 text-center text-gray-500">
                    No education added. Click + to add education.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Work Experience */}
          {(Experiences?.length > 0 || editMode) && (
            <section className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('Experiences')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleAddItem('Experiences')}
                    className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="text-xl font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
                Work Experience
              </h2>
              <div className="space-y-6">
                {Experiences?.map((exp, index) => (
                  <div key={index} className="relative group border-l-4 border-[#3498db] pl-4 py-1">
                    {editMode && activeEditSection === 'Experiences' && (
                      <button
                        onClick={() => handleDeleteItem('Experiences', index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    )}
                    <div className="flex justify-between flex-wrap">
                      <p className="font-semibold">
                        {renderEditableField(
                          exp.jobTitle,
                          (value) => handleInputChange('Experiences', 'jobTitle', value, index),
                          "Job Title",
                          "text",
                          "font-semibold"
                        )}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {renderEditableField(
                          exp.startDate ? `${new Date(exp.startDate).getFullYear()} - ` : "",
                          (value) => handleInputChange('Experiences', 'startDate', value, index),
                          "Start Date",
                          "date",
                          "text-gray-600 text-sm"
                        )}
                        {renderEditableField(
                          exp.endDate ? new Date(exp.endDate).getFullYear() : "Present",
                          (value) => handleInputChange('Experiences', 'endDate', value, index),
                          "End Date",
                          "date",
                          "text-gray-600 text-sm"
                        )}
                      </p>
                    </div>
                    <p className="text-gray-700 font-medium">
                      {renderEditableField(
                        exp.company,
                        (value) => handleInputChange('Experiences', 'company', value, index),
                        "Company",
                        "text",
                        "text-gray-700 font-medium"
                      )}
                    </p>
                    {(exp.description || editMode) && (
                      <p className="text-gray-600 text-sm mt-1">
                        {renderEditableTextarea(
                          exp.description,
                          (value) => handleInputChange('Experiences', 'description', value, index),
                          "Description",
                          "text-gray-600 text-sm"
                        )}
                      </p>
                    )}
                  </div>
                ))}
                
                {editMode && (!Experiences || Experiences.length === 0) && (
                  <div className="bg-gray-50 p-4 rounded border-2 border-dashed border-gray-300 text-center text-gray-500">
                    No work experience added. Click + to add experience.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Projects */}
          {(Projects?.length > 0 || editMode) && (
            <section className="relative">
              {editMode && (
                <div className="absolute top-0 right-0 flex gap-2">
                  <button
                    onClick={() => setActiveEditSection('Projects')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleAddItem('Projects')}
                    className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600"
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
              
              <h2 className="text-xl font-bold text-[#2c3e50] border-b-2 border-[#3498db] pb-2 mb-2 uppercase tracking-wide">
                Projects
              </h2>
              <div className="space-y-6">
                {Projects?.map((project, index) => (
                  <div key={index} className="relative group border-l-4 border-[#3498db] pl-4 py-1">
                    {editMode && activeEditSection === 'Projects' && (
                      <button
                        onClick={() => handleDeleteItem('Projects', index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    )}
                    <p className="font-semibold">
                      {renderEditableField(
                        project.project_name,
                        (value) => handleInputChange('Projects', 'project_name', value, index),
                        "Project Name",
                        "text",
                        "font-semibold"
                      )}
                    </p>
                    {(project.company || editMode) && (
                      <p className="text-gray-700 font-medium">
                        {renderEditableField(
                          project.company,
                          (value) => handleInputChange('Projects', 'company', value, index),
                          "Company",
                          "text",
                          "text-gray-700 font-medium"
                        )}
                      </p>
                    )}
                    {(project.description || editMode) && (
                      <p className="text-gray-600 text-sm mt-1">
                        {renderEditableTextarea(
                          project.description,
                          (value) => handleInputChange('Projects', 'description', value, index),
                          "Description",
                          "text-gray-600 text-sm"
                        )}
                      </p>
                    )}
                  </div>
                ))}
                
                {editMode && (!Projects || Projects.length === 0) && (
                  <div className="bg-gray-50 p-4 rounded border-2 border-dashed border-gray-300 text-center text-gray-500">
                    No projects added. Click + to add projects.
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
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

export default ElegantCVTemplate;