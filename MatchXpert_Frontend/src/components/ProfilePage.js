// import React, { useState, useEffect } from "react";
// import { useProfile } from "../context/ProfileContext";
// import Navbar from "./Navbar";
// import image from "../assets/default-profile.jpg";
// import { RiDeleteBin6Line } from "react-icons/ri";

// const ProfilePage = () => {
//   const {
//     profileData,
//     loading,
//     fetchProfileData,
//     updateUserInfo,
//     updateEducation,
//     deleteEducation,
//     updateExperience,
//     deleteExperience,
//     updateSkills,
//     updateCertifications,
//     updateProjects,
//   } = useProfile();

//   const [openSection, setOpenSection] = useState(null);
//   // const [dummy ,setdummy] =useState({});
//   const [editingState, setEditingState] = useState({
//     userInfo: false,
//     education: false,
//     experience: false,
//     certifications: false,
//     skills: false,
//     projects: false,
//   });
//   console.log("edit mode object", editingState);

//   const [formData, setFormData] = useState({
//     userInfo: {
//       profileUrl: "", // This could be a URL for the image if available
//       phoneNumber: "",
//       Address: "",
//       Position: "",
//       AboutMe: "",
//       desiredJobTitle: "",
//       desiredJobLocation: "",
//     },
//     education: [],
//     skills: [],
//     experience: [],
//     projects: [],
//     certifications: [],
//   });

//   useEffect(() => {
//     fetchProfileData(); // Fetch data on mount
//     setOpenSection("userInfo");
//   }, []);

//   useEffect(() => {
//     if (profileData) {
//       setFormData({
//         userInfo: {
//           profileUrl: profileData.userInfo?.profileUrl || "",
//           phoneNumber: profileData.userInfo?.phoneNumber || "",
//           Address: profileData.userInfo?.Address || "",
//           Position: profileData.userInfo?.Position || "",
//           AboutMe: profileData.userInfo?.AboutMe || "",
//           desiredJobTitle: profileData.userInfo?.desiredJobTitle || "",
//           desiredJobLocation: profileData.userInfo?.desiredJobLocation || "",
//         },
//         education: profileData.education || [],
//         skills: profileData.skills || [],
//         experience: profileData.experience || [],
//         projects: profileData.projects || [],
//         certifications: profileData.certifications || [],
//       });
//     }
//   }, [profileData]);

//   const toggleSection = (section) => {
//     setOpenSection(openSection === section ? null : section);
//   };

//   // useEffect(() => {
//   //   fetchProfileData(); // Fetch profile data only on mount
//   //   setOpenSection("userInfo");
//   // }, []); // Dependency array intentionally left empty for one-time effect

//   // useEffect(() => {
//   //   console.log("profiledata", profileData.userInfo);

//   //   if (profileData) {
//   //     // setdummy(profileData)
//   //     setFormData({
//   //       userInfo: {
//   //         profileUrl: profileData.userInfo?.profileUrl || "",
//   //         phoneNumber: profileData.userInfo?.phoneNumber || "",
//   //         Address: profileData.userInfo?.Address || "",
//   //         Position: profileData.userInfo?.Position || "",
//   //         AboutMe: profileData.userInfo?.AboutMe || "",
//   //         desiredJobTitle: profileData.userInfo?.desiredJobTitle || "",
//   //         desiredJobLocation: profileData.userInfo?.desiredJobLocation || "",
//   //       },
//   //       // userInfo: Array.isArray(profileData.userInfo)
//   //       //   ? [...profileData.userInfo]
//   //       //   : [],
//   //       education: Array.isArray(profileData.education)
//   //         ? [...profileData.education]
//   //         : [],
//   //       skills: Array.isArray(profileData.skills)
//   //         ? [...profileData.skills]
//   //         : [],
//   //       experience: Array.isArray(profileData.experience)
//   //         ? [...profileData.experience]
//   //         : [],
//   //       projects: Array.isArray(profileData.projects)
//   //         ? [...profileData.projects]
//   //         : [],
//   //       certifications: Array.isArray(profileData.certifications)
//   //         ? [...profileData.certifications]
//   //         : [],
//   //     });
//   //   }
//   // }, [profileData]); // Re-run when profileData changes

