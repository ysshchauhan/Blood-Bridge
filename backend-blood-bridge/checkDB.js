const mongoose = require("mongoose");
const dns = require("dns");
require("dotenv").config();
const Donor = require("./models/Donor");
const Request = require("./models/Request");

const run = async () => {
    try {
        dns.setServers(["8.8.8.8", "8.8.4.4"]);
        await mongoose.connect(process.env.MONGO_URI);
        
        console.log("--- LATEST DONORS ---");
        const recentDonors = await Donor.find().sort({ _id: -1 }).limit(2);
        console.log(recentDonors.map(d => `${d.name} (${d.bloodGroup}) - PIN: ${d.pincode}`));
        
        console.log("\n--- LATEST REQUESTS ---");
        const recentRequests = await Request.find().sort({ _id: -1 }).limit(2);
        console.log(recentRequests.map(r => `${r.patientName} (${r.bloodType}) - Hospital: ${r.hospitalName} - PIN: ${r.pincode}`));
        
        process.exit(0);
    } catch (err) {
        console.error("Error:", err.message);
        process.exit(1);
    }
};

run();
