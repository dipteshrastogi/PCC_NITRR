import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import { connectDB } from "./lib/db.js";

import authRoutes from "./routes/auth.routes.js";
import triggerRoutes from "./routes/trigger.routes.js";
import wearRoutes from "./routes/wear.routes.js";
import patientRoutes from "./routes/patient.routes.js";

import { app, server } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT;

app.use(express.json({ limit: "10mb" })); 
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:5173","http://localhost:5174", "http://localhost:5175"],
    credentials: true,
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/trigger", triggerRoutes);
app.use("/api/notification", wearRoutes);
app.use("/api/patient", patientRoutes);
app.use(express.static("public"));


server.listen(PORT, () => {
  console.log("server is running on PORT: ", PORT);
  connectDB();
});