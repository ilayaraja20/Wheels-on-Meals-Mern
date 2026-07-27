const dns = require("node:dns");

// Add these two lines
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const config = require('./config/config');
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const menuRoutes = require("./routes/menuRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const restaurantRotes = require("./routes/restaurantRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const roomBookingRoutes = require("./routes/roomBookingRoutes");

const app = express();

connectDB();

app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/restaurants", restaurantRotes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/room-bookings", roomBookingRoutes);

app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
});