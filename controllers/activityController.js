const Activity = require("../model/activityModel");

// Get all forensic log history (Protected)
const getActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user._id }).sort("-createdAt").limit(30);
    res.status(200).json(activities);
  } catch (error) {
    res.status(500);
    throw new Error(error.message);
  }
};

module.exports = {
  getActivities,
};
