import React, { useState, useEffect } from "react";
import { useAPI } from "../../contextAPI";
import "react-toastify/dist/ReactToastify.css";
import { showConfirmToast, showSuccessToast, showErrorToast } from "./ConfirmToast";
import { 
  FiUser, 
  FiPhone, 
  FiMapPin, 
  FiBriefcase, 
  FiGlobe,
  FiEdit,
  FiSave,
  FiX,
  FiMail,
  FiCalendar,
  FiCheck,
  FiPlus,
  FiRefreshCw
} from "react-icons/fi";

const UserInfoProfile = ({ profileData }) => {
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateUserInfo } = useAPI();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    Address: "",
    Position: "",
    desiredJobLocation: "",
    AboutMe: "",
  });

  const [initialData, setInitialData] = useState({});

  useEffect(() => {
    if (profileData && profileData.userInfo) {
      const initial = {
        firstName: profileData.userInfo.firstName || profileData.firstName || "",
        lastName: profileData.userInfo.lastName || profileData.lastName || "",
        phoneNumber: profileData.userInfo.phoneNumber || "",
        Address: profileData.userInfo.Address || "",
        Position: profileData.userInfo.Position || profileData.userInfo.desiredJobTitle || "",
        desiredJobLocation: profileData.userInfo.desiredJobLocation || "",
        AboutMe: profileData.userInfo.AboutMe || "",
      };
      setFormData(initial);
      setInitialData(initial);
    }
  }, [profileData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const hasChanges = () => {
    return JSON.stringify(formData) !== JSON.stringify(initialData);
  };

  const handleEdit = () => {
    setEditingState(true);
  };

  const handleCancel = () => {
    if (hasChanges()) {
      showConfirmToast(
        "Are you sure you want to cancel? All unsaved changes will be lost.",
        () => {
          setFormData(initialData);
          setEditingState(false);
          showSuccessToast("Changes discarded");
        }
      );
    } else {
      setEditingState(false);
    }
  };

  const validateForm = () => {
    // Validate first name
    if (!formData.firstName.trim()) {
      showErrorToast("First name is required.");
      return false;
    }

    // Validate last name
    if (!formData.lastName.trim()) {
      showErrorToast("Last name is required.");
      return false;
    }

    // Validate phone number
    if (formData.phoneNumber && !formData.phoneNumber.match(/^[+]?[\d\s\-()]+$/)) {
      showErrorToast("Please enter a valid phone number.");
      return false;
    }

    // Validate address
    if (formData.Address && formData.Address.trim().length < 5) {
      showErrorToast("Address must be at least 5 characters long.");
      return false;
    }

    // Validate position
    if (!formData.Position.trim()) {
      showErrorToast("Position/Job Title is required.");
      return false;
    }

    // Validate about me
    if (formData.AboutMe && formData.AboutMe.trim().length < 50) {
      showErrorToast("About Me should be at least 50 characters long.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    showConfirmToast(
      "Are you sure you want to update your personal information?",
      async () => {
        setIsSubmitting(true);

        try {
          const payload = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            phoneNumber: formData.phoneNumber,
            Address: formData.Address,
            Position: formData.Position,
            AboutMe: formData.AboutMe,
            desiredJobLocation: formData.desiredJobLocation,
            desiredJobTitle: formData.Position
          };

          const response = await updateUserInfo(payload);

          if (response?.status === "success") {
            setEditingState(false);
            setInitialData(formData);
            showSuccessToast("Personal information updated successfully!");
            // Refresh the page to show updated data
            setTimeout(() => {
              window.location.reload();
            }, 1500);
          } else {
            showErrorToast(response?.message || "Failed to update user info. Please try again.");
          }
        } catch (error) {
          console.error("Error updating user info:", error);
          const errorMessage = error?.response?.data?.message || 
                              error?.response?.data?.error || 
                              error?.message || 
                              "Error updating user info. Please try again.";
          showErrorToast(errorMessage);
        } finally {
          setIsSubmitting(false);
        }
      }
    );
  };

  const hasExistingData = profileData && profileData.userInfo && (
    profileData.userInfo.firstName ||
    profileData.userInfo.lastName ||
    profileData.userInfo.phoneNumber ||
    profileData.userInfo.Address ||
    profileData.userInfo.AboutMe ||
    profileData.userInfo.Position ||
    profileData.userInfo.desiredJobTitle ||
    profileData.userInfo.desiredJobLocation
  );

  const formatPhoneNumber = (phone) => {
    if (!phone) return "Not provided";
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
  };

  return (
    <div className="space-y-6 h-full">
      {/* Header Actions - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="mb-3 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-white">Personal Information</h3>
          <p className="text-sm sm:text-base text-gray-300">Manage your contact details and professional summary</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editingState ? (
            <button
              onClick={handleEdit}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base min-w-[120px]"
            >
              {hasExistingData ? (
                <>
                  <FiEdit size={16} />
                  <span className="hidden xs:inline">Edit</span>
                </>
              ) : (
                <>
                  <FiPlus size={16} />
                  <span>Add Info</span>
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
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {/* First Name & Last Name Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* First Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  First Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="Enter first name"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Last Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="Enter last name"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Phone Number & Address Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Phone Number */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiPhone className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="+1 (555) 123-4567"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMapPin className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="Address"
                    value={formData.Address}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="City, State, Country"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Position & Work Preference Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Position */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Position/Job Title <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="text-purple-400" size={18} />
                  </div>
                  <input
                    type="text"
                    name="Position"
                    value={formData.Position}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm sm:text-base"
                    placeholder="Software Engineer"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Work Preference */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Work Preference
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiGlobe className="text-purple-400" size={18} />
                  </div>
                  <select
                    name="desiredJobLocation"
                    value={formData.desiredJobLocation}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm sm:text-base"
                    disabled={isSubmitting}
                  >
                    <option value="" className="bg-purple-900">Select work preference</option>
                    <option value="Onsite" className="bg-purple-900">Onsite</option>
                    <option value="Remote" className="bg-purple-900">Remote</option>
                    <option value="Hybrid" className="bg-purple-900">Hybrid</option>
                  </select>
                </div>
              </div>
            </div>

            {/* About Me - Full Width */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">
                About Me <span className="text-gray-400 text-xs sm:text-sm">(Min. 50 characters)</span>
              </label>
              <div className="relative">
                <div className="absolute top-3 left-3 pointer-events-none">
                  <FiUser className="text-purple-400" size={18} />
                </div>
                <textarea
                  name="AboutMe"
                  value={formData.AboutMe}
                  onChange={handleChange}
                  className="pl-10 w-full p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 resize-y text-sm sm:text-base"
                  placeholder="Write a professional summary about yourself, your skills, and career objectives..."
                  rows="5"
                  disabled={isSubmitting}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs sm:text-sm text-gray-400">
                  {formData.AboutMe?.length || 0} characters
                </div>
                {formData.AboutMe?.length < 50 && editingState && (
                  <div className="text-xs sm:text-sm text-yellow-400">
                    (Minimum 50 characters recommended)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons - Stack on mobile, row on larger screens */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-purple-700">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white py-3 px-4 sm:px-6 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FiSave size={18} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className={`flex-1 flex items-center justify-center gap-2 bg-gray-700 text-white py-3 px-4 sm:px-6 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm sm:text-base ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <FiX size={18} />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {hasExistingData ? (
            <>
              {/* User Info Cards - Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {/* Name Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiUser className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Full Name</p>
                      <p className="text-white font-semibold text-lg sm:text-xl truncate">
                        {profileData.userInfo.firstName || profileData.firstName} {profileData.userInfo.lastName || profileData.lastName}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Phone Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiPhone className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Phone Number</p>
                      <p className="text-white font-semibold text-base sm:text-lg truncate">
                        {formatPhoneNumber(profileData.userInfo.phoneNumber)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Address Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiMapPin className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Address</p>
                      <p className="text-white font-semibold text-base sm:text-lg truncate">
                        {profileData.userInfo.Address || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Position Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiBriefcase className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Position</p>
                      <p className="text-white font-semibold text-base sm:text-lg truncate">
                        {profileData.userInfo.Position || profileData.userInfo.desiredJobTitle || "Not set"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiMail className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Email</p>
                      <p className="text-white font-semibold text-base sm:text-lg truncate">
                        {profileData.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Work Preference Card */}
                <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500 rounded-xl p-4 hover:shadow-lg transition-shadow min-h-[120px] flex flex-col justify-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiGlobe className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-purple-300 font-medium mb-1">Work Preference</p>
                      <p className="text-white font-semibold text-base sm:text-lg">
                        {profileData.userInfo.desiredJobLocation || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* About Me Section */}
              {profileData.userInfo.AboutMe && (
                <div className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 sm:p-3 bg-purple-700/50 rounded-lg">
                      <FiUser className="text-purple-300" size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg sm:text-xl font-semibold text-white">Professional Summary</h4>
                      <p className="text-xs sm:text-sm text-gray-300">About me and career objectives</p>
                    </div>
                  </div>
                  <div className="bg-purple-900/20 rounded-lg p-4 sm:p-5">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                      {profileData.userInfo.AboutMe}
                    </p>
                  </div>
                </div>
              )}

              {/* Edit Button at Bottom on Mobile */}
              <div className="sm:hidden pt-4 border-t border-purple-700">
                <button
                  onClick={handleEdit}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B]/50 to-[#2A0202]/50 text-white border border-purple-500 px-4 py-3 rounded-lg font-medium hover:from-[#8682AD]/50 hover:to-[#0F0A3D]/50 transition-colors"
                >
                  <FiEdit size={18} />
                  Edit Information
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-xl p-6 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiUser className="text-purple-300" size={24} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                No Personal Information Yet
              </h3>
              <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm sm:text-base">
                Add your personal details to complete your profile and unlock CV generation features.
              </p>
              <button
                onClick={handleEdit}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-6 py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={18} />
                Add Personal Information
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile-specific CSS */}
      <style jsx>{`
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
          
          .space-y-6 > * + * {
            margin-top: 1.5rem;
          }
          
          /* Improve card readability on mobile */
          .min-h-[120px] {
            min-height: 100px;
          }
          
          /* Better text truncation */
          .truncate {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          
          /* Custom scroll for mobile */
          textarea {
            -webkit-overflow-scrolling: touch;
          }
        }
        
        /* Extra small screens */
        @media (max-width: 360px) {
          .text-lg {
            font-size: 1.125rem;
          }
          
          .text-xl {
            font-size: 1.25rem;
          }
          
          .p-4 {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default UserInfoProfile;