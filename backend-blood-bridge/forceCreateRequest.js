const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

const Request = require('./models/Request');
const Pincode = require('./models/Pincode');

const run = async () => {
    try {
        dns.setServers(['8.8.8.8', '8.8.4.4']);
        await mongoose.connect(process.env.MONGO_URI);
        
        const pin = await Pincode.findOne({ pincode: '400001' });
        if (!pin) { console.error("PIN NOT FOUND"); process.exit(1); }

        const req = await Request.create({
            bloodGroup: "O+",
            pincode: "400001",
            patientName: "User Patient Rahul",
            contactPhone: "7050897045",
            contactEmail: "rahul@example.com",
            hospitalName: "Mumbai Hospital",
            city: "Mumbai",
            urgency: "Critical",
            location: pin.location
        });

        console.log("MANUAL REQ CREATED:", req._id);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};
run();
