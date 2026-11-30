const mongoose = require('mongoose');
const dns = require('dns');
const fs = require('fs');
require('dotenv').config();

const Request = require('./models/Request');
const Donor = require('./models/Donor');

const run = async () => {
    try {
        dns.setServers(['8.8.8.8', '8.8.4.4']);
        await mongoose.connect(process.env.MONGO_URI);
        
        const req = await Request.findOne({ contactPhone: '7050897045', pincode: '400001' }).sort({ _id: -1 });
        const donor = await Donor.findOne({ phone: '8887313754', pincode: '400001' }).sort({ _id: -1 });
        
        if (!req || !donor) {
            console.error("Missing req or donor");
            process.exit(1);
        }

        const url = `http://localhost:5173/accept-request/${req._id}/${donor._id}`;
        fs.writeFileSync('specific_test_url.txt', url, 'utf8');
        console.log("URL WRITTEN:", url);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};
run();
