const asyncHandler = require("express-async-handler");
const User = require("../model/userModel");
const jwt = require("jsonwebtoken");


const protect = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies.token
        if(!token){
            res.status(401)
            throw new Error("Not authorzed, please login")
        }

        // Verify Token
        const verified = jwt.verify(token, process.env.JWT_SECRET)

        // GET USER ID FROM TOKEN
       const user = await User.findById(verified.id).select("-password")
        
        if(!user) {
            res.status(401)
            throw new Error("User not found")
        }
        req.user = user
        next()


    } catch (error) {
        res.status(401)
            throw new Error("Not authorzed, please login")
    }
})


module.exports = protect