//   // // Log formData to confirm it's updated
//   // useEffect(() => {
//   //   console.log("formdata", formData);
//   //   // console.log(" dummy in formdata useeffect", dummy.userInfo);
//   // }, [formData]); // This will log every time formData changes

//   // const toggleSection = (section) => {
//   //   setOpenSection(openSection === section ? null : section); // Toggle section visibility
//   // };

//   // const handleEdit = (section) => {
//   //   setEditingState((prevState) => ({
//   //     ...prevState,
//   //     [section]: true, // Update the specific section to true
//   //   }));

//   //   setFormData((prevData) => ({
//   //     ...prevData,
//   //     [section]: Array.isArray(profileData[section])
//   //       ? [...profileData[section]]
//   //       : profileData[section] || [], // Update only the relevant section
//   //   }));
//   // };

//   // const handleChange = (e, index, section) => {
//   //   const { name, value } = e.target;

//   //   setFormData((prevData) => {
//   //     const updatedSection = [...prevData[section]];
//   //     updatedSection[index][name] = value;

//   //     return {
//   //       ...prevData,
//   //       [section]: updatedSection,
//   //     };
//   //   });
//   // };

//   const handleEdit = (section) => {
//     setEditingState((prevState) => ({
//       ...prevState,
//       [section]: true,
//     }));
//   };

//   const handleChange = (e, section) => {
//     const { name, value } = e.target;

//     setFormData((prevData) => ({
//       ...prevData,
//       [section]: {
//         ...prevData[section],
//         [name]: value,
//       },
//     }));
//   };

//   const handleAddEducation = () => {
//     setFormData((prevData) => ({
//       ...prevData,
//       education: [
//         ...prevData.education,
//         {
//           institution: "",
//           degree: "",
//           fieldOfStudy: "",
//           startDate: "",
//           endDate: "",
//         },
//       ],
//     }));
//   };

//   const handleAddExperience = () => {
//     setFormData({
//       ...formData,
//       experience: [
//         ...formData.experience,
//         {
//           jobTitle: "",
//           company: "",
//           startDate: "",
//           endDate: "",
//           location: "",
//           description: "",
//         },
//       ],
//     });
//   };
//   const handleAddSkill = () => {
//     setFormData((prev) => ({
//       ...prev,
//       skills: [
//         ...prev.skills,
//         {
//           id: null, // New skills won't have an ID yet
//           skillName: "",
//         },
//       ],
//     }));
//   };

//   const handleAddCertification = () => {
//     setFormData((prev) => ({
//       ...prev,
//       certifications: [
//         ...prev.certifications,
//         {
//           id: null, // New certifications won't have an ID yet
//           title: "",
//           issuer: "",
//           dateIssued: "",
//         },
//       ],
//     }));
//   };

//   const handleAddProject = () => {
//     setFormData((prev) => ({
//       ...prev,
//       projects: [
//         ...prev.projects,
//         {
//           id: null,
//           project_name: "",
//           start_date: "",
//           end_date: "",
//           description: "",
//         },
//       ],
//     }));
//   };

//   const handleDeleteEducation = async (index) => {
//     const deletedEducation = formData.education[index];
//     try {
//       // Call the delete function to remove the education entry from the database
//       await deleteEducation(deletedEducation); // Assuming deleteEducation is defined in the context
//       // Update the state by removing the deleted item
//       const updatedEducation = formData.education.filter((_, i) => i !== index);
//       setFormData({ ...formData, education: updatedEducation });
//       alert("Education entry deleted successfully!");
//     } catch (error) {
//       console.error("Error deleting education:", error);
//       alert("Failed to delete education. Please try again.");
//     }
//   };

//   const handleDeleteExperience = async (index) => {
//     const deletedExperience = formData.experience[index];
//     try {
//       // Call the delete function to remove the experience entry from the database
//       await deleteExperience(deletedExperience); // Assuming deleteExperience is defined in the context
//       // Update the state by removing the deleted item
//       const updatedExperience = formData.experience.filter(
//         (_, i) => i !== index
//       );
//       setFormData({ ...formData, experience: updatedExperience });
//       alert("Experience entry deleted successfully!");
//     } catch (error) {
//       console.error("Error deleting experience:", error);
//       alert("Failed to delete experience. Please try again.");
//     }
//   };

