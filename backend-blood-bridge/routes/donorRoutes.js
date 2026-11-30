const express = require("express");
const router = express.Router();
const { registerDonor, getDonorStats, getDonorsByArea, loginDonor, getLeaderboard } = require("../controllers/donorController");

router.post("/register", registerDonor);
router.post("/login", loginDonor);
router.get("/leaderboard", getLeaderboard);
router.get("/stats/:phone", getDonorStats);
router.get("/area/:pincode", getDonorsByArea);

module.exports = router;