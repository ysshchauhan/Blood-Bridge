const Request = require("../models/Request");
const Donor = require("../models/Donor");
const getCoordsFromDB = require("../utils/getCoords");
const { sendSMS } = require("../utils/smsService");

const radiusLevels = [20000, 40000, 60000];
const getBloodGroupFilter = (bg) => {
    if (!bg) return null;
    return new RegExp(`^${bg.replace(/[-\u2212]/g, "[-\\u2212]")}$`, "i");
};


exports.createRequest = async (req, res) => {
    try {
        const { 
            bloodGroup, pincode,
            patientName, contactPhone, contactEmail,
            hospitalName, city, urgency
        } = req.body;

        const coordinates = await getCoordsFromDB(pincode);
        let donors = [];

        for (let radius of radiusLevels) {
            donors = await Donor.find({
                bloodGroup: getBloodGroupFilter(bloodGroup),
                location: {
                    $near: {
                        $geometry: { type: "Point", coordinates },
                        $maxDistance: radius
                    }
                }
            });
            if (donors.length > 0) break;
        }

        const request = await Request.create({
            bloodGroup, pincode, patientName, contactPhone, contactEmail,
            hospitalName, city, urgency,
            location: { type: "Point", coordinates }
        });

        if (donors.length > 0) {
            for (const donor of donors) {
                const message = `URGENT: ${bloodGroup} blood needed for patient ${patientName} at ${hospitalName}, ${city}. Urgency: ${urgency}. Accept: http://localhost:5173/accept-request/${request._id}/${donor._id}`;
                await sendSMS(donor.phone, message);
            }
        }

        res.json({ message: "Request sent", donorsFound: donors.length, donors });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all requests (for donor to browse and accept)
exports.getAllPendingRequests = async (req, res) => {
    try {
        const { bloodGroup, city, pincode } = req.query;
        const filter = {};
        if (bloodGroup) filter.bloodGroup = getBloodGroupFilter(bloodGroup);
        if (city) filter.city = { $regex: city, $options: "i" };
        if (pincode) filter.pincode = pincode;

        const requests = await Request.find(filter)
            .populate("acceptedBy", "name phone bloodGroup pincode")
            .sort({ createdAt: -1 });

        res.json({ requests });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Receiver stats with populated donor info
exports.getReceiverStats = async (req, res) => {
    try {
        const { phone } = req.params;
        const requests = await Request.find({ contactPhone: phone })
            .populate("acceptedBy", "name phone bloodGroup pincode")
            .sort({ createdAt: -1 });

        res.json({
            stats: {
                requestsMade: requests.length,
                pendingRequests: requests.filter(r => r.status === "pending").length,
                acceptedRequests: requests.filter(r => r.status === "accepted").length
            },
            history: requests
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.acceptRequest = async (req, res) => {
    try {
        const { requestId, donorId } = req.body;

        const request = await Request.findById(requestId);
        if (!request) return res.status(404).json({ error: "Request not found" });

        const donor = await Donor.findById(donorId);
        if (!donor) return res.status(404).json({ error: "Donor not found" });

        if (request.status === "accepted") {
            return res.status(400).json({ error: "This request has already been accepted." });
        }

        request.status = "accepted";
        request.acceptedBy = donor._id;
        await request.save();

        const receiverMessage = `GOOD NEWS! Donor ${donor.name} has accepted your request for ${request.patientName}. Contact: +91 ${donor.phone}. Please coordinate immediately.`;
        await sendSMS(request.contactPhone, receiverMessage);

        res.json({ message: "Accepted", donorPhone: donor.phone, donorName: donor.name });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.loginReceiver = async (req, res) => {
    try {
        const { phone } = req.body;
        const request = await Request.findOne({ contactPhone: phone });
        if (!request) return res.status(404).json({ error: "No requests found with this phone. Please make a blood request first." });
        res.json({ message: "Login successful", role: "receiver", phone });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};