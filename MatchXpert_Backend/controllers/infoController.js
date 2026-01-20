const model = require("../models/index");
const cloudinary = require("../config/cloudinaryConfig");
const stream = require("stream");

// create UserInfo
exports.createUserInfo = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Log the authenticated user
        console.log("Authenticated user:", req.user);

        // Check if the user has the isFirstTime flag set to 1 (or anything other than 0)
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Get required fields from the request body
        const { phoneNumber, Address, Position, AboutMe, desiredJobTitle, desiredJobLocation } = req.body;

        console.log("Request body:", req.body);

        // Ensure required fields are provided
        if (!phoneNumber || !Address || !Position) {
            return res.status(400).json({
                status: "failed",
                error: "Phone number, address, and position are required",
            });
        }

        // Basic type checks (comment: extra safety; response format unchanged)
        if (typeof phoneNumber !== "string") {
            return res.status(400).json({
                status: "failed",
                error: "Phone number must be a string",
            });
        }
        if (typeof Address !== "string" || Address.trim().length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Address must be a non-empty string",
            });
        }
        if (typeof Position !== "string" || Position.trim().length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Position must be a non-empty string",
            });
        }

        // Handle optional profile image upload via Cloudinary
        let profileUrl = null;
        if (req.file) {
            try {
                const options = {
                    resource_type: "auto",
                    public_id: `profile_pictures/${Date.now()}`,
                    overwrite: true,
                };

                const result = await new Promise((resolve, reject) => {
                    const bufferStream = new stream.PassThrough();
                    bufferStream.end(req.file.buffer);

                    bufferStream.pipe(
                        cloudinary.uploader.upload_stream(options, (error, result) => {
                            if (error) {
                                console.error("Cloudinary upload error:", error);
                                return reject(error);
                            }
                            resolve(result);
                        })
                    );
                });

                if (result && result.secure_url) {
                    profileUrl = result.secure_url;
                    console.log("Cloudinary upload result:", result);
                }
            } catch (uploadError) {
                console.error("Error uploading profile picture:", uploadError);
                return res.status(500).json({
                    status: "failed",
                    error: "Failed to upload profile picture",
                });
            }
        }

        // Check if user info already exists
        const existingUserInfo = await model.userInfo.findOne({
            where: { UserId: req.user.id },
        });

        if (existingUserInfo) {
            // Update existing user information
            await existingUserInfo.update({
                phoneNumber,
                Address,
                Position,
                AboutMe,
                desiredJobTitle,
                desiredJobLocation,
                profileUrl: profileUrl || existingUserInfo.profileUrl, // Keep the old profile URL if no new one is provided
            });

            return res.status(200).json({
                status: "success",
                message: "User information updated successfully.",
                data: { userInfo: existingUserInfo },
            });
        }

        // Create new user information if none exists
        const newUserInfo = await model.userInfo.create({
            UserId: req.user.id,
            phoneNumber,
            Address,
            Position,
            AboutMe,
            desiredJobTitle,
            desiredJobLocation,
            profileUrl,
        });

        // Respond with success message
        res.status(201).json({
            status: "success",
            message: "User information created successfully.",
            data: { userInfo: newUserInfo },
        });
    } catch (error) {
        console.error("Error saving user information:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save user information",
        });
    }
};

exports.createOrUpdateUserInfo = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Get required fields from the request body
        const { phoneNumber, Address, Position, AboutMe, desiredJobTitle, desiredJobLocation } = req.body;

        // Ensure required fields are provided
        if (!phoneNumber || !Address || !Position) {
            return res.status(400).json({
                status: "failed",
                error: "Phone number, address, and position are required",
            });
        }

        // Basic type checks
        if (typeof phoneNumber !== "string") {
            return res.status(400).json({
                status: "failed",
                error: "Phone number must be a string",
            });
        }
        if (typeof Address !== "string" || Address.trim().length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Address must be a non-empty string",
            });
        }
        if (typeof Position !== "string" || Position.trim().length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Position must be a non-empty string",
            });
        }

        // Fetch or create user information based on the authenticated user's ID
        const [userInfo, created] = await model.userInfo.findOrCreate({
            where: { UserId: req.user.id },
            defaults: {
                phoneNumber,
                Address,
                Position,
                AboutMe,
                desiredJobTitle,
                desiredJobLocation,
            },
        });

        // If the user info already exists, update it
        if (!created) {
            await userInfo.update({
                phoneNumber,
                Address,
                Position,
                AboutMe,
                desiredJobTitle,
                desiredJobLocation,
            });
        }

        // Respond with success message
        res.status(created ? 201 : 200).json({
            status: "success",
            message: created ? "User information created successfully" : "User information updated successfully",
            data: { userInfo },
        });
    } catch (error) {
        console.error("Error saving user information:", error);
        res.status(500).json({ status: "failed", error: "Failed to save user information" });
    }
};

