require("dotenv").config();
const mongoose = require("mongoose");
const dns = require("dns");
const Pincode = require("../models/Pincode");
const data = require("../data/cleaned.json");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const BATCH_SIZE = 5000;

const seedPincodes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("🚀 Connected to MongoDB for seeding...");

        await Pincode.deleteMany();
        console.log("🗑️  Cleared existing Pincode data.");

        const total = data.length;
        console.log(`📦 Total Pincodes to process: ${total}`);

        for (let i = 0; i < total; i += BATCH_SIZE) {
            const batch = data.slice(i, i + BATCH_SIZE)
                .map(item => {
                    const ln = Number(item.longitude);
                    const lt = Number(item.latitude);

                    // Validate coordinates (Longitude -180 to 180, Latitude -90 to 90)
                    if (isNaN(ln) || isNaN(lt) || ln < -180 || ln > 180 || lt < -90 || lt > 90 || (ln === 0 && lt === 0)) {
                        return null;
                    }

                    return {
                        pincode: item.pincode,
                        place: item.officename || item.poffice,
                        district: item.dist,
                        state: item.statename,
                        location: {
                            type: "Point",
                            coordinates: [ln, lt]
                        }
                    };
                })
                .filter(item => item !== null);

            if (batch.length > 0) {
                await Pincode.insertMany(batch);
            }
            const progress = Math.min(i + BATCH_SIZE, total);
            console.log(`✅ Progress: ${progress}/${total} (${((progress / total) * 100).toFixed(1)}%)`);
        }

        console.log("🏁 Pincode Data Fully Inserted.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding Error:", err.message);
        process.exit(1);
    }
};

seedPincodes();