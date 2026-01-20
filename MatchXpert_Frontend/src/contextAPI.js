
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const APIContext = createContext();

const APIProvider = ({ children }) => {
  // User state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Credits state - always show 0 if not available
  const [credits, setCredits] = useState(0);

  // File ID state
  const [fileId, setFileId] = useState(null);

  // Refresh Credits - updates the credits state
  const refreshCredits = async () => {
    if (user) {
        try {
            const response = await axios.get(
                `${process.env.REACT_APP_API_URL}/user/credits`,
                {
                    headers: {
                        Authorization: `Bearer ${user?.data.token}`,
                    },
                }
            );
            console.log('✅ Credits fetched:', response.data);
            const userCredits = response.data.data.credits || 0;
            setCredits(userCredits);
            return userCredits;
        } catch (error) {
            console.error("❌ Error refreshing credits:", error.response?.data || error.message);
            setCredits(0);
            return 0;
        }
    }
    setCredits(0);
    return 0;
  };

  // Use effect to handle storing user data in localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user)); // Save user data to localStorage
      // Fetch credits when user logs in
      refreshCredits();
    } else {
      localStorage.removeItem("user"); // Clear user data from localStorage when logged out
      setCredits(0);
    }
  }, [user]);

  // Function to get Authorization headers
  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${user?.data.token}`,
    },
  });

  // Register function for new users
  const register = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/user/register`,
      data
    );
    return response.data;
  };

  // OTP verification
  const verifyOTP = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/user/verify-otp`,
      data,
      getConfig()
    );
    return response.data;
  };

  // Login function to authenticate users
  const Login = async (credentials) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/user/login`,
        credentials
      );
      const userData = response.data;

      // Save user data to context and localStorage
      setUser(userData);
      return userData;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const Logout = () => {
    // Get current user ID before clearing
    const currentUserId = user?.data?.id;
    
    // Clear all user data from state
    setUser(null);
    setFileId(null);
    
    // Clear localStorage
    localStorage.removeItem("user");
    
    // Clear all cached profile data for current user
    if (currentUserId) {
      localStorage.removeItem(`profileData_${currentUserId}`);
    }
    localStorage.removeItem('lastProfileUserId');
    
    // Clear tutorial cache if exists
    localStorage.removeItem('hasSeenProfileTutorial');
    
    console.log("Logged out and cleared cache for user:", currentUserId);
  };

  // Add these new functions inside the APIProvider
  const checkFirstTimeVisit = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/user/first-time-visit`,
        getConfig()
      );
      return response.data.isFirstTime; // Return the first-time visit status
    } catch (error) {
      console.error("Error checking first-time visit:", error);
      throw error;
    }
  };

  const completeFirstTimeVisit = async () => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/user/complete-first-time-visit`,
        {},
        getConfig()
      );
      return response.data; // Confirmation of first-time visit completion
    } catch (error) {
      console.error("Error completing first-time visit:", error);
      throw error;
    }
  };

  // Password reset request function
  const requestPasswordReset = async (email) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/user/request-password-reset`,
      { email }
    );
    return response.data;
  };

  // Verify OTP for password reset
  const verifyOtp = async (email, otp) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/user/verify-password-reset-otp`,
      { email, otp }
    );
    return response.data;
  };

  // Reset password function
  const resetPassword = async (email, newPassword) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/user/reset-password`,
      { email, newPassword }
    );
    return response.data;
  };

  const createUserInfo = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/userInfo`,
      data,
      getConfig()
    );
    return response.data;
  };

  // Create or update user personal info
  
