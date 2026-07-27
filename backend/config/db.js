const mongoose = require("mongoose");
const config = require("./config");

const connectDB = async () => {
  try {
    console.log("Using URI:", config.MONGO_URI);

    const conn = await mongoose.connect(config.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("========== FULL ERROR ==========");
    console.error(error);
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Cause:", error.cause);
    console.error("================================");
    process.exit(1);
  }
};

module.exports = connectDB;