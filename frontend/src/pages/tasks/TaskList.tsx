import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  CircularProgress,
} from "@mui/material";

import {
  fetchTasksApi,
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
} from "../../api/taskApi";

import { getAllProjectsApi, getProjectsApi } from "../../api/projectApi";

import TaskModal from "./TaskModal";
import DeleteTaskConfirm from "./DeleteTaskConfirm";

import { Task } from "../../store/slices/taskSlice";

import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { Project } from "../../models/projects";

interface TaskListProps {
  projectId?: string;
  Projects?: Project[]; // Optional projectId prop
}

const TaskList: React.FC<TaskListProps> = ({ projectId, Projects }) => {
  const [projects, setProjects] = useState<any[]>(Projects || []);
  const [selectedProject, setSelectedProject] = useState<string>(
    projectId || ""
  );

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const rowsPerPageOptions = [5, 10, 20, 50];
  const [modalMode, setModalMode] = useState<"add" | "edit" | "view">("add");
  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  // Sorting
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  // Modal
  const [open, setOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  // Delete dialog
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteId, setDeleteId] = useState("");

  // ✅ Load Projects
  const loadProjects = async () => {
    const { data } = await getAllProjectsApi();
    setProjects(data.data);
  };

  // ✅ Load Tasks of selected project
  const loadTasks = async () => {
    if (!selectedProject) return;

    setLoading(true);
    try {
      const { data } = await fetchTasksApi({
        page,
        limit,
        search,
        status: statusFilter,
        priority: priorityFilter,
        project: selectedProject,
        sortField: sortBy,
        sortOrder: order,
      });

      setTasks(data.tasks);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("projectssss", projects);

    if (projects.length === 0) {
      loadProjects();
    }
  }, []);

  // reload tasks on filters/pagination change
  useEffect(() => {
    loadTasks();
  }, [
    selectedProject,
    page,
    limit,
    search,
    statusFilter,
    priorityFilter,
    sortBy,
    order,
  ]);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };
  useEffect(() => {
    if (projectId) {
      setSelectedProject(projectId);
      setPage(1); // reset page on project switch
    }
  }, [projectId]);
  const renderSortIcon = (field: string) => {
    if (sortBy !== field)
      return <ArrowUpwardIcon sx={{ opacity: 0.4, fontSize: 16 }} />;

    return order === "asc" ? (
      <ArrowUpwardIcon fontSize="small" />
    ) : (
      <ArrowDownwardIcon fontSize="small" />
    );
  };

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = total === 0 ? 0 : Math.min(page * limit, total);

  return (
    <Box>
      {/* <Typography variant="h5" fontWeight={700} mb={3}>
        Tasks
      </Typography>

      
      <TextField
        label="Select Project"
        select
        fullWidth
        value={selectedProject}
        onChange={(e) => {
          setSelectedProject(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 3 }}
      >
        {projects.map((proj) => (
          <MenuItem key={proj._id} value={proj._id}>
            {proj.name}
          </MenuItem>
        ))}
      </TextField> */}

      {!selectedProject && (
        <Typography color="text.secondary">
          Please select a project to view tasks.
        </Typography>
      )}

      {selectedProject && (
        <>
          {/* ✅ Filters */}
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <TextField
              label="Search Task"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ width: 250 }}
            />

            <TextField
              label="Status"
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ width: 150 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="To Do">To Do</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </TextField>

            <TextField
              label="Priority"
              select
              size="small"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              sx={{ width: 150 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </TextField>

            <Box sx={{ flexGrow: 1 }} />

            <Button
              variant="contained"
              onClick={() => {
                setEditTask(null);
                setModalMode("add");
                setOpen(true);
              }}
            >
              + Add Task
            </Button>
          </Box>

          {/* ✅ Tasks Table */}
          <Paper>
            <Box sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead sx={{ background: "#EEEEEE" }}>
                  <TableRow>
                    <TableCell onClick={() => toggleSort("title")}>
                      Title {renderSortIcon("title")}
                    </TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell onClick={() => toggleSort("status")}>
                      Status {renderSortIcon("status")}
                    </TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Assigned To</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : tasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No tasks found
                      </TableCell>
                    </TableRow>
                  ) : (
                    tasks.map((task) => (
                      <TableRow key={task._id}>
                        <TableCell>{task.title}</TableCell>
                        <TableCell>{task.description}</TableCell>

                        <TableCell>
                          <Chip
                            label={task.status}
                            color={
                              task.status === "Done"
                                ? "success"
                                : task.status === "In Progress"
                                ? "warning"
                                : "default"
                            }
                          />
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={task.priority}
                            // size="small"
                            color={
                              task.priority === "High"
                                ? "error"
                                : task.priority === "Medium"
                                ? "warning"
                                : "success"
                            }
                          />
                        </TableCell>
                        <TableCell>{task.assignedTo?.name || "-"}</TableCell>

                        <TableCell>
                          {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString()
                            : "-"}
                        </TableCell>

                        <TableCell align="right">
                          <IconButton
                            onClick={() => {
                              setEditTask(task);
                              setModalMode("view");
                              setOpen(true);
                            }}
                            title="View Task"
                          >
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton
                            onClick={() => {
                              setEditTask(task);
                              setModalMode("edit");
                              setOpen(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="error"
                            onClick={() => {
                              setDeleteId(task._id);
                              setOpenDelete(true);
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Box>

            {/* ✅ Pagination */}
            <Box
              sx={{
                mt: 2,
                p: 2,
                display: "flex",
                justifyContent: "flex-end",
                gap: 2,
                alignItems: "center",
              }}
            >
              <Typography>
                {start}–{end} of {total}
              </Typography>

              {/* Rows per page */}
              <TextField
                select
                size="small"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                sx={{ width: 90 }}
              >
                {rowsPerPageOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>

              {/* Prev */}
              <IconButton
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {"<"}
              </IconButton>

              {/* Next */}
              <IconButton
                disabled={page * limit >= total}
                onClick={() => setPage((p) => p + 1)}
              >
                {">"}
              </IconButton>
            </Box>
          </Paper>

          {/* ✅ Task Modal */}
          <TaskModal
            open={open}
            onClose={() => setOpen(false)}
            initialData={editTask}
            project={projects.find((p) => p._id === selectedProject)}
            mode={modalMode}
            onSave={async (data) => {
              if (editTask) {
                await updateTaskApi(editTask._id, data);
              } else {
                await createTaskApi({ ...data, project: selectedProject });
              }
              setOpen(false);
              setEditTask(null);
              loadTasks();
            }}
          />

          {/* ✅ Delete Confirmation */}
          <DeleteTaskConfirm
            open={openDelete}
            onClose={() => setOpenDelete(false)}
            onConfirm={async () => {
              await deleteTaskApi(deleteId);
              setOpenDelete(false);
              loadTasks();
            }}
          />
        </>
      )}
    </Box>
  );
};

export default TaskList;
