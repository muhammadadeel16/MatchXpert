require('dotenv').config();
const model = require('./models');

async function syncDatabase() {
    try {
        console.log('🔄 Starting database synchronization...\n');

        // Test connection
        await model.sequelize.authenticate();
        console.log('✅ Database connection established successfully\n');

        // Sync all models
        console.log('🔄 Syncing database models...');

        // Sync without force (won't drop existing tables)
        await model.sequelize.sync({ alter: false });

        console.log('\n✅ Database models synchronized successfully!');
        console.log('\nSynced tables:');
        console.log('  - Users');
        console.log('  - UserInfos');
        console.log('  - Education');
        console.log('  - Experiences');
        console.log('  - Projects');
        console.log('  - Skills');
        console.log('  - Certifications');
        console.log('  - Payments ✨ (NEW)\n');

        // Check if Payment table was created
        const [results] = await model.sequelize.query(
            "SHOW TABLES LIKE 'Payments'"
        );

        if (results.length > 0) {
            console.log('✅ Payment table exists in database');

            // Show table structure
            const [columns] = await model.sequelize.query(
                "DESCRIBE Payments"
            );
            console.log('\nPayment table structure:');
            columns.forEach(col => {
                console.log(`  - ${col.Field}: ${col.Type}`);
            });
        } else {
            console.log('⚠️  Payment table not found. Trying to create it...');

            // Force sync only Payment model
            await model.Payment.sync({ force: true });
            console.log('✅ Payment table created successfully');
        }

        console.log('\n✅ Database is ready for use!');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error syncing database:');
        console.error('Error:', error.message);
        console.error('\nStack trace:', error.stack);
        process.exit(1);
    }
}

syncDatabase();
