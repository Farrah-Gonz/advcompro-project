import { useEffect, useState } from "react";
import { Container, Typography, Grid, Paper, Box, Divider, Card, CardContent } from "@mui/material";
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { 
  People as PeopleIcon, 
  Movie as MovieIcon, 
  ConfirmationNumber as TicketIcon,
  AttachMoney as MoneyIcon,
  BookOnline as BookingIcon
} from '@mui/icons-material';

export default function Dashboard() {
  // State for overall summary
  const [summary, setSummary] = useState({
    total_users: 0,
    total_movies: 0,
    total_bookings: 0,
    total_tickets_sold: 0,
    total_revenue: 0,
    movie_inventory: []
  });
  
  // State for movie performance data
  const [moviePerformance, setMoviePerformance] = useState([]);
  
  // State for top movies (state remains, but component is removed)
  const [topMovies, setTopMovies] = useState([]);
  
  // Loading state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch overall summary data
        const summaryRes = await fetch("http://localhost:8000/api/dashboard/summary");
        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          setSummary({
            total_users: summaryData.total_users || 0,
            total_movies: summaryData.total_movies || 0,
            total_bookings: summaryData.total_bookings || 0,
            total_tickets_sold: summaryData.total_tickets_sold || 0,
            total_revenue: summaryData.total_revenue || 0,
            movie_inventory: summaryData.movie_inventory || []
          });
        }

        // 2. Fetch movie performance data
        const performanceRes = await fetch("http://localhost:8000/api/dashboard/movie-performance");
        if (performanceRes.ok) {
          const performanceData = await performanceRes.json();
          setMoviePerformance(performanceData || []);
        }

        // 3. Fetch top movies
        const topMoviesRes = await fetch("http://localhost:8000/api/dashboard/top-movies?limit=5");
        if (topMoviesRes.ok) {
          const topMoviesData = await topMoviesRes.json();
          setTopMovies(topMoviesData || []);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Stat card component for compact display
  const StatCard = ({ icon, label, value, color, prefix = "" }) => (
    <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)` }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight="bold" color={color}>
              {prefix}{value}
            </Typography>
          </Box>
          <Box sx={{ 
            bgcolor: `${color}20`, 
            borderRadius: '50%', 
            p: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Dashboard 🎬
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Real-time overview of your movie booking platform
        </Typography>
      </Box>
      

      {/* --- LAYOUT REVERTED & FIXED --- */}
      <Grid container spacing={2}>
        
        {/* Left Column (Main Content) */}
        <Grid item xs={12} lg={8}>
          <Grid container spacing={2}>
            
            {/* Top-Left: Pie Chart (Legend Fixed) */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, height: 450, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" fontWeight="bold">
                  Top Performers 🏆
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  by Revenue Distribution
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {moviePerformance.length > 0 ? (
                  /* --- LEGEND FIX: Box hugs left, chart margin pushes legend right --- */
                  <Box sx={{ display: 'flex', justifyContent: 'flex-start', flexGrow: 1 }}>
                    <PieChart
                      series={[{
                        data: moviePerformance.map((movie, index) => ({
                          id: index,
                          value: movie.earnings,
                          label: movie.movie_title
                        })),
                        highlightScope: { faded: 'global', highlighted: 'item' },
                        faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                      }]}
                      height={350}
                      /* Let width be responsive */
                      legend={{ 
                        direction: 'column', 
                        position: { vertical: 'middle', horizontal: 'right' }
                      }}
                      margin={{ left: 0, right: 150, top: 0, bottom: 0 }} // Force chart left, leave space for legend
                    />
                  </Box>
                  /* --- END LEGEND FIX --- */
                ) : (
                  <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
                    No performance data available
                  </Typography>
                )}
              </Paper>
            </Grid>

            {/* Bottom-Left: Tickets Sold Bar Chart (Made "Bigger") */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Tickets Sold
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {moviePerformance.length > 0 ? (
                  <BarChart
                    xAxis={[{ 
                      data: moviePerformance.map(d => d.movie_title), 
                      scaleType: 'band'
                    }]}
                    series={[
                      { 
                        data: moviePerformance.map(d => d.tickets_sold), 
                        label: 'Tickets',
                        color: '#388e3c'
                      }
                    ]}
                    /* --- MADE BIGGER (TALLER) --- */
                    height={400}
                    margin={{ left: 50, right: 20, top: 20, bottom: 80 }}
                    /* Chart will be wider by default in this layout */
                  />
                ) : (
                  <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
                    No ticket data available
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>

        {/* Right Column (Sidebar) */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2}>
            
            {/* --- SUMMARY CARDS MOVED HERE --- */}
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Summary
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <StatCard 
                icon={<PeopleIcon sx={{ color: '#1976d2', fontSize: 28 }} />}
                label="Users"
                value={summary.total_users}
                color="#1976d2"
              />
            </Grid>
            <Grid item xs={12}>
              <StatCard 
                icon={<MovieIcon sx={{ color: '#9c27b0', fontSize: 28 }} />}
                label="Movies"
                value={summary.total_movies}
                color="#9c27b0"
              />
            </Grid>
            <Grid item xs={12}>
              <StatCard 
                icon={<BookingIcon sx={{ color: '#f57c00', fontSize: 28 }} />}
                label="Bookings"
                value={summary.total_bookings}
                color="#f57c00"
              />
            </Grid>
            <Grid item xs={12}>
              <StatCard 
                icon={<TicketIcon sx={{ color: '#388e3c', fontSize: 28 }} />}
                label="Tickets Sold"
                value={summary.total_tickets_sold}
                color="#388e3c"
              />
            </Grid>
            <Grid item xs={12} sx={{ mb: 1 }}> {/* Added margin-bottom */}
              <StatCard 
                icon={<MoneyIcon sx={{ color: '#d32f2f', fontSize: 28 }} />}
                label="Total Revenue"
                value={(summary.total_revenue || 0).toFixed(2)}
                color="#d32f2f"
                prefix="฿"
              />
            </Grid>
            {/* --- END OF SUMMARY CARDS --- */}

            {/* Bottom-Right: Movie Inventory */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Inventory Status 📦
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {summary.movie_inventory && summary.movie_inventory.length > 0 ? (
                  <Box>
                    {summary.movie_inventory.map((movie, index) => (
                      <Box 
                        key={index} 
                        sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 1.5,
                          px: 1,
                          borderRadius: 1,
                          borderBottom: index < summary.movie_inventory.length - 1 ? '1px solid #e0e0e0' : 'none',
                          '&:hover': { bgcolor: '#f5f5f5' }
                        }}
                      >
                        <Typography variant="body1">{movie.title}</Typography>
                        <Box sx={{ 
                          px: 1.5, 
                          py: 0.5, 
                          borderRadius: 1,
                          bgcolor: movie.tickets_left < 50 ? '#ffebee' : '#e8f5e9'
                        }}>
                          <Typography 
                            variant="body2" 
                            fontWeight="bold"
                            color={movie.tickets_left < 50 ? 'error' : 'success.main'}
                          >
                            {movie.tickets_left} left
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography color="textSecondary" align="center" sx={{ py: 2 }}>
                    No inventory data available
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
}