const updateUserInfo = async (data) => {
  console.log("Updating user info:", data);
  
  try {
    // Transform data to match backend expectations
    const backendData = {
      phoneNumber: data.phoneNumber || '',
      Address: data.Address || '',
      Position: data.desiredJobTitle || '', // Map desiredJobTitle to Position
      AboutMe: data.AboutMe || '',
      desiredJobTitle: data.desiredJobTitle || '',
      desiredJobLocation: data.desiredJobLocation || ''
    };

    console.log("Sending user info to backend:", backendData);

    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateUserInfo`,
      backendData,
      getConfig()
    );
    console.log("User info update response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in updateUserInfo:", error);
    console.error("Error response data:", error.response?.data);
    throw new Error(error.response?.data?.message || "Failed to update user information.");
  }
};
  // upload image
  const updateProfileImage = async (formData) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/userinfo/upload-profile-image`,
        formData,
        getConfig(), // FormData containing the image file
        {
          headers: {
            "Content-Type": "multipart/form-data", // Ensure the correct header
          },
        }
      );
      return response.data;
    } catch (error) {
      throw new Error("Error uploading profile image");
    }
  };

  // Create education details
  const createEducation = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/education`,
      data,
      getConfig()
    );
    return response.data;
  };

const createOrUpdateEducation = async (data) => {
  console.log("Updating education data:", data);
  
  try {
    // Check if data is an array (from frontend) 
    let educations;
    if (Array.isArray(data)) {
      educations = data; // Use the array directly
    } else {
      // If it's an object with educations property, extract the array
      educations = data.educations || [];
    }

    // Clean education data - ensure all required fields are present
    const cleanedEducations = educations
      .filter(edu => {
        // Check if all required fields are present and valid
        const hasRequired = edu.institution && edu.institution.trim() !== '' && 
                          edu.degree && edu.degree.trim() !== '' && 
                          edu.startDate;
        
        if (!hasRequired) {
          console.warn('Skipping education entry missing required fields:', edu);
        }
        
        return hasRequired;
      })
      .map(edu => {
        // Format the education object exactly as backend expects
        const cleanEdu = {
          id: edu.id || undefined,
          institution: edu.institution.trim(),
          degree: edu.degree.trim(),
          fieldOfStudy: edu.fieldOfStudy ? edu.fieldOfStudy.trim() : null,
          startDate: edu.startDate.includes('T') ? edu.startDate.split('T')[0] : edu.startDate,
          endDate: edu.endDate ? (edu.endDate.includes('T') ? edu.endDate.split('T')[0] : edu.endDate) : null,
          // Include grade if you want to save it (backend doesn't use it currently)
          grade: edu.grade || null,
          gradeType: edu.gradeType || 'percentage'
        };

        return cleanEdu;
      });

    // Check if we have any valid education entries after cleaning
    if (cleanedEducations.length === 0) {
      throw new Error('No valid education entries to save. Please check that all entries have institution, degree, and start date.');
    }

    // Send the ARRAY directly, not wrapped in an object
    const finalRequestData = cleanedEducations;

    console.log("Final education data to send (ARRAY):", finalRequestData);

    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateEducation`,
      finalRequestData, // Send array directly
      getConfig()
    );
    
    console.log("Education update response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in createOrUpdateEducation:", error);
    console.error("Error response data:", error.response?.data);
    
    throw new Error(error.response?.data?.message || error.response?.data?.error || error.message || "Failed to save or update education.");
  }
};

 const DeleteEducation = async (id) => {
  try {
    if (!id) throw new Error("Education ID is required.");

    const response = await axios.delete(
      `${process.env.REACT_APP_API_URL}/userinfo/deleteEducation/${id}`,
      getConfig() // include authentication headers
    );

    return response.data;
  } catch (error) {
    console.error("Error in DeleteEducation:", error);
    throw new Error(error.response?.data?.error || "Failed to delete education.");
  }
};

  // Create work experience
  const createExperience = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/experience`,
      data,
      getConfig()
    );
    return response.data;
  };

  const createOrUpdateExperience = async (data) => {
  try {
    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateExperience`, // Fixed URL
      data,
      getConfig()
    );
    return response.data;
  } catch (error) {
    console.error("Error in createOrUpdateExperience:", error);
    throw new Error("Failed to save or update experience.");
  }
};
 const DeleteExperience = async (experienceId) => {
  try {
    if (!experienceId) throw new Error("Experience ID is required for deletion.");

    const response = await axios.delete(
      `${process.env.REACT_APP_API_URL}/userinfo/experience/${experienceId}`,
      getConfig()
    );

    return response.data; // { status: "success", message: "Experience deleted successfully" }
  } catch (error) {
    console.error("Error in DeleteExperience:", error);
    throw new Error(error?.response?.data?.error || "Failed to delete experience.");
  }
};

  // Create certificates
  const createCertificates = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/certificates`,
      data,
      getConfig()
    );
    return response.data;
  };
const createOrUpdateCertificates = async (data) => {
  console.log("Updating certificates data:", data);

  try {
    // Check if data is an array (from frontend) 
    let certifications;
    if (Array.isArray(data)) {
      certifications = data; // Use the array directly
    } else {
      // If it's an object with certifications property, extract the array
      certifications = data.certifications || [];
    }

    // Clean certificates data - only include fields that backend accepts
    const cleanedCertifications = certifications
      .filter(cert => {
        // Check if all required fields are present
        const hasRequired = cert.title && cert.title.trim() !== '' && 
                          cert.issuer && cert.issuer.trim() !== '' && 
                          cert.dateIssued;
        
        if (!hasRequired) {
          console.warn('Skipping certification missing required fields:', cert);
        }
        
        return hasRequired;
      })
      .map(cert => {
        // Only include fields that the backend currently handles
        const cleanCert = {
          id: cert.id || undefined,
          title: cert.title.trim(),
          issuer: cert.issuer.trim(),
          dateIssued: cert.dateIssued.includes('T') ? cert.dateIssued.split('T')[0] : cert.dateIssued
          // Note: Backend doesn't currently handle expiryDate, credentialId, credentialUrl
        };

        return cleanCert;
      });

    // Check if we have any valid certification entries after cleaning
    if (cleanedCertifications.length === 0) {
      throw new Error('No valid certification entries to save. Please check that all entries have title, issuer, and date issued.');
    }

    // Send the ARRAY directly, not wrapped in an object
    const finalRequestData = cleanedCertifications;

    console.log("Final certificates data to send (ARRAY):", finalRequestData);

    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateCertificates`,
      finalRequestData, // Send array directly
      getConfig()
    );

    console.log("Certificates update response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in createOrUpdateCertificates:", error);
    console.error("Error response data:", error.response?.data);
    
    throw new Error(error.response?.data?.message || error.response?.data?.error || error.message || "Failed to save or update certificates.");
  }
};
const DeleteCertification = async (certificationId) => {
  try {
    if (!certificationId) throw new Error("Certification ID is required for deletion.");

    const response = await axios.delete(
      `${process.env.REACT_APP_API_URL}/userinfo/certification/${certificationId}`,
      getConfig()
    );

    return response.data; // { status: "success", message: "Certification deleted successfully" }
  } catch (error) {
    console.error("Error in DeleteCertification:", error);
    throw new Error(error?.response?.data?.error || "Failed to delete certification.");
  }
};


  // Create skills
  const createSkills = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/skills`,
      data,
      getConfig()
    );
    return response.data;
  };

const createOrUpdateSkills = async (data) => {
  console.log("Updating skills data:", data);
  
  try {
    // Use PUT for updating existing skills
    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateSkills`,
      data,
      getConfig()
    );
    
    console.log("Skills update response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in createOrUpdateSkills:", error);
    console.error("Error response data:", error.response?.data);
    
    const errorMessage = error.response?.data?.message || 
                        "Failed to update skills. Please try again.";
    throw new Error(errorMessage);
  }
};

 const DeleteSkill = async (id) => {
  try {
    if (!id) throw new Error("Skill ID is required.");
    
    const response = await axios.delete(
      `${process.env.REACT_APP_API_URL}/userinfo/deleteSkill/${id}`, // match backend route
      getConfig() // Include authentication headers
    );

    return response.data;
  } catch (error) {
    console.error("Error in DeleteSkill:", error);
    throw new Error(
      error.response?.data?.error || "Failed to delete skill."
    );
  }
};


  // Create projects
  const createProjects = async (data) => {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/userinfo/projects`,
      data,
      getConfig()
    );
    return response.data;
  };

  const createOrUpdateProjects = async (data) => {
  console.log("Updating projects data:", data);
  
  try {
    // Transform projects data to match backend structure
    const cleanedProjects = data.map(project => ({
      id: project.id || undefined, // Only include id if it exists and is valid
      project_name: project.project_name || '',
      start_date: project.start_date || new Date().toISOString().split('T')[0],
      end_date: project.end_date || null,
      description: project.description || ''
    })).filter(project => project.project_name && project.project_name.trim() !== '');

    const requestData = {
      projects: cleanedProjects
    };

    console.log("Cleaned projects data for backend:", requestData);

    const response = await axios.put(
      `${process.env.REACT_APP_API_URL}/userinfo/UpdateProjects`,
      requestData,
      getConfig()
    );
    
    console.log("Projects update response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in createOrUpdateProjects:", error);
    console.error("Error response data:", error.response?.data);
    throw new Error(error.response?.data?.error || "Failed to save or update projects.");
  }
};

 const DeleteProject = async (projectId) => {
  if (!projectId) throw new Error("Project ID is required.");

  try {
    const response = await axios.delete(
      `${process.env.REACT_APP_API_URL}/userinfo/projects/${projectId}`,
      getConfig() // your auth headers or token config
    );
    return response.data; // Expected: { status: "success", message: "Project deleted successfully" }
  } catch (error) {
    console.error("Error deleting project:", error);
    throw new Error(error?.response?.data?.error || "Failed to delete project.");
  }
};



  // Generate CV
  // In your contextAPI.js file
const createCV = async (type = "free") => {
  try {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/cv/generate-cv`,
      { type }, // Send the type parameter
      {
        headers: { Authorization: `Bearer ${user?.data.token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error generating CV:", error);
    throw error;
  }
};

  // Analyze CV
  const analyzeCV = async (jobDescription, resumeFile) => {
    const formData = new FormData();
    formData.append("jobDescription", jobDescription);
    formData.append("cv", resumeFile);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/analysis/upload-cv`,
        formData,
        getConfig(),
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      console.log("Response Data:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error analyzing CV:", error);
      throw error;
    }
  };

 const ReWriteCV = async (fileId) => {
  console.log("Fetching rewritten CV for fileId:", fileId);
  try {
    const response = await axios.get(
      `${process.env.REACT_APP_API_URL}/analysis/download-cv/${fileId}`,
      {
        headers: { 
          Authorization: `Bearer ${user?.data.token}` 
        }
      }
    );
    console.log("Rewritten CV Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error getting CV data:", error);
    
    // Handle specific error cases
    if (error.response?.status === 403) {
      throw new Error("INSUFFICIENT_CREDITS");
    } else if (error.response?.status === 404) {
      throw new Error("CV_NOT_FOUND");
    } else {
      throw error;
    }
  }
};

  const PlanPrice = async (id) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/stripe/payment`,
        { userId: id },
        getConfig()
      );
      return response.data;
    } catch (error) {
      console.error("Error in Purchasing Plan:", error);
      throw new Error("Failed to Subscribe Plan.");
    }
  };


// Parse and save CV
const parseAndSaveCV = async (cvFile) => {
  const formData = new FormData();
  formData.append("cv", cvFile);

  try {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/analysis/analyze-cv`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${user?.data.token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error parsing CV:", error);
    throw error;
  }
};

