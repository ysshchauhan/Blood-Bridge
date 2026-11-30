const mongoose = require("mongoose");

const pincodeSchema = new mongoose.Schema({
    pincode: String,
    place: String,
    district: String,
    state: String,
    location: {
        type: {
            type: String,
            default: "Point"
        },
        coordinates: [Number]
    }
});

pincodeSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Pincode", pincodeSchema);