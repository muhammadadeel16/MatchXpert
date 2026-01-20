require('dotenv').config();
const model = require('./models');

async function testRealFlow() {
    try {
        console.log('\n🔍 TESTING ACTUAL DATABASE AND CREDIT FLOW\n');
        console.log('='.repeat(60));

        await model.sequelize.authenticate();
        console.log('✅ Database connected\n');

        // Test 1: Get all users and their credits
        console.log('📋 All Users and Credits:');
        const users = await model.User.findAll({
            attributes: ['id', 'email', 'credits'],
            limit: 10
        });

        if (users.length === 0) {
            console.log('❌ No users found!');
            process.exit(1);
        }

        users.forEach(user => {
            console.log(`   User ${user.id}: ${user.email} - ${user.credits} credits`);
        });

        // Test 2: Check if credit field exists
        console.log('\n🔍 Checking Users table structure:');
        const [tableInfo] = await model.sequelize.query(`DESCRIBE Users`);
        const hasCreditsField = tableInfo.find(col => col.Field === 'credits');

        if (hasCreditsField) {
            console.log('✅ Credits field EXISTS in Users table');
            console.log(`   Type: ${hasCreditsField.Type}`);
            console.log(`   Default: ${hasCreditsField.Default}`);
        } else {
            console.log('❌ Credits field MISSING from Users table!');
            console.log('\n💡 Run this SQL to add it:');
            console.log('   ALTER TABLE Users ADD COLUMN credits INT DEFAULT 0 NOT NULL;');
            process.exit(1);
        }

        // Test 3: Test a specific user
        const testUser = users[0];
        console.log(`\n🧪 Testing with User: ${testUser.email} (ID: ${testUser.id})`);
        console.log(`   Current credits: ${testUser.credits}`);

        // Try to load creditService
        console.log('\n🔍 Testing creditService import:');
        try {
            const { checkUserCredits, deductCredits, CREDIT_COSTS } = require('./services/creditService');
            console.log('✅ creditService loaded successfully');
            console.log('   Credit Costs:', CREDIT_COSTS);

            // Test credit check
            console.log('\n🧪 Testing checkUserCredits function:');
            const creditCheck = await checkUserCredits(testUser.id, 2);
            console.log('   Result:', creditCheck);

        } catch (error) {
            console.log('❌ Error loading creditService:', error.message);
        }

        // Test 4: Check if routes are loading middleware
        console.log('\n🔍 Checking middleware setup:');
        try {
            const { creditMiddleware } = require('./middleware/creditCheckMiddleware');
            console.log('✅ Credit middleware loaded');
        } catch (error) {
            console.log('❌ Error loading credit middleware:', error.message);
        }

        // Test 5: Check route configuration
        console.log('\n🔍 Checking route file:');
        try {
            const fs = require('fs');
            const routeContent = fs.readFileSync('./routes/cvAnalysis.js', 'utf8');

            console.log('   Checking for creditMiddleware in routes...');
            if (routeContent.includes('creditMiddleware')) {
                console.log('✅ creditMiddleware found in routes');

                // Count how many routes use it
                const matches = routeContent.match(/creditMiddleware\./g);
                console.log(`   Applied to ${matches ? matches.length : 0} routes`);
            } else {
                console.log('❌ creditMiddleware NOT found in routes');
            }

            if (routeContent.includes('checkUserCredits')) {
                console.log('✅ checkUserCredits used in controller');
            }
        } catch (error) {
            console.log('❌ Error reading routes:', error.message);
        }

        console.log('\n' + '='.repeat(60));
        console.log('✅ Test complete!');
        console.log('\n💡 Next steps:');
        console.log('1. Start your backend server');
        console.log('2. Try to upload a CV with 0 credits');
        console.log('3. Check backend logs for credit check messages');
        console.log('4. If no logs appear, the middleware is not running\n');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

testRealFlow();