//   const handleDeleteSkill = (index) => {
//     const updatedSkills = formData.skills.filter((_, i) => i !== index);
//     setFormData({ ...formData, skills: updatedSkills });
//   };

//   const handleDeleteCertification = (index) => {
//     const updatedCertifications = formData.certifications.filter(
//       (_, i) => i !== index
//     );
//     setFormData({ ...formData, certifications: updatedCertifications });
//   };

//   const handleDeleteProject = (index) => {
//     const updatedProjects = formData.projects.filter((_, i) => i !== index);
//     setFormData({ ...formData, projects: updatedProjects });
//   };

//   // const handleSubmit = async (section) => {
//   //   try {
//   //     console.log("section is ", section);

//   //     if (section === "userInfo") {
//   //       // Handle updating userInfo
//   //       console.log("Submitting user info:", formData.userInfo);

//   //       const userInfoData = formData.userInfo;

//   //       // Prepare the data to match the backend expected structure
//   //       const dataToSend = {
//   //         userInfo: userInfoData,
//   //       };

//   //       // Call the update function for userInfo (implement this in your context)
//   //       await updateUserInfo(dataToSend); // Assuming `updateUserInfo` is defined in the context
//   //     } else if (section === "education") {
//   //       console.log("education is ", formData.education.length);
//   //       const lastUpdate = formData.education.length;
//   //       const educationData = formData.education[lastUpdate - 1];

//   //       const dataToSend = {
//   //         educations: [educationData], // Wrap the single education data inside an array
//   //       };
//   //       await updateEducation(dataToSend);
//   //     } else if (section === "experience") {
//   //       await updateExperience(formData.experience);
//   //     } else if (section === "skills") {
//   //       await updateSkills(formData.skills);
//   //     } else if (section === "certifications") {
//   //       await updateCertifications(formData.certifications);
//   //     } else if (section === "projects") {
//   //       await updateProjects(formData.projects);
//   //     }

//   //     alert("Profile updated successfully!");
//   //     setEditingState((prevState) => ({
//   //       ...prevState,
//   //       [section]: false, // Disable editing for the selected section
//   //     })); // Exit edit mode
//   //     setOpenSection(null); // Close the current section
//   //   } catch (error) {
//   //     console.error("Error updating profile:", error);
//   //     alert("Failed to update profile. Please try again.");
//   //   }
//   // };

//   const handleSubmit = async (section) => {
//     try {
//       console.log("section is ", section);

//       if (section === "userInfo") {
//         // Handle updating userInfo
//         console.log("Submitting user info:", formData.userInfo);

//         const userInfoData = formData.userInfo;

//         // Prepare the data to match the backend expected structure
//         const dataToSend = {
//           userInfo: userInfoData,
//         };

//         // Call the update function for userInfo (implement this in your context)
//         await updateUserInfo(dataToSend); // Assuming `updateUserInfo` is defined in the context
//       } else if (section === "education") {
//         console.log("education is ", formData.education.length);

//         // Send all education data for update
//         const educationData = formData.education;

//         // Prepare the data structure to send
//         const dataToSend = {
//           educations: educationData, // Send all education data as an array
//         };

//         // Call the updateEducation function (implement this in your context)
//         await updateEducation(dataToSend);
//       } else if (section === "experience") {
//         await updateExperience(formData.experience);
//       } else if (section === "skills") {
//         await updateSkills(formData.skills);
//       } else if (section === "certifications") {
//         await updateCertifications(formData.certifications);
//       } else if (section === "projects") {
//         await updateProjects(formData.projects);
//       }

//       alert("Profile updated successfully!");
//       setEditingState((prevState) => ({
//         ...prevState,
//         [section]: false, // Disable editing for the selected section
//       })); // Exit edit mode
//       setOpenSection(null); // Close the current section
//     } catch (error) {
//       console.error("Error updating profile:", error);
//       alert("Failed to update profile. Please try again.");
//     }
//   };

