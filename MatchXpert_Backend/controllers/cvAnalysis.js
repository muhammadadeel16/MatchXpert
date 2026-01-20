const axios = require("axios");
const NodeCache = require("node-cache");
const pdfParse = require("pdf-parse");
const model = require("../models/index");
const FormData = require("form-data");
const { CREDIT_COSTS, checkUserCredits, deductCredits } = require("../services/creditService");

const cvCache = new NodeCache({
    stdTTL: 14400, // 4 hours
    checkperiod: 600, // Periodically check expired keys every 10 minutes
});

exports.uploadCVAndJobDescription = async (req, res) => {
    try {
        // Authentication checks
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", message: "User  not authenticated" });
        }

        // Check if user has enough credits
        const creditCheck = await checkUserCredits(req.user.id, CREDIT_COSTS.JOB_ANALYSIS);
        if (!creditCheck.hasCredits) {
            return res.status(403).json({
                status: "failed",
                message: "Insufficient credits. You need " + CREDIT_COSTS.JOB_ANALYSIS + " credits for job analysis.",
                currentCredits: creditCheck.currentCredits,
                requiredCredits: CREDIT_COSTS.JOB_ANALYSIS,
            });
        }

        if (!req.file) {
            return res.status(400).json({ status: "failed", message: "No CV file uploaded" });
        }

        const { jobDescription } = req.body;
        if (!jobDescription) {
            return res.status(400).json({ status: "failed", message: "No job description provided" });
        }

        // Parse PDF to extract text
        const pdfBuffer = req.file.buffer;
        let cvText = "";
        try {
            const data = await pdfParse(pdfBuffer);
            cvText = data.text;
        } catch (err) {
            return res.status(500).json({
                status: "failed",
                message: "Error parsing PDF",
                error: err.message,
            });
        }

        // Build OpenAI prompt
        const combinedPrompt = {
            role: "user",
            content: `
        You are an expert at analyzing CVs and job descriptions. Always return a response in the following strict JSON format:
    
        {
          "CV_JSON": {
            "personalDetails": {
              "name": "string",
              "contact": "string",
              "email": "string",
              "address": "string"
            },
            "professionalSummary": {
              "summary": "string"
            },
            "workExperience": [
              
                "position": "string",
                "company": "string",
                "location": "string",
                "duration": "string"
              
            ],
            "education": [
              
                "degree": "string",
                "institution": "string",
                "duration": "string"
              
            ],
            "skills": [
              "string"
            ],
            "certifications": [
              
                "certificate": "string",
                "provider": "string",
                "date": "string"
              
            ],
            "projects": [
              
                "name": "string",
                "description": "string",
                "duration": "string"
              
            ],
            "others": {}
          },
          "Analysis": {
            "MissingSkills": [
              "string"
            ],
            "Strengths": [
              "string"
            ],
            "ChancesOfHiring": "string (e.g., '75%')",
            "Feedback": "string"
          }
        }
    
        Instructions:
        1. If a section of the CV or job description is missing, include the field with an empty array (e.g., "workExperience": []) or an empty object (e.g., "personalDetails": {}).
        2. Extract data from the CV text and job description to populate the JSON fields as accurately as possible.
        3. Ensure all values follow the types and structure described above.
    
        CV Text: ${cvText}
        Job Description: ${jobDescription}
      `,
        };
        const deductionResult = await deductCredits(req.user.id, CREDIT_COSTS.JOB_ANALYSIS, "Job Analysis");
        if (!deductionResult.success) {
            console.error("❌ [Job Analysis] Failed to deduct credits:", deductionResult.error);
            return res.status(500).json({
                status: "failed",
                message: "Operation failed due to credits deduction failure.. Please contact support.",
                error: deductionResult.error,
            });
        }
        console.log("✅ [Job Analysis] Credits deducted successfully. Remaining:", deductionResult.remainingCredits);


        const openaiResponse = await callOpenAIAPI(combinedPrompt);
        // console.log("OpenAI Response:", openaiResponse);

        if (!openaiResponse) {
            return res.status(500).json({
                status: "failed",
                message: "Error getting response from OpenAI but credits are deducted from your account",
            });
        }

        const messageContent = openaiResponse.choices[0].message.content;
        let result;

        try {
            const jsonStartIndex = messageContent.indexOf("{");
            const jsonEndIndex = messageContent.lastIndexOf("}") + 1;

            if (jsonStartIndex !== -1 && jsonEndIndex !== -1) {
                const jsonContent = messageContent.slice(jsonStartIndex, jsonEndIndex);
                result = JSON.parse(jsonContent);
            } else {
                throw new Error("Invalid JSON format in OpenAI response");
            }
            const fileId = `${req.user.id}_${Date.now()}`;
            // Log the parsed response with JSON.stringify
            // console.log("Parsed OpenAI Response:", JSON.stringify(result, null, 2));

            // Validate and structure the parsed result
            const cvJson = result["CV_JSON"] || {
                personalDetails: {},
                professionalSummary: {},
                workExperience: [],
                education: [],
                skills: [],
                certifications: [],
                projects: [],
                others: {},
            };
            const analysis = result["Analysis"] || {
                MissingSkills: [],
                Strengths: [],
                ChancesOfHiring: "",
                Feedback: "",
            };

            // Log the specific parts of the parsed response with JSON.stringify
            // console.log("cv_json:", JSON.stringify(cvJson, null, 2));
            // console.log("Analysis:", JSON.stringify(analysis, null, 2));

            // If you want to log each section separately for better debugging:
            if (cvJson.workExperience) {
                // console.log(
                //   "Work Experience:",
                //   JSON.stringify(cvJson.workExperience, null, 2)
                // );
            }
            if (cvJson.education) {
                // console.log("Education:", JSON.stringify(cvJson.education, null, 2));
            }
            if (cvJson.certifications) {
                // console.log(
                //   "Certifications:",
                //   JSON.stringify(cvJson.certifications, null, 2)
                // );
            }
            if (cvJson.projects) {
                // console.log("Projects:", JSON.stringify(cvJson.projects, null, 2));
            }

            // Prepare the cached data in the same JSON format
            const cachedData = {
                CV_JSON: cvJson,
                Analysis: analysis,
            };

            // Log before caching the data
            // console.log("Before Caching Data:", JSON.stringify(cachedData, null, 2));

            // Cache the data
            cvCache.set(fileId, cachedData);

            // Retrieve and verify cached data in the same format
            const cachedDataRetrieved = cvCache.get(fileId);
            // console.log(
            //   "After Retrieving Cached Data:",
            //   JSON.stringify(cachedDataRetrieved, null, 2)
            // );

            // Credits already deducted above after OpenAI call
            res.status(200).json({
                status: "success",
                message: "CV and Job Description analyzed successfully",
                data: {
                    fileId,
                    result: cachedDataRetrieved, // Ensure response is consistent with OpenAI JSON format
                },
                creditsDeducted: CREDIT_COSTS.JOB_ANALYSIS,
                remainingCredits: deductionResult.remainingCredits,
            });
        } catch (error) {
            console.error("Error parsing OpenAI response:", error);
            res.status(500).json({
                status: "failed",
                message: "Error processing CV or Job Description",
                error: error.message,
            });
        }
    } catch (error) {
        console.error("Error processing the request:", error);
        res.status(500).json({
            status: "failed",
            message: "Internal server error",
            error: error.message,
        });
    }
};