exports.uploadProfileImage = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User not authenticated",
            });
        }

        // Ensure a file was uploaded
        if (!req.file) {
            return res.status(400).json({
                status: "failed",
                error: "No image file uploaded",
            });
        }

        // Get the user's current profile info
        const userInfo = await model.userInfo.findOne({
            where: { UserId: req.user.id },
        });

        if (!userInfo) {
            return res.status(404).json({
                status: "failed",
                error: "User profile not found",
            });
        }

        // If user has a profile image, delete it from Cloudinary
        if (userInfo.profileUrl) {
            try {
                const publicId = userInfo.profileUrl.split("/").pop().split(".")[0]; // Extract public_id from URL
                await cloudinary.uploader.destroy(publicId); // Remove the old image
            } catch (destroyError) {
                console.error("Error deleting old profile image from Cloudinary:", destroyError);
                // Comment: do not fail the whole request just because old image deletion failed
            }
        }

        // Upload new image to Cloudinary
        const options = {
            resource_type: "auto", // Automatically detect file type
            public_id: `profile_pictures/${Date.now()}`, // Generate a unique public_id based on the current timestamp
            overwrite: true, // Overwrite if the same image is uploaded again
        };

        // Handle file upload to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const bufferStream = new stream.PassThrough();
            bufferStream.end(req.file.buffer);

            bufferStream.pipe(
                cloudinary.uploader.upload_stream(options, (error, result) => {
                    if (error) {
                        return reject(error);
                    }
                    resolve(result);
                })
            );
        });

        if (result && result.secure_url) {
            const profileUrl = result.secure_url;

            // Update the user's profile URL in the database
            await userInfo.update({ profileUrl });

            // Respond with success message
            res.status(200).json({
                status: "success",
                message: "Profile image uploaded successfully",
                data: { profileUrl },
            });
        } else {
            throw new Error("Failed to upload image to Cloudinary");
        }
    } catch (error) {
        console.error("Error uploading profile image:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to upload profile image",
        });
    }
};

// Create Education
exports.createEducation = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Check if the user has the firstTime flag set to 1
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Extract the educations array from the request body
        const { educations } = req.body;

        // Log the incoming educations array
        console.log("Request body:", req.body);
        console.log("Educations array:", educations);

        // Ensure that educations array is provided
        if (!educations || !Array.isArray(educations) || educations.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Education data is required.",
            });
        }

        // Per‑item validation
        for (let i = 0; i < educations.length; i++) {
            const education = educations[i];
            const { institution, degree, startDate } = education;

            if (!institution || !degree || !startDate) {
                return res.status(400).json({
                    status: "failed",
                    error: "Institution, degree, and start date are required for each education.",
                });
            }
        }

        // Iterate through each education item and create it
        const educationPromises = educations.map(async (education) => {
            const { institution, degree, fieldOfStudy, startDate, endDate } = education;

            // Create the education record in the database
            return model.Education.create({
                UserId: req.user.id,
                institution,
                degree,
                fieldOfStudy,
                startDate,
                endDate,
            });
        });

        // Wait for all the education records to be created
        const educationResults = await Promise.all(educationPromises);

        // Respond with the created education data
        res.status(201).json({
            status: "success",
            message: "Education saved successfully.",
            data: { education: educationResults },
        });
    } catch (error) {
        console.error("Error in createEducation:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save education information.",
        });
    }
};

