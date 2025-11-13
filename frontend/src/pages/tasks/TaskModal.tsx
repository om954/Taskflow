import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Tabs,
  Tab,
  Box,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Project } from "../../models/projects";
import { getTaskActivityApi } from "../../api/activityApi";
import ReactMarkdown from "react-markdown";
import { Chip } from "@mui/material";

interface UserOption {
  _id: string;
  name: string;
  email: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: any;
  onSave: (data: any) => void;
  project: Project;
  mode?: "add" | "edit" | "view"; // 👈 Added mode prop
}

export default function TaskModal({
  open,
  onClose,
  initialData,
  onSave,
  project,
  mode = "add",
}: Props) {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "To Do",
    priority: "Medium",
    dueDate: "",
    assignedTo: "",
  });

  const [tab, setTab] = useState(0);
  const [activity, setActivity] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  /* ✅ Load project members + owner */
  useEffect(() => {
    if (project) {
      const owner = project.owner
        ? [
            {
              _id: project.owner._id,
              name: project.owner.name,
              email: project.owner.email,
            },
          ]
        : [];
      const members =
        project.members?.map((m: any) => ({
          _id: m._id,
          name: m.name,
          email: m.email,
        })) || [];
      setUsers([...owner, ...members]);
    }
  }, [project]);

  /* ✅ Reset or load edit/view data */
  useEffect(() => {
    console.log("initialData", initialData);

    if (initialData) {
      setForm({
        title: initialData.title,
        description: initialData.description || "",
        status: initialData.status,
        priority: initialData.priority,
        dueDate: initialData.dueDate
          ? initialData.dueDate.substring(0, 10)
          : "",
        assignedTo: initialData.assignedTo?._id || "",
      });
      if (initialData._id) loadActivity(initialData._id);
    } else {
      setForm({
        title: "",
        description: "",
        status: "To Do",
        priority: "Medium",
        dueDate: "",
        assignedTo: "",
      });
      setActivity([]);
    }
  }, [initialData, open]);

  /* ✅ Load Activity Log */
  const loadActivity = async (taskId: string) => {
    try {
      setLoadingActivity(true);
      const { data } = await getTaskActivityApi(taskId);
      setActivity(data);
    } catch (error) {
      console.error("Failed to load activity:", error);
    } finally {
      setLoadingActivity(false);
    }
  };

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onSave({
      ...form,
      dueDate: form.dueDate || null,
    });
  };
  {
    console.log("users", users);
  }
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "add"
          ? "Create Task"
          : mode === "edit"
          ? "Edit Task"
          : "View Task Details"}
      </DialogTitle>

      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        textColor="primary"
        indicatorColor="primary"
        sx={{ borderBottom: "1px solid #ddd", px: 2 }}
      >
        <Tab label="Details" />
        {initialData && <Tab label="Activity" />}
      </Tabs>

      {tab === 0 && (
        <DialogContent>
          {isView ? (
            // 🟢 View Mode Layout
            <Box
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
            >
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Task Title
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {form.title || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {form.status}
                </Typography>
              </Box>

              <Box sx={{ gridColumn: "1 / span 2" }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {form.description || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Priority
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {form.priority}
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Due Date
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {form.dueDate
                    ? new Date(form.dueDate).toLocaleDateString("en-GB")
                    : "-"}
                </Typography>
              </Box>

              <Box sx={{ gridColumn: "1 / span 2" }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Assigned To
                </Typography>
                <Typography variant="body1">
                  {users.find((u) => u._id === form.assignedTo)
                    ? `${users.find((u) => u._id === form.assignedTo)?.name} (${
                        users.find((u) => u._id === form.assignedTo)?.email
                      })`
                    : "-"}
                  {/* {`${initialData.assignedTo.name} (${initialData.assignedTo.email})` || "-"} */}
                </Typography>
              </Box>
            </Box>
          ) : (
            // 🟣 Add/Edit Mode (unchanged)
            <>
              <TextField
                label="Task Title"
                fullWidth
                margin="normal"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                margin="normal"
                name="description"
                value={form.description}
                onChange={handleChange}
              />
              <TextField
                label="Status"
                select
                fullWidth
                margin="normal"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <MenuItem value="To Do">To Do</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Done">Done</MenuItem>
              </TextField>
              <TextField
                label="Priority"
                select
                fullWidth
                margin="normal"
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
              </TextField>
              <TextField
                label="Due Date"
                fullWidth
                type="date"
                margin="normal"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              />
              <TextField
                label="Assign To"
                select
                fullWidth
                margin="normal"
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {users.map((u) => (
                  <MenuItem key={u._id} value={u._id}>
                    {u.name} ({u.email})
                  </MenuItem>
                ))}
              </TextField>
            </>
          )}
        </DialogContent>
      )}

      {tab === 1 && (
        <DialogContent>
          <Typography variant="subtitle1" mb={2} fontWeight={600}>
            Recent Activity
          </Typography>

          {loadingActivity ? (
            <Box display="flex" justifyContent="center" my={3}>
              <CircularProgress size={24} />
            </Box>
          ) : activity.length === 0 ? (
            <Typography color="text.secondary">
              No activity yet for this task.
            </Typography>
          ) : (
            activity.map((a) => (
              <Box
                key={a._id}
                sx={{
                  mb: 2,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "#f9f9f9",
                  border: "1px solid #ddd",
                }}
              >
                {/* Render markdown-formatted text */}
                <ReactMarkdown>{a.action}</ReactMarkdown>

                {/* Date + Action Badge */}
                <Box display="flex" justifyContent="space-between" mt={1}>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(a.createdAt).toLocaleString("en-GB", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </Typography>

                  {a.action.includes("Created") && (
                    <Chip label="Created" color="success" size="small" />
                  )}
                  {a.action.includes("Updated") && (
                    <Chip label="Updated" color="primary" size="small" />
                  )}
                  {a.action.includes("Deleted") && (
                    <Chip label="Deleted" color="error" size="small" />
                  )}
                </Box>
              </Box>
            ))
          )}
        </DialogContent>
      )}

      {!isView && tab === 0 && (
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!form.title.trim() || !form.dueDate}
          >
            Save
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
