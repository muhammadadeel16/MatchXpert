const { CREDIT_COSTS, checkUserCredits } = require("../services/creditService");

/**
 * Middleware to check if user has sufficient credits before processing request
 * @param {number} requiredCredits - Number of credits required for the operation
 * @param {string} operationName - Name of the operation for error messages
 */
function requireCredits(requiredCredits, operationName) {
    return async (req, res, next) => {
        try {
            console.log(`🛡️  [Credit Guard] Checking credits for: ${operationName}`);

            // Skip credit check if it's a free operation
            if (requiredCredits === 0) {
                console.log(`🆓 [Credit Guard] Free operation: ${operationName}`);
                return next();
            }

            if (!req.user || !req.user.id) {
                console.log(`❌ [Credit Guard] No user found`);
                return res.status(401).json({
                    status: "failed",
                    message: "Authentication required"
                });
            }

            const creditCheck = await checkUserCredits(req.user.id, requiredCredits);

            if (!creditCheck.hasCredits) {
                console.log(`🚫 [Credit Guard] BLOCKED - Insufficient credits for ${operationName}`);
                console.log(`   User ${req.user.id} has ${creditCheck.currentCredits} credits, needs ${requiredCredits}`);

                return res.status(403).json({
                    status: "failed",
                    message: `Insufficient credits! You need ${requiredCredits} credit${requiredCredits > 1 ? 's' : ''} to use ${operationName}.`,
                    currentCredits: creditCheck.currentCredits,
                    requiredCredits: requiredCredits,
                    operation: operationName,
                    buyCreditsUrl: "/buy-credits"
                });
            }

            console.log(`✅ [Credit Guard] User has sufficient credits for ${operationName}`);
            // Attach credit info to request for use in controller
            req.creditCheck = creditCheck;
            next();
        } catch (error) {
            console.error(`❌ [Credit Guard] Error checking credits:`, error);
            return res.status(500).json({
                status: "failed",
                message: "Error checking credits",
                error: error.message
            });
        }
    };
}

/**
 * Pre-configured middleware for common operations
 */
const creditMiddleware = {
    resumeUpload: requireCredits(CREDIT_COSTS.RESUME_UPLOAD, "Resume Upload & Extraction"),
    jobAnalysis: requireCredits(CREDIT_COSTS.JOB_ANALYSIS, "Job Analysis"),
    cvGeneration: requireCredits(CREDIT_COSTS.CV_GENERATION, "CV Generation"),
    executiveResume: requireCredits(CREDIT_COSTS.RESUME_EXECUTIVE, "Executive Resume"),
    dynamicResume: requireCredits(CREDIT_COSTS.RESUME_DYNAMIC, "Dynamic Resume"),
    otherResume: requireCredits(CREDIT_COSTS.RESUME_OTHER, "Resume Template"),
    experienceUpload: requireCredits(CREDIT_COSTS.EXPERIENCE_UPLOAD, "Manual Experience Entry"),
};

module.exports = {
    requireCredits,
    creditMiddleware,
    CREDIT_COSTS
};
