import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  updateTaskStatus,
  getTasksByProject
} from "../controllers/task.controller";
import { validate } from "../middleware/validate";
import {
  taskCreateSchema,
  taskUpdateSchema,
} from "../utils/task.validator";

const router = Router();

router.use(protect);

router.get("/:projectId", getTasksByProject);
router.post("/", validate(taskCreateSchema), createTask);
router.get("/", getTasks);
router.put("/:id", validate(taskUpdateSchema), updateTask);
router.delete("/:id", deleteTask);
router.patch("/:id/status", updateTaskStatus);

export default router;
