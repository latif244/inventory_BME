const mongoose = require("mongoose")
const Schema = mongoose.Schema
const bcrypt = require("bcryptjs")


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please add a name"]
    },
    email: {
        type: String,
        required: [true, "Please add an email"],
        unique: true,
        trim: true,
        match: [
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/, "Enter a valid email"
        ]

    },
    password: {
        type: String,
        required: [ true, "Add a password"],
        minLength: [6, "Password must be at least 6 characters"],
    },
    photo:{
        type: String,
        required: [false, "You can choose to add a photo "],
        default: "https://www.linkpicture.com/q/kath.jpeg"
    },
    mobile:{
        type: String,
        default: "+233"
    },
    mobile:{
        type: String,
        default: "+233"
    },
    department:{
        type: String,
        maxLength: [60, "Department must not be more than 60 characters"],
        default: "BME"
    },
    bio:{
        type: String,
        maxLength: [255, "Bio must not be more than 255 characters"],
        default: "bio"
    }


}, {timestamps: true});

 //Encrypt password before saving to database
 userSchema.pre("save", async function(next) {
    if(!this.isModified("password")) {
        return next();

    }


    //  HashPassword

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(this.password, salt);
    this.password = hashedPassword;
    next();

 })





module.exports = mongoose.model("User", userSchema)