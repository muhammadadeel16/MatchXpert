require('dotenv').config();
const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// ============================================
// DATABASE CONFIGURATION
// ============================================

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Set to console.log to see SQL queries
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// Test the connection
sequelize
  .authenticate()
  .then(() => {
    console.log('✓ Database connection established successfully');
  })
  .catch((err) => {
    console.error('✗ Unable to connect to the database:', err);
  });

// ============================================
// DATABASE MODELS
// ============================================

// User Model
const User = sequelize.define(
  'User',
  {
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isEmailConfirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isFirstTime: {
      type: DataTypes.TINYINT,
      defaultValue: 0,
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'user',
    },
    credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

// Payment Model
const Payment = sequelize.define(
  'Payment',
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    stripeSessionId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    stripePaymentIntentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'usd',
    },
    credits: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
      defaultValue: 'pending',
    },
    priceId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

// ============================================
// WEBHOOK HANDLER LOGIC
// ============================================

// Credit mapping based on packages or custom price IDs
const CREDIT_PACKAGES = {
    package_10: 20,  // $10 = 20 credits
    package_20: 50,  // $20 = 50 credits
};

/**
 * Handle successful checkout session completion
 */
async function handleCheckoutSessionCompleted(session) {
    console.log('💳 Processing checkout.session.completed:', session.id);

    const metadata = session.metadata;
    const userId = parseInt(metadata.userId);

    if (!userId) {
        console.error('❌ No userId in session metadata');
        return;
    }

    // Determine credits to add
    let creditsToAdd = 0;

    if (metadata.credits) {
        // Credits specified in metadata (from predefined packages)
        creditsToAdd = parseInt(metadata.credits);
    } else if (metadata.priceId) {
        // Custom price ID - check environment variables or default mapping
        const priceId = metadata.priceId;

        // Check for custom price ID mappings in environment
        if (process.env.PRICE_ID_20_CREDITS === priceId) {
            creditsToAdd = 20;
        } else if (process.env.PRICE_ID_50_CREDITS === priceId) {
            creditsToAdd = 50;
        } else {
            console.error('❌ Unknown price ID:', priceId);
            console.log('💡 Please add this price ID to your .env file with its credit amount');
            return;
        }
    } else if (metadata.packageType) {
        // Fallback to package type
        creditsToAdd = CREDIT_PACKAGES[metadata.packageType] || 0;
    }

    if (creditsToAdd === 0) {
        console.error('❌ Could not determine credits to add');
        return;
    }

    try {
        // Find user
        const user = await User.findByPk(userId);
        if (!user) {
            console.error('❌ User not found:', userId);
            return;
        }

        // Add credits to user
        const oldCredits = user.credits;
        user.credits += creditsToAdd;
        await user.save();

        console.log(`✅ Added ${creditsToAdd} credits to user ${userId}`);
        console.log(`   Credits: ${oldCredits} → ${user.credits}`);

        // Update payment record
        const payment = await Payment.findOne({
            where: { stripeSessionId: session.id }
        });

        if (payment) {
            payment.status = 'completed';
            payment.stripePaymentIntentId = session.payment_intent;
            payment.credits = creditsToAdd;

            // Update amount if it was 0 (custom price ID case)
            if (payment.amount === 0 && session.amount_total) {
                payment.amount = session.amount_total / 100; // Convert cents to dollars
            }

            await payment.save();
            console.log(`✅ Updated payment record #${payment.id} to completed`);
        } else {
            console.warn('⚠️ Payment record not found for session:', session.id);
        }
    } catch (error) {
        console.error('❌ Error adding credits:', error);
        throw error;
    }
}

/**
 * Handle successful payment intent
 */
async function handlePaymentIntentSucceeded(paymentIntent) {
    console.log('✅ Payment succeeded:', paymentIntent.id);
    // Additional logic if needed
}

/**
 * Handle failed payment intent
 */
async function handlePaymentIntentFailed(paymentIntent) {
    console.log('❌ Payment failed:', paymentIntent.id);

    try {
        const payment = await Payment.findOne({
            where: { stripePaymentIntentId: paymentIntent.id }
        });

        if (payment) {
            payment.status = 'failed';
            await payment.save();
            console.log(`✅ Updated payment record #${payment.id} to failed`);
        }
    } catch (error) {
        console.error('❌ Error updating failed payment:', error);
    }
}

/**
 * Handle charge refund
 */
async function handleChargeRefunded(charge) {
    console.log('💸 Charge refunded:', charge.id);

    try {
        const payment = await Payment.findOne({
            where: { stripePaymentIntentId: charge.payment_intent }
        });

        if (payment && payment.status === 'completed') {
            // Find user and deduct credits
            const user = await User.findByPk(payment.userId);
            if (user) {
                const creditsToDeduct = payment.credits;
                const oldCredits = user.credits;
                user.credits = Math.max(0, user.credits - creditsToDeduct);
                await user.save();

                console.log(`✅ Deducted ${creditsToDeduct} credits from user ${payment.userId}`);
                console.log(`   Credits: ${oldCredits} → ${user.credits}`);
            }

            // Update payment status
            payment.status = 'refunded';
            await payment.save();
            console.log(`✅ Updated payment record #${payment.id} to refunded`);
        }
    } catch (error) {
        console.error('❌ Error processing refund:', error);
    }
}

/**
 * Handle Stripe Webhook Events
 */
async function handleWebhook(req, res) {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
        // Verify webhook signature
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
        console.error('⚠️ Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`📥 Received event: ${event.type}`);

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                await handleCheckoutSessionCompleted(event.data.object);
                break;

            case 'payment_intent.succeeded':
                await handlePaymentIntentSucceeded(event.data.object);
                break;

            case 'payment_intent.payment_failed':
                await handlePaymentIntentFailed(event.data.object);
                break;

            case 'charge.refunded':
                await handleChargeRefunded(event.data.object);
                break;

            default:
                console.log(`⚠️ Unhandled event type: ${event.type}`);
        }

        res.json({ received: true });
    } catch (error) {
        console.error('❌ Error processing webhook:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
}

// ============================================
// EXPRESS SERVER SETUP
// ============================================

const app = express();
const PORT = process.env.PORT || 4000;

// IMPORTANT: For Stripe webhooks, we need the raw body
// Do NOT use express.json() before the webhook route
app.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    handleWebhook
);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'MatchXpert Webhook Server',
        timestamp: new Date().toISOString()
    });
});

// Test endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'MatchXpert Webhook Server is running',
        endpoints: {
            webhook: 'POST /webhook',
            health: 'GET /health'
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log('╔════════════════════════════════════════╗');
    console.log('║   MatchXpert Webhook Server Started   ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('');
    console.log(`🚀 Server running on port: ${PORT}`);
    console.log(`📍 Webhook endpoint: http://localhost:${PORT}/webhook`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    console.log('');
    console.log('⚡ Waiting for Stripe events...');
    console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing server');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