exports.createOrUpdateEducation = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }
        console.log("education data", req.body);

        let educations = req.body; // Extract the educations array from the request body

        // Validate if educations is provided
        if (!educations) {
            return res.status(400).json({
                status: "failed",
                error: "Education data is required.",
            });
        }

        if (!Array.isArray(educations)) {
            educations = [educations]; // Convert to an array if it's not an array
        }

        // Iterate through each education object in the array
        const updatedEducations = [];
        for (const edu of educations) {
            const { id, institution, degree, fieldOfStudy, startDate, endDate } = edu;

            // Validate required fields
            if (!institution || !degree || !startDate) {
                return res.status(400).json({
                    status: "failed",
                    error: "Institution, degree, and start date are required for each education.",
                });
            }

            // If education ID is provided, update the education record
            if (id) {
                // Find the existing education by ID and user ID
                const existingEducation = await model.Education.findOne({
                    where: { id, UserId: req.user.id },
                });

                if (!existingEducation) {
                    return res.status(404).json({
                        status: "failed",
                        error: `Education record with ID ${id} not found or access denied.`,
                    });
                }

                // Update the education if found
                await existingEducation.update({
                    institution: institution || existingEducation.institution,
                    degree: degree || existingEducation.degree,
                    fieldOfStudy: fieldOfStudy || existingEducation.fieldOfStudy,
                    startDate: startDate || existingEducation.startDate,
                    endDate: endDate || existingEducation.endDate,
                });

                updatedEducations.push(existingEducation); // Add updated education to the result array
            } else {
                // If no ID is provided, create a new education record
                const newEducation = await model.Education.create({
                    UserId: req.user.id,
                    institution,
                    degree,
                    fieldOfStudy,
                    startDate,
                    endDate,
                });

                updatedEducations.push(newEducation); // Add newly created education to the result array
            }
        }

        // Return success response with the updated or created education records
        res.status(200).json({
            status: "success",
            message: "Education records updated/created successfully.",
            data: { educations: updatedEducations },
        });
    } catch (error) {
        console.error("Error in createOrUpdateEducation:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save or update education.",
        });
    }
};

// Delete Education
exports.deleteEducation = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        const educationId = req.params.id;

        if (!educationId) {
            return res.status(400).json({ status: "failed", error: "Education ID is required." });
        }

        // Validate that ID is numeric (optional but safer)
        if (isNaN(Number(educationId))) {
            return res.status(400).json({
                status: "failed",
                error: "Education ID must be a valid number.",
            });
        }

        // Find the education record by ID and UserId
        const education = await model.Education.findOne({
            where: { id: educationId, UserId: req.user.id },
        });

        if (!education) {
            return res.status(404).json({
                status: "failed",
                error: "Education not found or access denied.",
            });
        }

        // Delete the education record
        await education.destroy();

        res.status(200).json({
            status: "success",
            message: "Education deleted successfully.",
            data: { id: educationId },
        });
    } catch (error) {
        console.error("Error in deleteEducation:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to delete education.",
        });
    }
};

// Create a skill
exports.createSkill = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Check if the user has the firstTime flag set to 1
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Extract skills array from request body
        const { skills } = req.body;
        console.log("Request body:", req.body);
        console.log("Skills array:", skills);

        // Ensure that skills array is provided and valid
        if (!skills || !Array.isArray(skills) || skills.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Skills data is required and should be an array.",
            });
        }

        // Iterate through each skill in the array and create a record
        const skillPromises = skills.map(async (skillData, index) => {
            const { skillName } = skillData;

            // Ensure skillName is provided
            if (!skillName) {
                throw new Error(`Skill name is required for each skill (missing at index ${index}).`);
            }

            // Create the skill record in the database
            return model.Skills.create({
                UserId: req.user.id,
                skillName,
            });
        });

        // Wait for all the skill records to be created
        const skillResults = await Promise.all(skillPromises);

        // Respond with the created skill data
        res.status(201).json({
            status: "success",
            message: "Skills saved successfully.",
            data: { skills: skillResults },
        });
    } catch (error) {
        console.error("Error in createSkill:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save skill.",
        });
    }
};

