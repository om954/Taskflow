import { Response } from "express";
import Project from "../models/project.model";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth.middleware";

/* ✅ FETCH PROJECTS (Owned + Member Of) */
export const listProjects = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
  
      // ✅ Extract query params
      const {
        search = "",
        status = "",
        page,
        limit,
        sortField = "createdAt",
        sortOrder = "desc",
      } = req.query as any;
  
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);
      const skip = (pageNumber - 1) * pageSize;
  
      // ✅ Base filter — user must be owner OR member
      const filter: any = {
        $or: [
          { owner: userId },
          { members: userId }
        ],
      };
  
      // ✅ Search filter (case-insensitive)
      if (search.trim() !== "") {
        filter.name = { $regex: search, $options: "i" };
      }
  
      // ✅ Status filter
      if (status.trim() !== "") {
        filter.status = status;
      }
  
      // ✅ Sorting
      const sort: any = {};
      sort[sortField] = sortOrder === "asc" ? 1 : -1;
  
      // ✅ Fetch paginated data
      const projects = await Project.find(filter)
        .populate("owner", "name email role")
        .populate("members", "name email")
        .sort(sort)
        .skip(skip)
        .limit(pageSize);
  
      // ✅ Count total for pagination
      const total = await Project.countDocuments(filter);
  
      res.json({
        data: projects,
        total,
        page: pageNumber,
        limit: pageSize,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  };

/* ✅ CREATE PROJECT (User Becomes Owner) */
export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.create({
      ...req.body,
      owner: req.user!.id,
      members: [],
      invitations: []
    });

    res.status(201).json(project);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Project creation failed" });
  }
};

/* ✅ UPDATE PROJECT (ONLY OWNER) */
export const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);
    if (!project)
      return res.status(404).json({ error: "Project not found" });

    if (project.owner.toString() !== userId)
      return res.status(403).json({ error: "Only owner can update project" });

    const updated = await Project.findByIdAndUpdate(
      projectId,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Project update failed" });
  }
};

/* ✅ DELETE PROJECT (ONLY OWNER) */
export const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);
    if (!project)
      return res.status(404).json({ error: "Project not found" });

    if (project.owner.toString() !== userId)
      return res.status(403).json({ error: "Only owner can delete project" });

    await project.deleteOne();

    res.json({ message: "Project deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Project deletion failed" });
  }
};

/* ✅ INVITE MEMBER (ONLY OWNER) */
export const inviteMember = async (req: AuthRequest, res: Response) => {
  try {
    const projectId = req.params.id;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ error: "Invalid user ID" });

    const project = await Project.findById(projectId);
    if (!project)
      return res.status(404).json({ error: "Project not found" });

    if (project.owner.toString() !== req.user!.id)
      return res.status(403).json({ error: "Only owner can invite members" });

    if (project.members.includes(userId))
      return res.status(400).json({ error: "User already a member" });

    if (project.invitations.includes(userId))
      return res.status(400).json({ error: "User already invited" });

    project.invitations.push(userId);
    await project.save();

    res.json({ message: "Invitation sent successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to send invitation" });
  }
};

/* ✅ ACCEPT INVITATION */
export const acceptInvite = async (req: AuthRequest, res: Response) => {
    try {
      const projectId = req.params.id;
      const userId = req.user!.id;
  
      const project = await Project.findById(projectId);
  
      if (!project)
        return res.status(404).json({ error: "Project not found" });
  
      if (!project.invitations.includes(userId as any))
        return res.status(400).json({ error: "No invitation found" });
  
      // ✅ Remove from invitations
      project.invitations = project.invitations.filter(
        (id) => id.toString() !== userId
      );
  
      // ✅ Add to members (convert string → ObjectId)
      project.members.push(new mongoose.Types.ObjectId(userId));
  
      await project.save();
  
      res.json({ message: "Invitation accepted" });
    } catch (err) {
      console.log(err);
      res.status(500).json({ error: "Failed to accept invitation" });
    }
  };
  

//   import { logActivity } from "../utils/activityLogger";

// export const createProject = async (req: AuthRequest, res: Response) => {
//   try {
//     const project = await Project.create({
//       ...req.body,
//       owner: req.user!.id,
//     });

//     await logActivity({
//       userId: req.user!.id,
//       projectId: project._id.toString(),
//       newData: project,
//     });

//     res.status(201).json(project);
//   } catch (error) {
//     res.status(500).json({ error: "Failed to create project" });
//   }
// };

// export const updateProject = async (req: AuthRequest, res: Response) => {
//   try {
//     const oldProject = await Project.findById(req.params.id);
//     if (!oldProject)
//       return res.status(404).json({ error: "Project not found" });

//     const updatedProject = await Project.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true }
//     );

//     await logActivity({
//       userId: req.user!.id,
//       projectId: updatedProject!._id.toString(),
//       oldData: oldProject.toObject(),
//       newData: updatedProject!.toObject(),
//     });

//     res.json(updatedProject);
//   } catch (error) {
//     res.status(500).json({ error: "Failed to update project" });
//   }
// };

// export const deleteProject = async (req: AuthRequest, res: Response) => {
//   try {
//     const project = await Project.findById(req.params.id);
//     if (!project)
//       return res.status(404).json({ error: "Project not found" });

//     await project.deleteOne();

//     await logActivity({
//       userId: req.user!.id,
//       projectId: project._id.toString(),
//       oldData: project.toObject(),
//     });

//     res.json({ message: "Project deleted" });
//   } catch (error) {
//     res.status(500).json({ error: "Failed to delete project" });
//   }
// };






// await logActivity({
//     userId: req.user!.id,
//     projectId: project._id.toString(),
//     customMessage: `Invited ${email} to project "${project.name}"`,
//   });