const express = require("express");
const router = express.Router();
const bodyParser = require("body-parser");
const {
    createCheckoutSession,
    getPaymentHistory,
    getCreditPackages,
    verifySession,
    testSetup
} = require("../controllers/paymentController");
const auth = require("../middleware/authMiddleware");

// Middleware to ensure user is properly attached to request
const ensureUser = (req, res, next) => {
    if (!req.user) {
        console.log('❌ [Auth] No user found on request');
        return res.status(401).json({
            status: "failed",
            message: "Authentication required"
        });
    }
    console.log('✅ [Auth] User authenticated:', req.user.id, req.user.email);
    next();
};

// Test setup endpoint (no auth required for testing)
router.get("/test-setup", testSetup);

// Create Checkout Session Route (requires authentication)
router.post("/create-checkout-session", auth.authenticate("jwt", { session: false }), ensureUser, createCheckoutSession);

// Get credit packages (no auth required)
router.get("/packages", getCreditPackages);

// Get payment history (requires authentication)
router.get("/history", auth.authenticate("jwt", { session: false }), ensureUser, getPaymentHistory);

// Verify session after payment (requires authentication)
router.get("/verify-session", auth.authenticate("jwt", { session: false }), ensureUser, verifySession);

module.exports = router;