//   if (loading) {
//     return <div className="text-center py-4 text-xl">Loading...</div>;
//   }

//   return (
//     <div className="flex flex-col md:flex-row h-screen bg-gradient-to-b from-purple-800 to-indigo-900">
//       {/* Sidebar */}
//       <div className="w-[calc(100%-2px)] md:w-[calc(16.666%-2px)] bg-gradient-to-b from-purple-700 to-indigo-800 text-white p-6 rounded-l-xl shadow-xl flex flex-col items-center">
//         <div className="text-center">
//           <img
//             src={profileData?.userInfo?.profileUrl || image}
//             alt="Profile"
//             className="w-24 h-24 rounded-full mx-auto border-4 border-white"
//           />
//           <h3 className="mt-4 text-2xl font-semibold">
//             {profileData?.firstName} {profileData?.lastName}
//           </h3>
//           <p className="text-gray-200 text-sm mt-2">{profileData?.email}</p>
//         </div>

//         <div className="mt-8 w-full">
//           <ul className="space-y-6 text-lg">
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("userInfo")}
//             >
//               Personal Information
//             </li>
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("education")}
//             >
//               Education
//             </li>
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("experience")}
//             >
//               Experience
//             </li>
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("certifications")}
//             >
//               Certifications
//             </li>
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("skills")}
//             >
//               Skills
//             </li>
//             <li
//               className="cursor-pointer hover:text-blue-400 transition-colors"
//               onClick={() => toggleSection("projects")}
//             >
//               Projects
//             </li>
//           </ul>
//         </div>
//       </div>

//       {/* Navbar */}
//       <div className="fixed top-0 left-[265px] w-5/6 z-50 bg-gradient-to-b from-purple-800 to-indigo-900">
//         <Navbar />
//       </div>

//       {/* Main Content Area */}
//       <div className="flex flex-col flex-1 pt-10 ">
//         {/* Content Below Navbar */}
//         <div className="pt-14 flex-1 overflow-auto">
//           <div className="container mx-auto py-4">
//             <div className="h-2 flex flex-col items-center justify-start  pt-20">
//               <div className="w-full md:w-3/4 mx-auto mb-20 p-8 justify-top bg-white rounded-xl shadow-xl flex flex-col">
//                 <h1 className="text-4xl font-semibold text-center mb-8 text-gray-800">
//                   {openSection === "userInfo" ? "Personal Information" : ""}
//                 </h1>

//                 {/* Personal Info Section */}
//                 {openSection === "userInfo" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-800 mb-6">
//                       Personal Information
//                     </h2>

//                     {editingState.userInfo ? (
//                       <div className="space-y-6">
//                         {/* Edit Form */}
//                         <div className="space-y-4">
//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             {/* Input Fields */}
//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 Phone Number
//                               </label>
//                               <input
//                                 type="text"
//                                 name="phoneNumber"
//                                 value={formData.userInfo.phoneNumber} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Enter your phone number"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 Address
//                               </label>
//                               <input
//                                 type="text"
//                                 name="address"
//                                 value={formData.userInfo.Address} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Enter your address"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 Position
//                               </label>
//                               <input
//                                 type="text"
//                                 name="position"
//                                 value={formData.userInfo.Position} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Enter your current position"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 About Me
//                               </label>
//                               <textarea
//                                 name="aboutMe"
//                                 value={formData.userInfo.AboutMe} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Write something about yourself"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 Desired Job Title
//                               </label>
//                               <input
//                                 type="text"
//                                 name="desiredJobTitle"
//                                 value={formData.userInfo.desiredJobTitle} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Desired job title"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-gray-700 text-sm font-medium mb-2">
//                                 Desired Job Location
//                               </label>
//                               <input
//                                 type="text"
//                                 name="desiredJobLocation"
//                                 value={formData.userInfo.desiredJobLocation} // Use formData here
//                                 onChange={(e) => handleChange(e, "userInfo")}
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
//                                 placeholder="Enter desired job location"
//                               />
//                             </div>
//                           </div>

