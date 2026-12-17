// const express = require("express");
// const cors = require("cors");
// const dotenv = require("dotenv");
// const mongoose = require("mongoose");

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// const authRoutes = require("./routes/auth.js");
// const eventRoutes = require("./routes/events.js");
// const bookingRoutes = require("./routes/booking.js");

// // routes
// app.use("/api/auth", authRoutes);
// app.use("/api/events", eventRoutes);
// app.use("/api/booking", bookingRoutes);

// app.get("/", (req, res) => {
//   res.send("VArtika dubey, software engineer at google");
// });

// // connect to MongoDB
// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log("connected to mongodb");
//   })
//   .catch((error) => {
//     console.log("not connected", error);
//   });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log("I am running on port", PORT);
// });

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");

// Always read server/.env, whichever folder you start the server from
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/auth.js");
const eventRoutes = require("./routes/events.js");
const bookingRoutes = require("./routes/booking.js");
// When you are ready for online payments, copy routes/payment.js and
// controller/paymentController.js into the server, then un-comment these two lines:
// const paymentRoutes = require("./routes/payment.js");
// app.use("/api/payment", paymentRoutes);

// routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
// app.use("/api/bookings", bookingRoutes); 

app.get("/", (req, res) => {
    res.send("Eventora API is running");
});


app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// an unexpected error should never crash the whole server
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ message: err.message || "Server error" });
});

process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
});

const PORT = process.env.PORT || 5000; 
if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing in server/.env");
    process.exit(1);
}

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("connected to mongodb");
        app.listen(PORT, () => {
            console.log("I am running on port", PORT);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });