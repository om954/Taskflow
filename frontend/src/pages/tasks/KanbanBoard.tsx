import React, { useEffect, useState } from "react";
import { Box, Paper, Typography, IconButton, Chip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TaskModal from "./TaskModal";
import DeleteTaskConfirm from "./DeleteTaskConfirm";
import {
  getTasksByProjectApi,
  updateTaskApi,
  deleteTaskApi,
} from "../../api/taskApi";
import { Project } from "../../models/projects";
import ActivityLog from "../activity/ActivityLog";

export default function KanbanBoard({
  projectId,
  Projects,
}: {
  projectId: string;
  Projects: Project[];
}) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editTask, setEditTask] = useState<any>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [modalMode, setModalMode] = useState<"edit" | "view">("view");

  const loadTasks = async () => {
    const data = await getTasksByProjectApi(projectId);
    setTasks(data);
  };

  useEffect(() => {
    if (projectId) loadTasks();
  }, [projectId]);

  const statuses = ["To Do", "In Progress", "Done"];

  const grouped = {
    "To Do": tasks.filter((t) => t.status === "To Do"),
    "In Progress": tasks.filter((t) => t.status === "In Progress"),
    Done: tasks.filter((t) => t.status === "Done"),
  } as { [key: string]: any[] };

  // ✅ Handle Drag
  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    if (task.status === newStatus) return;

    // Optimistic UI update
    const updatedTasks = tasks.map((t) =>
      t._id === taskId ? { ...t, status: newStatus } : t
    );
    setTasks(updatedTasks);

    await updateTaskApi(taskId, { status: newStatus });
  };

  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        height: "85vh",
        overflow: "hidden",
        px: 2,
      }}
    >
      <DragDropContext onDragEnd={handleDragEnd}>
        {statuses.map((status) => (
          <Droppable droppableId={status} key={status}>
            {(provided) => (
              <Paper
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{
                  flex: 1,
                  minWidth: 300,
                  p: 2,
                  background: "#f9fafb",
                  borderRadius: 3,
                  border: "2px solid #e0e0e0",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  overflowY: "auto",
                  "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#c1c1c1",
                    borderRadius: "6px",
                  },
                }}
              >
                {/* Column Header */}
                <Typography
                  variant="h6"
                  fontWeight={700}
                  mb={2}
                  sx={{
                    textAlign: "center",
                    backgroundColor:
                      status === "To Do"
                        ? "#e3f2fd"
                        : status === "In Progress"
                        ? "#fff8e1"
                        : "#e8f5e9",
                    borderRadius: 2,
                    py: 1,
                    color:
                      status === "To Do"
                        ? "#1976d2"
                        : status === "In Progress"
                        ? "#f9a825"
                        : "#2e7d32",
                  }}
                >
                  {status}
                </Typography>

                {/* Tasks */}
                {grouped[status].map((task, index) => (
                  <Draggable
                    draggableId={task._id}
                    index={index}
                    key={task._id}
                  >
                    {(provided) => (
                      <Paper
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        sx={{
                          p: 2,
                          mb: 2,
                          background: "white",
                          borderRadius: 2,
                          border: "1px solid #e0e0e0",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          transition:
                            "transform 0.1s ease, box-shadow 0.1s ease",
                          "&:hover": {
                            transform: "scale(1.02)",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                          },
                        }}
                      >
                        <Typography fontWeight={600}>{task.title}</Typography>

                        <Typography
                          variant="body2"
                          sx={{ opacity: 0.7, mb: 1 }}
                        >
                          {task.description}
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            flexWrap: "wrap",
                            mb: 1,
                          }}
                        >
                          <Chip
                            label={task.priority}
                            size="small"
                            color={
                              task.priority === "High"
                                ? "error"
                                : task.priority === "Medium"
                                ? "warning"
                                : "success"
                            }
                          />

                          {/* ✅ Assigned To Chip */}
                          {task.assignedTo ? (
                            <Chip
                              label={`Assigned to: ${
                                task.assignedTo.name || "N/A"
                              }`}
                              size="small"
                              sx={{
                                backgroundColor: "#e3f2fd",
                                color: "#1976d2",
                                fontWeight: 500,
                              }}
                            />
                          ) : (
                            <Chip
                              label="Unassigned"
                              size="small"
                              sx={{
                                backgroundColor: "#f5f5f5",
                                color: "#757575",
                              }}
                            />
                          )}

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "flex-end",
                              marginLeft: "auto",
                            }}
                          >
                            <IconButton
                              onClick={() => {
                                setEditTask(task);
                                setModalMode("view");
                                setOpenModal(true);
                              }}
                              title="View Task"
                            >
                              <VisibilityIcon />
                            </IconButton>
                            <IconButton
                              onClick={() => {
                                setEditTask(task);
                                setModalMode("edit");
                                setOpenModal(true);
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>

                            <IconButton
                              color="error"
                              onClick={() => {
                                setSelectedTaskId(task._id);
                                setDeleteDialog(true);
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                      </Paper>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </Paper>
            )}
          </Droppable>
        ))}
      </DragDropContext>
      {/* <ActivityLog projectId={projectId} /> */}
      {/* ✅ Task Modal */}
      <TaskModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditTask(null);
        }}
        project={Projects.find((p) => p._id === projectId) as Project}
        initialData={editTask}
        mode={modalMode}
        onSave={async (data) => {
          if (editTask?._id) {
            await updateTaskApi(editTask._id, data);
          } else {
            // handle createTaskApi if needed
          }
          setOpenModal(false);
          setEditTask(null);
          loadTasks();
        }}
      />

      {/* ✅ Delete Confirmation */}
      <DeleteTaskConfirm
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={async () => {
          await deleteTaskApi(selectedTaskId);
          setDeleteDialog(false);
          setSelectedTaskId("");
          loadTasks();
        }}
      />
    </Box>
  );
}
