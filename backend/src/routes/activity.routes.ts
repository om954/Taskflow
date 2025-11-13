import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { getActivities, getTaskActivity } from "../controllers/activity.controller";

const router = Router();
router.use(protect);

router.get("/", getActivities);
router.get("/task/:taskId", getTaskActivity);   

export default router;
