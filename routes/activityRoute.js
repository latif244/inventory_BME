const express = require("express");
const router = express.Router();
const protect = require("../middleWare/authMiddleware");
const { getActivities } = require("../controllers/activityController");

router.get("/", protect, getActivities);

module.exports = router;
