const NodeCache = require("node-cache");
const model = require("../models");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
//done

// Initialize cache with a default TTL (time-to-live)
const otpCache = new NodeCache({ stdTTL: 300 }); // Cache with 5 min TTL

const sendOTPEmail = async (email, otp) => {
    const transporter = nodemailer.createTransport({
        service: "Gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    // extra safety
    if (!email || !otp) {
        throw new Error("Missing email or otp for sendOTPEmail");
    }

    await transporter.sendMail({
        to: email,
        subject: "Your OTP for Email Verification",
        html: `<p>Your OTP for email verification is: <strong>${otp}</strong></p>`,
    });
};

exports.registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        // Required check
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        // Detailed validation
        if (typeof email !== "string" || !email.includes("@")) {
            return res.status(400).json({ error: "Email format is invalid" });
        }
        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({ error: "Password must be at least 6 characters long" });
        }

        // Check if user already exists in the database
        const existingUser = await model.User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        // Hash the password before storing it in the cache
        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = crypto.randomInt(100000, 999999).toString(); // Generate OTP

        // Store user data temporarily in cache (without saving to DB)
        otpCache.set(email, {
            firstName,
            lastName,
            email,
            password: hashedPassword,
            otp,
        });

        // Send OTP to user's email
        await sendOTPEmail(email, otp);

        res.status(201).json({
            message: "User registered successfully. Please verify your email to complete registration.",
        });
    } catch (error) {
        console.error("Error during registration:", error);
        res.status(500).json({ error: "Failed to register user" });
    }
};

// Verify OTP and Create User
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ error: "Email and OTP are required for verification" });
        }

        // Retrieve user data from cache using email
        const cachedData = otpCache.get(email);

        if (!cachedData) {
            return res.status(400).json({ error: "OTP expired or not found for this user" });
        }

        // Validate OTP
        if (cachedData.otp !== otp) {
            return res.status(400).json({ error: "Invalid OTP" });
        }

        // OTP is valid, remove from cache
        otpCache.del(email);

        // Save user to the database now that OTP is verified
        const newUser = await model.User.create({
            firstName: cachedData.firstName,
            lastName: cachedData.lastName,
            email: cachedData.email,
            password: cachedData.password,
            isEmailConfirmed: true, // Mark the email as verified
        });

        res.status(200).json({
            message: "OTP verified successfully. You can now log in.",
            user: newUser,
        });
    } catch (error) {
        console.error("Error verifying OTP:", error);
        res.status(500).json({ error: "Failed to verify OTP" });
    }
};

const generateToken = (user) => {
    return jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// LogIn User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Required check
        if (!email || !password) {
            return res.status(400).json({
                status: "failed",
                error: "Email and password are required",
            });
        }

        // Type checks
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                status: "failed",
                error: "Email and password must be strings",
            });
        }

        const user = await model.User.findOne({ where: { email: email } });

        if (!user) {
            throw new Error("Invalid email or password");
        }

        // Validate password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            throw new Error("Invalid password"); //but it would be security breach because we are showing to the attacker that this email exist just set the password
        }

        let firstTime = user.isFirstTime;

        // Check the user's `isFirstTime` value and handle accordingly
        if (firstTime === 0) {
            user.isFirstTime += 1;
        } else if (firstTime === 3) {
            user.isFirstTime = 0;
            // Redirect to profile page
        } else {
        }

        // Save the updated user state
        await user.save();

        // Create the payload for the JWT token
        const plainUser = user.get({ plain: true }); // Ensure we get a plain object

        const payload = {
            id: plainUser.id,
            email: plainUser.email,
            isEmailConfirmed: plainUser.isEmailConfirmed,
            role: plainUser.role,
        };

        // Generate the JWT token
        const token = generateToken(payload);

        return res.status(200).send({
            status: "success",
            message: "User logged in successfully",
            data: { token },
            isFirstTime: firstTime,
        });
    } catch (err) {
        console.error("Error logging in user:", err);
        res.status(500).json({ status: "failed", error: err.message });
    }
};

exports.checkFirstTimeVisit = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User authentication required" });
        }

        const user = await model.User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({ status: "failed", error: "User not found" });
        }

        res.status(200).json({
            isFirstTime: user.isFirstTime,
        });
    } catch (error) {
        console.error("Error checking first-time visit:", error);
        res.status(500).json({ status: "failed", error: "Server error" });
    }
};

exports.completeFirstTimeVisit = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ status: "failed", error: "User authentication required" });
        }

        const user = await model.User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({ status: "failed", error: "User not found" });
        }

        // Mark the user as no longer a first-time visitor
        await model.User.update({ isFirstTime: 0 }, { where: { id: user.id } });

        res.status(200).json({
            status: "success",
            message: "First-time visit completed",
        });
    } catch (error) {
        console.error("Error completing first-time visit:", error);
        res.status(500).json({ status: "failed", error: "Server error" });
    }
};

