const { Sequelize } = require('sequelize'); // Import Sequelize from sequelize package
const db_conn = require('./config.json')


// DB_CONNECTION = config.get('DB_CONNECTION')
const db_cred = db_conn[process.env.NODE_DB_CONNECTION]
// console.log(db_cred);

// Create a new Sequelize instance
const sequelize = new Sequelize({
    host: db_cred.host,
    username: db_cred.username,
    password: db_cred.password,
    database: db_cred.database,
    dialect: db_cred.dialect,
    pool: {
        max: 150,
        min: 0,
        acquire: 30000000,
        idle: 10000
    }
});

// Sync the database and handle errors
(async () => {
    try {
        await sequelize.sync({
            alter: false,
        });
        console.log('Database connected and synchronized');
    } catch (error) {
        console.error('Error occurred during synchronization with DB:', error);
    }
})();


module.exports = sequelize;
