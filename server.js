const dotenv = require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bodyParser = require("body-parser")
const helmet = require("helmet")
const rateLimit = require("express-rate-limit")
const mongoSanitize = require("express-mongo-sanitize")
const userRouter = require("./routes/userRoute")
const productRoute = require("./routes/productRoute")
const activityRoute = require("./routes/activityRoute")
const errorHandler = require("./middleWare/errorMiddleWare")
const cookieParser = require("cookie-parser")


//app
const app = express();
const startCronJobs = require('./utils/cronJobs');

// Initialize Sentry Scheduling Engine immediately on boot
startCronJobs();

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" },
});

//middelware and static files
app.use(helmet())
app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())
app.use(express.urlencoded({extended: false, limit: "1mb"}))
app.use(bodyParser.json({ limit: "1mb" }))
app.use(mongoSanitize())

const allowedOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}))

// app.use((req, res, next) => {
//     console.log(req.path, req.method)
//     next()
// })

// Routes Api
app.use("/api/users", authLimiter, userRouter)
app.use("/api/products", productRoute)
app.use("/api/activities", activityRoute)
// app.use("/api/login", loginUser)



//Routes
app.get("/", (req, res) => {
    res.send("HomePage")
});

// ErrorMiddle
app.use(errorHandler);



// Connect to mongodb
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    
        app.listen(process.env.PORT, () => {
            console.log("Server and Database is  Up and running on port", process.env.PORT)
        })

        })
        .catch(err => {
            console.log(err)
        })