// Password Reset Request
exports.requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: "Email is required for password reset" });
        }

        // Check if the user exists in the database
        const user = await model.User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Generate a new OTP for password reset
        const otp = crypto.randomInt(100000, 999999).toString();

        // Store the OTP in cache with email as the key
        otpCache.set(email, { otp });

        // Send OTP to user's email
        await sendOTPEmail(email, otp);

        res.status(200).json({
            message: "Password reset OTP sent to your email.",
        });
    } catch (error) {
        console.error("Error during password reset request:", error);
        res.status(500).json({ error: "Failed to send password reset OTP" });
    }
};

// Verify OTP for Password Reset
exports.verifyPasswordResetOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ error: "Email and OTP are required for verification" });
        }

        // Retrieve the OTP from cache
        const cachedData = otpCache.get(email);

        if (!cachedData) {
            return res.status(400).json({ error: "OTP expired or not found for this user" });
        }

        // Validate the OTP
        if (cachedData.otp !== otp) {
            return res.status(400).json({ error: "Invalid OTP" });
        }

        // OTP is valid, clear it from cache
        otpCache.del(email);

        res.status(200).json({
            message: "OTP verified successfully. You can now reset your password.",
        });
    } catch (error) {
        console.error("Error verifying password reset OTP:", error);
        res.status(500).json({ error: "Failed to verify OTP" });
    }
};

// Reset Password
exports.resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        if (!email || !newPassword) {
            return res.status(400).json({
                error: "Email and newPassword are required for password reset",
            });
        }

        // Find user in the database
        const user = await model.User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if (typeof newPassword !== "string" || newPassword.length < 6) {
            return res.status(400).json({
                error: "New password must be at least 6 characters long",
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update user's password in the database
        await model.User.update({ password: hashedPassword }, { where: { email } });

        res.status(200).json({
            message: "Password reset successfully. You can now log in with your new password.",
        });
    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(500).json({ error: "Failed to reset password" });
    }
};

// Get User Data
exports.getUserData = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User authentication required",
            });
        }

        const UserId = req.user.id;

        // Get User information and join education, experience, projects, etc.
        const user = await model.User.findOne({
            where: { id: UserId },
            include: [
                {
                    model: model.userInfo,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Education,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Experience,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Projects,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Skills,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Certifications,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
            ],
            attributes: {
                exclude: ["password", "createdAt", "updatedAt", "id", "isEmailConfirmed", "role"],
            },
        });

        if (!user) {
            return res.status(404).json({
                status: "failed",
                error: "Failed to retrieve user data.",
            });
        }

        const data = user.toJSON();
        // Explicitly include credits in the response
        const fullUser = await model.User.findByPk(UserId, { attributes: ['credits'] });
        data.credits = fullUser ? fullUser.credits : 0;

        res.status(200).json({
            status: "success",
            message: "User data retrieved successfully.",
            data,
        });
    } catch (error) {
        console.error("Error retrieving user data:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to retrieve user data.",
        });
    }
};


//get all users for recruiter website
exports.getAllUsers = async (req, res) => {
    try {
        const users = await model.User.findAll({
            attributes: ['id', 'firstName', 'lastName', 'email', 'role', 'isEmailConfirmed'],
            include: [
                {
                    model: model.userInfo,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Education,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Experience,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Projects,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Skills,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Certifications,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
            ],
        });

        // Format each user data (remove password, id fields as needed)
        const formattedUsers = users.map(user => {
            const userJSON = user.toJSON();
            
            // Remove sensitive fields from User model
            delete userJSON.password;
            
            // Optional: clean up other fields
            const { isEmailConfirmed, ...rest } = userJSON;
            
            return rest;
        });

        res.status(200).json({
            status: "success",
            message: "Users retrieved successfully.",
            data: formattedUsers,
        });
    } catch (error) {
        console.error("Error retrieving users:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to retrieve users.",
        });
    }
};

// Get User Credits
exports.getUserCredits = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                error: "User authentication required",
            });
        }

        const user = await model.User.findByPk(req.user.id, {
            attributes: ['credits']
        });

        if (!user) {
            return res.status(404).json({
                status: "failed",
                error: "User not found",
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                credits: user.credits
            },
        });
    } catch (error) {
        console.error("Error retrieving user credits:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to retrieve user credits.",
        });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await model.User.findOne({
            where: { id: userId },
            include: [
                {
                    model: model.userInfo,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Education,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Experience,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Projects,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Skills,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
                {
                    model: model.Certifications,
                    attributes: { exclude: ["UserId", "createdAt", "updatedAt"] },
                },
            ],
            attributes: {
                exclude: ["password", "createdAt", "updatedAt", "id", "isEmailConfirmed", "role"],
            },
        });

        if (!user) {
            return res.status(404).json({
                status: "failed",
                error: "Failed to retrieve user data.",
            });
        }

        const data = user;
        res.status(200).json({
            status: "success",
            message: "User data retrieved successfully.",
            data,
        });
    } catch (error) {
        console.error("Error retrieving user data:", error);
        res.status(500).json({
            status: "failed",
            error: "Failed to retrieve user data.",
        });
    }
};