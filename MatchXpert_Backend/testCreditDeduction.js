require('dotenv').config();
const { checkUserCredits, deductCredits, getUserCredits, CREDIT_COSTS } = require('./services/creditService');
const model = require('./models');

async function testCreditDeduction() {
    try {
        console.log('🧪 Testing Credit Deduction System\n');
        console.log('=' .repeat(50));

        // Connect to database
        await model.sequelize.authenticate();
        console.log('✅ Database connected\n');

        // Get first user for testing
        const user = await model.User.findOne();

        if (!user) {
            console.log('❌ No users found in database');
            process.exit(1);
        }

        console.log(`📝 Testing with User: ${user.email} (ID: ${user.id})`);
        console.log(`   Current credits: ${user.credits}\n`);

        // Test 1: Check credits
        console.log('Test 1: Checking user credits...');
        const creditCheck = await checkUserCredits(user.id, CREDIT_COSTS.RESUME_UPLOAD);
        console.log('Result:', creditCheck, '\n');

        // Test 2: Deduct credits
        if (creditCheck.hasCredits) {
            console.log('Test 2: Deducting credits...');
            const deductResult = await deductCredits(user.id, CREDIT_COSTS.RESUME_UPLOAD, 'Test Resume Upload');
            console.log('Result:', deductResult, '\n');

            // Verify deduction
            const newBalance = await getUserCredits(user.id);
            console.log(`✅ Verified new balance: ${newBalance} credits\n`);
        } else {
            console.log('⚠️  User does not have enough credits for test\n');
        }

        console.log('=' .repeat(50));
        console.log('✅ Credit system test completed!\n');

        console.log('📋 Credit Costs:');
        Object.entries(CREDIT_COSTS).forEach(([key, value]) => {
            console.log(`   ${key}: ${value} credit${value !== 1 ? 's' : ''}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

testCreditDeduction();
