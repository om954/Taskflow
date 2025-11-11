import Button from '@mui/material/Button';
import { useAppDispatch } from "../store/hooks";
import { logout } from "../store/slices/authSlice";

export const LogoutButton = () => {
  const dispatch = useAppDispatch();

  return (
    <Button color="error" variant="contained" onClick={() => dispatch(logout())}>
      Logout
    </Button>
  );
};
