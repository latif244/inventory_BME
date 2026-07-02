const dotenv = require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bodyParser = require("body-parser")
const userRouter = require("./routes/userRoute")
const productRoute = require("./routes/productRoute")
const activityRoute = require("./routes/activityRoute")
const errorHandler = require("./middleWare/errorMiddleWare")
const cookieParser = require("cookie-parser")


//app
const app = express();
const startCronJobs = require('./utils/cronJobs');

//middelware and static files
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({extended: false}))
app.use(bodyParser.json())
app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_URL],
    credentials: true,
}))

// Routes Api
app.use("/api/users", userRouter)
app.use("/api/products", productRoute)
app.use("/api/activities", activityRoute)


//Routes
app.get("/", (req, res) => {
    res.send("HomePage")
});

// ErrorMiddle
app.use(errorHandler);



// Connect to mongodb
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    // Start cron jobs only after DB is connected
    startCronJobs();

    app.listen(process.env.PORT, () => {
        console.log("Server and Database is  Up and running on port", process.env.PORT)
    })

    })
    .catch(err => {
        console.error("Failed to connect to MongoDB:", err.message)
        process.exit(1)
    })