exports.createOrUpdateSkill = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }
        console.log("Skill data", req.body);

        let skills = req.body; // Extract the skills array from the request body

        // Validate if skills are provided
        if (!skills || skills.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Skill data is required.",
            });
        }

        if (!Array.isArray(skills)) {
            skills = [skills]; // Convert to an array if it's not an array
        }

        // Iterate through each skill object in the array
        const updatedSkills = [];
        for (const skill of skills) {
            const { id, skillName } = skill;

            // Validate required fields
            if (!skillName) {
                return res.status(400).json({
                    status: "failed",
                    error: "Skill name is required for each skill.",
                });
            }

            // If skill ID is provided, update the skill record
            if (id) {
                // Find the existing skill by ID and user ID
                const existingSkill = await model.Skills.findOne({
                    where: { id, UserId: req.user.id },
                });

                if (!existingSkill) {
                    return res.status(404).json({
                        status: "failed",
                        error: `Skill record with ID ${id} not found or access denied.`,
                    });
                }

                // Update the skill if found
                await existingSkill.update({
                    skillName: skillName || existingSkill.skillName,
                });

                updatedSkills.push(existingSkill); // Add updated skill to the result array
            } else {
                // If no ID is provided, create a new skill record
                const newSkill = await model.Skills.create({
                    UserId: req.user.id,
                    skillName,
                });

                updatedSkills.push(newSkill); // Add newly created skill to the result array
            }
        }

        // Return success response with the updated or created skill records
        res.status(200).json({
            status: "success",
            message: "Skills updated/created successfully.",
            data: { skills: updatedSkills },
        });
    } catch (error) {
        console.error("Error in createOrUpdateSkill:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save or update skills.",
        });
    }
};

// Delete a skill by ID
exports.deleteSkill = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        const skillId = req.params.id;

        if (!skillId) {
            return res.status(400).json({ status: "failed", error: "Skill ID is required." });
        }

        // Optional: validate numeric ID
        if (isNaN(Number(skillId))) {
            return res.status(400).json({
                status: "failed",
                error: "Skill ID must be a valid number.",
            });
        }

        const skill = await model.Skills.findOne({
            where: { id: skillId, UserId: req.user.id },
        });

        if (!skill) {
            return res.status(404).json({
                status: "failed",
                error: "Skill not found or access denied.",
            });
        }

        await skill.destroy();

        res.status(200).json({
            status: "success",
            message: "Skill deleted successfully.",
            data: { id: skillId },
        });
    } catch (error) {
        console.error("Error in deleteSkill:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to delete skill.",
        });
    }
};

// Create experience
exports.createExperience = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Check if the user has the firstTime flag set to 1
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Extract experience array from request body
        const { experiences } = req.body;
        console.log("Request body:", req.body);
        console.log("Experiences array:", experiences);

        // Ensure that experiences array is provided and valid
        if (!experiences || !Array.isArray(experiences) || experiences.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Experience data is required and should be an array.",
            });
        }

        // Per‑item validation
        for (let i = 0; i < experiences.length; i++) {
            const expData = experiences[i];
            const { company, jobTitle, startDate, location } = expData;

            if (!company || !jobTitle || !startDate || !location) {
                return res.status(400).json({
                    status: "failed",
                    error: "Company, job title, start date, and location are required for each experience.",
                    details: `Missing required fields in experience entry at index ${i}`,
                });
            }
        }

        // Iterate through each experience in the array and create a record
        const experiencePromises = experiences.map(async (expData) => {
            const { company, jobTitle, startDate, endDate, location, description } = expData;

            // Create the experience record in the database
            return model.Experience.create({
                UserId: req.user.id,
                company,
                jobTitle,
                startDate,
                endDate,
                location,
                description,
            });
        });

        // Wait for all the experience records to be created
        const experienceResults = await Promise.all(experiencePromises);

        // Respond with the created experience data
        res.status(201).json({
            status: "success",
            message: "Experience saved successfully.",
            data: { experiences: experienceResults },
        });
    } catch (error) {
        console.error("Error in createExperience:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save experience information.",
        });
    }
};

