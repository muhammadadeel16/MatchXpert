const redis = require("redis");
const { promisify } = require("util");

const client = redis.createClient();

client.on("error", (err) => console.error("Redis connection error:", err));

// Promisified methods for easier async/await use
const setAsync = promisify(client.set).bind(client);
const getAsync = promisify(client.get).bind(client);
const expireAsync = promisify(client.expire).bind(client);

module.exports = { client, setAsync, getAsync, expireAsync };
