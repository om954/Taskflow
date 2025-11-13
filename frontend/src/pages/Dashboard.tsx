import { Typography, Paper, Box } from "@mui/material";

const Dashboard = () => {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={2}>
        Welcome to TaskFlow 👋
      </Typography>

      <Paper sx={{ p: 3 }}>
        <Typography variant="body1">
          This is your dashboard. Soon you will see all your projects here!
        </Typography>
      </Paper>
    </Box>
  );
};

export default Dashboard;