exports.createOrUpdateExperience = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        let experiences = req.body; // Extract the experiences array from the request body

        // Validate if experiences data is provided
        if (!experiences) {
            return res.status(400).json({
                status: "failed",
                error: "Experience data is required.",
            });
        }

        if (!Array.isArray(experiences)) {
            experiences = [experiences]; // Convert to an array if it's not an array
        }

        // Iterate through each experience object in the array
        const updatedExperiences = [];
        for (const exp of experiences) {
            const { id, company, jobTitle, startDate, endDate, location, description } = exp;

            // Validate required fields
            if (!company || !jobTitle || !startDate) {
                return res.status(400).json({
                    status: "failed",
                    error: "Company, job title, and start date are required.",
                });
            }

            // If experience ID is provided, update the experience
            if (id) {
                // Find the existing experience by ID and user ID
                const existingExperience = await model.Experience.findOne({
                    where: { id, UserId: req.user.id },
                });

                if (!existingExperience) {
                    return res.status(404).json({
                        status: "failed",
                        error: `Experience with ID ${id} not found or access denied.`,
                    });
                }

                // Update the experience if found
                await existingExperience.update({
                    company: company || existingExperience.company,
                    jobTitle: jobTitle || existingExperience.jobTitle,
                    startDate: startDate || existingExperience.startDate,
                    endDate: endDate || existingExperience.endDate,
                    location: location || existingExperience.location,
                    description: description || existingExperience.description,
                });

                updatedExperiences.push(existingExperience); // Add updated experience to the result array
            } else {
                // If no ID is provided, create a new experience
                const newExperience = await model.Experience.create({
                    UserId: req.user.id,
                    company,
                    jobTitle,
                    startDate,
                    endDate,
                    location,
                    description,
                });

                updatedExperiences.push(newExperience); // Add newly created experience to the result array
            }
        }

        // Return success response with the updated or created experiences
        res.status(200).json({
            status: "success",
            message: "Experience updated/created successfully.",
            data: { experiences: updatedExperiences },
        });
    } catch (error) {
        console.error("Error in createOrUpdateExperience:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save or update experience.",
        });
    }
};

// controllers/userInfo.js
exports.deleteExperience = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        const { id } = req.params; // Get experience ID from route params

        if (!id) {
            return res.status(400).json({
                status: "failed",
                error: "Experience ID is required to delete.",
            });
        }

        // Optional: validate numeric ID
        if (isNaN(Number(id))) {
            return res.status(400).json({
                status: "failed",
                error: "Experience ID must be a valid number.",
            });
        }

        // Find the experience by ID and UserId to ensure ownership
        const experience = await model.Experience.findOne({
            where: { id, UserId: req.user.id },
        });

        if (!experience) {
            return res.status(404).json({
                status: "failed",
                error: `Experience with ID ${id} not found or access denied.`,
            });
        }

        // Delete the experience
        await experience.destroy();

        res.status(200).json({
            status: "success",
            message: "Experience deleted successfully.",
            data: { id },
        });
    } catch (error) {
        console.error("Error in deleteExperience:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to delete experience.",
        });
    }
};

// Create a certification
exports.createCertification = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Check if the user has the firstTime flag set to 1
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Extract certifications array from request body
        const { certifications } = req.body;
        console.log("Request body:", req.body);
        console.log("Certifications array:", certifications);

        // Ensure that certifications array is provided and valid
        if (!certifications || !Array.isArray(certifications) || certifications.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Certification data is required and should be an array.",
            });
        }

        // Iterate through each certification in the array and create a record
        const certificationPromises = certifications.map(async (certData, index) => {
            const { title, issuer, dateIssued } = certData;

            // Ensure all necessary fields are provided
            if (!title || !issuer || !dateIssued) {
                throw new Error(
                    `Title, issuer, and date issued are required for each certification (missing at index ${index}).`
                );
            }

            // Create the certification record in the database
            return model.Certifications.create({
                UserId: req.user.id,
                title,
                issuer,
                dateIssued,
            });
        });

        // Wait for all the certification records to be created
        const certificationResults = await Promise.all(certificationPromises);

        // Respond with the created certification data
        res.status(201).json({
            status: "success",
            message: "Certification(s) saved successfully.",
            data: { certifications: certificationResults },
        });
    } catch (error) {
        console.error("Error in createCertification:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save certification.",
        });
    }
};