// Parse and save experience letter
const parseAndSaveExperience = async (experienceLetterFile) => {
  const formData = new FormData();
  formData.append("experienceLetter", experienceLetterFile);

  try {
    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/analysis/experience-letter/uploads`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${user?.data.token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error parsing experience letter:", error);
    throw error;
  }
};

// Update your API context file with these functions
const parseCV = async (file) => {
    const formData = new FormData();
    formData.append("cv", file);

    try {
        const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/analysis/cv/preview`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${user?.data.token}`,
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error parsing CV:", error);
        throw error;
    }
};

const saveCV = async (cvData) => {
    try {
        // Send the full data structure including CV_JSON and Analysis
        const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/analysis/cv/save`,
            {
                CV_JSON: cvData.CV_JSON,
                Analysis: cvData.Analysis || {}
            },
            {
                headers: {
                    Authorization: `Bearer ${user?.data.token}`,
                    "Content-Type": "application/json",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error saving CV:", error);
        throw error;
    }
};

const parseExperience = async (file) => {
    const formData = new FormData();
    formData.append("experienceLetter", file);

    try {
        const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/analysis/experience/preview`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${user?.data.token}`,
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error parsing experience letter:", error);
        throw error;
    }
};

const saveExperience = async (experienceData) => {
    try {
        // Send experiences array as root level property
        const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/analysis/experience/save`,
            {
                experiences: experienceData.experiences || []
            },
            {
                headers: {
                    Authorization: `Bearer ${user?.data.token}`,
                    "Content-Type": "application/json",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error saving experience:", error);
        throw error;
    }
};

// Get User Credits
const getUserCredits = async () => {
    try {
        const response = await axios.get(
            `${process.env.REACT_APP_API_URL}/user/credits`,
            getConfig()
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching user credits:", error);
        throw error;
    }
};

// Get Credit Packages
const getCreditPackages = async () => {
    try {
        const response = await axios.get(
            `${process.env.REACT_APP_API_URL}/stripe/packages`
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching credit packages:", error);
        throw error;
    }
};

// Create Checkout Session
const createCheckoutSession = async (packageType, priceId = null) => {
    try {
        const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/stripe/create-checkout-session`,
            { packageType, priceId },
            getConfig()
        );
        return response.data;
    } catch (error) {
        console.error("Error creating checkout session:", error);
        throw error;
    }
};

// Verify Payment Session
const verifyPaymentSession = async (sessionId) => {
    try {
        const response = await axios.get(
            `${process.env.REACT_APP_API_URL}/stripe/verify-session?session_id=${sessionId}`,
            getConfig()
        );
        return response.data;
    } catch (error) {
        console.error("Error verifying payment session:", error);
        throw error;
    }
};

  // Provider value that includes all the API functions
  const provider = {
    user,
    credits,
    refreshCredits,

    fileId,
    setFileId,

    setUser,
    register,

    verifyOTP,

    Login,
    Logout,

    checkFirstTimeVisit,
    completeFirstTimeVisit,

    requestPasswordReset,
    verifyOtp,
    resetPassword,

    updateUserInfo,
    createUserInfo,
    updateProfileImage,

    createEducation,
    createOrUpdateEducation,
    DeleteEducation,

    createExperience,
    createOrUpdateExperience,
    DeleteExperience,

    createCertificates,
    createOrUpdateCertificates,
    DeleteCertification,

    createSkills,
    createOrUpdateSkills,
    DeleteSkill,

    createProjects,
    createOrUpdateProjects,
    DeleteProject,

    createCV,
    analyzeCV,
    ReWriteCV,
    PlanPrice,
    parseAndSaveCV,
    parseAndSaveExperience,
    parseCV,
    saveCV,
    parseExperience,
    saveExperience,
    getUserCredits,
    getCreditPackages,
    createCheckoutSession,
    verifyPaymentSession,

  };

  return <APIContext.Provider value={provider}>{children}</APIContext.Provider>;
};

// Custom hook to access the API context
const useAPI = () => useContext(APIContext);

export { APIProvider, useAPI };