async function callOpenAIAPI(prompt) {
    try {
        const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-4",
                messages: [prompt],
                max_tokens: 1500,
                temperature: 0.5,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error reaching OpenAI API:", error.message);
        return null;
    }
}

async function callOpenAIAPIWithFile(fileBuffer, mimetype, filename, jsonTemplate) {
    try {
        // 1) Upload file
        let fileRes;
        try {
            const formData = new FormData();
            formData.append("file", fileBuffer, {
                filename: filename || "cv-upload",
                contentType: mimetype,
            });
            formData.append("purpose", "user_data"); // recommended purpose for files[web:6][web:18]

            fileRes = await axios.post("https://api.openai.com/v1/files", formData, {
                headers: {
                    Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    ...formData.getHeaders(),
                },
            });
        } catch (error) {
            logAxiosError("OPENAI_FILE_UPLOAD_ERROR", error);
            // rethrow so caller can catch and handle
            throw new Error("Failed to upload file to OpenAI");
        }

        const fileId = fileRes.data.id;

        // 2) Call Responses API
        let resp;
        try {
            resp = await axios.post(
                "https://api.openai.com/v1/responses",
                {
                    model: "gpt-4.1-mini",
                    input: [
                        {
                            role: "user",
                            content: [
                                {
                                    type: "input_text",
                                    text: `
You are an expert at analyzing CVs. Always return a response in the following strict JSON format:

${jsonTemplate}

Rules:
- If some fields are missing or not found in the CV, still return valid JSON.
- For truly missing values, use an empty string "" or an empty array [].
- In "CV_JSON.others.missingFieldsNote", write a short sentence listing which sections you could not find or were incomplete (e.g. "No education section found", "No certifications found").
- Do not include any explanation outside this JSON. Output ONLY the JSON.
                  `,
                                },
                                {
                                    type: mimetype === "application/pdf" ? "input_file" : "input_image",
                                    file_id: fileId,
                                },
                            ],
                        },
                    ],
                },
                {
                    headers: {
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                        "Content-Type": "application/json",
                    },
                }
            );
        } catch (error) {
            logAxiosError("OPENAI_RESPONSES_API_ERROR", error);
            throw new Error("Failed to get response from OpenAI");
        }

        const messageContent =
            resp.data.output_text ||
            (Array.isArray(resp.data.output) &&
                resp.data.output[0] &&
                Array.isArray(resp.data.output[0].content) &&
                resp.data.output[0].content[0] &&
                resp.data.output[0].content[0].text) ||
            "";

        return {
            choices: [
                {
                    message: {
                        content: messageContent,
                    },
                },
            ],
        };
    } catch (error) {
        // Final catch: logs unexpected errors and lets caller handle them
        console.error("UNHANDLED_CALL_OPENAI_ERROR:", {
            name: error.name,
            message: error.message,
            stack: error.stack,
        });
        throw error; // let route / caller catch it instead of returning null
    }
}

// Centralized axios error logger
function logAxiosError(label, error) {
    if (error.response) {
        // Server responded with non-2xx status[web:1][web:8][web:17]
        console.error(label, {
            type: "response_error",
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data, // make sure this does not log secrets
            headers: sanitizeHeaders(error.response.headers),
            config: {
                url: error.config?.url,
                method: error.config?.method,
                // do not log full headers/body with API key
            },
            stack: error.stack,
        });
    } else if (error.request) {
        // Request was made but no response received[web:1][web:8]
        console.error(label, {
            type: "no_response_error",
            request: {
                // often huge – log only useful bits
                path: error.request.path,
                method: error.request.method,
            },
            stack: error.stack,
        });
    } else {
        // Something else happened setting up the request[web:1][web:8]
        console.error(label, {
            type: "unexpected_error",
            message: error.message,
            stack: error.stack,
        });
    }
}

// Optional: remove Authorization from headers for safe logging[web:14]
function sanitizeHeaders(headers = {}) {
    const clone = { ...headers };
    if (clone.authorization) delete clone.authorization;
    if (clone.Authorization) delete clone.Authorization;
    return clone;
}

function parseDate(dateStr) {
    if (!dateStr) return null;

    let str = String(dateStr).trim();
    if (!str || str.toLowerCase() === "present") return null;

    str = str.replace(/[–—]/g, "-");

    const monthNames = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
    ];
    const monthAbbr = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

    const monthRegex = new RegExp(`^(${[...monthNames, ...monthAbbr].join("|")})\\s+\\d{4}$`, "i");

    if (monthRegex.test(str)) {
        const [monthToken, year] = str.split(/\s+/);
        const lower = monthToken.toLowerCase();

        let monthIndex = monthNames.indexOf(lower);
        if (monthIndex === -1) monthIndex = monthAbbr.indexOf(lower);
        if (monthIndex !== -1) return new Date(Number(year), monthIndex, 1);
    }

    if (/^\d{4}$/.test(str)) return new Date(Number(str), 0, 1);

    if (/^\d{4}-\d{1,2}$/.test(str)) {
        const [y, m] = str.split("-");
        return new Date(Number(y), Number(m) - 1, 1);
    }

    if (/^\d{4}\/\d{1,2}$/.test(str)) {
        const [y, m] = str.split("/");
        return new Date(Number(y), Number(m) - 1, 1);
    }

    const d = new Date(str);
    if (isNaN(d.getTime())) {
        console.warn("Invalid date format (unparsed):", dateStr);
        return null;
    }
    return d;
}