//                           <button
//                             onClick={() => handleSubmit("userInfo")}
//                             className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4 hover:bg-blue-700 transition-colors"
//                           >
//                             Save Changes
//                           </button>
//                         </div>
//                       </div>
//                     ) : (
//                       <div className="space-y-4">
//                         {/* Display Current User Info */}
//                         {profileData.userInfo &&
//                         Object.keys(profileData.userInfo).length > 0 ? (
//                           <>
//                             <p>
//                               <strong>Phone Number:</strong>{" "}
//                               {profileData.userInfo.phoneNumber}
//                             </p>
//                             <p>
//                               <strong>Address:</strong>{" "}
//                               {profileData.userInfo.Address}
//                             </p>
//                             <p>
//                               <strong>Position:</strong>{" "}
//                               {profileData.userInfo.Position}
//                             </p>
//                             <p>
//                               <strong>About Me:</strong>{" "}
//                               {profileData.userInfo.AboutMe}
//                             </p>
//                             <p>
//                               <strong>Desired Job Title:</strong>{" "}
//                               {profileData.userInfo.desiredJobTitle}
//                             </p>
//                             <p>
//                               <strong>Desired Job Location:</strong>{" "}
//                               {profileData.userInfo.desiredJobLocation}
//                             </p>
//                           </>
//                         ) : (
//                           <p className="text-gray-500">
//                             No personal information added yet.
//                           </p>
//                         )}

//                         <button
//                           onClick={() => handleEdit("userInfo")}
//                           className="text-blue-600 mt-4 hover:text-blue-700 transition-colors"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Education Section */}
//                 {openSection === "education" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-700 mb-4">
//                       Education
//                     </h2>

//                     {editingState.education ? (
//                       <div className="space-y-6">
//                         {formData.education.map((edu, index) => (
//                           <div
//                             key={index}
//                             className="bg-white p-6 rounded-lg shadow-lg space-y-6"
//                           >
//                             <h3 className="text-xl font-medium text-gray-600">
//                               Education {index + 1}
//                             </h3>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="text"
//                                 name="institution"
//                                 value={edu.institution}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "education")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Institution"
//                               />
//                               <input
//                                 type="text"
//                                 name="degree"
//                                 value={edu.degree}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "education")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Degree"
//                               />
//                             </div>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="text"
//                                 name="fieldOfStudy"
//                                 value={edu.fieldOfStudy}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "education")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Field of Study"
//                               />
//                               <input
//                                 type="date"
//                                 name="startDate"
//                                 value={edu.startDate}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "education")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                             </div>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="date"
//                                 name="endDate"
//                                 value={edu.endDate}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "education")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                             </div>
//                             <button
//                               onClick={() => handleDeleteEducation(index)}
//                               className="text-red-600 mt-4 hover:text-red-700 transition-colors"
//                             >
//                               <RiDeleteBin6Line size={24} /> Delete
//                             </button>
//                           </div>
//                         ))}
//                         <button
//                           onClick={handleAddEducation}
//                           className="w-full bg-green-600 text-white p-3 rounded-lg mt-4 hover:bg-green-700 transition-colors"
//                         >
//                           Add Another Education
//                         </button>
//                         <button
//                           onClick={() => handleSubmit("education")}
//                           className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4 hover:bg-blue-700 transition-colors"
//                         >
//                           Save All Changes
//                         </button>
//                       </div>
//                     ) : (
//                       <div>
//                         {profileData.education &&
//                         profileData.education.length > 0 ? (
//                           profileData.education.map((edu, index) => (
//                             <div
//                               key={index}
//                               className="mb-6 bg-white p-6 rounded-lg shadow-lg"
//                             >
//                               <div className="text-lg font-semibold">
//                                 {edu.degree} in {edu.fieldOfStudy}
//                               </div>
//                               <div className="text-sm text-gray-600">
//                                 {edu.institution}
//                               </div>
//                               <div className="text-sm text-gray-500">
//                                 {new Date(edu.startDate).toLocaleDateString()} -{" "}
//                                 {edu.endDate
//                                   ? new Date(edu.endDate).toLocaleDateString()
//                                   : "Present"}
//                               </div>
//                             </div>
//                           ))
//                         ) : (
//                           <p>No education added yet.</p>
//                         )}
//                         <button
//                           onClick={() => handleEdit("education")}
//                           className="text-blue-600 mt-4 hover:text-blue-700 transition-colors"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Experience Section */}
//                 {openSection === "experience" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-700 mb-4">
//                       Experience
//                     </h2>

