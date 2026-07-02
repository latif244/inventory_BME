const asyncHandler = require("express-async-handler");
const User = require("../model/userModel");
const jwt = require("jsonwebtoken");


const protect = asyncHandler(async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
        res.status(401);
        throw new Error("Not authorized, please login");
    }

    // Verify Token
    let verified;
    try {
        verified = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        res.status(401);
        throw new Error("Not authorized, token invalid or expired");
    }

    // GET USER ID FROM TOKEN
    const user = await User.findById(verified.id).select("-password");

    if (!user) {
        res.status(401);
        throw new Error("User not found");
    }
    req.user = user;
    next();
})


module.exports = protect
