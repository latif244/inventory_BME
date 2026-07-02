const asyncHandler = require("express-async-handler");
const Activity = require("../model/activityModel");

// Get all forensic log history (Protected)
const getActivities = asyncHandler(async (req, res) => {
  const activities = await Activity.find({ user: req.user._id }).sort("-createdAt").limit(30);
  res.status(200).json(activities);
});

module.exports = {
  getActivities,
};
