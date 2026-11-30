const mongoose = require("mongoose");
const dns = require("dns");

const connectDB = async () => {
    try {
        // Fix for Windows DNS not supporting SRV record lookups
        // Use Google's public DNS to resolve MongoDB Atlas SRV records
        dns.setServers(["8.8.8.8", "8.8.4.4"]);

        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB Atlas Connected");
    } catch (error) {
        console.error("❌ DB Error:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;