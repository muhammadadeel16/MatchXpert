// CertificationsProfile.jsx - Updated with full responsiveness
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
  FiAward,
  FiCalendar,
  FiLink,
  FiHash,
  FiGlobe,
  FiCheck,
  FiAlertTriangle,
  FiClock,
  FiShield
} from "react-icons/fi";

const Certifications = ({ profileData }) => {
  const [formData, setFormData] = useState(profileData.certifications || []);
  const [editingState, setEditingState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasExpiry, setHasExpiry] = useState(
    profileData.certifications?.map(cert => !!cert.expiryDate) || []
  );
  const { createOrUpdateCertificates, DeleteCertification } = useAPI();

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedCertifications = [...formData];
    updatedCertifications[index][name] = value;
    setFormData(updatedCertifications);
  };

  const handleExpiryToggle = (index, checked) => {
    const updatedExpiry = [...hasExpiry];
    updatedExpiry[index] = checked;
    setHasExpiry(updatedExpiry);

    const updatedCertifications = [...formData];
    if (!checked) {
      updatedCertifications[index].expiryDate = "";
    }
    setFormData(updatedCertifications);
  };

  const handleAddCertification = () => {
    setFormData([
      ...formData,
      {
        title: "",
        issuer: "",
        dateIssued: "",
        expiryDate: "",
        credentialId: "",
        credentialUrl: "",
      },
    ]);
    setHasExpiry([...hasExpiry, false]);
  };

  const handleDeleteCertification = (index, certificationId) => {
    showConfirmToast(
      "Are you sure you want to delete this certification?",
      async () => {
        const deletedEntry = formData[index];
        const updatedCertifications = formData.filter((_, i) => i !== index);
        const updatedExpiry = hasExpiry.filter((_, i) => i !== index);

        setFormData(updatedCertifications);
        setHasExpiry(updatedExpiry);

        if (certificationId) {
          try {
            const response = await DeleteCertification(certificationId);
            if (response.status === "success" || response) {
              showSuccessToast("Certification deleted successfully!");
            } else {
              showErrorToast("Failed to delete certification.");
              setFormData([
                ...updatedCertifications.slice(0, index),
                deletedEntry,
                ...updatedCertifications.slice(index),
              ]);
              setHasExpiry([
                ...updatedExpiry.slice(0, index),
                !!deletedEntry.expiryDate,
                ...updatedExpiry.slice(index),
              ]);
            }
          } catch (error) {
            console.error("Error deleting certification:", error);
            showErrorToast("An error occurred while deleting the certification.");
            setFormData([
              ...updatedCertifications.slice(0, index),
              deletedEntry,
              ...updatedCertifications.slice(index),
            ]);
            setHasExpiry([
              ...updatedExpiry.slice(0, index),
              !!deletedEntry.expiryDate,
              ...updatedExpiry.slice(index),
            ]);
          }
        } else {
          showSuccessToast("Certification entry removed.");
        }
      }
    );
  };

  const validateForm = () => {
    for (let i = 0; i < formData.length; i++) {
      const cert = formData[i];

      if (!cert.title || !cert.title.trim()) {
        showErrorToast(`Certification title is required for entry ${i + 1}`);
        return false;
      }

      if (!cert.issuer || !cert.issuer.trim()) {
        showErrorToast(`Issuer/Organization is required for entry ${i + 1}`);
        return false;
      }

      if (!cert.dateIssued) {
        showErrorToast(`Issue date is required for entry ${i + 1}`);
        return false;
      }

      const issueDate = new Date(cert.dateIssued);
      const currentDate = new Date();

      if (issueDate > currentDate) {
        showErrorToast(`Issue date cannot be in the future for entry ${i + 1}`);
        return false;
      }

      if (hasExpiry[i] && cert.expiryDate) {
        const expiryDate = new Date(cert.expiryDate);
        if (expiryDate <= issueDate) {
          showErrorToast(`Expiry date must be after issue date for entry ${i + 1}`);
          return false;
        }
      }

      if (cert.credentialUrl && cert.credentialUrl.trim()) {
        const urlPattern = /^(https?:\/\/)?([\w\-]+(\.[\w\-]+)+)([\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?$/;
        if (!urlPattern.test(cert.credentialUrl.trim())) {
          showErrorToast(`Please enter a valid URL for entry ${i + 1}`);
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
          const response = await createOrUpdateCertificates(formData);
          if (response.status === 200 || response.status === "success" || response) {
            showSuccessToast("Certifications updated successfully!");
            setEditingState(false);
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            showErrorToast("Failed to update certifications.");
          }
        } catch (error) {
          console.error("Error updating certifications:", error);
          showErrorToast(
            error?.response?.data?.message ||
              "An error occurred while updating certifications."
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
        setFormData(profileData.certifications || []);
        setHasExpiry(
          profileData.certifications?.map((cert) => !!cert.expiryDate) || []
        );
        setEditingState(false);
        showSuccessToast("Changes discarded");
      }
    );
  };

  const isCertificationExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const isCertificationExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.setDate(today.getDate() + 30));
    return expiry <= thirtyDaysFromNow && expiry >= new Date();
  };

  return (
    <div className="space-y-4 md:space-y-6 h-full">
      {/* Custom CSS for responsive scrollbars */}
      <style jsx>{`
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        
        @media (max-width: 640px) {
          .responsive-text {
            font-size: 0.875rem;
          }
          .responsive-padding {
            padding: 0.75rem;
          }
        }
      `}</style>

      {/* Header Actions - Responsive */}
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 md:gap-4 mb-4 md:mb-6">
        <div className="mb-3 xs:mb-0">
          <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-white">Certifications</h3>
          <p className="text-xs xs:text-sm text-gray-300 mt-1">
            Showcase your professional certifications and licenses
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3 w-full xs:w-auto">
          {!editingState ? (
            <button
              onClick={() => setEditingState(true)}
              className="flex-1 xs:flex-none flex items-center justify-center gap-1 xs:gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-3 xs:px-4 py-2 rounded-lg hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm xs:text-base min-w-[140px]"
            >
              {formData.length > 0 ? (
                <>
                  <FiEdit size={14} className="xs:size-4" />
                  <span className="hidden xs:inline">Edit</span>
                  <span className="xs:hidden">Edit Certifications</span>
                </>
              ) : (
                <>
                  <FiPlus size={14} className="xs:size-4" />
                  <span>Add Certification</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleCancel}
              disabled={isSubmitting}
              className="flex-1 xs:flex-none flex items-center justify-center gap-1 xs:gap-2 bg-gray-700 text-white px-3 xs:px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm xs:text-base min-w-[120px]"
            >
              <FiX size={14} className="xs:size-4" />
              <span>Cancel</span>
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            className="flex-1 xs:flex-none flex items-center justify-center gap-1 xs:gap-2 bg-purple-900/50 text-white border border-purple-500 px-3 xs:px-4 py-2 rounded-lg hover:bg-purple-800/50 transition-colors text-sm xs:text-base min-w-[120px]"
          >
            <FiRefreshCw size={14} className="xs:size-4" />
            <span className="hidden xs:inline">Refresh</span>
            <span className="xs:hidden">Reload</span>
          </button>
        </div>
      </div>

      {editingState ? (
        <div className="space-y-4 md:space-y-6 max-h-[calc(100vh-180px)] md:max-h-[calc(100vh-200px)] overflow-y-auto pr-1 md:pr-2 hide-scrollbar">
          {formData.map((cert, index) => (
            <div
              key={index}
              className="bg-purple-900/20 border border-purple-500 rounded-lg md:rounded-xl p-3 sm:p-4 md:p-6 space-y-3 md:space-y-4"
            >
              <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-2 md:gap-0 mb-3 md:mb-4">
                <h3 className="text-base md:text-lg font-semibold text-white">
                  Certification {index + 1}
                </h3>
                <button
                  onClick={() => handleDeleteCertification(index, cert.id)}
                  disabled={isSubmitting}
                  className="flex items-center gap-1 xs:gap-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base self-end xs:self-auto"
                >
                  <RiDeleteBin6Line size={16} className="md:size-[18px]" />
                  <span>Delete</span>
                </button>
              </div>

              {/* Title */}
              <div className="space-y-1 md:space-y-2">
                <label className="block text-xs md:text-sm font-medium text-gray-300">
                  Certification Title <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiAward className="text-purple-400" size={16} className="md:size-[18px]" />
                  </div>
                  <input
                    type="text"
                    name="title"
                    value={cert.title}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm md:text-base"
                    placeholder="e.g., AWS Certified Solutions Architect"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Issuer */}
              <div className="space-y-1 md:space-y-2">
                <label className="block text-xs md:text-sm font-medium text-gray-300">
                  Issuing Organization <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiGlobe className="text-purple-400" size={16} className="md:size-[18px]" />
                  </div>
                  <input
                    type="text"
                    name="issuer"
                    value={cert.issuer}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm md:text-base"
                    placeholder="e.g., Amazon Web Services"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Dates - Responsive Grid */}
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 md:gap-4">
                <div className="space-y-1 md:space-y-2">
                  <label className="block text-xs md:text-sm font-medium text-gray-300">
                    Issue Date <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="text-purple-400" size={16} className="md:size-[18px]" />
                    </div>
                    <input
                      type="date"
                      name="dateIssued"
                      value={cert.dateIssued ? cert.dateIssued.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      max={new Date().toISOString().split("T")[0]}
                      className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm md:text-base"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-1 md:space-y-2">
                  <label className="block text-xs md:text-sm font-medium text-gray-300">
                    Expiry Date
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiCalendar className="text-purple-400" size={16} className="md:size-[18px]" />
                    </div>
                    <input
                      type="date"
                      name="expiryDate"
                      value={cert.expiryDate ? cert.expiryDate.split("T")[0] : ""}
                      onChange={(e) => handleChange(e, index)}
                      min={cert.dateIssued ? cert.dateIssued.split("T")[0] : ""}
                      disabled={!hasExpiry[index] || isSubmitting}
                      className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-sm md:text-base disabled:bg-purple-900/20 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Has Expiry Checkbox */}
              <div className="flex items-center gap-2 md:gap-3 pt-1">
                <input
                  type="checkbox"
                  id={`has-expiry-${index}`}
                  checked={hasExpiry[index] || false}
                  onChange={(e) => handleExpiryToggle(index, e.target.checked)}
                  className="w-4 h-4 md:w-5 md:h-5 text-purple-600 bg-purple-900/30 border-purple-500 rounded focus:ring-purple-500 focus:ring-1 md:focus:ring-2"
                  disabled={isSubmitting}
                />
                <label
                  htmlFor={`has-expiry-${index}`}
                  className={`text-xs md:text-sm text-gray-300 ${isSubmitting ? "opacity-50" : ""}`}
                >
                  This certification has an expiry date
                </label>
              </div>

              {/* Credential ID */}
              <div className="space-y-1 md:space-y-2">
                <label className="block text-xs md:text-sm font-medium text-gray-300">
                  Credential ID{" "}
                  <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiHash className="text-purple-400" size={16} className="md:size-[18px]" />
                  </div>
                  <input
                    type="text"
                    name="credentialId"
                    value={cert.credentialId || ""}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm md:text-base"
                    placeholder="Certificate or license number"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Credential URL */}
              <div className="space-y-1 md:space-y-2">
                <label className="block text-xs md:text-sm font-medium text-gray-300">
                  Credential URL{" "}
                  <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLink className="text-purple-400" size={16} className="md:size-[18px]" />
                  </div>
                  <input
                    type="url"
                    name="credentialUrl"
                    value={cert.credentialUrl || ""}
                    onChange={(e) => handleChange(e, index)}
                    className="pl-9 md:pl-10 w-full p-2 md:p-3 bg-purple-900/30 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 text-sm md:text-base"
                    placeholder="https://example.com/verify"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Action Buttons - Responsive */}
          <div className="space-y-3 md:space-y-4 pt-4 md:pt-6 border-t border-purple-700">
            <button
              onClick={handleAddCertification}
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-2 md:py-3 rounded-lg font-medium transition-colors text-sm md:text-base ${
                isSubmitting 
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-green-700/50 to-green-900/50 text-white border border-green-500 hover:from-green-600/50 hover:to-green-800/50"
              }`}
            >
              <FiPlus size={16} className="md:size-[18px]" />
              Add Another Certification
            </button>
            <div className="flex flex-col xs:flex-row gap-3 md:gap-4">
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || formData.length === 0}
                className={`flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white py-2 md:py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm md:text-base ${
                  isSubmitting || formData.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3 h-3 md:w-4 md:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="hidden xs:inline">Saving...</span>
                    <span className="xs:hidden">Saving</span>
                  </>
                ) : (
                  <>
                    <FiSave size={16} className="md:size-[18px]" />
                    <span>Save All Changes</span>
                  </>
                )}
              </button>
              <button
                onClick={handleCancel}
                disabled={isSubmitting}
                className={`flex-1 flex items-center justify-center gap-2 bg-gray-700 text-white py-2 md:py-3 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm md:text-base ${
                  isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <FiX size={16} className="md:size-[18px]" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 md:space-y-6">
          {formData.length > 0 ? (
            <>
              {/* Certification Cards - Responsive */}
              <div className="space-y-4 md:space-y-6 max-h-[calc(100vh-250px)] md:max-h-[calc(100vh-300px)] overflow-y-auto hide-scrollbar">
                {formData.map((cert, index) => (
                  <div
                    key={index}
                    className={`bg-purple-900/30 border rounded-lg md:rounded-xl p-3 sm:p-4 md:p-6 hover:shadow-lg transition-shadow ${
                      isCertificationExpired(cert.expiryDate)
                        ? "border-red-500"
                        : isCertificationExpiringSoon(cert.expiryDate)
                        ? "border-yellow-500"
                        : "border-purple-500"
                    }`}
                  >
                    <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-3 mb-3 md:mb-4">
                      <div className="flex items-start gap-3 md:gap-4">
                        <div className="p-2 md:p-3 bg-purple-700/50 rounded-lg flex-shrink-0">
                          <FiAward className="text-purple-300" size={20} className="md:size-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base sm:text-lg md:text-xl font-semibold text-white break-words">
                            {cert.title}
                          </h4>
                          <div className="flex items-center gap-2 md:gap-3 mt-1 md:mt-2">
                            <div className="flex items-center gap-1 md:gap-2 text-purple-300">
                              <FiGlobe size={14} className="md:size-4" />
                              <span className="text-xs md:text-sm font-medium truncate">
                                {cert.issuer}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 xs:gap-2 self-start">
                        {isCertificationExpired(cert.expiryDate) && (
                          <span className="bg-gradient-to-r from-red-700/30 to-red-900/30 text-red-300 border border-red-500 text-xs px-2 py-1 rounded-full whitespace-nowrap">
                            Expired
                          </span>
                        )}
                        {isCertificationExpiringSoon(cert.expiryDate) && (
                          <span className="bg-gradient-to-r from-yellow-700/30 to-yellow-900/30 text-yellow-300 border border-yellow-500 text-xs px-2 py-1 rounded-full whitespace-nowrap">
                            Expiring Soon
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col xs:flex-row xs:items-center gap-2 md:gap-4 text-xs md:text-sm text-gray-300 mt-2">
                      <div className="flex items-center gap-1 md:gap-2">
                        <FiCalendar className="text-purple-400" size={14} className="md:size-4" />
                        <span>
                          Issued:{" "}
                          {cert.dateIssued
                            ? new Date(cert.dateIssued).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </span>
                      </div>
                      {cert.expiryDate && (
                        <div className="flex items-center gap-1 md:gap-2">
                          <FiCalendar className="text-purple-400" size={14} className="md:size-4" />
                          <span>
                            Expires:{" "}
                            {new Date(cert.expiryDate).toLocaleDateString("en-US", {
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      )}
                    </div>

                    {cert.credentialId && (
                      <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-300 mt-2">
                        <FiHash className="text-purple-400" size={14} className="md:size-4" />
                        <span className="break-all">ID: {cert.credentialId}</span>
                      </div>
                    )}

                    {cert.credentialUrl && (
                      <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-purple-700">
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 md:gap-2 text-purple-300 hover:text-purple-200 hover:underline transition-colors text-sm"
                        >
                          <FiLink size={14} className="md:size-4" />
                          <span>View Credential</span>
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500 rounded-lg md:rounded-xl p-4 sm:p-6 md:p-8 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-700/50 to-indigo-700/50 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <FiAward className="text-purple-300" size={20} className="sm:size-7 md:size-8" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-1 sm:mb-2">
                No Certifications Added Yet
              </h3>
              <p className="text-gray-300 mb-4 sm:mb-6 text-xs sm:text-sm max-w-md mx-auto">
                Add your professional certifications and licenses to showcase your qualifications and expertise.
              </p>
              <button
                onClick={() => setEditingState(true)}
                className="inline-flex items-center justify-center gap-1 sm:gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                <FiPlus size={16} className="sm:size-[18px]" />
                Add Certification
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Certifications;