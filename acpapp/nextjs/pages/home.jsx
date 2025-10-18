import { Box, Typography, Grid, Card, CardActionArea, CardMedia } from "@mui/material";
import { useRouter } from "next/router";

const mockMovies = [
  {
    id: 1,
    title: "Airhuman",
    imageUrl: "/airhuman.png",
    alt: "Airhuman Movie Poster",
  },
  {
    id: 2,
    title: "Mechavolution",
    imageUrl: "/mechavolution.png",
    alt: "Mechavolution Movie Poster",
  },
  {
    id: 3,
    title: "Iztenstesdear",
    imageUrl: "/iztenstesdear.png",
    alt: "Iztenstesdear Movie Poster",
  },
];

export default function Home() {
  const router = useRouter();

  const handleNavigate = (id) => {
    // ✅ Use a URL hash for in-page linking
    router.push(`/movies#${id}`);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        justifyContent: "flex-start",
        backgroundColor: "#fff",
        // Main container styles
        height: "100vh",
        paddingBottom: 0, 
        overflow: "hidden", 
        margin: 0,
        padding: 0,
        position: "relative",
      }}
    >
      {/* Title */}
      <Typography
        variant="h3"
        sx={{
          fontWeight: "bold",
          textDecoration: "underline",
          textDecorationThickness: "4px",
          mt: 0,
          mb: 4,
        }}
      >
        Movies of The Day
      </Typography>

      {/* Movie Posters */}
      <Grid
        container
        spacing={6}
        justifyContent="center"
        sx={{
          mb: 0,
          pb: 0,
          flexGrow: 1, 
        }}
      >
        {mockMovies.map((movie) => (
          <Grid item key={movie.id}>
            <Card
              onClick={() => handleNavigate(movie.id)}
              sx={{
                width: 250,
                borderRadius: 6,
                overflow: "hidden",
                boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-10px)",
                  boxShadow: "0 16px 35px rgba(0,0,0,0.45)",
                  cursor: "pointer",
                },
              }}
            >
              <CardActionArea>
                <CardMedia
                  component="img"
                  image={movie.imageUrl}
                  alt={movie.alt}
                  sx={{
                    width: "100%",
                    height: 360,
                    objectFit: "cover",
                  }}
                />
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* --- Wide, Centered Rectangle Footer --- */}
      <Box
        sx={{
          // Use absolute positioning for control over placement relative to the viewport
          position: "absolute",
          bottom: 0, // Stick it right to the bottom edge
          left: "50%", // Center horizontally
          transform: "translateX(-50%)", // Final centering adjustment

          // Fixed wide dimensions, ensuring it doesn't exceed the viewport width
          width: "90%", // Use 90% of the parent container
          maxWidth: 1200, // A fixed max width to prevent it from getting too large on huge screens

          py: 3,
          px: 2,
          
          // --- Existing Styles ---
          background: "linear-gradient(90deg, #b25be8, #e248a4)",
          color: "white",
          textAlign: "center",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" }, 
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontWeight: "bold",
            fontSize: "1rem",
            textShadow: "1px 1px 3px rgba(0,0,0,0.3)",
          }}
        >
          Only Screening at:
        </Typography>

        <Box
          sx={{
            mt: { xs: 1, sm: 0 },
            mx: { sm: 2 }, 
            textAlign: { xs: "center", sm: "left" },
          }}
        >
          <Typography variant="body1" sx={{ fontWeight: 400 }}>
            Neon Nonsense Cinema (นีออน นอนเซนส์ ซีนิมา)
          </Typography>
          <Typography variant="body2">
            1000 Imaginary Rd., Phantasai Subdistrict, Bangkok 99999
          </Typography>
        </Box>

        <Typography
          variant="body2"
          sx={{
            mt: { xs: 2, sm: 0 },
            fontWeight: 500,
            fontSize: "1rem",
            textShadow: "1px 1px 3px rgba(0,0,0,0.3)",
          }}
        >
          Phone: +66 0 1234 5678
        </Typography>
      </Box>
    </Box>
  );
}