exports.parseAndSaveCV = async (req, res) => {
    let transaction;
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const mode = req.body.mode || "preview";
        const userId = req.user.id;

        // -------- PREVIEW: file -> OpenAI -> JSON back to client (NO DB WRITE) --------
        if (mode === "preview") {
            // Check if user has enough credits for resume upload
            const creditCheck = await checkUserCredits(userId, CREDIT_COSTS.RESUME_UPLOAD);
            if (!creditCheck.hasCredits) {
                return res.status(403).json({
                    success: false,
                    message:
                        "Insufficient credits. You need " + CREDIT_COSTS.RESUME_UPLOAD + " credit for resume upload.",
                    currentCredits: creditCheck.currentCredits,
                    requiredCredits: CREDIT_COSTS.RESUME_UPLOAD,
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "No CV file uploaded",
                });
            }
            const jsonTemplate = `{
  "CV_JSON": {
    "personalDetails": {
      "name": "string",
      "contact": "string",
      "email": "string",
      "address": "string"
    },
    "professionalSummary": {
      "summary": "string"
    },
    "workExperience": [
      {
        "jobTitle": "string",
        "company": "string",
        "location": "string",
        "startDate": "string",
        "endDate": "string",
        "description": "string"
      }
    ],
    "education": [
      {
        "degree": "string",
        "institution": "string",
        "fieldOfStudy": "string",
        "startDate": "string",
        "endDate": "string"
      }
    ],
    "skills": ["string"],
    "certifications": [
      {
        "title": "string",
        "issuer": "string",
        "dateIssued": "string"
      }
    ],
    "projects": [
      {
        "project_name": "string",
        "description": "string",
        "start_date": "string",
        "end_date": "string"
      }
    ],
    "others": {
      "missingFieldsNote": "string"
    }
  },
  "Analysis": {
    "MissingSkills": ["string"],
    "Strengths": ["string"],
    "ChancesOfHiring": "string",
    "Feedback": "string"
  }
}`;
            const deductionResult = await deductCredits(
                userId,
                CREDIT_COSTS.RESUME_UPLOAD,
                "Resume Upload & Extraction"
            );
            if (!deductionResult.success) {
                console.error("❌ [Resume Upload] Failed to deduct credits:", deductionResult.error);
                return res.status(500).json({
                    success: false,
                    message: "Operation failed due to credits deduction issues. Please contact support.",
                    error: deductionResult.error,
                });
            }
            console.log(
                "✅ [Resume Upload] Credits deducted successfully. Remaining:",
                deductionResult.remainingCredits
            );
            const openaiResponse = await callOpenAIAPIWithFile(
                req.file.buffer,
                req.file.mimetype,
                req.file.originalname,
                jsonTemplate
            );

            if (!openaiResponse) {
                return res.status(500).json({
                    success: false,
                    message: "Error getting response from OpenAI",
                });
            }

            const messageContent = openaiResponse.choices[0].message.content;
            let parsed;

            try {
                const jsonStartIndex = messageContent.indexOf("{");
                const jsonEndIndex = messageContent.lastIndexOf("}") + 1;

                if (jsonStartIndex === -1 || jsonEndIndex === -1) {
                    throw new Error("Invalid JSON format in OpenAI response");
                }

                const jsonContent = messageContent.slice(jsonStartIndex, jsonEndIndex);
                parsed = JSON.parse(jsonContent);
            } catch (err) {
                console.error("Error parsing OpenAI response JSON:", err);
                // Credits already deducted, but parsing failed
                return res.status(500).json({
                    success: false,
                    message: "Error processing CV. Credits were deducted but parsing failed.",
                    error: err.message,
                    creditsDeducted: CREDIT_COSTS.RESUME_UPLOAD,
                    remainingCredits: deductionResult.remainingCredits,
                });
            }

            const CV_JSON = parsed.CV_JSON || {};
            const workExperience = Array.isArray(CV_JSON.workExperience) ? CV_JSON.workExperience : [];
            const education = Array.isArray(CV_JSON.education) ? CV_JSON.education : [];
            const skills = Array.isArray(CV_JSON.skills) ? CV_JSON.skills : [];
            const certifications = Array.isArray(CV_JSON.certifications) ? CV_JSON.certifications : [];
            const projects = Array.isArray(CV_JSON.projects) ? CV_JSON.projects : [];

            return res.status(200).json({
                success: true,
                message: "CV parsed successfully (preview only, not saved)",
                data: {
                    CV_JSON,
                    Analysis: parsed.Analysis || {},
                    counts: {
                        education: education.length,
                        experience: workExperience.length,
                        skills: skills.length,
                        certifications: certifications.length,
                        projects: projects.length,
                    },
                },
                creditsDeducted: CREDIT_COSTS.RESUME_UPLOAD,
                remainingCredits: deductionResult.remainingCredits,
            });
        }

        // -------- SAVE: client sends verified CV_JSON + Analysis in body, write to DB --------
        if (mode === "save") {
            // frontend sends strings; support both raw object or JSON string
            const CV_JSON = typeof req.body.CV_JSON === "string" ? JSON.parse(req.body.CV_JSON) : req.body.CV_JSON;
            const Analysis =
                typeof req.body.Analysis === "string" ? JSON.parse(req.body.Analysis) : req.body.Analysis || {};

            if (!CV_JSON || typeof CV_JSON !== "object") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or missing CV_JSON in request body",
                });
            }

            const personalDetails = CV_JSON.personalDetails || {};
            const professionalSummary = CV_JSON.professionalSummary || {};
            const workExperience = Array.isArray(CV_JSON.workExperience) ? CV_JSON.workExperience : [];
            const education = Array.isArray(CV_JSON.education) ? CV_JSON.education : [];
            const skills = Array.isArray(CV_JSON.skills) ? CV_JSON.skills : [];
            const certifications = Array.isArray(CV_JSON.certifications) ? CV_JSON.certifications : [];
            const projects = Array.isArray(CV_JSON.projects) ? CV_JSON.projects : [];

            transaction = await model.sequelize.transaction();

            const userInfo = await model.userInfo.findOne({
                where: { UserId: userId },
                transaction,
            });

            if (userInfo) {
                const updates = {};
                if (personalDetails.contact) updates.phoneNumber = personalDetails.contact;
                if (personalDetails.address) updates.Address = personalDetails.address;
                if (professionalSummary.summary) updates.AboutMe = professionalSummary.summary;

                if (workExperience.length > 0) {
                    updates.Position = workExperience[0].jobTitle || "";
                }

                if (Object.keys(updates).length > 0) {
                    await userInfo.update(updates, { transaction });
                }
            } else {
                await model.userInfo.create(
                    {
                        UserId: userId,
                        phoneNumber: personalDetails.contact || "",
                        Address: personalDetails.address || "",
                        Position: workExperience.length > 0 ? workExperience[0].jobTitle : "",
                        AboutMe: professionalSummary.summary || "",
                        desiredJobTitle: "",
                        desiredJobLocation: "",
                        profileUrl: null,
                    },
                    { transaction }
                );
            }

            if (education.length > 0) {
                await model.Education.destroy({
                    where: { UserId: userId },
                    transaction,
                });

                await Promise.all(
                    education.map((edu) =>
                        model.Education.create(
                            {
                                UserId: userId,
                                institution: edu.institution || "",
                                degree: edu.degree || "",
                                fieldOfStudy: edu.fieldOfStudy || "",
                                startDate: parseDate(edu.startDate),
                                endDate: parseDate(edu.endDate),
                            },
                            { transaction }
                        )
                    )
                );
            }

            if (workExperience.length > 0) {
                await model.Experience.destroy({
                    where: { UserId: userId },
                    transaction,
                });

                await Promise.all(
                    workExperience.map((exp) =>
                        model.Experience.create(
                            {
                                UserId: userId,
                                company: exp.company || "",
                                jobTitle: exp.jobTitle || "",
                                startDate: parseDate(exp.startDate),
                                endDate: parseDate(exp.endDate),
                                location: exp.location || "",
                                description: exp.description || "",
                            },
                            { transaction }
                        )
                    )
                );
            }

            if (skills.length > 0) {
                await model.Skills.destroy({ where: { UserId: userId }, transaction });

                await Promise.all(
                    skills
                        .filter((skill) => skill && typeof skill === "string" && skill.trim())
                        .map((skillName) =>
                            model.Skills.create(
                                {
                                    UserId: userId,
                                    skillName: skillName.trim(),
                                },
                                { transaction }
                            )
                        )
                );
            }

            if (certifications.length > 0) {
                await model.Certifications.destroy({
                    where: { UserId: userId },
                    transaction,
                });

                await Promise.all(
                    certifications.map((cert) =>
                        model.Certifications.create(
                            {
                                UserId: userId,
                                title: cert.title || "",
                                issuer: cert.issuer || "",
                                dateIssued: parseDate(cert.dateIssued),
                            },
                            { transaction }
                        )
                    )
                );
            }

            if (projects.length > 0) {
                await model.Projects.destroy({ where: { UserId: userId }, transaction });

                await Promise.all(
                    projects.map((proj) =>
                        model.Projects.create(
                            {
                                UserId: userId,
                                project_name: proj.project_name || "",
                                start_date: parseDate(proj.start_date),
                                end_date: parseDate(proj.end_date),
                                isPresent:
                                    !proj.end_date ||
                                    (typeof proj.end_date === "string" && proj.end_date.toLowerCase() === "present"),
                                description: proj.description || "",
                            },
                            { transaction }
                        )
                    )
                );
            }

            await transaction.commit();

            return res.status(200).json({
                success: true,
                message: "CV data saved after user verification",
                data: {
                    CV_JSON,
                    Analysis,
                },
            });
        }

        return res.status(400).json({
            success: false,
            message: "Invalid mode. Use 'preview' or 'save'.",
        });
    } catch (error) {
        console.error("Error in parseAndSaveCV:", error);
        if (transaction) {
            await transaction.rollback();
        }
        res.status(500).json({
            success: false,
            message: "Internal server error while parsing/saving CV",
            error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
    }
};

exports.parseAndSaveExperience = async (req, res) => {
    let transaction;
    try {
        // 1) Auth check
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User not authenticated",
            });
        }

        const mode = req.body.mode || "preview"; // add mode, same as CV API

        // 2) File check (for preview mode we need file)
        if (mode === "preview" && !req.file) {
            return res.status(400).json({
                status: "failed",
                error: "No experience file uploaded",
            });
        }

        const userId = req.user.id;

        // ---------- PREVIEW: file -> OpenAI -> JSON back to client (NO DB WRITE) ----------
        if (mode === "preview") {
            const jsonTemplate = `{
  "experiences": [
    {
      "company": "string",
      "jobTitle": "string",
      "startDate": "string",
      "endDate": "string",
      "location": "string",
      "description": "string"
    }
  ]
}`;

 // DEDUCT CREDITS IMMEDIATELY AFTER OPENAI CALL SUCCESS
            const deductionResult = await deductCredits(
                userId,
                CREDIT_COSTS.EXPERIENCE_UPLOAD,
                "Experience Upload & Extraction (Old Endpoint)"
            );
            if (!deductionResult.success) {
                console.error("❌ [Experience Upload - Old] Failed to deduct credits:", deductionResult.error);
                return res.status(500).json({
                    status: "failed",
                    error: "Operation failed due to credit deduction issues.. Please contact support.",
                    details: deductionResult.error,
                });
            }
            console.log(
                "✅ [Experience Upload - Old] Credits deducted successfully. Remaining:",
                deductionResult.remainingCredits
            );
            const openaiResponse = await callOpenAIAPIWithFile(
                req.file.buffer,
                req.file.mimetype,
                req.file.originalname,
                jsonTemplate
            );

            if (!openaiResponse) {
                return res.status(500).json({
                    status: "failed",
                    error: "Error getting response from OpenAI",
                });
            }

            const messageContent = openaiResponse.choices[0].message.content;
            let parsed;
            try {
                const jsonStartIndex = messageContent.indexOf("{");
                const jsonEndIndex = messageContent.lastIndexOf("}") + 1;
                if (jsonStartIndex === -1 || jsonEndIndex === -1) {
                    throw new Error("Invalid JSON format in OpenAI response");
                }
                const jsonContent = messageContent.slice(jsonStartIndex, jsonEndIndex);
                parsed = JSON.parse(jsonContent);
            } catch (err) {
                console.error("Error parsing OpenAI experience JSON:", err);
                // Credits already deducted
                return res.status(500).json({
                    status: "failed",
                    error: "Error processing experience data. Credits were deducted.",
                    creditsDeducted: CREDIT_COSTS.EXPERIENCE_UPLOAD,
                    remainingCredits: deductionResult.remainingCredits,
                });
            }

            const experiences = Array.isArray(parsed.experiences) ? parsed.experiences : [];

            return res.status(200).json({
                status: "success",
                message: "Experience parsed successfully (preview only, not saved)",
                data: {
                    experiences,
                    count: experiences.length,
                },
                creditsDeducted: CREDIT_COSTS.EXPERIENCE_UPLOAD,
                remainingCredits: deductionResult.remainingCredits,
            });
        }

        // ---------- SAVE: client sends verified experiences in body, write to DB ----------
        if (mode === "save") {
            // frontend sends strings; support both raw object or JSON string
            const bodyExperiences =
                typeof req.body.experiences === "string" ? JSON.parse(req.body.experiences) : req.body.experiences;

            const experiences = Array.isArray(bodyExperiences) ? bodyExperiences : [];

            // If nothing extracted, don't touch DB
            if (experiences.length === 0) {
                return res.status(200).json({
                    status: "success",
                    message: "No experience data provided to save.",
                    data: { experiences: [] },
                });
            }

            // Save experience only, with transaction (all or nothing)
            transaction = await model.sequelize.transaction();

            await model.Experience.destroy({
                where: { UserId: userId },
                transaction,
            });

            const createdExperiences = await Promise.all(
                experiences.map((exp) =>
                    model.Experience.create(
                        {
                            UserId: userId,
                            company: exp.company || "",
                            jobTitle: exp.jobTitle || "",
                            startDate: parseDate(exp.startDate),
                            endDate: parseDate(exp.endDate),
                            location: exp.location || "",
                            description: exp.description || "",
                        },
                        { transaction }
                    )
                )
            );

            await transaction.commit();

            return res.status(200).json({
                status: "success",
                message: "Experience saved successfully.",
                data: {
                    experiences: createdExperiences,
                    count: createdExperiences.length,
                },
            });
        }

        // invalid mode
        return res.status(400).json({
            status: "failed",
            error: "Invalid mode. Use 'preview' or 'save'.",
        });
    } catch (error) {
        console.error("Error in parseAndSaveExperience:", error);
        if (transaction && !transaction.finished) {
            await transaction.rollback().catch((rollbackError) => {
                console.error("Error rolling back transaction:", rollbackError);
            });
        }
        return res.status(500).json({
            status: "failed",
            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : "Internal server error while parsing and saving experience.",
        });
    }
};

