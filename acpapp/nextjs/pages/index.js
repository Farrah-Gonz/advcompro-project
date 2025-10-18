import { useState } from "react";
import { useRouter } from "next/router";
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

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.detail || "An unknown error occurred.");
      }
      
      sessionStorage.setItem('userData', JSON.stringify({
          username: result.username,
          email: result.email,
          is_admin: result.is_admin || false
      }));

      await Swal.fire({
        title: "Success!",
        text: "Logged in successfully!",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

      // Check if admin and redirect accordingly
      if (result.is_admin) {
        router.push("/dashboard");
      } else {
        router.push("/home");
      }

    } catch (err) {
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
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <img
            src="/movie-reel.png"
            alt="Movie Reel"
            style={{ width: "120px", height: "auto" }}
             onError={(e) => { e.currentTarget.src = "https://placehold.co/120x120/d946ef/white?text=Logo"; }}
          />
        </Box>

        <Typography variant="h6" sx={{ mb: 4, color: "#444" }}>
          ZeedMovies Log In
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={2} sx={{ textAlign: "left" }}>
            <TextField
              label="Username"
              name="username"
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
                py: 1,
              }}
              fullWidth
            >
              Sign In
            </Button>
          </Stack>
        </form>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Forgot password?{" "}
            <Link href="/forgor" underline="hover">
              Change password here
            </Link>
          </Typography>
          <Typography variant="body2">
            Don't have an account?{" "}
            <Link href="/register" underline="hover">
              Sign up now!
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}