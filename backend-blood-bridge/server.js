require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/donor", require("./routes/donorRoutes"));
app.use("/api/request", require("./routes/requestRoutes"));
app.use("/api/pincode", require("./routes/pincodeRoutes"));
app.use("/api/comments", require("./routes/commentRoutes"));

app.get("/", (req, res) => {
    res.send("Blood Bridge API Running");
});

// Error handling middleware (must be after all routes)
app.use(errorHandler);

app.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on port ${process.env.PORT}`);
});