// Add this new function for CV preview only
exports.previewCV = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No CV file uploaded",
            });
        }

        const jsonTemplate = `{
  "CV_JSON": {
    "personalDetails": {
      "name": "string",
      "contact": "string",
      "email": "string",
      "address": "string"
    },
    "professionalSummary": {
      "summary": "string"
    },
    "workExperience": [
      {
        "jobTitle": "string",
        "company": "string",
        "location": "string",
        "startDate": "string",
        "endDate": "string",
        "description": "string"
      }
    ],
    "education": [
      {
        "degree": "string",
        "institution": "string",
        "fieldOfStudy": "string",
        "startDate": "string",
        "endDate": "string"
      }
    ],
    "skills": ["string"],
    "certifications": [
      {
        "title": "string",
        "issuer": "string",
        "dateIssued": "string"
      }
    ],
    "projects": [
      {
        "project_name": "string",
        "description": "string",
        "start_date": "string",
        "end_date": "string"
      }
    ],
    "others": {
      "missingFieldsNote": "string"
    }
  },
  "Analysis": {
    "MissingSkills": ["string"],
    "Strengths": ["string"],
    "ChancesOfHiring": "string",
    "Feedback": "string"
  }
}`;
        const deductionResult = await deductCredits(
            req.user.id,
            CREDIT_COSTS.RESUME_UPLOAD,
            "Resume Upload & Extraction"
        );

        if (!deductionResult.success) {
            return res.status(403).json({
                success: false,
                message: "Credit deduction failed. Please contact support.",
            });
        }
        const openaiResponse = await callOpenAIAPIWithFile(
            req.file.buffer,
            req.file.mimetype,
            req.file.originalname,
            jsonTemplate
        );

        if (!openaiResponse) {
            return res.status(500).json({
                success: false,
                message: "Error getting response from OpenAI, but credits are deducted",
            });
        }

        const messageContent = openaiResponse.choices[0].message.content;
        let parsed;

        try {
            const jsonStartIndex = messageContent.indexOf("{");
            const jsonEndIndex = messageContent.lastIndexOf("}") + 1;

            if (jsonStartIndex === -1 || jsonEndIndex === -1) {
                throw new Error("Invalid JSON format in OpenAI response but credits are deducted");
            }

            const jsonContent = messageContent.slice(jsonStartIndex, jsonEndIndex);
            parsed = JSON.parse(jsonContent);
        } catch (err) {
            console.error("Error parsing OpenAI response JSON:", err);
            return res.status(500).json({
                success: false,
                message: "Error processing CV",
                error: err.message,
            });
        }

        const CV_JSON = parsed.CV_JSON || {};
        const workExperience = Array.isArray(CV_JSON.workExperience) ? CV_JSON.workExperience : [];
        const education = Array.isArray(CV_JSON.education) ? CV_JSON.education : [];
        const skills = Array.isArray(CV_JSON.skills) ? CV_JSON.skills : [];
        const certifications = Array.isArray(CV_JSON.certifications) ? CV_JSON.certifications : [];
        const projects = Array.isArray(CV_JSON.projects) ? CV_JSON.projects : [];

        return res.status(200).json({
            success: true,
            message: "CV parsed successfully and credits are deducted (preview only)",
            data: {
                CV_JSON,
                Analysis: parsed.Analysis || {},
                counts: {
                    education: education.length,
                    experience: workExperience.length,
                    skills: skills.length,
                    certifications: certifications.length,
                    projects: projects.length,
                },
            },
        });
    } catch (error) {
        console.error("Error in previewCV:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while parsing CV",
            error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
    }
};

