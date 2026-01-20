const express = require("express");
const router = express.Router();
const controller = require("../controllers/index");


router.post("/register", controller.User.registerUser);
router.post("/verify-otp", controller.User.verifyOTP);
router.post("/login", controller.User.loginUser);

// Password reset routes
router.post("/request-password-reset", controller.User.requestPasswordReset);
router.post("/verify-password-reset-otp", controller.User.verifyPasswordResetOTP);
router.post("/reset-password", controller.User.resetPassword);

//Routes to provide data to recruiter website
router.get("/all-users", controller.User.getAllUsers);
router.get("/userById/:id", controller.User.getUserById);

module.exports = router;
