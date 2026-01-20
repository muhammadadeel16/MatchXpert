require('dotenv').config();

console.log('\n🔍 Checking Stripe Configuration...\n');

const stripeKey = process.env.STRIPE_SECRET_KEY;

if (!stripeKey) {
    console.log('❌ STRIPE_SECRET_KEY not found in environment variables');
    process.exit(1);
}

console.log('Environment Variables Status:');
console.log('✓ STRIPE_SECRET_KEY exists');
console.log('  - Length:', stripeKey.length, 'characters');
console.log('  - Starts with:', stripeKey.substring(0, 15) + '...');
console.log('  - Ends with:', '...' + stripeKey.substring(stripeKey.length - 10));
console.log('  - Expected length: ~107 characters');

if (stripeKey.length < 100) {
    console.log('\n⚠️  WARNING: Key seems too short!');
}

if (stripeKey.includes(' ')) {
    console.log('\n❌ ERROR: Key contains spaces!');
}

if (!stripeKey.startsWith('sk_test_') && !stripeKey.startsWith('sk_live_')) {
    console.log('\n❌ ERROR: Key does not start with sk_test_ or sk_live_');
}

console.log('\n✓ FRONTEND_URL:', process.env.FRONTEND_URL || 'NOT SET');
console.log('✓ STRIPE_WEBHOOK_SECRET:', process.env.STRIPE_WEBHOOK_SECRET ? 'SET' : 'NOT SET');

console.log('\n🧪 Testing Stripe API connection...\n');

const stripe = require('stripe')(stripeKey);

stripe.balance.retrieve()
    .then(balance => {
        console.log('✅ Stripe API connection successful!');
        console.log('   Account balance:', balance.available[0]);
        console.log('\n✅ All checks passed! Your Stripe configuration is correct.\n');
        process.exit(0);
    })
    .catch(error => {
        console.log('❌ Stripe API connection failed!\n');
        console.log('Error type:', error.type);
        console.log('Error message:', error.message);

        if (error.type === 'StripeAuthenticationError') {
            console.log('\n💡 This means your API key is invalid or revoked.');
            console.log('   Steps to fix:');
            console.log('   1. Go to https://dashboard.stripe.com/test/apikeys');
            console.log('   2. Copy your Secret key (click "Reveal test key")');
            console.log('   3. Update STRIPE_SECRET_KEY in .env file');
            console.log('   4. Make sure there are NO spaces before or after the key');
            console.log('   5. Restart your server');
        }

        console.log('');
        process.exit(1);
    });