// Update saveCV function (receives JSON data, not file)
exports.saveCV = async (req, res) => {
    let transaction;
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const userId = req.user.id;

        // Debug log to see what we're receiving
        console.log("Save CV request body:", JSON.stringify(req.body, null, 2));

        // Get data from request body
        const CV_JSON = req.body.CV_JSON;
        const Analysis = req.body.Analysis || {};

        if (!CV_JSON || typeof CV_JSON !== "object") {
            console.error("Invalid CV_JSON:", CV_JSON);
            return res.status(400).json({
                success: false,
                message: "Invalid or missing CV_JSON in request body",
            });
        }

        const personalDetails = CV_JSON.personalDetails || {};
        const professionalSummary = CV_JSON.professionalSummary || {};
        const workExperience = Array.isArray(CV_JSON.workExperience) ? CV_JSON.workExperience : [];
        const education = Array.isArray(CV_JSON.education) ? CV_JSON.education : [];
        const skills = Array.isArray(CV_JSON.skills) ? CV_JSON.skills : [];
        const certifications = Array.isArray(CV_JSON.certifications) ? CV_JSON.certifications : [];
        const projects = Array.isArray(CV_JSON.projects) ? CV_JSON.projects : [];

        console.log("Parsed data counts:", {
            workExperience: workExperience.length,
            education: education.length,
            skills: skills.length,
            certifications: certifications.length,
            projects: projects.length,
        });

        transaction = await model.sequelize.transaction();

        // 1. Update or create userInfo
        const userInfo = await model.userInfo.findOne({
            where: { UserId: userId },
            transaction,
        });

        if (userInfo) {
            const updates = {};
            if (personalDetails.contact) updates.phoneNumber = personalDetails.contact;
            if (personalDetails.address) updates.Address = personalDetails.address;
            if (professionalSummary.summary) updates.AboutMe = professionalSummary.summary;

            if (workExperience.length > 0) {
                updates.Position = workExperience[0].jobTitle || "";
            }

            if (Object.keys(updates).length > 0) {
                await userInfo.update(updates, { transaction });
            }
        } else {
            await model.userInfo.create(
                {
                    UserId: userId,
                    phoneNumber: personalDetails.contact || "",
                    Address: personalDetails.address || "",
                    Position: workExperience.length > 0 ? workExperience[0].jobTitle : "",
                    AboutMe: professionalSummary.summary || "",
                    desiredJobTitle: "",
                    desiredJobLocation: "",
                    profileUrl: null,
                },
                { transaction }
            );
        }

        // 2. Save Education
        if (education.length > 0) {
            await model.Education.destroy({
                where: { UserId: userId },
                transaction,
            });

            await Promise.all(
                education.map((edu) =>
                    model.Education.create(
                        {
                            UserId: userId,
                            institution: edu.institution || "",
                            degree: edu.degree || "",
                            fieldOfStudy: edu.fieldOfStudy || "",
                            startDate: parseDate(edu.startDate),
                            endDate: parseDate(edu.endDate),
                        },
                        { transaction }
                    )
                )
            );
        }

        // 3. Save Work Experience
        if (workExperience.length > 0) {
            await model.Experience.destroy({
                where: { UserId: userId },
                transaction,
            });

            await Promise.all(
                workExperience.map((exp) =>
                    model.Experience.create(
                        {
                            UserId: userId,
                            company: exp.company || "",
                            jobTitle: exp.jobTitle || "",
                            startDate: parseDate(exp.startDate),
                            endDate: parseDate(exp.endDate),
                            location: exp.location || "",
                            description: exp.description || "",
                        },
                        { transaction }
                    )
                )
            );
        }

        // 4. Save Skills
        if (skills.length > 0) {
            await model.Skills.destroy({
                where: { UserId: userId },
                transaction,
            });

            await Promise.all(
                skills
                    .filter((skill) => skill && typeof skill === "string" && skill.trim())
                    .map((skillName) =>
                        model.Skills.create(
                            {
                                UserId: userId,
                                skillName: skillName.trim(),
                            },
                            { transaction }
                        )
                    )
            );
        }

        // 5. Save Certifications
        if (certifications.length > 0) {
            await model.Certifications.destroy({
                where: { UserId: userId },
                transaction,
            });

            await Promise.all(
                certifications.map((cert) =>
                    model.Certifications.create(
                        {
                            UserId: userId,
                            title: cert.title || "",
                            issuer: cert.issuer || "",
                            dateIssued: parseDate(cert.dateIssued),
                        },
                        { transaction }
                    )
                )
            );
        }

        // 6. Save Projects
        if (projects.length > 0) {
            await model.Projects.destroy({
                where: { UserId: userId },
                transaction,
            });

            await Promise.all(
                projects.map((proj) =>
                    model.Projects.create(
                        {
                            UserId: userId,
                            project_name: proj.project_name || "",
                            start_date: parseDate(proj.start_date),
                            end_date: parseDate(proj.end_date),
                            isPresent: !proj.end_date || proj.end_date.toLowerCase() === "present",
                            description: proj.description || "",
                        },
                        { transaction }
                    )
                )
            );
        }

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "CV data saved successfully",
            data: {
                CV_JSON,
                Analysis,
                counts: {
                    education: education.length,
                    experience: workExperience.length,
                    skills: skills.length,
                    certifications: certifications.length,
                    projects: projects.length,
                },
            },
        });
    } catch (error) {
        console.error("Error in saveCV:", error);
        if (transaction) {
            await transaction.rollback();
        }
        res.status(500).json({
            success: false,
            message: "Internal server error while saving CV",
            error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
    }
};

// Add this helper function if not present
function parseDate(dateString) {
    if (!dateString) return null;

    // Handle "Present" or empty strings
    if (typeof dateString === "string" && (dateString.toLowerCase() === "present" || dateString.trim() === "")) {
        return null;
    }

    // Try to parse various date formats
    try {
        // Format: YYYY-MM
        if (/^\d{4}-\d{2}$/.test(dateString)) {
            return new Date(dateString + "-01");
        }
        // Format: YYYY
        if (/^\d{4}$/.test(dateString)) {
            return new Date(dateString + "-01-01");
        }
        // Try standard Date parsing
        const parsed = new Date(dateString);
        if (!isNaN(parsed.getTime())) {
            return parsed;
        }
    } catch (e) {
        console.warn(`Failed to parse date: ${dateString}`, e);
    }

    return null;
}

// Add similar functions for Experience Letter
exports.previewExperience = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User not authenticated",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                status: "failed",
                error: "No experience file uploaded",
            });
        }

        const jsonTemplate = `{
  "experiences": [
    {
      "company": "string",
      "jobTitle": "string",
      "startDate": "string",
      "endDate": "string",
      "location": "string",
      "description": "string"
    }
  ]
}`;
        // DEDUCT CREDITS IMMEDIATELY AFTER OPENAI CALL SUCCESS
        // console.log('💳 [Experience Upload] OpenAI call successful, deducting credits...');
        const deductionResult = await deductCredits(
            req.user.id,
            CREDIT_COSTS.EXPERIENCE_UPLOAD,
            "Experience Upload & Extraction"
        );
        if (!deductionResult.success) {
            console.error("❌ [Experience Upload] Failed to deduct credits:", deductionResult.error);
            return res.status(403).json({
                status: "failed",
                error: "Operation not completed due to failed in credit deduction. Please contact support.",
                details: deductionResult.error,
            });
        }
        console.log(
            "✅ [Experience Upload] Credits deducted successfully. Remaining:",
            deductionResult.remainingCredits
        );
        const openaiResponse = await callOpenAIAPIWithFile(
            req.file.buffer,
            req.file.mimetype,
            req.file.originalname,
            jsonTemplate
        );

        if (!openaiResponse) {
            return res.status(403).json({
                status: "failed",
                error: "Error getting response from OpenAI",
            });
        }

        const messageContent = openaiResponse.choices[0].message.content;
        let parsed;
        try {
            const jsonStartIndex = messageContent.indexOf("{");
            const jsonEndIndex = messageContent.lastIndexOf("}") + 1;
            if (jsonStartIndex === -1 || jsonEndIndex === -1) {
                throw new Error("Invalid JSON format in OpenAI response");
            }
            const jsonContent = messageContent.slice(jsonStartIndex, jsonEndIndex);
            parsed = JSON.parse(jsonContent);
        } catch (err) {
            console.error("Error parsing OpenAI experience JSON:", err);
            // Credits already deducted
            return res.status(403).json({
                status: "failed",
                error: "Error processing experience data. Credits were deducted.",
                creditsDeducted: CREDIT_COSTS.EXPERIENCE_UPLOAD,
                remainingCredits: deductionResult.remainingCredits,
            });
        }

        const experiences = Array.isArray(parsed.experiences) ? parsed.experiences : [];

        return res.status(200).json({
            status: "success",
            message: "Experience parsed successfully (preview only)",
            data: {
                experiences,
                count: experiences.length,
            },
            creditsDeducted: CREDIT_COSTS.EXPERIENCE_UPLOAD,
            remainingCredits: deductionResult.remainingCredits,
        });
    } catch (error) {
        console.error("Error in previewExperience:", error);
        return res.status(500).json({
            status: "failed",
            error: "Internal server error while parsing experience",
        });
    }
};