exports.createOrUpdateCertification = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }
        console.log("certification data", req.body);

        let certifications = req.body; // Extract the certifications array from the request body

        // Validate if certifications is provided
        if (!certifications) {
            return res.status(400).json({
                status: "failed",
                error: "Certification data is required.",
            });
        }

        if (!Array.isArray(certifications)) {
            certifications = [certifications]; // Convert to an array if it's not an array
        }

        // Iterate through each certification object in the array
        const updatedCertifications = [];
        for (const cert of certifications) {
            const { id, title, issuer, dateIssued } = cert;

            // Validate required fields
            if (!title || !issuer || !dateIssued) {
                return res.status(400).json({
                    status: "failed",
                    error: "Title, issuer, and date issued are required for each certification.",
                });
            }

            // If certification ID is provided, update the certification record
            if (id) {
                // Find the existing certification by ID and user ID
                const existingCertification = await model.Certifications.findOne({
                    where: { id, UserId: req.user.id },
                });

                if (!existingCertification) {
                    return res.status(404).json({
                        status: "failed",
                        error: `Certification with ID ${id} not found or access denied.`,
                    });
                }

                // Update the certification if found
                await existingCertification.update({
                    title: title || existingCertification.title,
                    issuer: issuer || existingCertification.issuer,
                    dateIssued: dateIssued || existingCertification.dateIssued,
                });

                updatedCertifications.push(existingCertification); // Add updated certification to the result array
            } else {
                // If no ID is provided, create a new certification record
                const newCertification = await model.Certifications.create({
                    UserId: req.user.id,
                    title,
                    issuer,
                    dateIssued,
                });

                updatedCertifications.push(newCertification); // Add newly created certification to the result array
            }
        }

        // Return success response with the updated or created certification records
        res.status(200).json({
            status: "success",
            message: "Certifications updated/created successfully.",
            data: { certifications: updatedCertifications },
        });
    } catch (error) {
        console.error("Error in createOrUpdateCertification:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save or update certifications.",
        });
    }
};

// controllers/userInfo.js
exports.deleteCertification = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        const { id } = req.params; // Get certification ID from route params

        if (!id) {
            return res.status(400).json({
                status: "failed",
                error: "Certification ID is required to delete.",
            });
        }

        // Optional: validate numeric ID
        if (isNaN(Number(id))) {
            return res.status(400).json({
                status: "failed",
                error: "Certification ID must be a valid number.",
            });
        }

        // Find the certification by ID and UserId to ensure ownership
        const certification = await model.Certifications.findOne({
            where: { id, UserId: req.user.id },
        });

        if (!certification) {
            return res.status(404).json({
                status: "failed",
                error: `Certification with ID ${id} not found or access denied.`,
            });
        }

        // Delete the certification
        await certification.destroy();

        res.status(200).json({
            status: "success",
            message: "Certification deleted successfully.",
            data: { id },
        });
    } catch (error) {
        console.error("Error in deleteCertification:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to delete certification.",
        });
    }
};

// Create a project
exports.createProject = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Check if the user has the firstTime flag set to 1
        if (req.user.isFirstTime !== 1) {
            return res.status(403).json({
                status: "failed",
                error: "Access denied. Please use the update route instead.",
            });
        }

        // Extract projects array from request body
        const { projects } = req.body;
        console.log("Request body:", req.body);
        console.log("Projects array:", projects);

        // Ensure that projects array is provided and valid
        if (!projects || !Array.isArray(projects) || projects.length === 0) {
            return res.status(400).json({
                status: "failed",
                error: "Project data is required and should be an array.",
            });
        }

        // Iterate through each project in the array and create a record
        const projectPromises = projects.map(async (projData, index) => {
            const { project_name, start_date, end_date, description } = projData;

            // Ensure required fields are provided
            if (!project_name || !start_date || !description) {
                throw new Error(`Project name, start date, and description are required (missing at index ${index}).`);
            }

            const isPresent = !end_date; // If no end date, project is ongoing
            const descriptionRows = description.split("\n");

            // Convert dates to proper format if needed
            const startDate = new Date(start_date);
            const endDate = end_date ? new Date(end_date) : null;

            // Create the project record in the database
            return model.Projects.create({
                UserId: req.user.id,
                project_name: project_name,
                start_date: startDate,
                end_date: endDate,
                isPresent,
                description: descriptionRows.join("\n"),
            });
        });

        // Wait for all the project records to be created
        const projectResults = await Promise.all(projectPromises);

        // Respond with the created project data
        res.status(201).json({
            status: "success",
            message: "Projects created successfully.",
            data: { projects: projectResults },
        });
    } catch (error) {
        console.error("Error in createProject:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to create project.",
        });
    }
};

