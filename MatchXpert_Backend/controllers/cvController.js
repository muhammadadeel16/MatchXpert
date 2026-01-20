// const { generateCV } = require("../services/templete1");
// const model = require("../models/index");
// const fs = require("fs");

// // Generate CV
// exports.createCV = async (req, res) => {
//   try {
//     // 🔒 Check if user is authenticated
//     if (!req.user || !req.user.id) {
//       return res
//         .status(401)
//         .json({ status: "failed", message: "User not authenticated" });
//     }

//     const userId = req.user.id;

//     // 🧠 Fetch user data with all related models
//     const userData = await model.User.findOne({
//       where: { id: userId },
//       include: [
//         { model: model.userInfo, required: true }, // essential
//         { model: model.Education, required: false },
//         { model: model.Experience, required: false },
//         { model: model.Skills, required: false },
//         { model: model.Certifications, required: false },
//         { model: model.Projects, required: false },
//       ],
//     });

//     // 🧩 Check if user and essential info exist
//     if (!userData) {
//       return res
//         .status(404)
//         .json({ status: "failed", message: "User not found" });
//     }

//     if (!userData.userInfo) {
//       return res.status(400).json({
//         status: "failed",
//         message: "User info is required to generate a CV. Please complete your profile.",
//       });
//     }

//     // 🪄 Safely prepare data for CV generation (handle missing associations)
//     const safeUserData = {
//       ...userData.toJSON(),
//       Education: userData.Education || [],
//       Experience: userData.Experience || [],
//       Skills: userData.Skills || [],
//       Certifications: userData.Certifications || [],
//       Projects: userData.Projects || [],
//     };

//     // 🧾 Generate the CV (PDF buffer)
//     const cvBuffer = await generateCV(safeUserData);

//     // 💾 Save temporarily
//     const cvPath = `cv-${userId}.pdf`;
//     fs.writeFileSync(cvPath, cvBuffer);

//     // 📥 Send file for download
//     res.download(cvPath, (err) => {
//       if (err) {
//         console.error("Error sending CV for download:", err);
//         return res
//           .status(500)
//           .json({ status: "failed", message: "Failed to download CV" });
//       }

//       console.log(`✅ CV for user ${userId} successfully downloaded.`);

//       // 🧹 Delete after download
//       fs.unlink(cvPath, (unlinkErr) => {
//         if (unlinkErr) {
//           console.error("Error deleting temp CV file:", unlinkErr);
//         } else {
//           console.log("🗑️ Temporary CV file deleted.");
//         }
//       });
//     });
//   } catch (error) {
//     console.error("Error generating CV:", error);
//     res
//       .status(500)
//       .json({ status: "failed", message: "Failed to generate CV" });
//   }
// };

// const axios = require("axios");
const model = require("../models/index");
const { checkUserCredits, deductCredits, CREDIT_COSTS } = require("../services/creditService");

// Generate CV data (JSON response)
exports.createCV = async (req, res) => {
    try {
        // 🔒 Ensure user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", message: "User not authenticated" });
        }

        const userId = req.user.id;

        // 🧠 Fetch user data with related models
        const userData = await model.User.findOne({
            where: { id: userId },
            include: [
                { model: model.userInfo, required: true }, // essential profile info
                { model: model.Education, required: false },
                { model: model.Experience, required: false },
                { model: model.Skills, required: false },
                { model: model.Certifications, required: false },
                { model: model.Projects, required: false },
            ],
        });

        // 🧩 If user not found
        if (!userData) {
            return res.status(404).json({ status: "failed", message: "User not found" });
        }

        // 🧩 If essential info missing
        if (!userData.userInfo) {
            return res.status(400).json({
                status: "failed",
                message: "User info is required to generate a CV. Please complete your profile.",
            });
        }
        const type = req.body.type;
        if (type === "paid") {
            const creditCheck = await checkUserCredits(req.user.id, CREDIT_COSTS.CV_GENERATION);

            if (!creditCheck.hasCredits) {
                return res.status(403).json({
                    success: false,
                    message: "Insufficient credits",
                    currentCredits: creditCheck.currentCredits,
                    requiredCredits: CREDIT_COSTS.CV_GENERATION,
                });
            }

            const deductionResult = await deductCredits(req.user.id, CREDIT_COSTS.CV_GENERATION, "CV Generation");

            if (!deductionResult.success) {
                return res.status(403).json({
                    success: false,
                    message: "Credit deduction failed",
                });
            }
        }

        // 🪄 Prepare safe JSON (avoid null/undefined arrays)
        const safeUserData = {
            ...userData.toJSON(),
            Education: userData.Education || [],
            Experience: userData.Experience || [],
            Skills: userData.Skills || [],
            Certifications: userData.Certifications || [],
            Projects: userData.Projects || [],
        };

        // ✅ Return JSON response
        return res.status(200).json({
            status: "success",
            message: "Credit is deducted from your account",
            data: safeUserData,
        });
    } catch (error) {
        console.error("Error fetching CV data:", error);
        return res.status(500).json({
            status: "failed",
            message: "Failed to fetch CV data",
        });
    }
};