exports.saveExperience = async (req, res) => {
    let transaction;
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User not authenticated",
            });
        }

        const userId = req.user.id;

        // Debug log to see what we're receiving
        console.log("Save Experience request body:", JSON.stringify(req.body, null, 2));

        // Get data from request body
        const experiences = Array.isArray(req.body.experiences) ? req.body.experiences : [];

        // If nothing extracted, don't touch DB
        if (experiences.length === 0) {
            return res.status(200).json({
                status: "success",
                message: "No experience data provided to save.",
                data: { experiences: [] },
            });
        }

        console.log("Parsed experiences count:", experiences.length);

        // Save experience only, with transaction (all or nothing)
        transaction = await model.sequelize.transaction();

        // First, delete existing experiences for this user
        await model.Experience.destroy({
            where: { UserId: userId },
            transaction,
        });

        // Then create new experiences
        const createdExperiences = await Promise.all(
            experiences.map((exp) =>
                model.Experience.create(
                    {
                        UserId: userId,
                        company: exp.company || "",
                        jobTitle: exp.jobTitle || "",
                        startDate: parseDate(exp.startDate),
                        endDate: parseDate(exp.endDate),
                        location: exp.location || "",
                        description: exp.description || "",
                    },
                    { transaction }
                )
            )
        );

        await transaction.commit();

        console.log("Successfully saved", createdExperiences.length, "experiences");

        return res.status(200).json({
            status: "success",
            message: "Experience saved successfully.",
            data: {
                experiences: createdExperiences,
                count: createdExperiences.length,
            },
        });
    } catch (error) {
        console.error("Error in saveExperience:", error);
        // Only rollback if transaction exists and hasn't been committed
        if (transaction && !transaction.finished) {
            await transaction.rollback().catch((rollbackError) => {
                console.error("Error rolling back transaction:", rollbackError);
            });
        }
        return res.status(500).json({
            status: "failed",
            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : "Internal server error while saving experience.",
        });
    }
};


