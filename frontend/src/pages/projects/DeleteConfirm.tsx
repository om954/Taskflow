import { Dialog, DialogTitle, DialogActions, Button, DialogContent } from "@mui/material";

export default function DeleteConfirm({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs" // more compact size (extra small)
      fullWidth={false} // don't stretch to the full width
    >
      <DialogTitle sx={{ fontSize: '1.125rem', textAlign: 'center', fontWeight: 'bold' }}>
        Are you sure you want to delete?
      </DialogTitle>
      <DialogContent sx={{ padding: '4px' }}>
        {/* Optionally, you can add more content inside here */}
      </DialogContent>
      <DialogActions sx={{ padding: '16px' }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            marginRight: 2, // space between buttons
            fontWeight: 'bold',
          }}
        >
          Cancel
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          sx={{
            fontWeight: 'bold',
            padding: '8px 16px', // adjust padding for a bigger button
          }}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
