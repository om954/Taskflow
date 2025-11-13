import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  inviteMember,
  acceptInvite,
} from "../controllers/project.controller.js";
import { projectSchema, inviteSchema } from "../utils/validators";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(protect);

router.get("/", listProjects);
router.post("/", validate(projectSchema), createProject);

router.put("/:id", validate(projectSchema), updateProject);
router.delete("/:id", deleteProject);

/* ✅ INVITATION ROUTES */
router.post("/:id/invite", validate(inviteSchema), inviteMember);
router.post("/:id/accept", acceptInvite);

export default router;
