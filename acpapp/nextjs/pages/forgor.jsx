import { useState } from "react";
import {
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Stack,
  Link,
} from "@mui/material";
import Swal from "sweetalert2";

// NOTE: Assuming you have an image named 'movie-reel.png' accessible from the root path
const movieReelPath = "/movie-reel.png"; 

export default function PasswordChange() {
  const [form, setForm] = useState({ 
    email: "", 
    new_password: "", 
    verify_password: "" 
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.new_password !== form.verify_password) {
      Swal.fire({ 
        title: "Error", 
        text: "New Password and Verify Password do not match.", 
        icon: "error" 
      });
      return;
    }

    try {
      // NOTE: This is a hypothetical endpoint for changing passwords
      const res = await fetch("http://localhost:8000/api/password_change/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only sending email and new_password to the server
        body: JSON.stringify({ email: form.email, new_password: form.new_password }),
      });
      
      const result = await res.json();
      if (!res.ok) throw new Error(result.detail || "Password change failed");

      Swal.fire({
        title: "Success!",
        text: "Password updated successfully. Please log in with your new password.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false
      }).then(() => {
        // Redirect to the login/index page after success
        window.location.href = "/"; 
      });
      
      setForm({ email: "", new_password: "", verify_password: "" }); 
    } catch (err) {
      Swal.fire({ title: "Error", text: err.message, icon: "error" });
    }
  };

  return (
    // Full-page background styling (same gradient as previous components)
    <Box
      sx={{
        background: "linear-gradient(135deg, #d946ef, #9333ea)",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Paper card for the form (same styling as previous components) */}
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
            src={movieReelPath}
            alt="Movie Reel"
            style={{ width: "120px", height: "auto" }}
          />
        </Box>

        <Typography variant="h6" sx={{ mb: 4, color: "#444" }}>
          Create a New Password
        </Typography>

        <form onSubmit={handleSubmit}>
          {/* Using Stack for consistent vertical spacing */}
          <Stack spacing={2} sx={{ textAlign: "left" }}>
            
            {/* Email Field */}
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
            
            {/* New Password Field */}
            <TextField
              label="New Password"
              name="new_password"
              type="password"
              fullWidth
              size="small"
              placeholder="password"
              value={form.new_password}
              onChange={handleChange}
              required
            />

            {/* Verify Password Field */}
            <TextField
              label="Verify Password"
              name="verify_password"
              type="password"
              fullWidth
              size="small"
              placeholder="password"
              value={form.verify_password}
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
              Reset Password {/* Text from image, though "Reset Password" might be better */}
            </Button>
          </Stack>
        </form>
        
        {/* Link back to login/index */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2">
            Remembered your password?{" "}
            <Link href="/" underline="hover">
              Go back to Log In
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}