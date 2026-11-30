const express = require("express");
const router = express.Router();
const { getPincodeInfo } = require("../controllers/pincodeController");

router.get("/:pincode", getPincodeInfo);

module.exports = router;
