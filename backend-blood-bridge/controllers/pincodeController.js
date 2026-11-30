const Pincode = require("../models/Pincode");

exports.getPincodeInfo = async (req, res) => {
    try {
        const { pincode } = req.params;
        const data = await Pincode.findOne({ pincode });

        if (!data) {
            return res.status(404).json({ error: "Pincode not found in database" });
        }

        res.json({
            pincode: data.pincode,
            place: data.place,
            district: data.district,
            state: data.state,
            coordinates: data.location.coordinates
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
