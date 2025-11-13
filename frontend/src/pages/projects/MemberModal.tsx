import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";
import { getAllUsersApi } from "../../api/"; // Create or use existing endpoint

interface MemberModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  onMembersAdded: () => void;
  existingMembers: string[];
  addMembersApi: (projectId: string, memberIds: string[]) => Promise<any>;
}

const MemberModal: React.FC<MemberModalProps> = ({
  open,
  onClose,
  projectId,
  onMembersAdded,
  existingMembers,
  addMembersApi,
}) => {
  const [users, setUsers] = useState<{ _id: string; name: string; email: string }[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadUsers();
    }
  }, [open]);

  const loadUsers = async () => {
    const { data } = await getAllUsersApi(); // Should return list of all users
    setUsers(data);
  };

  const handleAddMembers = async () => {
    setLoading(true);
    await addMembersApi(projectId, selectedMembers);
    setLoading(false);
    onMembersAdded();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Members to Project</DialogTitle>
      <DialogContent>
        <TextField
          label="Select Members"
          select
          fullWidth
          SelectProps={{ multiple: true }}
          value={selectedMembers}
          onChange={(e) => setSelectedMembers(e.target.value as string[])}
          sx={{ mt: 1 }}
        >
          {users
            .filter((u) => !existingMembers.includes(u._id))
            .map((u) => (
              <MenuItem key={u._id} value={u._id}>
                {u.name} ({u.email})
              </MenuItem>
            ))}
        </TextField>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleAddMembers}
          disabled={selectedMembers.length === 0 || loading}
        >
          {loading ? <CircularProgress size={20} /> : "Add Members"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MemberModal;