//                     {editingState.experience ? (
//                       <div className="space-y-6">
//                         {formData.experience.map((exp, index) => (
//                           <div
//                             key={index}
//                             className="space-y-4 bg-white p-6 rounded-lg shadow-lg"
//                           >
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="text"
//                                 name="jobTitle"
//                                 value={exp.jobTitle}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "experience")
//                                 }
//                                 placeholder="Job Title"
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                               <input
//                                 type="text"
//                                 name="company"
//                                 value={exp.company}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "experience")
//                                 }
//                                 placeholder="Company"
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                             </div>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="text"
//                                 name="location"
//                                 value={exp.location}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "experience")
//                                 }
//                                 placeholder="Location"
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                               <input
//                                 type="date"
//                                 name="startDate"
//                                 value={exp.startDate}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "experience")
//                                 }
//                                 placeholder="Start Date"
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                             </div>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="date"
//                                 name="endDate"
//                                 value={exp.endDate}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "experience")
//                                 }
//                                 placeholder="End Date"
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               />
//                             </div>
//                             <textarea
//                               name="description"
//                               value={exp.description}
//                               onChange={(e) =>
//                                 handleChange(e, index, "experience")
//                               }
//                               placeholder="Description"
//                               className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                               rows="4"
//                             ></textarea>
//                             <button
//                               onClick={() => handleDeleteExperience(index)}
//                               className="text-red-600 mt-4 flex items-center"
//                             >
//                               <RiDeleteBin6Line /> Delete
//                             </button>
//                           </div>
//                         ))}
//                         <button
//                           onClick={handleAddExperience}
//                           className="w-full bg-green-600 text-white p-3 rounded-lg mt-4"
//                         >
//                           Add Experience
//                         </button>
//                         <button
//                           onClick={() => handleSubmit("experience")}
//                           className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4"
//                         >
//                           Save Changes
//                         </button>
//                       </div>
//                     ) : (
//                       <div>
//                         {profileData.experience.length > 0 ? (
//                           profileData.experience.map((exp, index) => (
//                             <div
//                               key={index}
//                               className="mb-6 bg-white p-6 rounded-lg shadow-lg"
//                             >
//                               <div className="text-lg font-semibold">
//                                 {exp.jobTitle}
//                               </div>
//                               <div className="text-sm text-gray-600">
//                                 {exp.company} | {exp.location}
//                               </div>
//                               <div className="text-sm text-gray-500">
//                                 {new Date(exp.startDate).toLocaleDateString()} -{" "}
//                                 {exp.endDate
//                                   ? new Date(exp.endDate).toLocaleDateString()
//                                   : "Present"}
//                               </div>
//                               <p className="mt-2 text-gray-700">
//                                 {exp.description}
//                               </p>
//                             </div>
//                           ))
//                         ) : (
//                           <p>No experience added yet.</p>
//                         )}
//                         <button
//                           onClick={() => handleEdit("experience")}
//                           className="text-blue-600 mt-4"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Certifications Section */}
//                 {openSection === "certifications" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-700 mb-4">
//                       Certifications
//                     </h2>

//                     {editingState.certifications ? (
//                       <div className="space-y-6">
//                         {formData.certifications.map((certification, index) => (
//                           <div
//                             key={index}
//                             className="bg-white p-6 rounded-lg shadow-lg space-y-6"
//                           >
//                             <h3 className="text-xl font-medium text-gray-600">
//                               Certification {index + 1}
//                             </h3>

//                             {/* Input fields for editing */}
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <input
//                                 type="text"
//                                 name="title"
//                                 value={certification.title || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "certifications")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Certification Title"
//                               />
//                               <input
//                                 type="text"
//                                 name="issuer"
//                                 value={certification.issuer || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "certifications")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Issuer"
//                               />
//                             </div>

