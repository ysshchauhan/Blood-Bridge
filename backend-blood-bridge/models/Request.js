const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
    bloodGroup: String,
    pincode: String,
    patientName: String,
    contactPhone: String,
    contactEmail: String,
    hospitalName: String,
    city: String,
    urgency: String,
    location: {
        type: {
            type: String,
            default: "Point"
        },
        coordinates: [Number]
    },
    status: {
        type: String,
        default: "pending"
    },
    acceptedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Donor"
    }
}, { timestamps: true });

module.exports = mongoose.model("Request", requestSchema);