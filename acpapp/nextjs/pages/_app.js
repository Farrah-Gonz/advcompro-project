import "@/styles/globals.css";
import React from "react";
import { useRouter } from "next/router";
import { AppCacheProvider } from "@mui/material-nextjs/v13-pagesRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Roboto } from "next/font/google";
import Head from "next/head";
import Image from "next/image";
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Backdrop,
  CircularProgress,
  Button,
  Popover,
  Divider,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";

// --- User Context ---
const UserContext = React.createContext(null);

// --- Theme and Font Setup ---
const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

const theme = createTheme({
  typography: {
    fontFamily: roboto.style.fontFamily,
  },
});

// --- Header Component ---
function Header() {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const { user, setUser } = React.useContext(UserContext);

  const navLinks = [
    { label: "Home", path: "/home" },
    { label: "Movies", path: "/movies" },
    { label: "Booked", path: "/booked" },
  ];

  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleClose();
    sessionStorage.removeItem('userData');
    setUser(null);
    router.push("/");
  };

  const open = Boolean(anchorEl);
  const id = open ? 'profile-popover' : undefined;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 4,
        py: 1.5,
        background: "linear-gradient(90deg, #b25be8, #e248a4)",
        color: "white",
        boxShadow: 1,
        position: 'relative',
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }} onClick={() => router.push("/home")}>
        <Image
          src="/movie-reel.png"
          alt="Movie Reel Logo"
          width={60}
          height={60}
          style={{ objectFit: "contain" }}
          onError={(e) => { e.currentTarget.src = "https://placehold.co/60x60/e248a4/white?text=Logo"; }}
        />
        <Typography variant="h6" component="div" sx={{ fontWeight: 500, display: { xs: "none", sm: "block" } }}>
          Zeed
        </Typography>
      </Box>

      <Box sx={{ display: "flex", gap: 6, position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
        {navLinks.map((link) => (
          <Typography key={link.path} onClick={() => router.push(link.path)} sx={{ cursor: "pointer", fontSize: "1.1rem", opacity: router.pathname === link.path ? 1 : 0.85, borderBottom: router.pathname === link.path ? "2px solid white" : "2px solid transparent", transition: "all 0.2s ease", "&:hover": { opacity: 1 } }}>
            {link.label}
          </Typography>
        ))}
      </Box>

      <IconButton aria-describedby={id} sx={{ color: "white" }} onClick={handleProfileClick}>
        <Avatar sx={{ bgcolor: "transparent", border: "2px solid white", width: 32, height: 32 }}>
          👤
        </Avatar>
      </IconButton>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { borderRadius: '12px', marginTop: '8px', boxShadow: '0px 4px 20px rgba(0,0,0,0.1)', width: '300px' } }}
      >
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 64, height: 64, mb: 1, bgcolor: '#b25be8' }}>
            {user ? user.username.charAt(0).toUpperCase() : '👤'}
          </Avatar>
          <Typography variant="h6" sx={{ color: 'text.primary' }}>{user ? user.username : 'Guest User'}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{user ? user.email : 'guest@example.com'}</Typography>
        </Box>
        <Divider />
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
          <Button variant="outlined" onClick={handleLogout} startIcon={<LogoutIcon />} sx={{ borderRadius: '20px', textTransform: 'none', color: 'text.secondary', borderColor: 'grey.300', '&:hover': { backgroundColor: 'grey.100', borderColor: 'grey.400' } }}>
            Log Out
          </Button>
        </Box>
      </Popover>
    </Box>
  );
}

// --- Custom App Component ---
export default function App({ Component, pageProps, props }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [user, setUser] = React.useState(null);

  const hideHeaderRoutes = ["/", "/register", "/login", "/forgor"];

  // --- MODIFIED ---
  // Effect to sync user state from session storage on app load AND on route change
  React.useEffect(() => {
    try {
        const item = window.sessionStorage.getItem('userData');
        if (item) {
            setUser(JSON.parse(item));
        } else {
            // Ensure user state is cleared if no data is in storage
            setUser(null);
        }
    } catch (error) {
        console.error("Failed to parse user data from session storage", error);
        window.sessionStorage.removeItem('userData');
        setUser(null);
    }
  }, [router.pathname]); // Dependency added: This now runs on every page change.

  React.useEffect(() => {
    const handleStart = () => setLoading(true);
    const handleComplete = () => setLoading(false);
    const handleError = () => setLoading(false);

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleError);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleError);
    };
  }, [router.events]);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Head>
        <title>Zeed</title>
        <meta name="description" content="Movie Booking App" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <AppCacheProvider {...props}>
        <ThemeProvider theme={theme}>
          <Backdrop open={loading} sx={{ color: "#fff", zIndex: (t) => t.zIndex.drawer + 1 }}>
            <CircularProgress color="inherit" />
          </Backdrop>

          {!hideHeaderRoutes.includes(router.pathname) && <Header />}

          <Box sx={{ p: !hideHeaderRoutes.includes(router.pathname) ? 3 : 0 }}>
            <Component {...pageProps} />
          </Box>
        </ThemeProvider>
      </AppCacheProvider>
    </UserContext.Provider>
  );
}

