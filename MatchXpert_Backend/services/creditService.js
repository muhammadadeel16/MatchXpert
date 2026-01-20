const model = require("../models");

// Credit costs for different operations
const CREDIT_COSTS = {
    RESUME_UPLOAD: 2,           // Resume upload & extraction
    JOB_ANALYSIS: 3,            // Job analysis with CV
    CV_GENERATION: 1,           // CV generation after analysis
    RESUME_EXECUTIVE: 0,        // Executive resume - Free
    RESUME_DYNAMIC: 0,          // Dynamic resume - Free
    RESUME_OTHER: 1,            // Other resume types - Paid
    EXPERIENCE_UPLOAD: 1,       // Experience upload & extraction - NOW COSTS 1 CREDIT
};

/**
 * Check if user has enough credits
 * @param {number} userId - User ID
 * @param {number} requiredCredits - Number of credits required
 * @returns {Promise<{hasCredits: boolean, currentCredits: number}>}
 */
async function checkUserCredits(userId, requiredCredits) {
    try {
        console.log(`💰 [Credit Check] User: ${userId}, Required: ${requiredCredits}`);
        const user = await model.User.findByPk(userId);

        if (!user) {
            console.log(`❌ [Credit Check] User ${userId} not found`);
            throw new Error("User not found");
        }

        const hasEnough = user.credits >= requiredCredits;
        console.log(`💰 [Credit Check] User ${userId} has ${user.credits} credits. Required: ${requiredCredits}. ${hasEnough ? '✅ Sufficient' : '❌ Insufficient'}`);

        return {
            hasCredits: hasEnough,
            currentCredits: user.credits
        };
    } catch (error) {
        console.error("❌ [Credit Check] Error:", error);
        throw error;
    }
}

/**
 * Deduct credits from user account
 * @param {number} userId - User ID
 * @param {number} creditsToDeduct - Number of credits to deduct
 * @param {string} operation - Description of the operation
 * @returns {Promise<{success: boolean, remainingCredits: number}>}
 */
async function deductCredits(userId, creditsToDeduct, operation = "operation") {
    try {
        console.log(`\n💳 [Credit Deduction] Starting...`);
        console.log(`   User ID: ${userId}`);
        console.log(`   Operation: ${operation}`);
        console.log(`   Amount to deduct: ${creditsToDeduct}`);

        const user = await model.User.findByPk(userId);

        if (!user) {
            console.log(`❌ [Credit Deduction] User ${userId} not found`);
            throw new Error("User not found");
        }

        console.log(`   Current balance: ${user.credits}`);

        if (user.credits < creditsToDeduct) {
            console.log(`❌ [Credit Deduction] Insufficient credits! Has: ${user.credits}, Needs: ${creditsToDeduct}`);
            return {
                success: false,
                remainingCredits: user.credits,
                error: "Insufficient credits"
            };
        }

        // Deduct credits
        const oldBalance = user.credits;
        user.credits -= creditsToDeduct;
        await user.save();

        console.log(`✅ [Credit Deduction] SUCCESS!`);
        console.log(`   User: ${userId} (${user.email})`);
        console.log(`   Operation: ${operation}`);
        console.log(`   Deducted: ${creditsToDeduct} credits`);
        console.log(`   Balance: ${oldBalance} → ${user.credits}\n`);

        return {
            success: true,
            remainingCredits: user.credits
        };
    } catch (error) {
        console.error("❌ [Credit Deduction] Error:", error);
        throw error;
    }
}

/**
 * Add credits to user account (for admin/purchase functionality)
 * @param {number} userId - User ID
 * @param {number} creditsToAdd - Number of credits to add
 * @returns {Promise<{success: boolean, totalCredits: number}>}
 */
async function addCredits(userId, creditsToAdd) {
    try {
        const user = await model.User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        user.credits += creditsToAdd;
        await user.save();

        console.log(`Credits added: User ${userId}, Amount: ${creditsToAdd}, Total: ${user.credits}`);

        return {
            success: true,
            totalCredits: user.credits
        };
    } catch (error) {
        console.error("Error adding credits:", error);
        throw error;
    }
}

/**
 * Get user's current credit balance
 * @param {number} userId - User ID
 * @returns {Promise<number>}
 */
async function getUserCredits(userId) {
    try {
        const user = await model.User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        return user.credits;
    } catch (error) {
        console.error("Error getting user credits:", error);
        throw error;
    }
}

module.exports = {
    CREDIT_COSTS,
    checkUserCredits,
    deductCredits,
    addCredits,
    getUserCredits
};
