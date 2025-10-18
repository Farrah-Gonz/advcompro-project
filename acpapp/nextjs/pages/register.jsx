import { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Stack,
  Link,
} from "@mui/material";
import Swal from "sweetalert2";
import { useRouter } from "next/router";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8000/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    
      const data = await res.json(); // Get the response body
      console.log("Response:", data); // Log it to console
    
      if (!res.ok) {
        throw new Error(data.detail || "Registration failed");
      }
    
      Swal.fire({
        title: "Success!",
        text: "User registered successfully!",
        icon: "success",
      });
      setForm({ username: "", email: "", password: "" });

      router.push("/");
    } catch (err) {
      console.error("Full error:", err); // Log the full error
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    }
  };

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #d946ef, #9333ea)",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 6,
          textAlign: "center",
          maxWidth: 500,
          width: "90%",
        }}
      >
        {/* Movie reel image */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <img
            src="/movie-reel.png" // replace with your reel image path
            alt="Movie Reel"
            style={{ width: "120px", height: "auto" }}
          />
        </Box>

        <Typography variant="h6" sx={{ mb: 2, color: "#444" }}>
          ZeedMovies Register
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={2} sx={{ textAlign: "left" }}>
            <TextField
              label="Username"
              name="username" // Important: must match the key in state
              type="text"
              fullWidth
              size="small"
              placeholder="e.g., ZeedMovieFan"
              value={form.username}
              onChange={handleChange}
              required
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              fullWidth
              size="small"
              placeholder="yourname@gmail.com"
              value={form.email}
              onChange={handleChange}
              required
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              fullWidth
              size="small"
              placeholder="password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                backgroundColor: "#1a1a1a",
                "&:hover": { backgroundColor: "#333" },
                mt: 1,
              }}
              fullWidth
            >
              Sign Up
            </Button>
          </Stack>
        </form>

        <Box sx={{ mt: 2 }}>
          <Typography variant="body2">
            Already have an account?{" "}
            <Link href="/" underline="hover">
              Log in now!
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
