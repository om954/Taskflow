import express, { Application } from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
// import connectDB from "./../src/config/db";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";
import taskRoutes from "./routes/task.routes";
import activityRoutes from "./routes/activity.routes";
console.log
("process.env.MONGO_URI",process.env.MONGO_URI,process.env.PORT)
const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("Database connection failed",err);
    process.exit(1);
  }
};
connectDB();

const app: Application = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/activities", activityRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
