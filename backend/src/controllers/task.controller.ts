import { Request, Response } from "express";
import Task from "../models/task.model";
import Project from "../models/project.model";
import { AuthRequest } from "../middleware/auth.middleware";
import { logActivity } from "../utils/activityLogger";
import mongoose from "mongoose";

/* ✅ Create Task */
export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { project } = req.body;

    // Check project exists
    const proj = await Project.findById(project);
    if (!proj) return res.status(404).json({ error: "Project not found" });

    // Save task
    const task = await Task.create({
      ...req.body,
      createdBy: req.user!.id,
    });
    await logActivity({
        userId: req.user!.id,
        projectId: task.project.toString(),
        taskId: (task._id as mongoose.Types.ObjectId).toString(),
        newData: task,
      });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: "Failed to create task" });
  }
};

/* ✅ Get Tasks (pagination, sorting, filtering) */
export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      priority,
      project,
      sortField = "createdAt",
      sortOrder = "desc",
    } = req.query as any;

    const query: any = {};

    if (project) query.project = project;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const total = await Task.countDocuments(query);

    const tasks = await Task.find(query)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ [sortField]: sortOrder === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ tasks, total });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

/* ✅ Update Task */
  export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
      const oldTask = await Task.findById(req.params.id).select('-createdAt -updatedAt');;
      if (!oldTask) return res.status(404).json({ error: "Task not found" });
  
      const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      }).select('-createdAt -updatedAt');
  
      await logActivity({
        userId: req.user!.id,
        projectId: updatedTask!.project.toString(),
        taskId: (updatedTask!._id as mongoose.Types.ObjectId).toString(),
        oldData: oldTask.toObject(),
        newData: updatedTask!.toObject(),
      });
  
      res.json(updatedTask);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task" });
    }
  };

/* ✅ Delete Task */
  export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
      const task = await Task.findById(req.params.id).select('-createdAt -updatedAt');
      if (!task) return res.status(404).json({ error: "Task not found" });
  
      await task.deleteOne();
  
      await logActivity({
        userId: req.user!.id,
        projectId: task.project.toString(),
        taskId: (task._id as mongoose.Types.ObjectId).toString(),
        oldData: task.toObject(),
      });
  
      res.json({ message: "Task deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  };

/* ✅ Update Only Status (for Drag & Drop) */
export const updateTaskStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!task) return res.status(404).json({ error: "Task not found" });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task status" });
  }
};

export const getTasksByProject = async (req: AuthRequest, res: Response) => {
    try {
      const { projectId } = req.params;
  
      // Find tasks by projectId
      const tasks = await Task.find({ project: projectId })
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");
  
      if (!tasks || tasks.length === 0) {
        return res.status(404).json({ error: "No tasks found for this project" });
      }
  
      res.json({ tasks });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  };








//   export const createTask = async (req: AuthRequest, res: Response) => {
//     try {
//       const task = await Task.create({ ...req.body, createdBy: req.user!.id });
  
//       await logActivity({
//         userId: req.user!.id,
//         projectId: task.project.toString(),
//         taskId: task._id.toString(),
//         newData: task,
//       });
  
//       res.status(201).json(task);
//     } catch (error) {
//       res.status(500).json({ error: "Failed to create task" });
//     }
//   };
  
//   export const updateTask = async (req: AuthRequest, res: Response) => {
//     try {
//       const oldTask = await Task.findById(req.params.id);
//       if (!oldTask) return res.status(404).json({ error: "Task not found" });
  
//       const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
//         new: true,
//       });
  
//       await logActivity({
//         userId: req.user!.id,
//         projectId: updatedTask!.project.toString(),
//         taskId: updatedTask!._id.toString(),
//         oldData: oldTask.toObject(),
//         newData: updatedTask!.toObject(),
//       });
  
//       res.json(updatedTask);
//     } catch (error) {
//       res.status(500).json({ error: "Failed to update task" });
//     }
//   };
  
//   export const deleteTask = async (req: AuthRequest, res: Response) => {
//     try {
//       const task = await Task.findById(req.params.id);
//       if (!task) return res.status(404).json({ error: "Task not found" });
  
//       await task.deleteOne();
  
//       await logActivity({
//         userId: req.user!.id,
//         projectId: task.project.toString(),
//         taskId: task._id.toString(),
//         oldData: task.toObject(),
//       });
  
//       res.json({ message: "Task deleted" });
//     } catch (error) {
//       res.status(500).json({ error: "Failed to delete task" });
//     }
//   };