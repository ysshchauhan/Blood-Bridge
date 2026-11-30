const Donor = require("../models/Donor");
const Request = require("../models/Request");
const getCoordsFromDB = require("../utils/getCoords");
const getBloodGroupFilter = (bg) => {
    if (!bg) return null;
    return new RegExp(`^${bg.replace(/[-\u2212]/g, "[-\\u2212]")}$`, "i");
};


exports.registerDonor = async (req, res) => {
    try {
        const { name, phone, bloodGroup, pincode } = req.body;
        const coordinates = await getCoordsFromDB(pincode);
        const donor = await Donor.create({
            name,
            phone,
            bloodGroup,
            pincode,
            location: {
                type: "Point",
                coordinates
            }
        });
        res.json({ message: "Donor registered", donor });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getDonorStats = async (req, res) => {
    try {
        const { phone } = req.params;
        const donor = await Donor.findOne({ phone });
        if (!donor) return res.status(404).json({ error: "Donor not found" });

        const donationsCount = await Request.countDocuments({
            acceptedBy: donor._id,
            status: "accepted"
        });

        // Get detailed donation history
        const donations = await Request.find({ acceptedBy: donor._id, status: "accepted" })
            .sort({ updatedAt: -1 })
            .limit(10);

        res.json({ donor, stats: { donationsCount }, donations });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getDonorsByArea = async (req, res) => {
    try {
        const { pincode } = req.params;
        const { bloodGroup } = req.query;

        const filter = { pincode };
        if (bloodGroup) filter.bloodGroup = getBloodGroupFilter(bloodGroup);

        const donors = await Donor.find(filter).select("name phone bloodGroup pincode location");
        res.json({ donors });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.loginDonor = async (req, res) => {
    try {
        const { phone } = req.body;
        const donor = await Donor.findOne({ phone });
        if (!donor) return res.status(404).json({ error: "No donor found with this phone number. Please register first." });
        res.json({ message: "Login successful", role: "donor", user: donor });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const topDonors = await Request.aggregate([
            { $match: { status: "accepted", acceptedBy: { $exists: true, $ne: null } } },
            { $group: { _id: "$acceptedBy", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "donors",
                    localField: "_id",
                    foreignField: "_id",
                    as: "donor"
                }
            },
            { $unwind: "$donor" },
            {
                $project: {
                    _id: 1,
                    count: 1,
                    name: "$donor.name",
                    bloodGroup: "$donor.bloodGroup",
                    pincode: "$donor.pincode"
                }
            }
        ]);
        res.json(topDonors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};