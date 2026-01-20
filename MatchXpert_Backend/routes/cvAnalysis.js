const express = require("express");
const router = express.Router();
const controller = require("../controllers/index");
const upload = require("../services/multerConfig");
const auth = require("../middleware/authMiddleware.js");
const { creditMiddleware } = require("../middleware/creditCheckMiddleware");

// Use the router for your routes

router.post("/upload-cv", upload.single("cv"), auth.authenticate("jwt", { session: false }), creditMiddleware.jobAnalysis, controller.analysis.uploadCVAndJobDescription);

router.get("/download-cv/:fileId", auth.authenticate("jwt", { session: false }), creditMiddleware.cvGeneration, controller.analysis.generateUpdatedCV);

// Two-step process endpoints
// Preview endpoints - These check and deduct credits
router.post("/cv/preview", upload.single("cv"), auth.authenticate("jwt", { session: false }), creditMiddleware.resumeUpload, controller.analysis.previewCV);     // done
router.post("/experience/preview", upload.single("experienceLetter"), auth.authenticate("jwt", { session: false }), creditMiddleware.experienceUpload, controller.analysis.previewExperience);   //done

// Save endpoints - No credit check needed (already checked in preview)
router.post("/cv/save", auth.authenticate("jwt", { session: false }), controller.analysis.saveCV);
router.post("/experience/save", auth.authenticate("jwt", { session: false }), controller.analysis.saveExperience);

// Old endpoints for backward compatibility
router.post("/analyze-cv", upload.single("cv"), auth.authenticate("jwt", { session: false }), creditMiddleware.resumeUpload, controller.analysis.parseAndSaveCV);  // done
router.post("/experience-letter/uploads", upload.single("experienceLetter"), auth.authenticate("jwt", { session: false }), creditMiddleware.experienceUpload, controller.analysis.parseAndSaveExperience);    // done

module.exports = router;



// router.post('/analyzeCV', upload.single('cv'), controller.analysis.uploadCVAndJobDescription);
// const { uploadCVAndJobDescription } = require("../controllers/cvAnalysis");