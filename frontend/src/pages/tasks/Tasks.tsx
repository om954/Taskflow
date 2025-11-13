import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  MenuItem,
  TextField,
  Paper,
} from "@mui/material";

import { useAppSelector, useAppDispatch } from "../../store/hooks";
import { setSelectedProjectId, setProjects } from "../../store/slices/projectSlice";

import { getAllProjectsApi } from "../../api/projectApi";
import TaskList from "./TaskList";
import KanbanBoard from "./KanbanBoard";

const Tasks = () => {
  const dispatch = useAppDispatch();

  const { projects, selectedProjectId } = useAppSelector(
    (state) => state.projects
  );

  const [isKanban, setIsKanban] = useState(false);

  // ✅ Load projects on mount if not already loaded
  useEffect(() => {
    const load = async () => {
      if (projects.length === 0) {
        const { data } = await getAllProjectsApi();
        dispatch(setProjects(data.data));
      }
    };
    load();
  }, []);

  const toggleKanbanView = () => {
    setIsKanban((prev) => !prev);
  };

  return (
    <Box>
      {/* ✅ Page Title */}
      <Typography variant="h5" fontWeight={700} mb={3}>
        Tasks
      </Typography>

      {/* ✅ Project Select + View Toggle */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        {/* Project Dropdown */}
        <TextField
          label="Select Project"
          select
          size="small"
          value={selectedProjectId || ""}
          onChange={(e) => dispatch(setSelectedProjectId(e.target.value))}
          sx={{
            minWidth: 260,
            // background: "#fff",
            "& .MuiOutlinedInput-root": {
              borderRadius: "10px",
            },
          }}
        >
          {projects.map((p) => (
            <MenuItem key={p._id} value={p._id}>
              {p.name}
            </MenuItem>
          ))}
        </TextField>

        {/* Switch View Button */}
        <Button
          variant="contained"
          sx={{
            height: 40,
            borderRadius: "10px",
            fontWeight: 600,
            px: 3,
            textTransform: "none",
          }}
          onClick={toggleKanbanView}
        >
          {isKanban ? "Switch to List View" : "Switch to Kanban View"}
        </Button>
      </Box>

      {/* ✅ If no project selected */}
      {!selectedProjectId ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary">
            Please select a project to view tasks.
          </Typography>
        </Paper>
      ) : (
        <>
          {/* ✅ Kanban OR List View */}
          {isKanban ? (
            <KanbanBoard projectId={selectedProjectId} Projects={projects}/>
          ) : (
            <TaskList projectId={selectedProjectId} Projects={projects} />
          )}
        </>
      )}
    </Box>
  );
};

export default Tasks;
