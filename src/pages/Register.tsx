import React, { useState, useRef } from "react";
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
import api from "../api/axios";
import taskImg from "../../src/assets/task.png";

// ✅ Email regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ✅ validation errors
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPassError, setConfirmPassError] = useState("");

  const [loading, setLoading] = useState(false);

  // ✅ Backend error without causing re-render
  const errorRef = useRef<HTMLDivElement>(null);

  const clearBackendError = () => {
    if (errorRef.current) {
      errorRef.current.style.display = "none";
      errorRef.current.style.opacity = "0";
    }
  };

  // ✅ onChange handlers
  const handleName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
    setNameError("");
    clearBackendError();
  };

  const handleEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    setEmailError("");
    clearBackendError();

    if (val && !emailRegex.test(val)) {
      setEmailError("Enter a valid email address");
    }
  };

  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setPasswordError("");
    clearBackendError();
  };

  const handleConfirmPassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value);
    setConfirmPassError("");
    clearBackendError();
  };

  // ✅ Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let valid = true;

    if (!name.trim()) {
      setNameError("Name is required");
      valid = false;
    }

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

    if (!confirmPassword.trim()) {
      setConfirmPassError("Confirm password is required");
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmPassError("Passwords do not match");
      valid = false;
    }

    if (!valid) return;

    try {
      setLoading(true);
      clearBackendError();

      await api.post("/auth/register", { name, email, password });

      navigate("/"); // go to login
    } catch (err: any) {
      if (errorRef.current) {
        errorRef.current.innerText =
          err.response?.data?.error || "Registration failed";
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
      }}
    >
      <Container maxWidth="md">
        <Paper
          elevation={6}
          sx={{
            borderRadius: 3,
            overflow: "hidden",
            display: "flex",
            minHeight: 500,
          }}
        >
          <Grid container>

            {/* ✅ Left Image (hidden on mobile) */}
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

            {/* ✅ Register Form */}
            <Grid item xs={12} md={6} sx={{ display: "flex", alignItems: "center" }}>
              <Box sx={{ width: "100%", px: 4, py: 3 }}>
                <Typography variant="h5" fontWeight={700} textAlign="center">
                  Create Account 🚀
                </Typography>

                <Typography variant="body2" textAlign="center" mb={2}>
                  Get started with task management
                </Typography>

                {/* ✅ Backend error */}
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
                    label="Full Name"
                    margin="normal"
                    value={name}
                    onChange={handleName}
                    onBlur={() => !name.trim() && setNameError("Name is required")}
                    error={!!nameError}
                    helperText={nameError}
                  />

                  <TextField
                    fullWidth
                    label="Email"
                    margin="normal"
                    value={email}
                    onChange={handleEmail}
                    onBlur={() => {
                      if (!email.trim()) setEmailError("Email is required");
                      else if (!emailRegex.test(email))
                        setEmailError("Enter a valid email address");
                    }}
                    error={!!emailError}
                    helperText={emailError}
                  />

                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    margin="normal"
                    value={password}
                    onChange={handlePassword}
                    onBlur={() => !password.trim() && setPasswordError("Password is required")}
                    error={!!passwordError}
                    helperText={passwordError}
                  />

                  <TextField
                    fullWidth
                    label="Confirm Password"
                    type="password"
                    margin="normal"
                    value={confirmPassword}
                    onChange={handleConfirmPassword}
                    onBlur={() => {
                      if (!confirmPassword.trim()) setConfirmPassError("Confirm password is required");
                      else if (password !== confirmPassword)
                        setConfirmPassError("Passwords do not match");
                    }}
                    error={!!confirmPassError}
                    helperText={confirmPassError}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2, py: 1.2 }}
                    disabled={loading}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Register"}
                  </Button>
                </Box>

                <Typography variant="body2" mt={2} textAlign="center">
                  Already have an account?{" "}
                  <Link component="button" onClick={() => navigate("/")}>
                    Login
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

export default Register;
