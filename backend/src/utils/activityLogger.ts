// import Activity from "../models/activity.model";

// export const logActivity = async ({
//   userId,
//   projectId,
//   taskId,
//   action,
// }: {
//   userId: string;
//   projectId?: string;
//   taskId?: string;
//   action: string;
// }) => {
//   try {
//     await Activity.create({
//       user: userId,
//       project: projectId,
//       task: taskId,
//       action,
//     });
//   } catch (error) {
//     console.error("Activity log error:", error);
//   }
// };


import Activity from "../models/activity.model";
import { Document } from "mongoose";

/**
 * Generic logger function that:
 * - Detects changed fields between old and new objects
 * - Builds descriptive messages automatically
 */

import  User  from "../models/user.model"; // adjust to your user model

export const logActivity = async ({
  userId,
  projectId,
  taskId,
  oldData,
  newData,
  customMessage,
  modelType = "task",
}: {
  userId: string;
  projectId?: string;
  taskId?: string;
  oldData?: Record<string, any> | null;
  newData?: Record<string, any> | null;
  customMessage?: string;
  modelType?: "task" | "project";
}) => {
  try {
    let action = customMessage || "";
    const modelTitle = modelType === "task" ? "task" : "project";

    // 🟢 Case 1: Create (newData only)
    if (!oldData && newData && !customMessage) {
      const title = newData.title || `${modelTitle} untitled`;
      const assignedUser =
        newData.assignedTo &&
        (await User.findById(newData.assignedTo).select("name email"));
      const initialStatus = newData.status || "To Do";
      const initialPriority = newData.priority || "Medium";

      action = `🟢 **Created ${modelTitle} "${title}"**\n- **Status**: "${initialStatus}"\n- **Priority**: "${initialPriority}"\n- **Assigned To**: "${assignedUser ? `${assignedUser.name} (${assignedUser.email})` : "Unassigned"}"`;
    }

    // 🔵 Case 2: Update (oldData + newData)
    if (oldData && newData) {
      const title = newData.title || oldData.title || `${modelTitle} untitled`;
      const changes: string[] = [];
      const fieldsToCompare = Object.keys(newData).filter(
        (key) => !["createdAt", "updatedAt", "__v"].includes(key)
      );

      for (const key of fieldsToCompare) {
        const oldValue = oldData[key];
        const newValue = newData[key];

        if (oldValue?.toString() !== newValue?.toString()) {
          if (key === "assignedTo") {
            const oldUser =
              oldValue &&
              (await User.findById(oldValue).select("name email").lean());
            const newUser =
              newValue &&
              (await User.findById(newValue).select("name email").lean());
            changes.push(
              `- **Assigned To**: "${oldUser ? `${oldUser.name}` : "Unassigned"}" → "${newUser ? `${newUser.name}` : "Unassigned"}"`
            );
          } else {
            changes.push(`- **${key}**: "${oldValue}" → "${newValue}"`);
          }
        }
      }

      if (changes.length > 0) {
        action = `🔵 **Updated ${modelTitle} "${title}"**\n${changes.join("\n")}`;
      }
    }

    // 🔴 Case 3: Delete (oldData only)
    if (oldData && !newData && !customMessage) {
      const title = oldData.title || `${modelTitle} untitled`;
      action = `🔴 **Deleted ${modelTitle} "${title}"**`;
    }

    // 🪶 Save the log
    if (action.trim()) {
      await Activity.create({
        user: userId,
        project: projectId,
        task: taskId,
        action,
      });
    }
  } catch (err) {
    console.error("⚠️ Failed to log activity:", err);
  }
};

  
  
