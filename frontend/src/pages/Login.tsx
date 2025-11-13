import React, { useState, useRef } from "react";
import { useAppDispatch } from "../store/hooks";
import { loginSuccess } from "../store/slices/authSlice";
import api from "../api/axios";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Grid,
  Link,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import taskImg from "../../src/assets/task.png";

const Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Backend error without re-render
  const errorRef = useRef<HTMLDivElement>(null);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);

    // Clear backend error (no re-render)
    if (errorRef.current) {
      errorRef.current.style.display = "none";
      errorRef.current.style.opacity = "0";
    }

    // Clear error while typing
    setEmailError("");

    // Live validate while typing (optional UX)
    if (val && !emailRegex.test(val)) {
      setEmailError("Enter a valid email address");
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setPasswordError("");
    if (errorRef.current) {
      errorRef.current.style.display = "none";
      errorRef.current.style.opacity = "0";
    }
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let valid = true;
    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Enter a valid email address");
      valid = false;
    }

    if (!password.trim()) {
      setPasswordError("Password is required");
      valid = false;
    }
    if (!valid) return;

    try {
      setLoading(true);

      const { data } = await api.post("/auth/login", { email, password });
      dispatch(loginSuccess({ token: data.token, user: data.user }));
      navigate("/dashboard");
    } catch (err: any) {
      if (errorRef.current) {
        errorRef.current.innerText =
          err.response?.data?.error || "Invalid email or password";
        errorRef.current.style.display = "block";
        setTimeout(() => (errorRef.current!.style.opacity = "1"), 50);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        background: "linear-gradient(to right, #eef2f3, #dfe9f3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Container maxWidth="md">
        <Paper
          elevation={6}
          sx={{
            borderRadius: 3,
            overflow: "hidden",
            display: "flex",
            minHeight: 480,
          }}
        >
          <Grid container>
            <Grid
              item
              xs={12}
              md={6}
              sx={{
                backgroundColor: "#f8fafc",
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                justifyContent: "center",
                p: 2,
              }}
            >
              <img
                src={taskImg}
                alt="Task Management"
                style={{ width: "90%", maxHeight: 350 }}
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={6}
              sx={{ display: "flex", alignItems: "center" }}
            >
              <Box sx={{ width: "100%", px: 4, py: 3 }}>
                <Typography variant="h5" fontWeight={700} textAlign="center">
                  Welcome Back 👋
                </Typography>
                <Typography variant="body2" textAlign="center" mb={2}>
                  Login to continue managing your tasks
                </Typography>

                {/* ✅ Error box without re-render */}
                <div
                  ref={errorRef}
                  style={{
                    display: "none",
                    opacity: 0,
                    background: "#fdecea",
                    color: "#b71c1c",
                    padding: "10px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    marginBottom: "10px",
                    border: "1px solid #f5c6cb",
                    transition: "opacity 0.2s ease-in-out",
                  }}
                ></div>

                <Box component="form" onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Email"
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={() => {
                      if (!email.trim()) {
                        setEmailError("Email is required");
                      } else if (!emailRegex.test(email)) {
                        setEmailError("Enter a valid email address");
                      }
                    }}
                    error={!!emailError}
                    helperText={emailError}
                  />
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      // Update value
                      setPassword(e.target.value);
                      // Clear required-field error
                      setPasswordError("");

                      // Clear backend invalid login error
                      if (errorRef.current) {
                        errorRef.current.style.display = "none";
                        errorRef.current.style.opacity = "0";
                      }
                    }}
                    onBlur={() => {
                      if (!password.trim())
                        setPasswordError("Password is required");
                    }}
                    error={!!passwordError}
                    helperText={passwordError}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2, py: 1.2 }}
                    disabled={loading}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      "Login"
                    )}
                  </Button>
                </Box>

                <Typography variant="body2" mt={2} textAlign="center">
                  Don't have an account?{" "}
                  <Link
                    component="button"
                    onClick={() => navigate("/register")}
                  >
                    Register
                  </Link>
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