//                             <div className="grid grid-cols-1 gap-4">
//                               <input
//                                 type="date"
//                                 name="dateIssued"
//                                 value={certification.dateIssued || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "certifications")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm"
//                                 placeholder="Date Issued"
//                               />
//                             </div>

//                             {/* Delete button */}
//                             <button
//                               onClick={() => handleDeleteCertification(index)}
//                               className="text-red-600 mt-4 hover:text-red-700 transition-colors"
//                             >
//                               <RiDeleteBin6Line size={24} /> Delete
//                             </button>
//                           </div>
//                         ))}

//                         {/* Add Certification and Save buttons */}
//                         <button
//                           onClick={handleAddCertification}
//                           className="w-full bg-green-600 text-white p-3 rounded-lg mt-4 hover:bg-green-700 transition-colors"
//                         >
//                           Add Another Certification
//                         </button>
//                         <button
//                           onClick={() => handleSubmit("certifications")}
//                           className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4 hover:bg-blue-700 transition-colors"
//                         >
//                           Save All Changes
//                         </button>
//                       </div>
//                     ) : (
//                       <div>
//                         {profileData.certifications &&
//                         profileData.certifications.length > 0 ? (
//                           profileData.certifications.map(
//                             (certification, index) => (
//                               <div
//                                 key={index}
//                                 className="bg-white p-6 rounded-lg shadow-lg space-y-4 mb-6"
//                               >
//                                 <div className="text-lg font-semibold">
//                                   {certification.title}
//                                 </div>
//                                 <div className="text-sm text-gray-600">
//                                   by {certification.issuer}
//                                 </div>
//                                 <div className="text-sm text-gray-500">
//                                   Issued on:{" "}
//                                   {new Date(
//                                     certification.dateIssued
//                                   ).toLocaleDateString()}
//                                 </div>
//                               </div>
//                             )
//                           )
//                         ) : (
//                           <p className="text-gray-500">
//                             No certifications added yet.
//                           </p>
//                         )}

//                         {/* Edit button */}
//                         <button
//                           onClick={() => handleEdit("certifications")}
//                           className="text-blue-600 mt-4 hover:text-blue-700 transition-colors"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Skills Section */}
//                 {openSection === "skills" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-700 mb-4">
//                       Skills
//                     </h2>

//                     {editingState.skills ? (
//                       <div className="space-y-6">
//                         {formData.skills.map((skill, index) => (
//                           <div
//                             key={index}
//                             className="bg-white p-6 rounded-lg shadow-lg space-y-4"
//                           >
//                             <h3 className="text-xl font-medium text-gray-600">
//                               Skill {index + 1}
//                             </h3>

//                             {/* Input field for skill name */}
//                             <div className="grid grid-cols-1 gap-4">
//                               <input
//                                 type="text"
//                                 name="skillName"
//                                 value={skill.skillName || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "skills")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 placeholder="Enter Skill Name"
//                               />
//                             </div>

//                             {/* Delete button */}
//                             <button
//                               onClick={() => handleDeleteSkill(index)}
//                               className="text-red-600 mt-4 hover:text-red-700 transition-colors"
//                             >
//                               <RiDeleteBin6Line size={24} /> Delete Skill
//                             </button>
//                           </div>
//                         ))}

//                         {/* Add Skill and Save buttons */}
//                         <button
//                           onClick={handleAddSkill}
//                           className="w-full bg-green-600 text-white p-3 rounded-lg mt-4 hover:bg-green-700 transition-colors"
//                         >
//                           Add Another Skill
//                         </button>
//                         <button
//                           onClick={() => handleSubmit("skills")}
//                           className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4 hover:bg-blue-700 transition-colors"
//                         >
//                           Save All Changes
//                         </button>
//                       </div>
//                     ) : (
//                       <div>
//                         {profileData.skills && profileData.skills.length > 0 ? (
//                           profileData.skills.map((skill, index) => (
//                             <div
//                               key={index}
//                               className="bg-white p-6 rounded-lg shadow-lg space-y-4 mb-6"
//                             >
//                               <p className="text-lg font-semibold text-gray-700">
//                                 {skill.skillName}
//                               </p>
//                             </div>
//                           ))
//                         ) : (
//                           <p className="text-gray-500">No skills added yet.</p>
//                         )}

