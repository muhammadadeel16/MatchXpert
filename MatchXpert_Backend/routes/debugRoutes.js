const express = require("express");
const router = express.Router();
const model = require("../models");
const auth = require("../middleware/authMiddleware");
const { creditMiddleware } = require("../middleware/creditCheckMiddleware");
const { checkUserCredits, CREDIT_COSTS } = require("../services/creditService");

// Debug endpoint to test credit system
router.get("/test-credits", auth.authenticate("jwt", { session: false }), async (req, res) => {
    try {
        console.log('\n🧪 [DEBUG] Test Credits Endpoint Hit!');
        console.log(`   User from JWT: ${req.user?.id}`);

        const user = await model.User.findByPk(req.user.id);

        if (!user) {
            return res.json({
                status: "error",
                message: "User not found in database",
                userId: req.user?.id
            });
        }

        const creditCheck = await checkUserCredits(user.id, 1);

        return res.json({
            status: "success",
            message: "Credit system is working!",
            data: {
                userId: user.id,
                email: user.email,
                currentCredits: user.credits,
                creditCheck: creditCheck,
                creditCosts: CREDIT_COSTS
            }
        });
    } catch (error) {
        console.error('❌ [DEBUG] Error:', error);
        return res.status(500).json({
            status: "error",
            message: error.message,
            stack: error.stack
        });
    }
});

// Test middleware protection
router.post("/test-protected",
    auth.authenticate("jwt", { session: false }),
    creditMiddleware.resumeUpload,
    async (req, res) => {
        console.log('\n✅ [DEBUG] Protected endpoint reached!');
        console.log('   This means user has sufficient credits');

        return res.json({
            status: "success",
            message: "You passed credit check!",
            userId: req.user?.id
        });
    }
);

// Test what the actual endpoints see
router.post("/test-actual-flow",
    auth.authenticate("jwt", { session: false }),
    async (req, res) => {
        console.log('\n🔍 [DEBUG] Actual Flow Test');
        console.log('   req.user:', req.user);
        console.log('   req.body:', req.body);
        console.log('   req.file:', req.file ? 'File uploaded' : 'No file');

        const user = await model.User.findByPk(req.user.id);

        return res.json({
            status: "success",
            authenticated: true,
            user: {
                id: user.id,
                email: user.email,
                credits: user.credits
            },
            requestData: {
                hasBody: !!req.body,
                hasFile: !!req.file
            }
        });
    }
);

module.exports = router;
