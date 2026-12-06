
const express = require("express");
const cors = require("cors");
const maintenanceRoutes = require("./routes/maintenanceRoutes");
require("dotenv").config();
const rentRoutes = require("./routes/rentRoutes");
const app = express();
const dashboardRoutes = require("./routes/dashboardRoutes");

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Property Rental Management API is running"
    });
});

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/units", require("./routes/unitRoutes"));
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/rent", rentRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});