//                         {/* Edit button */}
//                         <button
//                           onClick={() => handleEdit("skills")}
//                           className="text-blue-600 mt-4 hover:text-blue-700 transition-colors"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Projects Section */}
//                 {openSection === "projects" && (
//                   <div className="space-y-6 max-h-96 overflow-auto">
//                     <h2 className="text-2xl font-semibold text-gray-700 mb-4">
//                       Projects
//                     </h2>

//                     {editingState.projects ? (
//                       <div className="space-y-6">
//                         {formData.projects.map((project, index) => (
//                           <div
//                             key={index}
//                             className="bg-white p-6 rounded-lg shadow-lg space-y-4"
//                           >
//                             <h3 className="text-xl font-medium text-gray-600">
//                               Project {index + 1}
//                             </h3>

//                             {/* Project Name */}
//                             <div className="grid grid-cols-1 gap-4">
//                               <input
//                                 type="text"
//                                 name="projectName"
//                                 value={project.project_name || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "projects")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 placeholder="Enter Project Name"
//                               />
//                             </div>

//                             {/* Project Start Date */}
//                             <div className="grid grid-cols-1 gap-4">
//                               <input
//                                 type="date"
//                                 name="startDate"
//                                 value={project.startDate || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "projects")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                               />
//                             </div>

//                             {/* Project End Date */}
//                             <div className="grid grid-cols-1 gap-4">
//                               <input
//                                 type="date"
//                                 name="endDate"
//                                 value={project.endDate || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "projects")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                               />
//                             </div>

//                             {/* Project Description */}
//                             <div className="grid grid-cols-1 gap-4">
//                               <textarea
//                                 name="description"
//                                 value={project.description || ""}
//                                 onChange={(e) =>
//                                   handleChange(e, index, "projects")
//                                 }
//                                 className="w-full p-3 bg-gray-100 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                 placeholder="Enter Project Description"
//                               />
//                             </div>

//                             {/* Delete Project Button */}
//                             <button
//                               onClick={() => handleDeleteProject(index)}
//                               className="text-red-600 mt-4 hover:text-red-700 transition-colors"
//                             >
//                               <RiDeleteBin6Line size={24} /> Delete Project
//                             </button>
//                           </div>
//                         ))}

//                         {/* Add Project and Save Buttons */}
//                         <button
//                           onClick={handleAddProject}
//                           className="w-full bg-green-600 text-white p-3 rounded-lg mt-4 hover:bg-green-700 transition-colors"
//                         >
//                           Add Another Project
//                         </button>
//                         <button
//                           onClick={() => handleSubmit("projects")}
//                           className="w-full bg-blue-600 text-white p-3 rounded-lg mt-4 hover:bg-blue-700 transition-colors"
//                         >
//                           Save All Changes
//                         </button>
//                       </div>
//                     ) : (
//                       <div>
//                         {profileData.projects &&
//                         profileData.projects.length > 0 ? (
//                           profileData.projects.map((project, index) => (
//                             <div
//                               key={index}
//                               className="bg-white p-6 rounded-lg shadow-lg space-y-4 mb-6"
//                             >
//                               <p className="text-lg font-semibold text-gray-700">
//                                 <strong>{project.projectName}</strong> (
//                                 {project.startDate} - {project.endDate})
//                               </p>
//                               <p className="text-gray-600">
//                                 {project.description}
//                               </p>
//                             </div>
//                           ))
//                         ) : (
//                           <p className="text-gray-500">
//                             No projects added yet.
//                           </p>
//                         )}

//                         {/* Edit Button */}
//                         <button
//                           onClick={() => handleEdit("projects")}
//                           className="text-blue-600 mt-4 hover:text-blue-700 transition-colors"
//                         >
//                           Edit
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfilePage;
