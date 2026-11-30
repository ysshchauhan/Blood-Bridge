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
        
        const req = await Request.findOne().sort({ _id: -1 });
        const donor = await Donor.findOne().sort({ _id: -1 });
        
        fs.writeFileSync('out.txt', `http://localhost:5173/accept-request/${req._id}/${donor._id}`, 'utf8');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};
run();
