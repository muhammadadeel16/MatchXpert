const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const model = require("../models");

// Credit packages configuration
const CREDIT_PACKAGES = {
    package_10: {
        amount: 1000, // $10.00 in cents
        credits: 20,
        name: "20 Credits Package",
        description: "Get 20 credits for $10"
    },
    package_20: {
        amount: 2000, // $20.00 in cents
        credits: 50,
        name: "50 Credits Package",
        description: "Get 50 credits for $20"
    }
};

/**
 * Create Stripe Checkout Session
 */
exports.createCheckoutSession = async (req, res) => {
    try {
        console.log('🔵 [Checkout] Starting checkout session creation...');
        console.log('🔵 [Checkout] User:', req.user?.id);
        console.log('🔵 [Checkout] Request body:', req.body);

        if (!req.user || !req.user.id) {
            console.log('❌ [Checkout] User not authenticated');
            return res.status(401).json({
                status: "failed",
                message: "User not authenticated"
            });
        }

        const { packageType, priceId } = req.body;
        console.log('🔵 [Checkout] Package:', packageType, 'PriceID:', priceId);

        // Validate package type if not using custom priceId
        if (!priceId && !CREDIT_PACKAGES[packageType]) {
            console.log('❌ [Checkout] Invalid package type:', packageType);
            return res.status(400).json({
                status: "failed",
                message: "Invalid package type. Use 'package_10' or 'package_20'"
            });
        }

        let lineItems;
        let metadata;

        if (priceId) {
            // Using custom Stripe Price ID
            lineItems = [{
                price: priceId,
                quantity: 1,
            }];
            metadata = {
                userId: req.user.id.toString(),
                priceId: priceId,
            };
        } else {
            // Using predefined packages
            const packageInfo = CREDIT_PACKAGES[packageType];
            lineItems = [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: packageInfo.name,
                        description: packageInfo.description,
                    },
                    unit_amount: packageInfo.amount,
                },
                quantity: 1,
            }];
            metadata = {
                userId: req.user.id.toString(),
                packageType: packageType,
                credits: packageInfo.credits.toString(),
            };
        }

        // Get user for email
        console.log('🔵 [Checkout] Fetching user from database...');
        const user = await model.User.findByPk(req.user.id);

        if (!user) {
            console.log('❌ [Checkout] User not found in database');
            return res.status(404).json({
                status: "failed",
                message: "User not found"
            });
        }
        console.log('✅ [Checkout] User found:', user.email);

        // Validate environment variables
        if (!process.env.FRONTEND_URL) {
            console.log('❌ [Checkout] FRONTEND_URL not set in environment');
            return res.status(500).json({
                status: "failed",
                message: "Server configuration error: FRONTEND_URL not set"
            });
        }
        console.log('🔵 [Checkout] Frontend URL:', process.env.FRONTEND_URL);

        // Create Stripe Checkout Session
        console.log('🔵 [Checkout] Creating Stripe checkout session...');
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
            customer_email: user.email,
            metadata: metadata,
        });
        console.log('✅ [Checkout] Stripe session created:', session.id);

        // Save payment record with pending status
        console.log('🔵 [Checkout] Saving payment record to database...');
        const payment = await model.Payment.create({
            userId: req.user.id,
            stripeSessionId: session.id,
            amount: priceId ? 0 : CREDIT_PACKAGES[packageType].amount / 100, // Convert cents to dollars
            currency: 'usd',
            credits: priceId ? 0 : CREDIT_PACKAGES[packageType].credits, // Will be updated by webhook
            status: 'pending',
            priceId: priceId || null,
            metadata: metadata,
        });
        console.log('✅ [Checkout] Payment record created:', payment.id);

        console.log('✅ [Checkout] Checkout session completed successfully');
        res.status(200).json({
            status: "success",
            data: {
                sessionId: session.id,
                url: session.url,
                paymentId: payment.id
            }
        });
    } catch (error) {
        console.error("❌ [Checkout] Error creating checkout session:");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);

        res.status(500).json({
            status: "failed",
            message: "Failed to create checkout session",
            error: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

/**
 * Get payment history for user
 */
exports.getPaymentHistory = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                message: "User not authenticated"
            });
        }

        const payments = await model.Payment.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'amount', 'currency', 'credits', 'status', 'createdAt']
        });

        res.status(200).json({
            status: "success",
            data: payments
        });
    } catch (error) {
        console.error("Error fetching payment history:", error);
        res.status(500).json({
            status: "failed",
            message: "Failed to fetch payment history",
            error: error.message
        });
    }
};

