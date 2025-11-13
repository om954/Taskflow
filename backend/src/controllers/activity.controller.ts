import { Request, Response } from "express";
import Activity from "../models/activity.model";

export const getActivities = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.query;
    const query: any = projectId ? { project: projectId } : {};

    const logs = await Activity.find(query)
      .populate("user", "name email")
      .populate("task", "title")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch activities" });
  }
};

export const getTaskActivity = async (req: Request, res: Response) => {
    try {
      const logs = await Activity.find({ task: req.params.taskId })
        .populate("user", "name email")
        .sort({ createdAt: -1 });
  
      res.json(logs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch activity logs" });
    }
};