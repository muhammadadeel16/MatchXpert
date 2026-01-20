import React, { useState, useEffect } from "react";
import { useAPI } from "../contextAPI";
import { 
    FiUpload, FiFileText, FiCheck, FiX, FiInfo, FiFilePlus, 
    FiBriefcase, FiUser, FiBook, FiAward, FiCode, FiFolder, 
    FiEdit, FiSave, FiCalendar, FiChevronRight, FiChevronLeft, 
    FiAlertCircle, FiCreditCard, FiShield
} from "react-icons/fi";

const ProfileImporter = ({ onSuccess, onClose, initialType = "resume", onBuyCredits }) => {
    const { parseCV, saveCV, parseExperience, saveExperience, refreshCredits } = useAPI();
    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState(initialType);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [previewData, setPreviewData] = useState(null);
    const [editableData, setEditableData] = useState(null);
    const [creditInfo, setCreditInfo] = useState(null);
    const [step, setStep] = useState("upload");
    const [userCredits, setUserCredits] = useState(null);

    // Define credit costs
    const CREDIT_COSTS = {
        resume: 2,
        experience: 1
    };

    // Fetch user credits on component mount
    useEffect(() => {
        fetchUserCredits();
    }, []);

    const fetchUserCredits = async () => {
        try {
            if (refreshCredits) {
                const response = await refreshCredits();
                // Extract credits from response - adjust based on your API structure
                if (response && typeof response === 'object') {
                    if (response.credits !== undefined) {
                        setUserCredits(response.credits);
                    } else if (response.data?.credits !== undefined) {
                        setUserCredits(response.data.credits);
                    } else if (response.remainingCredits !== undefined) {
                        setUserCredits(response.remainingCredits);
                    } else if (response.data?.remainingCredits !== undefined) {
                        setUserCredits(response.data.remainingCredits);
                    } else {
                        // Try to find any numeric value that could be credits
                        const credits = Object.values(response).find(val => typeof val === 'number');
                        if (credits !== undefined) {
                            setUserCredits(credits);
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Failed to fetch user credits:", err);
            setUserCredits(0); // Default to 0 if error
        }
    };

    // Check if user has enough credits for current file type
    const hasEnoughCredits = () => {
        if (userCredits === null) return true; // Don't disable while loading
        return userCredits >= CREDIT_COSTS[fileType];
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
        const allowedImageTypes = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'];
        const allowedDocumentTypes = ['pdf', 'doc', 'docx', 'ppt', 'pptx'];
        const allowedFileTypes = [...allowedImageTypes, ...allowedDocumentTypes];
        
        if (!allowedFileTypes.includes(fileExtension)) {
            setError("Please upload a valid file (PDF, DOC, DOCX, PPT, PPTX, or Image files)");
            return;
        }

        const maxSize = 10 * 1024 * 1024;
        if (selectedFile.size > maxSize) {
            setError("File size should be less than 10MB");
            return;
        }

        setFile(selectedFile);
        setError(null);
        setPreviewData(null);
        setEditableData(null);
        setCreditInfo(null);
        setStep("upload");
    };

    const handleTypeSwitch = (type) => {
        setFileType(type);
        setFile(null);
        setPreviewData(null);
        setEditableData(null);
        setError(null);
        setCreditInfo(null);
        setStep("upload");
    };

    const handleParse = async () => {
        if (!file) {
            setError("Please select a file first");
            return;
        }

        // Check credits before parsing
        if (userCredits !== null && !hasEnoughCredits()) {
            setError(
                <div>
                    <div className="font-semibold mb-2">Insufficient Credits</div>
                    <div className="mb-3">
                        You need {CREDIT_COSTS[fileType]} credit{CREDIT_COSTS[fileType] > 1 ? 's' : ''} but only have {userCredits || 0}.
                    </div>
                    {onBuyCredits && (
                        <button
                            onClick={() => {
                                onClose();
                                onBuyCredits();
                            }}
                            className="mt-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-colors"
                        >
                            Buy Credits Now
                        </button>
                    )}
                </div>
            );
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let response;
            const expectedCredits = CREDIT_COSTS[fileType];
            
            if (fileType === "resume") {
                response = await parseCV(file);
                // Handle Resume response structure
                if (response.data?.CV_JSON) {
                    setEditableData({
                        CV_JSON: JSON.parse(JSON.stringify(response.data.CV_JSON)),
                        Analysis: response.data.Analysis || {}
                    });
                }
                // Extract credit info from Resume response
                if (response.creditsDeducted || response.data?.creditsDeducted) {
                    const deducted = response.creditsDeducted || response.data.creditsDeducted;
                    const remaining = response.remainingCredits || response.data.remainingCredits;
                    setCreditInfo({
                        creditsDeducted: deducted,
                        remainingCredits: remaining,
                        message: `${CREDIT_COSTS.resume} credits deducted for Resume parsing`
                    });
                    // Update user credits
                    if (typeof remaining === 'number') {
                        setUserCredits(remaining);
                    }
                } else if (response.status === "success") {
                    // If credits info not in response, show expected deduction
                    setCreditInfo({
                        creditsDeducted: CREDIT_COSTS.resume,
                        remainingCredits: "Loading...",
                        message: `${CREDIT_COSTS.resume} credits deducted for Resume parsing`
                    });
                }
            } else {
                response = await parseExperience(file);
                // Handle Experience response structure
                if (response.data?.experiences) {
                    setEditableData({
                        experiences: JSON.parse(JSON.stringify(response.data.experiences))
                    });
                }
                // Extract credit info from Experience response
                if (response.creditsDeducted || response.data?.creditsDeducted) {
                    const deducted = response.creditsDeducted || response.data.creditsDeducted;
                    const remaining = response.remainingCredits || response.data.remainingCredits;
                    setCreditInfo({
                        creditsDeducted: deducted,
                        remainingCredits: remaining,
                        message: `${CREDIT_COSTS.experience} credit deducted for Experience parsing`
                    });
                    // Update user credits
                    if (typeof remaining === 'number') {
                        setUserCredits(remaining);
                    }
                } else if (response.status === "success") {
                    // If credits info not in response, show expected deduction
                    setCreditInfo({
                        creditsDeducted: CREDIT_COSTS.experience,
                        remainingCredits: "Loading...",
                        message: `${CREDIT_COSTS.experience} credit deducted for Experience parsing`
                    });
                }
            }
            
            setPreviewData(response.data || response);
            setStep("review");
            
            // Refresh credits to get updated balance
            if (refreshCredits) {
                await fetchUserCredits();
            }
            
        } catch (err) {
            console.error("Parse error:", err);
            if (err.response?.status === 403) {
                if (err.response?.data?.message === "Insufficient credits" || err.response?.data?.error === "Insufficient credits") {
                    const currentCredits = err.response.data.currentCredits || 0;
                    const requiredCredits = CREDIT_COSTS[fileType];
                    setError(
                        <div>
                            <div className="font-semibold mb-2">Insufficient Credits</div>
                            <div className="mb-3">
                                You need {requiredCredits} credit{requiredCredits > 1 ? 's' : ''} but only have {currentCredits}.
                            </div>
                            {onBuyCredits && (
                                <button
                                    onClick={() => {
                                        onClose();
                                        onBuyCredits();
                                    }}
                                    className="mt-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-colors"
                                >
                                    Buy Credits Now
                                </button>
                            )}
                        </div>
                    );
                } else {
                    setError("Insufficient credits. Please purchase more credits to continue.");
                }
            } else if (err.response?.status === 400) {
                const errorMsg = err.response.data?.message || err.response.data?.error || "Invalid file format or structure";
                setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
            } else if (err.response?.status === 500) {
                setError("Server error. Please try again later.");
            } else {
                const errorMsg = err.response?.data?.message || err.response?.data?.error || err.message || "Failed to parse file";
                setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!editableData) return;

        setSaving(true);
        setError(null);

        try {
            let response;
            
            if (fileType === "resume") {
                // Send the full Resume data structure
                response = await saveCV(editableData);
            } else {
                // Send the experiences data structure
                response = await saveExperience(editableData);
            }

            // Refresh credits after saving
            if (refreshCredits) {
                await fetchUserCredits();
            }

            if (onSuccess) {
                onSuccess({
                    ...response,
                    fileType: fileType
                });
            }
            
            setStep("complete");
            
            // Auto-close the modal after 2 seconds
            setTimeout(() => {
                if (onClose) onClose();
            }, 2000);
            
        } catch (err) {
            if (err.response?.status === 400) {
                setError("Invalid data format. Please check your input.");
            } else if (err.response?.status === 401) {
                setError("Session expired. Please log in again.");
            } else if (err.response?.status === 500) {
                setError("Server error while saving data. Please try again.");
            } else {
                const errorMsg = err.response?.data?.message || err.response?.data?.error || err.message || "Failed to save data";
                setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEditField = (path, value) => {
        if (!editableData) return;

        const newData = JSON.parse(JSON.stringify(editableData));
        const keys = path.split('.');
        let current = newData;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) {
                current[keys[i]] = isNaN(keys[i + 1]) ? {} : [];
            }
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
        setEditableData(newData);
    };

    const renderCreditInfo = () => {
        if (!creditInfo || step !== "review") return null;

        return (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border border-yellow-700/30 rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                    <FiCreditCard className="text-yellow-400" size={20} />
                    <h4 className="text-sm font-bold text-yellow-300">Credit Information</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-black/30 p-3 rounded-lg">
                        <p className="text-xs text-gray-300 mb-1">Credits Deducted</p>
                        <p className="text-lg font-bold text-yellow-400">
                            {creditInfo.creditsDeducted || CREDIT_COSTS[fileType]}
                        </p>
                    </div>
                    
                    <div className="bg-black/30 p-3 rounded-lg">
                        <p className="text-xs text-gray-300 mb-1">Remaining Credits</p>
                        <p className="text-lg font-bold text-green-400">
                            {typeof creditInfo.remainingCredits === 'number' ? creditInfo.remainingCredits : "Loading..."}
                        </p>
                    </div>
                </div>
                
                <p className="text-xs text-yellow-300/80 mt-3">
                    {fileType === "resume" 
                        ? `${CREDIT_COSTS.resume} credits were deducted for parsing your Resume.`
                        : `${CREDIT_COSTS.experience} credit was deducted for parsing your Experience letter.`}
                </p>
            </div>
        );
    };

    const renderResumeReview = () => {
        if (!editableData?.CV_JSON) return null;

        const data = editableData.CV_JSON;

        return (
            <div className="mt-4 space-y-6">
                {/* Personal Details */}
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
                    <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                        <FiUser className="text-purple-400" size={16} />
                        Personal Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                            <input
                                type="text"
                                value={data.personalDetails?.name || ""}
                                onChange={(e) => handleEditField('CV_JSON.personalDetails.name', e.target.value)}
                                className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                placeholder="Enter your name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                            <input
                                type="email"
                                value={data.personalDetails?.email || ""}
                                onChange={(e) => handleEditField('CV_JSON.personalDetails.email', e.target.value)}
                                className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                placeholder="Enter your email"
                            />
                        </div>
                    </div>
                </div>

                {/* Work Experience */}
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
                    <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                        <FiBriefcase className="text-green-400" size={16} />
                        Work Experience
                    </h4>
                    <div className="space-y-4">
                        {data.workExperience?.map((exp, index) => (
                            <div key={index} className="border-l-4 border-green-500/50 pl-4 py-4 bg-gray-900/30 rounded-r-lg">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Job Title</label>
                                        <input
                                            type="text"
                                            value={exp.jobTitle || ""}
                                            onChange={(e) => {
                                                const newExp = [...(data.workExperience || [])];
                                                newExp[index].jobTitle = e.target.value;
                                                handleEditField('CV_JSON.workExperience', newExp);
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="e.g., Senior Developer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Company</label>
                                        <input
                                            type="text"
                                            value={exp.company || ""}
                                            onChange={(e) => {
                                                const newExp = [...(data.workExperience || [])];
                                                newExp[index].company = e.target.value;
                                                handleEditField('CV_JSON.workExperience', newExp);
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="Company name"
                                        />
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                                    <textarea
                                        value={exp.description || ""}
                                        onChange={(e) => {
                                            const newExp = [...(data.workExperience || [])];
                                            newExp[index].description = e.target.value;
                                            handleEditField('CV_JSON.workExperience', newExp);
                                        }}
                                        className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm min-h-[80px]"
                                        rows={2}
                                        placeholder="Describe your responsibilities and achievements..."
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Education */}
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
                    <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                        <FiBook className="text-yellow-400" size={16} />
                        Education
                    </h4>
                    <div className="space-y-4">
                        {data.education?.map((edu, index) => (
                            <div key={index} className="border-l-4 border-yellow-500/50 pl-4 py-4 bg-gray-900/30 rounded-r-lg">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Degree</label>
                                        <input
                                            type="text"
                                            value={edu.degree || ""}
                                            onChange={(e) => {
                                                const newEdu = [...(data.education || [])];
                                                newEdu[index].degree = e.target.value;
                                                handleEditField('CV_JSON.education', newEdu);
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="e.g., Bachelor of Science"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Institution</label>
                                        <input
                                            type="text"
                                            value={edu.institution || ""}
                                            onChange={(e) => {
                                                const newEdu = [...(data.education || [])];
                                                newEdu[index].institution = e.target.value;
                                                handleEditField('CV_JSON.education', newEdu);
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="University name"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Skills */}
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
                    <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                        <FiCode className="text-blue-400" size={16} />
                        Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {data.skills?.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2 bg-gray-800/70 px-3 py-1.5 rounded-lg border border-gray-600">
                                <input
                                    type="text"
                                    value={skill || ""}
                                    onChange={(e) => {
                                        const newSkills = [...(data.skills || [])];
                                        newSkills[index] = e.target.value;
                                        handleEditField('CV_JSON.skills', newSkills);
                                    }}
                                    className="bg-transparent border-none focus:ring-0 p-0 min-w-[100px] text-white placeholder-gray-400 text-sm"
                                    placeholder="Skill name"
                                />
                                <button
                                    onClick={() => {
                                        const newSkills = (data.skills || []).filter((_, i) => i !== index);
                                        handleEditField('CV_JSON.skills', newSkills);
                                    }}
                                    className="text-red-400 hover:text-red-300 transition-colors"
                                >
                                    <FiX size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const renderExperienceReview = () => {
        if (!editableData?.experiences) return null;

        return (
            <div className="mt-4 space-y-6">
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
                    <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                        <FiBriefcase className="text-green-400" size={16} />
                        Work Experiences ({editableData.experiences.length})
                    </h4>
                    <div className="space-y-6">
                        {editableData.experiences.map((exp, index) => (
                            <div key={index} className="bg-gray-900/30 border border-gray-600/50 rounded-xl p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Job Title</label>
                                        <input
                                            type="text"
                                            value={exp.jobTitle || ""}
                                            onChange={(e) => {
                                                const newExp = [...editableData.experiences];
                                                newExp[index].jobTitle = e.target.value;
                                                setEditableData({ ...editableData, experiences: newExp });
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="e.g., Senior Developer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Company</label>
                                        <input
                                            type="text"
                                            value={exp.company || ""}
                                            onChange={(e) => {
                                                const newExp = [...editableData.experiences];
                                                newExp[index].company = e.target.value;
                                                setEditableData({ ...editableData, experiences: newExp });
                                            }}
                                            className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm"
                                            placeholder="Company name"
                                        />
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                                    <textarea
                                        value={exp.description || ""}
                                        onChange={(e) => {
                                            const newExp = [...editableData.experiences];
                                            newExp[index].description = e.target.value;
                                            setEditableData({ ...editableData, experiences: newExp });
                                        }}
                                        className="w-full p-2.5 bg-gray-800/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400 text-sm min-h-[80px]"
                                        rows={3}
                                        placeholder="Describe your responsibilities and achievements..."
                                    />
                                </div>
                                <button
                                    onClick={() => {
                                        const newExp = editableData.experiences.filter((_, i) => i !== index);
                                        setEditableData({ ...editableData, experiences: newExp });
                                    }}
                                    className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors"
                                >
                                    <FiX size={12} />
                                    Remove Experience
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const renderComplete = () => {
        return (
            <div className="text-center py-8">
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-900/30 to-emerald-900/30 rounded-full flex items-center justify-center mb-6 border border-green-500/20">
                    <FiCheck className="text-green-400" size={24} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Successfully Saved!</h3>
                <p className="text-gray-300 mb-6 max-w-md mx-auto text-sm">
                    {fileType === "resume" 
                        ? "Your Resume data has been saved to your profile."
                        : "Your experience data has been saved to your profile."}
                </p>
                <p className="text-sm text-green-400 animate-pulse">
                    Closing automatically in 2 seconds...
                </p>
            </div>
        );
    };

    const renderUploadStep = () => (
        <>
            {/* File Type Toggle */}
            <div className="flex bg-gray-800/50 border border-gray-700 rounded-xl mb-6 overflow-hidden">
                <button
                    onClick={() => handleTypeSwitch("resume")}
                    className={`flex-1 py-4 px-4 text-center font-medium transition-all duration-200 text-sm ${
                        fileType === "resume"
                            ? "bg-gradient-to-r from-purple-700 to-indigo-800 text-white shadow-inner"
                            : "bg-gray-900/50 text-gray-400 hover:text-white hover:bg-gray-800/50"
                    }`}
                >
                    <div className="flex items-center justify-center gap-3">
                        <FiFileText size={16} />
                        <div className="text-left">
                            <div className="font-medium">Upload Resume</div>
                            <div className="text-xs opacity-75 hidden md:block">PDF, Word, Images</div>
                           
                        </div>
                    </div>
                </button>
                <button
                    onClick={() => handleTypeSwitch("experience")}
                    className={`flex-1 py-4 px-4 text-center font-medium transition-all duration-200 text-sm ${
                        fileType === "experience"
                            ? "bg-gradient-to-r from-purple-700 to-indigo-800 text-white shadow-inner"
                            : "bg-gray-900/50 text-gray-400 hover:text-white hover:bg-gray-800/50"
                    }`}
                >
                    <div className="flex items-center justify-center gap-3">
                        <FiBriefcase size={16} />
                        <div className="text-left">
                            <div className="font-medium">Experience</div>
                            <div className="text-xs opacity-75 hidden md:block">Extract work history</div>
                          
                        </div>
                    </div>
                </button>
            </div>

            {/* Upload Area */}
            <div className="mb-6">
                <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                        file
                            ? "border-green-500/50 bg-green-900/10"
                            : "border-gray-600 hover:border-purple-500/50 hover:bg-purple-900/10"
                    }`}
                >
                    <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-600/20 to-indigo-600/20 rounded-full flex items-center justify-center mb-4">
                            <FiUpload className="text-purple-400" size={20} />
                        </div>
                        
                        {file ? (
                            <div className="space-y-4 w-full max-w-md">
                                <div className="flex items-center justify-between bg-gray-800/70 p-4 rounded-lg border border-gray-700">
                                    <div className="flex items-center gap-3">
                                        <FiFileText className="text-green-400" size={20} />
                                        <div className="text-left overflow-hidden">
                                            <p className="font-medium text-white text-sm truncate">{file.name}</p>
                                            <p className="text-xs text-gray-400">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setFile(null);
                                            setPreviewData(null);
                                            setEditableData(null);
                                            setCreditInfo(null);
                                        }}
                                        className="text-gray-400 hover:text-red-400 transition-colors flex-shrink-0"
                                    >
                                        <FiX size={18} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                    <FiInfo size={14} />
                                    <span>Click "Parse Document" to extract data</span>
                                </div>
                                
                               
                            </div>
                        ) : (
                            <div className="w-full max-w-md">
                                <p className="text-gray-300 mb-4 text-sm">
                                    Drop your {fileType === "resume" ? "Resume" : "Experience Letter"} here or
                                </p>
                                
                               
                                
                                <label className="inline-block bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium cursor-pointer hover:from-purple-700 hover:to-indigo-800 transition-all duration-200 shadow-lg hover:shadow-xl text-sm">
                                    <FiFilePlus className="inline mr-2" size={14} />
                                    Browse Files
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.bmp,.webp"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                                <p className="text-xs text-gray-500 mt-4">
                                    Supported: PDF, Word, PowerPoint, Images (max 10MB)
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Insufficient credits warning */}
                {userCredits !== null && !hasEnoughCredits() && (
                    <div className="mt-4 p-4 bg-red-900/20 border border-red-700/30 rounded-xl">
                        <div className="flex items-start gap-3">
                            <FiAlertCircle className="text-red-400 mt-0.5 flex-shrink-0" size={14} />
                            <div>
                                <p className="text-red-300 text-sm mb-2">
                                    You don't have enough credits. You need {CREDIT_COSTS[fileType]} credit{CREDIT_COSTS[fileType] > 1 ? 's' : ''} but only have {userCredits}.
                                </p>
                                {onBuyCredits && (
                                    <button
                                        onClick={() => {
                                            onClose();
                                            onBuyCredits();
                                        }}
                                        className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-colors text-sm"
                                    >
                                        Buy Credits Now
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mt-4 p-4 bg-red-900/20 border border-red-700/30 rounded-xl">
                        <div className="flex items-start gap-3">
                            <FiAlertCircle className="text-red-400 mt-0.5 flex-shrink-0" size={14} />
                            <div className="flex-1">
                                {typeof error === 'string' ? (
                                    <p className="text-red-300 text-sm">{error}</p>
                                ) : (
                                    error
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );

    const getHeaderText = () => {
        if (step === "review") {
            return fileType === "resume" ? "Review Resume Data" : "Review Experience";
        } else if (step === "complete") {
            return "Import Complete";
        }
        return fileType === "resume" ? "Import Resume" : "Import Experience";
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-gray-700 shadow-2xl">
                {/* Header */}
                <div className="shrink-0 bg-gradient-to-r from-purple-800 via-indigo-700 to-purple-800 p-4 border-b border-purple-500/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                                {step === "complete" ? (
                                    <FiCheck className="text-white" size={18} />
                                ) : fileType === "resume" ? (
                                    <FiFileText className="text-white" size={18} />
                                ) : (
                                    <FiBriefcase className="text-white" size={18} />
                                )}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    {getHeaderText()}
                                </h2>
                                <p className="text-purple-200 text-sm mt-0.5">
                                    {step === "upload" 
                                        ? fileType === "resume" 
                                            ? `Extract personal details, experience, education & skills (${CREDIT_COSTS.resume} Credits)`
                                            : `Extract work experience from your letter (${CREDIT_COSTS.experience} Credit)`
                                        : step === "review"
                                        ? "Review and edit extracted data before saving"
                                        : "Data saved successfully"}
                                </p>
                            </div>
                        </div>
                        {step !== "complete" && (
                            <button
                                onClick={onClose}
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-all duration-200 group flex-shrink-0"
                            >
                                <FiX className="text-white group-hover:rotate-90 transition-transform duration-200" size={18} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Step Content */}
                    {step === "upload" && renderUploadStep()}
                    {step === "review" && (
                        <>
                            {/* Add credit info display here */}
                            {/* {renderCreditInfo()} */}
                            
                            {fileType === "resume" ? renderResumeReview() : renderExperienceReview()}
                            
                            {error && (
                                <div className="mt-6 p-4 bg-red-900/20 border border-red-700/30 rounded-xl">
                                    <div className="flex items-start gap-3">
                                        <FiAlertCircle className="text-red-400 mt-0.5 flex-shrink-0" size={14} />
                                        <div className="flex-1">
                                            {typeof error === 'string' ? (
                                                <p className="text-red-300 text-sm">{error}</p>
                                            ) : (
                                                error
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                    {step === "complete" && renderComplete()}

                    {/* Action Buttons */}
                    {step !== "complete" && (
                        <div className="mt-6 pt-4 border-t border-gray-700">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                                {step === "upload" && (
                                    <>
                                        <button
                                            onClick={onClose}
                                            className="w-full sm:w-auto px-6 py-3 bg-gray-800/70 text-gray-300 font-medium rounded-xl hover:bg-gray-700/70 hover:text-white transition-colors border border-gray-600 text-sm order-2 sm:order-1"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleParse}
                                            disabled={!file || loading || (userCredits !== null && !hasEnoughCredits())}
                                            className={`w-full sm:w-auto px-6 py-3 font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm order-1 sm:order-2 mb-3 sm:mb-0 ${
                                                !file || loading || (userCredits !== null && !hasEnoughCredits())
                                                    ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                                                    : "bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-700 hover:to-indigo-800 shadow-lg hover:shadow-xl"
                                            }`}
                                        >
                                            {loading ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                    <span>Parsing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Parse Document</span>
                                                    <FiChevronRight size={16} />
                                                </>
                                            )}
                                        </button>
                                    </>
                                )}

                                {step === "review" && (
                                    <>
                                        <button
                                            onClick={() => setStep("upload")}
                                            className="w-full sm:w-auto px-6 py-3 bg-gray-800/70 text-gray-300 font-medium rounded-xl hover:bg-gray-700/70 hover:text-white transition-colors border border-gray-600 text-sm flex items-center justify-center gap-2"
                                        >
                                            <FiChevronLeft size={16} />
                                            <span>Back</span>
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white font-medium rounded-xl hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-sm mt-3 sm:mt-0"
                                        >
                                            {saving ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FiSave size={16} />
                                                    <span>Save to Profile</span>
                                                </>
                                            )}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Info Box */}
                {step !== "complete" && (
                    <div className="shrink-0 px-4 py-3 border-t border-gray-700 bg-gradient-to-r from-gray-900/80 to-gray-800/80">
                        <div className="flex items-start gap-3">
                            <FiInfo className="text-yellow-400 mt-0.5 flex-shrink-0" size={14} />
                            <div>
                                <p className="text-sm text-gray-300">
                                    {step === "upload" 
                                        ? fileType === "resume" 
                                            ? `Upload your Resume to automatically extract and fill your profile data. ${CREDIT_COSTS.resume} credits will be deducted when parsing.`
                                            : `Upload experience letters to extract work history and achievements. ${CREDIT_COSTS.experience} credit will be deducted when parsing.`
                                        : "Review all extracted data carefully. You can edit any field before saving."}
                                </p>
                                {step === "upload" && userCredits !== null && (
                                    <p className="text-sm mt-2">
                                        <span className="font-semibold text-yellow-300">
                                            Available Credits: {userCredits}
                                        </span>
                                        {!hasEnoughCredits() && (
                                            <span className="text-red-400 ml-2">
                                                (Need {CREDIT_COSTS[fileType]})
                                            </span>
                                        )}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileImporter;