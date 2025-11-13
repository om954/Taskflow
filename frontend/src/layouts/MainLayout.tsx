import * as React from "react";
import { styled, useTheme, Theme, CSSObject } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";

import DashboardIcon from "@mui/icons-material/Dashboard";
import FolderIcon from "@mui/icons-material/Folder";
import TaskIcon from "@mui/icons-material/Task";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";

import Avatar from "@mui/material/Avatar";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ClickAwayListener from "@mui/material/ClickAwayListener";

import { Link, Outlet, useLocation } from "react-router-dom";
import userIcon from "../assets/ic-user-profile.png";

const drawerWidth = 240;

/* Drawer open animation */
const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

/* Drawer closed (mini) animation */
const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

/* AppBar */
const AppBar = styled(MuiAppBar)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor: "#1976d2",
}));

/* Drawer under AppBar */
const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",

  top: "64px",
  height: "calc(100% - 64px)",

  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": {
      ...openedMixin(theme),
      top: "64px",
      height: "calc(100% - 64px)",
    },
  }),

  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": {
      ...closedMixin(theme),
      top: "64px",
      height: "calc(100% - 64px)",
    },
  }),
}));

export default function AppLayout() {
  const theme = useTheme();
  const location = useLocation();
  const [open, setOpen] = React.useState(false);

  /* ✅ SIMPLE DROPDOWN STATE */
  const [profileOpen, setProfileOpen] = React.useState(false);
  const toggleProfile = () => setProfileOpen((prev) => !prev);

  // Dummy user data (use Redux later)
  const user = {
    name: "Test User",
    role: "Admin",
    avatar: "",
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
    { text: "Projects", icon: <FolderIcon />, path: "/projects" },
    { text: "Tasks", icon: <TaskIcon />, path: "/tasks" },
  ];

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* ✅ Top AppBar */}
      <AppBar position="fixed">
        <Toolbar>
          <IconButton
            color="inherit"
            onClick={() => setOpen(!open)}
            edge="start"
            sx={{ marginRight: 3 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Task Management Portal
          </Typography>

          {/* ✅ PROFILE DROPDOWN WRAPPER */}
          <Box sx={{ position: "relative" }}>
            <Box
              onClick={() => setProfileOpen((p) => !p)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
              }}
            >
              <Avatar
                alt="User"
                src={user?.avatar || userIcon}
                sx={{ width: 36, height: 36 }}
              />
              <Box sx={{ textAlign: "left", color: "white" }}>
                <Typography sx={{ fontSize: "0.9rem", fontWeight: 700 }}>
                  {user.name}
                </Typography>
                <Typography sx={{ fontSize: "0.75rem", opacity: 0.85 }}>
                  {user.role}
                </Typography>
              </Box>
              <KeyboardArrowDownIcon sx={{ color: "white" }} />
            </Box>

            {profileOpen && (
              <ClickAwayListener onClickAway={() => setProfileOpen(false)}>
                <Box
                  sx={{
                    position: "absolute",
                    top: "50px",
                    right: -17,
                    width: 184,
                    bgcolor: "background.paper", // ensure white from theme
                    color: "text.primary", // <-- key: text/icons not white
                    borderRadius: 3,
                    boxShadow: 6,
                    p: 1,
                    zIndex: 20000,
                  }}
                >
                  <Box
                    onClick={() => setProfileOpen(false)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      p: 1,
                      borderRadius: 1,
                      cursor: "pointer",
                      "&:hover": { bgcolor: "action.hover" },
                    }}
                  >
                    <PersonIcon sx={{ color: "text.secondary" }} />
                    <Typography color="text.primary">
                      Profile Details
                    </Typography>
                  </Box>

                  {/* <Box
                    onClick={() => setProfileOpen(false)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      p: 1,
                      borderRadius: 1,
                      cursor: "pointer",
                      "&:hover": { bgcolor: "action.hover" },
                    }}
                  >
                    <LockIcon sx={{ color: "text.secondary" }} />
                    <Typography color="text.primary">Password Reset</Typography>
                  </Box> */}

                  <Box
                    onClick={() => {
                      localStorage.clear();
                      window.location.href = "/";
                    }}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      p: 1,
                      borderRadius: 1,
                      cursor: "pointer",
                      "&:hover": { bgcolor: "action.hover" },
                    }}
                  >
                    <LogoutIcon sx={{ color: "text.secondary" }} />
                    <Typography color="text.primary">Log Out</Typography>
                  </Box>
                </Box>
              </ClickAwayListener>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* ✅ Sidebar Drawer */}
      <Drawer variant="permanent" open={open}>
        <Divider />

        <List>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ display: "block" }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={location.pathname === item.path}
                sx={[
                  { minHeight: 48, px: 2.5 },
                  open
                    ? { justifyContent: "initial" }
                    : { justifyContent: "center" },
                ]}
              >
                <ListItemIcon
                  sx={[
                    { minWidth: 0, justifyContent: "center" },
                    open ? { mr: 2 } : { mr: "auto" },
                  ]}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.text}
                  sx={[open ? { opacity: 1 } : { opacity: 0 }]}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider />

        {/* ✅ Logout */}
        <List>
          <ListItem disablePadding sx={{ display: "block" }}>
            <ListItemButton
              onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}
              sx={[
                { minHeight: 48, px: 2.5 },
                open
                  ? { justifyContent: "initial" }
                  : { justifyContent: "center" },
              ]}
            >
              <ListItemIcon
                sx={[
                  { minWidth: 0, justifyContent: "center" },
                  open ? { mr: 2 } : { mr: "auto" },
                ]}
              >
                <LogoutIcon />
              </ListItemIcon>

              <ListItemText
                primary="Logout"
                sx={[open ? { opacity: 1 } : { opacity: 0 }]}
              />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>

      {/* ✅ Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
         // minHeight: "100vh",
         minWidth: 0, 
          backgroundColor: "#f5f7fa",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
