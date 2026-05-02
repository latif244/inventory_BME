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

// Initialize Sentry Scheduling Engine immediately on boot
startCronJobs();

//middelware and static files
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({extended: false}))
app.use(bodyParser.json())
app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_URL],
    credentials: true,
}))

// app.use((req, res, next) => {
//     console.log(req.path, req.method)
//     next()
// })

// Routes Api
app.use("/api/users", userRouter)
app.use("/api/products", productRoute)
app.use("/api/activities", activityRoute)
// app.use("/api/login", loginUser)



//Routes
app.get("/", (req, res) => {
    res.send("HomePage")
});

app.get("/getData", (req, res) => {
    res.send(data)
})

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
