import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";

// Profile context
const ProfileContext = createContext(null);

const emptyProfile = {
  firstName: null,
  lastName: null,
  email: null,
  userInfo: null,
  education: [],
  experience: [],
  skills: [],
  certifications: [],
  projects: [],
};

const ProfileProvider = ({ children }) => {
  const [profileData, setProfileData] = useState(emptyProfile);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Get user from localStorage (safe)
  const getUser = useCallback(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Error parsing user from localStorage:", error);
      return null;
    }
  }, []);

  // Extract userId/token safely (supports multiple shapes)
  const getAuth = useCallback(() => {
    const user = getUser();

    // Support common shapes:
    // 1) { data: { id, token } }
    // 2) { id, token }
    // 3) { user: { id }, token } or similar
    const userId = user?.data?.id ?? user?.id ?? user?.user?.id ?? null;
    const token = user?.data?.token ?? user?.token ?? null;

    return { user, userId, token };
  }, [getUser]);

  const clearProfileData = useCallback(() => {
    setProfileData(emptyProfile);
  }, []);

  // Listen for user changes (no more user.data.id direct access)
  useEffect(() => {
    const checkUserChange = () => {
      const { userId } = getAuth();

      // If userId is missing, treat as logged out / invalid shape
      if (!userId) {
        if (currentUserId) {
          console.log(
            "User logged out or invalid user shape, clearing profile data"
          );
          clearProfileData();
          setCurrentUserId(null);
        }
        return;
      }

      if (userId !== currentUserId) {
        console.log("User changed from", currentUserId, "to", userId);
        clearProfileData();
        setCurrentUserId(userId);
      }
    };

    // initial check
    checkUserChange();

    // storage changes (other tabs)
    const handleStorageChange = () => checkUserChange();
    window.addEventListener("storage", handleStorageChange);

    // same-tab changes (login/logout in same tab) - custom event
    // Call this event whenever you set/remove localStorage "user"
    const handleAuthChange = () => checkUserChange();
    window.addEventListener("auth-change", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, [currentUserId, getAuth, clearProfileData]);

  const fetchProfileData = useCallback(async () => {
    const { token, userId } = getAuth();
    console.log("auth from localStorage:", { userId, hasToken: !!token });

    if (!token) {
      console.error("No valid token found");
      clearProfileData();
      setCurrentUserId(null);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/user/getalldata`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const userData = response?.data?.data;

      const newProfileData = {
        firstName: userData?.firstName ?? null,
        lastName: userData?.lastName ?? null,
        email: userData?.email ?? null,
        userInfo: userData?.userInfo ?? null,
        education: userData?.Education ?? [],
        experience: userData?.Experiences ?? [],
        skills: userData?.Skills ?? [],
        certifications: userData?.Certifications ?? [],
        projects: userData?.Projects ?? [],
      };

      setProfileData(newProfileData);

      // keep current user id synced (safe)
      if (userId) setCurrentUserId(userId);
    } catch (error) {
      console.error("Error fetching profile data:", error);
      clearProfileData();
    } finally {
      setLoading(false);
    }
  }, [getAuth, clearProfileData]);

  // Function to update personal information
  const updatePersonalInfo = async (personalInfo) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/userinfo/UpdateUserInfo`,
        personalInfo,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          userInfo: {
            ...(prev.userInfo || {}),
            ...personalInfo,
          },
        }));
        return { success: true, data: response.data };
      }

      throw new Error(
        response?.data?.message || "Failed to update personal info"
      );
    } catch (error) {
      console.error("Error updating personal information:", error);
      throw error;
    }
  };

  // Update/Create education
  const updateEducation = async (educations) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    if (!Array.isArray(educations)) educations = [educations];

    let educationArray;
    if (educations[0]?.educations) educationArray = educations[0].educations;
    else educationArray = educations;

    const cleanData = (educationArray || []).map((edu) => ({
      id: edu?.id ?? null,
      institution: edu?.institution ?? "",
      degree: edu?.degree ?? "",
      fieldOfStudy: edu?.fieldOfStudy ?? "",
      startDate: edu?.startDate ?? "",
      endDate: edu?.endDate ?? "",
    }));

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/userinfo/UpdateEducation`,
        { educations: cleanData },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          education: response?.data?.data?.education ?? cleanData,
        }));
        return { success: true, data: response.data };
      }

      throw new Error(response?.data?.message || "Failed to update education");
    } catch (error) {
      console.error("Error updating education:", error);
      throw error;
    }
  };

  // Update/Create experience
  const updateExperience = async (experiences) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    if (!Array.isArray(experiences)) {
      throw new Error("Invalid experience data passed to updateExperience.");
    }

    const cleanData = experiences.map((exp) => ({
      id: exp?.id ?? null,
      company: exp?.company ?? "",
      jobTitle: exp?.jobTitle ?? "",
      startDate: exp?.startDate ?? "",
      endDate: exp?.endDate ?? "",
      location: exp?.location ?? "",
      description: exp?.description ?? "",
    }));

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/userinfo/UpdateExperience`,
        { experiences: cleanData },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          experience: response?.data?.data?.experience ?? cleanData,
        }));
        return { success: true, data: response.data };
      }

      throw new Error(response?.data?.message || "Failed to update experience");
    } catch (error) {
      console.error("Error updating experience:", error);
      throw error;
    }
  };

  const updateSkills = async (skills) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/userinfo/UpdateSkills`,
        { skills },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          skills: response?.data?.data?.skills ?? skills,
        }));
        return { success: true, data: response.data };
      }

      throw new Error(response?.data?.message || "Failed to update skills");
    } catch (error) {
      console.error("Error updating skills:", error);
      throw error;
    }
  };

  const updateCertifications = async (certifications) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/userinfo/updateCertificates`,
        { certifications },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          certifications:
            response?.data?.data?.certifications ?? certifications,
        }));
        return { success: true, data: response.data };
      }

      throw new Error(
        response?.data?.message || "Failed to update certifications"
      );
    } catch (error) {
      console.error("Error updating certifications:", error);
      throw error;
    }
  };

  const updateProjects = async (projects) => {
    const { token } = getAuth();
    if (!token) throw new Error("No token found. Please login again.");

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/userinfo/UpdateProjects`,
        { projects },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.status === "success") {
        setProfileData((prev) => ({
          ...prev,
          projects: response?.data?.data?.projects ?? projects,
        }));
        return { success: true, data: response.data };
      }

      throw new Error(response?.data?.message || "Failed to update projects");
    } catch (error) {
      console.error("Error updating projects:", error);
      throw error;
    }
  };

  const providerValue = {
    profileData,
    loading,
    fetchProfileData,
    updatePersonalInfo,
    updateEducation,
    updateExperience,
    updateSkills,
    updateCertifications,
    updateProjects,
    clearProfileData,
  };

  return (
    <ProfileContext.Provider value={providerValue}>
      {children}
    </ProfileContext.Provider>
  );
};

// Custom hook to access ProfileContext
const useProfile = () => useContext(ProfileContext);

export { ProfileProvider, useProfile };

/**
 * IMPORTANT (same-tab login/logout):
 * The "storage" event does NOT fire in the same tab where you update localStorage.
 * So after login/logout (when you set/remove localStorage "user"), do:
 *
 * window.dispatchEvent(new Event("auth-change"));
 *
 * Example logout:
 * localStorage.removeItem("user");
 * window.dispatchEvent(new Event("auth-change"));
 */