function generateCVHTML(userData) {
    const cvContent = userData.cvContent || {};
    const analysis = userData.analysis || {};

    const personalDetails = cvContent.personalDetails || {};
    const workExperience = cvContent.workExperience || [];
    const education = cvContent.education || [];
    const skills = cvContent.skills || [];
    const certifications = cvContent.certifications || [];
    const projects = cvContent.projects || [];
    const analysisMissingSkills = analysis.MissingSkills || [];
    const professionalSummary = cvContent.professionalSummary || {};

    // Function to merge skills from CV content and analysis feedback
    function mergeSkills(cvSkills, analysisMissingSkills) {
        // Ensure both inputs are arrays
        const existingSkills = Array.isArray(cvSkills) ? cvSkills : [];
        const missingSkills = Array.isArray(analysisMissingSkills) ? analysisMissingSkills : [];

        // Combine and remove duplicates
        const mergedSkills = Array.from(new Set([...existingSkills, ...missingSkills]));

        // Return the cleaned merged skills
        return mergedSkills.filter((skill) => typeof skill === "string" && skill.trim());
    }

    // Merge skills from CV content and analysis feedback
    const mergedSkills = mergeSkills(skills, analysisMissingSkills);

    return `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CV Template</title>
  <link href="https://fonts.googleapis.com/css2?family=Garamond:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Garamond', serif;
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
      color: #333;
    }

    .cv-container {
      max-width: 800px;
      margin: 20px auto;
      background-color: #fff;
      padding: 40px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      border-radius: 8px;
      page-break-inside: avoid; /* Prevents page breaks within the container */
    }

    h1 {
      font-size: 30px;
      text-align: center;
      font-weight: bold;
    }

    .contact-details {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      margin-top: 8px;
    }

    .contact-details span {
      width: 6px;
      height: 6px;
      background-color: #3182ce;
      border-radius: 50%;
    }

    .section {
      margin-top: 30px;
      page-break-inside: avoid;
    }

    .section h2 {
      font-size: 20px;
      font-weight: bold;
      border-bottom: 2px solid #3182ce;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }

    .work-experience .job, 
    .projects .project-entry {
      margin-top: 15px;
    }

    .job-title, 
    .project-title, 
    .degree, 
    .certification-title {
      font-weight: bold;
      font-size: 16px;
    }

    .company, .project-duration, .certification-duration {
      font-style: italic;
      font-size: 14px;
    }

    /* Skills Layout */
    .skills {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
    }

    .skills span {
      display: inline-block;
      background-color: #3182ce;
      color: #fff;
      padding: 8px 12px;
      border-radius: 16px;
      font-size: 14px;
      text-align: center;
    }

    /* Side-by-side layout for Education and Certifications */
    .edu-cert-container {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      margin-top: 20px;
    }

    .edu-cert-column {
      width: 48%;
    }

    .edu-cert-entry {
      margin-bottom: 15px;
    }
  </style>
</head>

<body>
  <div class="cv-container">
    <!-- Name centered -->
    <h1>${personalDetails.name || "N/A"}</h1>

    <!-- Contact details -->
    <div class="contact-details">
      <p>${personalDetails.contact || "N/A"}</p>
      <span></span>
      <p><a href="mailto:${personalDetails.email || "#"}">${personalDetails.email || "N/A"}</a></p>
      <span></span>
      <p>${personalDetails.address || "N/A"}</p>
    </div>

    <!-- Professional Summary -->
    ${
        professionalSummary.summary
            ? `
      <div class="section">
        <h2>Professional Summary</h2>
        <p>${professionalSummary.summary}</p>
      </div>
    `
            : ""
    }

    <!-- Skills -->
    ${
        mergedSkills.length > 0
            ? `
      <div class="section">
        <h2>Skills</h2>
        <div class="skills">
          ${mergedSkills.map((skill) => `<span>${skill}</span>`).join("")}
        </div>
      </div>
    `
            : ""
    }

    <!-- Work Experience -->
    ${
        workExperience.length > 0
            ? `
      <div class="section">
        <h2>Work Experience</h2>
        ${workExperience
            .map(
                (exp) => `
          <div class="job">
            ${exp.position ? `<p class="job-title">${exp.position}</p>` : ""}
            <p class="company">${exp.company} | <span>${exp.duration}</span></p>
            ${exp.description ? `<p>${exp.description}</p>` : ""}
          </div>
        `
            )
            .join("")}
      </div>
    `
            : ""
    }

    <!-- Projects -->
    ${
        projects.length > 0
            ? `
      <div class="section">
        <h2>Projects</h2>
        ${projects
            .map(
                (project) => `
          <div class="project-entry">
            ${project.name ? `<p class="project-title">${project.name}</p>` : ""}
            ${project.link ? `<p><a href="${project.link}" target="_blank">${project.link}</a></p>` : ""}
            <p class="project-duration">${project.description || ""}</p>
          </div>
        `
            )
            .join("")}
      </div>
    `
            : ""
    }

    <!-- Education and Certifications in a side-by-side layout -->
    ${
        education.length > 0 || certifications.length > 0
            ? `
      <div class="section">
        <h2>Education & Certifications</h2>
        <div class="edu-cert-container">
          <div class="edu-cert-column">
            ${
                education.length > 0
                    ? `
              <h3>Education</h3>
              ${education
                  .map(
                      (edu) => `
                <div class="edu-cert-entry">
                  <p class="degree">${edu.degree}</p>
                  <p>${edu.institution} | <span>${edu.duration}</span></p>
                </div>
              `
                  )
                  .join("")}
            `
                    : ""
            }
          </div>

          <div class="edu-cert-column">
            ${
                certifications.length > 0
                    ? `
              <h3>Certifications</h3>
              ${certifications
                  .map(
                      (cert) => `
                <div class="edu-cert-entry">
                  ${cert.certificate ? `<p class="certification-title">${cert.certificate}</p>` : ""}
                  ${cert.provider ? `<p>${cert.provider}</p>` : ""}
                  ${cert.date ? `<p><span class="certification-duration">${cert.date}</span></p>` : ""}
                </div>
              `
                  )
                  .join("")}
            `
                    : ""
            }
          </div>
        </div>
      </div>
    `
            : ""
    }
  </div>
</body>

</html>
  `;
}

