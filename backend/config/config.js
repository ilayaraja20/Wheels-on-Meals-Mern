const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  // Database
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wheels_on_meals',
  
  // Server
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_key_change_in_production',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  
  // CORS
 CORS_ORIGIN: process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map(origin => origin.trim())
  : [
      "http://localhost:5173",
      "http://localhost:5174"
    ],
  
  // Security
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS) || 12,
  MAX_LOGIN_ATTEMPTS: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
  LOCK_TIME: parseInt(process.env.LOCK_TIME) || 15 * 60 * 1000, // 15 minutes
  
  // Development settings
  DEBUG: process.env.NODE_ENV === 'development',
  VERBOSE: process.env.VERBOSE === 'true'
};