exports.createOrUpdateProject = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        console.log("Project data", req.body);

        let projects = req.body.projects; // Extract the projects array from the request body

        // Validate if projects is provided
        if (!projects) {
            return res.status(400).json({
                status: "failed",
                error: "Project data is required.",
            });
        }

        if (!Array.isArray(projects)) {
            projects = [projects]; // Convert to an array if it's not an array
        }

        // Validate and process each project
        const updatedProjects = [];

        for (const proj of projects) {
            const { id, project_name, start_date, end_date, description } = proj;

            const isPresent = !end_date; // Check if project is ongoing

            // Validate required fields
            if (!project_name || !description) {
                return res.status(400).json({
                    status: "failed",
                    error: "Project name and description are required for each project.",
                });
            }

            if (id) {
                // Find and update existing project
                const existingProject = await model.Projects.findOne({
                    where: { id, UserId: req.user.id },
                });

                if (!existingProject) {
                    return res.status(404).json({
                        status: "failed",
                        error: `Project with ID ${id} not found or access denied.`,
                    });
                }

                await existingProject.update({
                    project_name: project_name || existingProject.project_name,
                    start_date: start_date || existingProject.start_date,
                    end_date: end_date || existingProject.end_date,
                    isPresent,
                    description: description || existingProject.description,
                });

                updatedProjects.push(existingProject);
            } else {
                // Create a new project
                const descriptionRows = description ? description.split("\n") : [];

                const newProject = await model.Projects.create({
                    UserId: req.user.id,
                    project_name,
                    start_date: start_date || null,
                    end_date: end_date || null,
                    isPresent,
                    description: descriptionRows.join("\n"),
                });

                updatedProjects.push(newProject);
            }
        }

        // Return response with all updated or created projects
        res.status(200).json({
            status: "success",
            message: "Projects updated/created successfully.",
            data: { projects: updatedProjects },
        });
    } catch (error) {
        console.error("Error in createOrUpdateProject:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to save or update project.",
        });
    }
};

// Delete Project
exports.deleteProject = async (req, res) => {
    try {
        // Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                status: "failed",
                error: "Project ID is required to delete.",
            });
        }

        // Optional: validate numeric ID
        if (isNaN(Number(id))) {
            return res.status(400).json({
                status: "failed",
                error: "Project ID must be a valid number.",
            });
        }

        const project = await model.Projects.findOne({
            where: { id, UserId: req.user.id },
        });

        if (!project) {
            return res.status(404).json({
                status: "failed",
                error: `Project with ID ${id} not found or access denied.`,
            });
        }

        await project.destroy();

        res.status(200).json({
            status: "success",
            message: "Project deleted successfully.",
            data: { id },
        });
    } catch (error) {
        console.error("Error in deleteProject:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to delete project.",
        });
    }
};

// get all data
exports.getAllUserData = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User not authenticated" });
        }

        // Fetch data for all entities concurrently
        const [user, userInfo, education, experience, skills, certifications, projects] = await Promise.all([
            model.User.findOne({ where: { UserId: req.user.id } }),
            model.userInfo.findOne({ where: { UserId: req.user.id } }),
            model.Education.findAll({ where: { UserId: req.user.id } }),
            model.Experience.findAll({ where: { UserId: req.user.id } }),
            model.Skills.findAll({ where: { UserId: req.user.id } }),
            model.Certifications.findAll({ where: { UserId: req.user.id } }),
            model.Projects.findAll({ where: { UserId: req.user.id } }),
        ]);

        res.status(200).json({
            status: "success",
            data: {
                userInfo,
                education,
                experience,
                skills,
                certifications,
                user,
                projects,
            },
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        res.status(500).json({ status: "failed", error: "Failed to fetch user data." });
    }
};
