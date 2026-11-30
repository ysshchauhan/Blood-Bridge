const Pincode = require("../models/Pincode");

const getCoordsFromDB = async (pincode) => {
    const data = await Pincode.findOne({ pincode });

    if (!data) {
        console.warn(`⚠️  Pincode lookup failed for: ${pincode}`);
        throw new Error(`Pincode ${pincode} not found in database.`);
    }

    return data.location.coordinates;
};

module.exports = getCoordsFromDB;