/**
 * Test endpoint to verify Stripe and database setup
 */
exports.testSetup = async (req, res) => {
    try {
        console.log('🧪 [Test] Running setup verification...');

        const results = {
            stripe: false,
            database: false,
            paymentTable: false,
            environment: {},
            errors: []
        };

        // Test Stripe connection
        try {
            const balance = await stripe.balance.retrieve();
            results.stripe = true;
            console.log('✅ [Test] Stripe connection successful');
        } catch (error) {
            results.errors.push(`Stripe error: ${error.message}`);
            console.log('❌ [Test] Stripe connection failed:', error.message);
        }

        // Test database connection
        try {
            await model.sequelize.authenticate();
            results.database = true;
            console.log('✅ [Test] Database connection successful');
        } catch (error) {
            results.errors.push(`Database error: ${error.message}`);
            console.log('❌ [Test] Database connection failed:', error.message);
        }

        // Check if Payment table exists
        try {
            await model.Payment.findOne();
            results.paymentTable = true;
            console.log('✅ [Test] Payment table exists');
        } catch (error) {
            results.errors.push(`Payment table error: ${error.message}`);
            console.log('❌ [Test] Payment table check failed:', error.message);
        }

        // Check environment variables
        results.environment = {
            STRIPE_SECRET_KEY: !!process.env.STRIPE_SECRET_KEY,
            STRIPE_WEBHOOK_SECRET: !!process.env.STRIPE_WEBHOOK_SECRET,
            FRONTEND_URL: process.env.FRONTEND_URL || 'NOT SET',
            PRICE_ID_20_CREDITS: process.env.PRICE_ID_20_CREDITS || 'NOT SET',
            PRICE_ID_50_CREDITS: process.env.PRICE_ID_50_CREDITS || 'NOT SET'
        };

        const allTestsPassed = results.stripe && results.database && results.paymentTable;

        res.status(allTestsPassed ? 200 : 500).json({
            status: allTestsPassed ? "success" : "failed",
            message: allTestsPassed ? "All setup tests passed!" : "Some setup tests failed",
            results: results
        });
    } catch (error) {
        console.error('❌ [Test] Setup test failed:', error);
        res.status(500).json({
            status: "failed",
            message: "Setup test failed",
            error: error.message
        });
    }
};

/**
 * Get credit packages info
 */
exports.getCreditPackages = async (req, res) => {
    try {
        const packages = Object.keys(CREDIT_PACKAGES).map(key => ({
            id: key,
            ...CREDIT_PACKAGES[key],
            amountInDollars: CREDIT_PACKAGES[key].amount / 100
        }));

        res.status(200).json({
            status: "success",
            data: packages
        });
    } catch (error) {
        console.error("Error fetching credit packages:", error);
        res.status(500).json({
            status: "failed",
            message: "Failed to fetch credit packages",
            error: error.message
        });
    }
};

/**
 * Verify payment session (called from success page)
 */
exports.verifySession = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                status: "failed",
                message: "User not authenticated"
            });
        }

        const { session_id } = req.query;

        if (!session_id) {
            return res.status(400).json({
                status: "failed",
                message: "Session ID is required"
            });
        }

        const session = await stripe.checkout.sessions.retrieve(session_id);

        const payment = await model.Payment.findOne({
            where: { stripeSessionId: session_id }
        });

        if (!payment) {
            return res.status(404).json({
                status: "failed",
                message: "Payment record not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                paymentStatus: session.payment_status,
                credits: payment.credits,
                amount: payment.amount,
                status: payment.status
            }
        });
    } catch (error) {
        console.error("Error verifying session:", error);
        res.status(500).json({
            status: "failed",
            message: "Failed to verify session",
            error: error.message
        });
    }
};
