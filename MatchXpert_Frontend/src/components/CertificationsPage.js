import React, { useState } from "react";
import { useAPI } from "../contextAPI";
import Navbar from "./Navbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
//////////////////////////////// CertificationsPage Component /////////////////////////
const CertificationsPage = () => {
  const { createCertificates } = useAPI();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false); // Loading state

  const [certifications, setCertifications] = useState([
    {
      title: "",
      issuer: "",
      dateIssued: null,
    },
  ]);

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCertifications = [...certifications];
    updatedCertifications[index][name] = value;
    setCertifications(updatedCertifications);
  };

  const handleDateChange = (index, value) => {
    const updatedCertifications = [...certifications];
    updatedCertifications[index].dateIssued = value ? new Date(value) : null;
    setCertifications(updatedCertifications);
  };

  const handleAddCertification = () => {
    setCertifications([
      ...certifications,
      { title: "", issuer: "", dateIssued: null },
    ]);
  };

  const handleDeleteCertification = (index) => {
    const updatedCertifications = certifications.filter((_, i) => i !== index);
    setCertifications(updatedCertifications);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Start loading
    
    try {
      const requestData = {
        certifications: certifications.map((certification) => {
          const formattedDate = certification.dateIssued
            ? certification.dateIssued.toISOString().split("T")[0]
            : null;

          return { ...certification, dateIssued: formattedDate };
        }),
      };

      await createCertificates(requestData);
      toast.success("Certifications saved successfully!");

      setTimeout(() => {
        navigate("/skills");
      }, 2000);
    } catch (error) {
      toast.error("Failed to save certifications. Please try again.");
      console.error("Error:", error);
    } finally {
      setIsLoading(false); // Stop loading regardless of success or error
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
              Certifications
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Add your professional certifications
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {certifications.map((certification, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl p-4 sm:p-6 mb-6 bg-gray-50 shadow-sm"
              >
                {/* Header with Delete Button */}
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Certification #{index + 1}
                  </h3>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCertification(index)}
                      className={`text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors duration-200 ${
                        isLoading ? "cursor-not-allowed opacity-50" : ""
                      }`}
                      title="Delete certification"
                      disabled={isLoading} // Disable during loading
                    >
                      <RiDeleteBin6Line className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="space-y-4 sm:space-y-6">
                  {/* Certification Title and Issuer */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Certification Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        placeholder="e.g., AWS Certified Solutions Architect"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={certification.title}
                        onChange={(e) => handleChange(index, e)}
                        required
                        disabled={isLoading} // Disable during loading
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Issuing Organization <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="issuer"
                        placeholder="e.g., Amazon Web Services"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={certification.issuer}
                        onChange={(e) => handleChange(index, e)}
                        required
                        disabled={isLoading} // Disable during loading
                      />
                    </div>
                  </div>

                  {/* Date Issued */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-gray-700 text-sm font-semibold">
                        Date Issued <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="dateIssued"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
                        value={
                          certification.dateIssued
                            ? certification.dateIssued.toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) => handleDateChange(index, e.target.value)}
                        required
                        disabled={isLoading} // Disable during loading
                      />
                    </div>
                    {/* Empty column for alignment */}
                    <div></div>
                  </div>
                </div>
              </div>
            ))}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                type="button"
                onClick={handleAddCertification}
                className={`w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                  isLoading 
                    ? "bg-gray-400 cursor-not-allowed hover:scale-100" 
                    : "hover:bg-blue-700"
                }`}
                disabled={isLoading} // Disable during loading
              >
                + Add Another Certification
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
              onClick={() => navigate("/skills")}
              className={`text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base transition-colors duration-200 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={isLoading} // Disable during loading
            >
              Skip to Skills →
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

export default CertificationsPage;