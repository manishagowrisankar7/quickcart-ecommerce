require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/products", require("./src/routes/products"));
app.use("/api/orders", require("./src/routes/orders"));

app.get("/api/health", (req, res) => res.json({ status: "ok", app: "QuickCart" }));
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/quickcart");
    console.log("Connected to MongoDB");
    const email = (process.env.ADMIN_EMAIL || "admin@quickcart.com").toLowerCase();
    let admin = await User.findOne({ email });
    if (!admin) {
      const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@12345", 12);
      admin = await User.create({
        name: process.env.ADMIN_NAME || "Store Admin",
        email, password, role: "admin"
      });
      console.log(`Seeded admin account: ${email}`);
    }
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`QuickCart running at http://localhost:${port}`));
  } catch (error) {
    console.error("Startup failed. Check that MongoDB is running and MONGODB_URI is correct.");
    console.error(error.message);
    process.exit(1);
  }
}
start();
