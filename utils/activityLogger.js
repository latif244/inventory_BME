const Activity = require("../model/activityModel");

const logActivity = async (userId, action, details) => {
  await Activity.create({ action, details, user: userId });
};

module.exports = logActivity;
