import React, { useEffect, useState } from "react";
import {
  Paper,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Chip,
  IconButton,
  TextField,
  MenuItem,
  TableContainer,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import { useAppSelector } from "../../store/hooks";

import ProjectModal from "../../pages/projects/ProjectModal";
import DeleteConfirm from "./DeleteConfirm";

import {
  getProjectsApi,
  createProjectApi,
  updateProjectApi,
  deleteProjectApi,
  acceptInviteApi,
} from "../../api/projectApi";
import { Member, Project } from "../../models/projects";

/* ✅ Hover styling for sorting arrow */
const hoverStyle = {
  "&:hover .sortArrow": {
    opacity: 1,
  },
  "& th, & td": {
    borderRight: "none !important",
  },
};

const ProjectList = () => {
  const user = useAppSelector((state) => state.auth.user);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [isCreate, setIsCreate] = useState<boolean>(false);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  // ✅ Search + filter + pagination + sorting
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const rowsPerPageOptions = [5, 10, 25, 50];

  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [total, setTotal] = useState(0);

  /* ✅ Sorting Arrow Component */
  const SortArrow = ({ column }: { column: string }) => {
    const isActive = sortBy === column;

    return (
      <Box
        className="sortArrow"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          opacity: isActive ? 1 : 0,
          transition: "opacity 0.2s",
        }}
      >
        {isActive ? (
          order === "asc" ? (
            <ArrowUpwardIcon sx={{ fontSize: 16, ml: 0.5 }} />
          ) : (
            <ArrowDownwardIcon sx={{ fontSize: 16, ml: 0.5 }} />
          )
        ) : (
          <ArrowUpwardIcon sx={{ fontSize: 16, ml: 0.5 }} />
        )}
      </Box>
    );
  };

  /* ✅ Sorting Logic */
  const handleSort = (column: string) => {
    if (sortBy === column) {
      if (order === "asc") setOrder("desc");
      else if (order === "desc") {
        setSortBy("");
        setOrder("asc");
      }
    } else {
      setSortBy(column);
      setOrder("asc");
    }
    setPage(1);
  };

  /* ✅ Fetch Projects */
  const loadProjects = async () => {
    try {
      setLoading(true);

      const result = await getProjectsApi({
        page,
        limit,
        search,
        status: statusFilter,
        sortField: sortBy,
        sortOrder: order,
      });
      console.log("result", result);

      setProjects(result.data.data);
      setTotal(result.data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [page, limit, search, statusFilter, sortBy, order]);

  /* ✅ Invitations */
  const invitedProjects = projects.filter((p) =>
    p.invitations.includes(user?._id || "")
  );

  const handleAcceptInvite = async (id: string) => {
    await acceptInviteApi(id);
    loadProjects();
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Projects
      </Typography>

      {/* ✅ Search + Filter */}
      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <TextField
          label="Search projects..."
          variant="outlined"
          size="small"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: 250 }}
        />

        <TextField
          select
          label="Filter by status"
          size="small"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          sx={{ width: 200 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Active">Active</MenuItem>
          <MenuItem value="Completed">Completed</MenuItem>
          <MenuItem value="On Hold">On Hold</MenuItem>
        </TextField>
      </Box>

      {/* ✅ Invitations */}
      {invitedProjects.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, borderLeft: "5px solid #1976d2" }}>
          <Typography variant="h6" mb={1}>
            Pending Invitations
          </Typography>

          {invitedProjects.map((p) => (
            <Box
              key={p._id}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                p: 1,
                borderBottom: "1px solid #eee",
              }}
            >
              <Typography>{p.name}</Typography>

              <Button
                variant="contained"
                size="small"
                onClick={() => handleAcceptInvite(p._id)}
              >
                Accept
              </Button>
            </Box>
          ))}
        </Paper>
      )}

      {/* ✅ Add Project */}
      <Button
        variant="contained"
        sx={{ mb: 2 }}
        onClick={() => {
          setEditProject(null);
          setOpen(true);
          setIsCreate(true);
        }}
      >
        + Create Project
      </Button>

      {/* ✅ Table */}
      <TableContainer
        component={Paper}
        sx={{
          width: "100%",
          overflowX: "auto", // horizontal scroll when viewport < minWidth
          p: 0, // remove extra Paper padding that creates white gaps
          borderRadius: "10px",
        }}
      >
        {/* <Box sx={{ overflowX: "auto", minWidth:"500px"}}> */}
        <Table
          // stickyHeader
          sx={{
            minWidth: 900, // base width so columns don't wrap on narrow screens
            width: "100%", // fill available space on larger screens
            tableLayout: "auto",
            whiteSpace: "nowrap",
          }}
        >
          <TableHead sx={{ background: "#DDDDDD" }}>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  minWidth: 180,
                  cursor: "pointer",
                  ...hoverStyle,
                }}
                // width="30%"
                onClick={() => handleSort("name")}
              >
                Project Name <SortArrow column="name" />
              </TableCell>

              <TableCell
                sx={{
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  minWidth: 260,
                  cursor: "pointer",
                  ...hoverStyle,
                }}
                onClick={() => handleSort("description")}
              >
                Description <SortArrow column="description" />
              </TableCell>

              <TableCell
                sx={{
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  minWidth: 120,
                  cursor: "pointer",
                  ...hoverStyle,
                }}
                onClick={() => handleSort("status")}
              >
                Status <SortArrow column="status" />
              </TableCell>

              <TableCell
                sx={{ fontWeight: 600, whiteSpace: "nowrap", minWidth: 160 }}
              >
                Role
              </TableCell>
              <TableCell
                sx={{ fontWeight: 600, whiteSpace: "nowrap", minWidth: 120 }}
                align="right"
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography variant="h6" color="textSecondary">
                    No projects found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              projects.map((p,index) => {
                const loggedInUserId = user?._id;

                const isOwner = p.owner?._id === loggedInUserId;
                const isMember = p.members
                  ?.map((m: Member) => m._id)
                  .includes(loggedInUserId || "");

                return (
                  <TableRow key={p._id} sx={{
                    backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa",
                    "&:hover": { backgroundColor: "#f1f1f1" },
                  }}>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {p.name}

                      {isOwner && (
                        <Chip
                          label="Owner"
                          size="small"
                          color="success"
                          sx={{ ml: 1 }}
                        />
                      )}

                      {!isOwner && isMember && (
                        <Chip
                          label="Member"
                          size="small"
                          color="primary"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </TableCell>

                    <TableCell
                      sx={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={p.description}
                    >
                      {p.description.length > 50
                        ? p.description.slice(0, 50) + "..."
                        : p.description}
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      <Chip
                        label={p.status}
                        color={
                          p.status === "Completed"
                            ? "success"
                            : p.status === "On Hold"
                            ? "warning"
                            : "primary"
                        }
                      />
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {isOwner ? "Project Owner" : "Member"}
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }} align="right">
                      {isOwner && (
                        <>
                          <IconButton
                            onClick={() => {
                              setEditProject(p);
                              setOpen(true);
                              setIsCreate(false);
                            }}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="error"
                            onClick={() => {
                              setOpenDialog(true);
                              setSelectedProjectId(p._id);
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        {/* </Box> */}
      </TableContainer>

      {/* ✅ Pagination */}
      <Box
        sx={{
          mt: 2,
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 3,
        }}
      >
        {/* ✅ 1–5 of 18 */}
        <Typography variant="body2">
          {total > 0
            ? `${(page - 1) * limit + 1}–${Math.min(
                page * limit,
                total
              )} of ${total}`
            : "0 of 0"}
        </Typography>

        <Typography variant="body2">Rows per page:</Typography>

        <TextField
          select
          size="small"
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1); // reset to page 1
          }}
          sx={{ width: 80 }}
        >
          {rowsPerPageOptions.map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>

        {/* ✅ Page Number */}
        <Typography variant="body2">Page {page}</Typography>

        {/* ✅ Previous Page */}
        <IconButton disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeftIcon />
        </IconButton>

        {/* ✅ Next Page */}
        <IconButton
          disabled={page * limit >= total}
          onClick={() => setPage((p) => p + 1)}
        >
          <ChevronRightIcon />
        </IconButton>
      </Box>

      {/* ✅ Modals */}
      <ProjectModal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditProject(null);
        }}
        initialData={editProject}
        isCreate={isCreate}
        onSave={async (data) => {
          if (editProject?._id) {
            const { _id, ...rest } = data;
            await updateProjectApi(editProject._id, rest);
          } else {
            await createProjectApi(data);
          }
          setOpen(false);
          setEditProject(null);
          loadProjects();
        }}
      />

      <DeleteConfirm
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedProjectId("");
        }}
        onConfirm={async () => {
          if (selectedProjectId) {
            await deleteProjectApi(selectedProjectId);
            loadProjects();
          }
          setOpenDialog(false);
          setSelectedProjectId("");
        }}
      />
    </Box>
  );
};

export default ProjectList;
