const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({
    name: String,
    phone: String,
    bloodGroup: String,
    pincode: String,
    location: {
        type: {
            type: String,
            default: "Point"
        },
        coordinates: [Number]
    }
});

donorSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Donor", donorSchema);