exports.generateUpdatedCV = async (req, res) => {
    try {
        // Check authentication
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                message: "User not authenticated",
            });
        }

        // Check if user has enough credits for CV generation
        const creditCheck = await checkUserCredits(req.user.id, CREDIT_COSTS.CV_GENERATION);
        if (!creditCheck.hasCredits) {
            return res.status(403).json({
                status: "failed",
                message: "Insufficient credits. You need " + CREDIT_COSTS.CV_GENERATION + " credits for CV generation.",
                currentCredits: creditCheck.currentCredits,
                requiredCredits: CREDIT_COSTS.CV_GENERATION,
            });
        }

        const { fileId } = req.params;
        const cachedData = cvCache.get(fileId);

        if (!cachedData) {
            return res.status(404).json({ status: "failed", message: "CV not found or expired" });
        }

        // DEDUCT CREDITS IMMEDIATELY AFTER DATA IS FOUND
        console.log("💳 [CV Generation] CV data found, deducting credits...");
        const deductionResult = await deductCredits(req.user.id, CREDIT_COSTS.CV_GENERATION, "CV Generation");
        if (!deductionResult.success) {
            console.error("❌ [CV Generation] Failed to deduct credits:", deductionResult.error);
            return res.status(500).json({
                status: "failed",
                message: "Failed to deduct credits. Please contact support.",
                error: deductionResult.error,
            });
        }
        console.log("✅ [CV Generation] Credits deducted successfully. Remaining:", deductionResult.remainingCredits);

        // Destructure CV_JSON and Analysis from cachedData
        const { CV_JSON, Analysis } = cachedData;
        const { personalDetails, professionalSummary, skills } = CV_JSON;
        const { MissingSkills } = Analysis;

        // Function to merge skills from CV content and analysis feedback
        function mergeSkills(cvSkills, analysisMissingSkills) {
            const existingSkills = Array.isArray(cvSkills) ? cvSkills : [];
            const missingSkills = Array.isArray(analysisMissingSkills) ? analysisMissingSkills : [];

            const mergedSkills = Array.from(new Set([...existingSkills, ...missingSkills]));

            return mergedSkills.filter((skill) => typeof skill === "string" && skill.trim());
        }

        // Merge skills
        const updatedSkills = mergeSkills(skills || [], MissingSkills || []);

        // Return JSON data instead of PDF
        res.status(200).json({
            status: "success",
            message: "CV data retrieved successfully",
            data: {
                firstName: personalDetails.name?.split(" ")[0] || "User",
                lastName: personalDetails.name?.split(" ").slice(1).join(" ") || "",
                email: personalDetails.email || "",
                userInfo: {
                    phoneNumber: personalDetails.contact || "",
                    Address: personalDetails.address || "",
                    AboutMe: professionalSummary.summary || "",
                },
                Skills: updatedSkills.map((skill) => ({ skillName: skill })),
                Education:
                    CV_JSON.education?.map((edu) => ({
                        degree: edu.degree || "",
                        institution: edu.institution || "",
                        startDate: edu.duration?.split("-")[0]?.trim() || new Date().toISOString(),
                        endDate: edu.duration?.split("-")[1]?.trim() || null,
                    })) || [],
                Experiences:
                    CV_JSON.workExperience?.map((exp) => ({
                        jobTitle: exp.position || "",
                        company: exp.company || "",
                        startDate: exp.duration?.split("-")[0]?.trim() || new Date().toISOString(),
                        endDate: exp.duration?.split("-")[1]?.trim() || null,
                        description: exp.description || "",
                    })) || [],
                Certifications:
                    CV_JSON.certifications?.map((cert) => ({
                        title: cert.certificate || "",
                        issuer: cert.provider || "",
                        dateIssued: cert.date || new Date().toISOString(),
                    })) || [],
                Projects:
                    CV_JSON.projects?.map((proj) => ({
                        project_name: proj.name || "",
                        description: proj.description || "",
                    })) || [],
            },
            creditsDeducted: CREDIT_COSTS.CV_GENERATION,
            remainingCredits: deductionResult.remainingCredits,
        });
    } catch (error) {
        console.error("Error generating updated CV:", error);
        res.status(500).json({
            status: "failed",
            message: "Error generating the updated CV",
            error: error.message,
        });
    }
};
