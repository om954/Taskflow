import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
} from "@mui/material";
import { Project } from "../../models/projects";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Partial<Project>) => void; // ✅ for create/edit
  initialData?: Project | null;
  isCreate:boolean;
}

/* ✅ Form type only contains editable fields */
interface ProjectForm {
  name: string;
  description: string;
  status: "Active" | "Completed" | "On Hold";
  startDate: string;
  endDate: string;
}

export default function ProjectModal({
  open,
  onClose,
  onSave,
  initialData,
  isCreate
}: Props) {
  const [form, setForm] = useState<ProjectForm>({
    name: "",
    description: "",
    status: "Active",
    startDate: "",
    endDate: "",
  });

  /* ✅ Populate form when editing */
  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || "",
        description: initialData.description || "",
        status: initialData.status,
        startDate: initialData.startDate?.slice(0, 10) || "",
        endDate: initialData.endDate?.slice(0, 10) || "",
      });
    } else {
      // ✅ Reset for new project
      setForm({
        name: "",
        description: "",
        status: "Active",
        startDate: "",
        endDate: "",
      });
    }
  }, [initialData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;

    if (initialData) {
      // ✅ Editing (include _id to update)
      onSave({
        _id: initialData._id,
        ...form,
      });
    } else {
      // ✅ Creating new project
      onSave({ ...form });
    }

    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {initialData ? "Edit Project" : "Add New Project"}
      </DialogTitle>

      <DialogContent>
        <TextField
          fullWidth
          margin="dense"
          label="Project Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <TextField
          fullWidth
          margin="dense"
          label="Description"
          name="description"
          multiline
          rows={3}
          value={form.description}
          onChange={handleChange}
        />

        <TextField
          select
          fullWidth
          margin="dense"
          label="Status"
          name="status"
          value={form.status}
          onChange={handleChange}
          disabled={isCreate}
        >
          <MenuItem value="Active">Active</MenuItem>
          <MenuItem value="Completed">Completed</MenuItem>
          <MenuItem value="On Hold">On Hold</MenuItem>
        </TextField>

        <TextField
          fullWidth
          type="date"
          margin="dense"
          label="Start Date"
          name="startDate"
          value={form.startDate}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          required
        />

        <TextField
          fullWidth
          type="date"
          margin="dense"
          label="End Date"
          name="endDate"
          value={form.endDate}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          required
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={
            !form.name.trim() || !form.startDate || !form.endDate
          }
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
