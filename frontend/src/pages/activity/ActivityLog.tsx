import React, { useEffect, useState } from "react";
import {
  Paper,
  List,
  ListItem,
  ListItemText,
  Typography,
  CircularProgress,
  Box,
} from "@mui/material";
import { getActivityLogsApi } from "../../api/activityApi";

interface Props {
  projectId: string;
}

export default function ActivityLog({ projectId }: Props) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      const { data } = await getActivityLogsApi(projectId);
      setLogs(data);
      setLoading(false);
    };
    if (projectId) loadLogs();
  }, [projectId]);

  return (
    <Paper sx={{ p: 2, mt: 3 }}>
      <Typography variant="h6" fontWeight={700} mb={2}>
        Recent Activity
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress size={24} />
        </Box>
      ) : logs.length === 0 ? (
        <Typography color="text.secondary">No recent activities</Typography>
      ) : (
        <List>
          {logs.map((log) => (
            <ListItem key={log._id} divider>
              <ListItemText
                primary={`${log.user?.name || "Someone"} ${log.action}`}
                secondary={new Date(log.createdAt).toLocaleString()}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}
