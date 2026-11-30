const express = require("express");
const router = express.Router();
const { createRequest, acceptRequest, getReceiverStats, loginReceiver, getAllPendingRequests } = require("../controllers/requestController");

router.post("/create", createRequest);
router.post("/accept", acceptRequest);
router.post("/login", loginReceiver);
router.get("/all", getAllPendingRequests);
router.get("/stats/:phone", getReceiverStats);

module.exports = router;