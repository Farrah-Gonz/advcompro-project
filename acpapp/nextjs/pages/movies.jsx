import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import {
    Box,
    Typography,
    Button,
    IconButton,
    Container,
    Modal,
    Paper,
    TextField,
    Grid,
    Chip,
    Zoom // This import is correct
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// --- Mock Data (Omitted for brevity, same as your file) ---
const mockMovies = [
  {
    id: 1, // Database movie_id = 1
    title: "Airhuman",
    price: 290, // Matches tickets table
    imageUrl: "/airhuman.png",
    alt: "Airhuman Movie Poster",
    year: '2024', 
    genre: 'Post-Apocalyptic | Horror | Thriller', 
    duration: '115 Mins',
    rating: '18+',
    format: '4D',
    synopsis: "Long after the fall of civilization, the last remnants of mankind struggle to survive in a toxic wasteland where the air itself hungers. A scavenger draped in relics of the old world wanders the dead cities, haunted by whispers of lost humanity. But when he discovers a machine that breathes life into corpses, he must choose between salvation and damnation. Airhuman is a chilling descent into madness — a grim portrait of survival in a world that no longer wants to live.",
    starring: 'Elias Thorn, Vera Cross, Nathan Hale', 
    directedBy: 'Seraphine Contradere', 
    showtimes: ['9:00', '11:30', '14:00', '16:30', '19:00', '21:30'],
  },
  {
    id: 2, // Database movie_id = 2
    title: "Mechavolution",
    price: 270, // Matches tickets table
    imageUrl: "/mechavolution.png",
    alt: "Mechavolution Movie Poster",
    year: '2026',
    genre: 'Action | Mecha | Cyberpunk',
    duration: '150 Mins',
    rating: '13+',
    format: '3D',
    synopsis: "In the war-torn megacity of NEO-ARK, humanity's final protectors are the Vanguard Pilots — warriors fused with sentient machines. When an ancient AI known as The Forge King reawakens, one disgraced pilot must reclaim his honor by piloting the forbidden Mecha 'Obsidian Reaper.' As steel clashes with steel and empires crumble, the line between man and machine blur in a battle for evolution itself.",
    starring: 'Takeru Watanabe, Mei Lin, Ryo Ishikawa',
    directedBy: 'Kazuhiro Enden',
    showtimes: ['8:30', '11:00', '12:30', '14:30', '16:00', '20:00'],
  },
  {
    id: 3, // Database movie_id = 3
    title: "Iztenstesdear",
    price: 250, // Matches tickets table
    imageUrl: "/iztenstesdear.png",
    alt: "Iztenstesdear Movie Poster",
    year: '2025',
    genre: 'Sci-Fi | Fantasy | Drama',
    duration: '180 Mins',
    rating: '18+',
    format: '2D',
    synopsis: "In a distant future where planets bleed light and memories drift through the cosmos, a lone traveler awakens on the shore of a dying world. Drawn by visions of a celestial ocean, she must journey across fractured realities to uncover the truth behind her forgotten identity — and the godlike entity known only as Iztenstesdear. With breathtaking visuals and haunting soundscapes, this cosmic odyssey explores the fragile line between existence and eternity.",
    starring: 'Aya Natsume, Ren Sato, Kana Yuuki',
    directedBy: 'Honkai Sparke Rail',
    showtimes: ['6:30', '10:00', '13:30', '17:00', '20:30'],
  },
  {
    id: 4, // Database movie_id = 4
    title: "YIIQUI Drithrasers",
    price: 250, // Matches tickets table
    imageUrl: "/yiiqui-drithrasers.png", 
    alt: "YIIQUI Drithrasers Movie Poster",
    year: '2025',
    genre: 'Drama | Romance | Mystery',
    duration: '105 Mins', 
    rating: '13+',
    format: '3D', 
    synopsis: "After years abroad, Yiiqui, a quiet photographer burdened by memories of loss, returns to her crumbling hometown perched above the sea. Among ancient ruins and fading sunsets, she encounters Drithraser, a reclusive historian obsessed with uncovering the truth behind a forgotten civilization that once thrived there. As their lives intertwine, the line between past and present begins to blur. Through fragments of letters, photographs, and whispered legends, YIIQUI Drithrasers tells a story of rediscovery—of love lost in time, and the beauty that survives even in decay.",
    starring: 'Ana de la Torre, Lucas Montrose, and Helena Ríos',
    directedBy: 'Maren Lavoie',
    showtimes: ['10:00', '12:45', '15:30', '18:15', '21:00'],
  },
  {
    id: 5, // Database movie_id = 5
    title: "Aftermath: CADAP",
    price: 230, // Matches tickets table
    imageUrl: "/aftermath-cadap.png", 
    alt: "Aftermath: CADAP Movie Poster",
    year: '2027',
    genre: 'Sci-Fi | Action | Post-Apocalyptic',
    duration: '135 Mins', 
    rating: '18+',
    format: 'IMAX', 
    synopsis: "Decades after the Collapse, Earth is a battlefield of ruined cities and fractured nations. The surviving factions now worship technology as gods—and the mysterious AI system known as CADAP rules what remains of civilization. When a rogue engineer, Kael Arden, discovers the truth behind CADAP's creation, he becomes humanity's last hope. With a group of outlaws, scholars, and forgotten soldiers, Kael must descend into the burning heart of the megacity New Bastion to confront the system that mankind built—and lost control of. But as the lines between machine and man blur, Kael learns that survival may not mean salvation.",
    starring: 'John David Washington, Florence Pugh, Donnie Yen, and Willem Dafoe',
    directedBy: 'Gareth Edwards',
    showtimes: ['9:30', '12:15', '15:00', '17:45', '20:30', '23:15'],
  },
];

const notifyError = (message) => {
  console.error("API Error:", message);
  alert(`Error: ${message}`);
};

// --- Helper component (Same as your file) ---
const DetailLine = ({ label, value }) => (
    <Typography variant="body2" sx={{ mb: 0.5 }}>
        <Box component="span" sx={{ fontWeight: 'bold' }}>{label}:</Box> {value}
    </Typography>
);

// --- Success Modal Component (This one was correct) ---
const SuccessModal = ({ open, handleClose, handleCheckBookings }) => {
    const handleBrowseMore = () => handleClose();
    const handleCheckBookingsClick = () => {
        handleClose();
        handleCheckBookings();
    };
    return (
        <Modal open={open} onClose={handleClose} closeAfterTransition slotProps={{ backdrop: { style: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(255, 255, 255, 0.5)' } } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', py: 2 }}>
                <Zoom in={open}>
                    <Paper elevation={8} sx={{ p: 4, borderRadius: 6, textAlign: "center", width: "90%", maxWidth: 450, background: 'white' }}>
                        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                            <Image src="/movie-reel.png" alt="Movie Reel" width={150} height={150} style={{ objectFit: 'contain' }} />
                        </Box>
                        <Typography variant="h6" component="h2" sx={{ color: '#333', fontWeight: 'bold', mb: 4 }}>
                            Thank you for booking using Zeed Movies!
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                            <Button variant="contained" onClick={handleBrowseMore} sx={{ backgroundColor: "#1a1a1a", color: 'white', py: 1.5, flexGrow: 1, '&:hover': { backgroundColor: "#333" } }}>
                                Browse More
                            </Button>
                            <Button variant="outlined" onClick={handleCheckBookingsClick} sx={{ borderColor: '#ccc', color: '#333', py: 1.5, flexGrow: 1, '&:hover': { borderColor: '#b25be8', color: '#b25be8' } }}>
                                Check Bookings
                            </Button>
                        </Box>
                    </Paper>
                </Zoom>
            </Box>
        </Modal>
    );
};

// --- Payment Modal Component (FINAL FIX) ---
const PaymentModal = ({ open, handleClose, movie, selectedTime, openSuccessModal, ticketCount }) => {
    const [apiError, setApiError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError(''); 

        // Guard against submission if movie is somehow null
        if (!movie) {
            setApiError("An unexpected error occurred. Please try again.");
            return;
        }

        const formData = new FormData(e.target);
        const cardholderName = formData.get('cardholder_name');
        const cardNumber = formData.get('card_number');

        const bookingPayload = {
            movie_id: movie.id,
            theater_id: 'A1',
            show_time: selectedTime,
            ticket_quantity: ticketCount,
            amount_paid: parseFloat((movie.price * ticketCount).toFixed(2)),
        };

        try {
            const bookingRes = await fetch('http://localhost:8000/api/bookings/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingPayload),
            });

            if (!bookingRes.ok) {
                const errorData = await bookingRes.json();
                throw new Error(errorData.detail || `Booking failed with status: ${bookingRes.status}`);
            }
            const newBooking = await bookingRes.json();

            const paymentPayload = {
                booking_id: newBooking.id,
                amount: newBooking.amount_paid,
                cardholder_name: cardholderName,
                card_number: cardNumber.slice(-4),
            };

            const paymentRes = await fetch('http://localhost:8000/api/payments/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentPayload),
            });

            if (!paymentRes.ok) {
                const errorData = await paymentRes.json();
                throw new Error(errorData.detail || `Payment recording failed with status: ${paymentRes.status}`);
            }

            handleClose();
            openSuccessModal();
        } catch (error) {
            console.error('Booking process failed:', error);
            setApiError(error.message);
        }
    };

    return (
        <Modal open={open} onClose={handleClose} closeAfterTransition slotProps={{ backdrop: { style: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(255, 255, 255, 0.5)' } } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', py: 2 }}>
                <Zoom in={open}>
                    <Paper elevation={8} component="form" onSubmit={handleSubmit} autoComplete="off" sx={{ p: 4, borderRadius: 6, maxWidth: 750, width: "90%", background: 'white' }}>
                        {/* VVV THIS IS THE FIX VVV
                          We render the content with a ternary. This keeps the Paper
                          in the DOM for the animation, but prevents the build error.
                        */}
                        {movie ? (
                            <Grid container spacing={4}>
                                <Grid item xs={12} sm={7}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="h6" sx={{ mb: 1, color: '#444', fontWeight: 'bold' }}>Payment Details</Typography>
                                        <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                                            <Image src="/visa.png" alt="Visa" width={50} height={30} style={{ objectFit: 'contain' }} />
                                            <Image src="/mastercard.png" alt="Mastercard" width={50} height={30} style={{ objectFit: 'contain' }} />
                                        </Box>
                                    </Box>
                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5 }}>NAME ON CARD</Typography>
                                        <TextField fullWidth size="small" placeholder="Name" sx={{ mb: 2 }} required name="cardholder_name" />
                                        <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5 }}>CARD NUMBER</Typography>
                                        <TextField fullWidth size="small" placeholder="XXXX-XXXX-XXXX-XXXX" sx={{ mb: 2 }} required name="card_number" />
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}><Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5 }}>EXPIRY DATE</Typography><TextField fullWidth size="small" placeholder="MM/YY" required /></Grid>
                                            <Grid item xs={6}><Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5 }}>CVV</Typography><TextField fullWidth size="small" placeholder="XXX" required /></Grid>
                                        </Grid>
                                    </Box>
                                    {apiError && (
                                        <Chip label={apiError} color="error" sx={{ mt: 2, width: '100%' }} />
                                    )}
                                    <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                                        <Button type="submit" variant="contained" sx={{ backgroundColor: '#5cb85c', color: 'white', py: 1.5, flexGrow: 1, '&:hover': { backgroundColor: '#4cae4c' } }}>
                                            PAY ฿{(movie.price * ticketCount).toFixed(2)}
                                        </Button>
                                        <Button variant="contained" onClick={handleClose} sx={{ backgroundColor: '#d9534f', color: 'white', py: 1.5, flexGrow: 1, '&:hover': { backgroundColor: '#c9302c' } }}>BACK</Button>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={5} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    <Box sx={{ width: '100%', height: '100%', minHeight: { xs: 200, sm: 400 }, position: 'relative', borderRadius: 2, overflow: 'hidden' }}>
                                        <Image src={movie.imageUrl} alt={movie.alt} layout="fill" objectFit="cover" />
                                    </Box>
                                </Grid>
                            </Grid>
                        ) : null}
                    </Paper>
                </Zoom>
            </Box>
        </Modal>
    );
};

// --- Booking Modal Component (FINAL FIX) ---
const BookingModal = ({ open, handleClose, movie, selectedTime, openPaymentModal }) => {
    const [ticketCount, setTicketCount] = useState(1);
    
    const handleConfirm = () => {
        // Guard against submission if movie is somehow null
        if (movie) {
            handleClose();
            openPaymentModal(movie, selectedTime, ticketCount);
        }
    };

    return (
        <Modal open={open} onClose={handleClose} closeAfterTransition slotProps={{ backdrop: { style: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(255, 255, 255, 0.5)' } } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', py: 2 }}>
                <Zoom in={open}>
                    <Paper elevation={8} sx={{ p: 4, borderRadius: 6, textAlign: "center", width: "90%", maxWidth: 450, background: 'white' }}>
                        {/* VVV THIS IS THE FIX VVV
                          Same fix as in PaymentModal.
                        */}
                        {movie ? (
                            <>
                                <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                                    <Image src="/movie-reel.png" alt="Movie Reel" width={150} height={150} style={{ objectFit: 'contain' }} />
                                </Box>
                                <Typography variant="h5" component="h2" sx={{ color: '#333', fontWeight: 'bold', mb: 1 }}>Confirm Booking?</Typography>
                                <Typography sx={{ color: '#666', mb: 3 }}>{movie.title} at {selectedTime}</Typography>
                                
                                <Box sx={{ my: 2 }}>
                                    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 1 }}>Number of Tickets</Typography>
                                    <TextField
                                        type="number"
                                        value={ticketCount}
                                        onChange={(e) => setTicketCount(Math.max(1, parseInt(e.target.value, 10)))}
                                        InputProps={{ inputProps: { min: 1, max: 10 } }}
                                        size="small"
                                    />
                                </Box>

                                <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                                    <Button variant="contained" onClick={handleConfirm} sx={{ backgroundColor: "#1a1a1a", color: 'white', py: 1.5, flexGrow: 1, '&:hover': { backgroundColor: "#333" } }}>Yes</Button>
                                    <Button variant="outlined" onClick={handleClose} sx={{ borderColor: '#ccc', color: '#333', py: 1.5, flexGrow: 1, '&:hover': { borderColor: '#b25be8', color: '#b25be8' } }}>No</Button>
                                </Box>
                            </>
                        ) : null}
                    </Paper>
                </Zoom>
            </Box>
        </Modal>
    );
};

// --- Movie Item Component (Same as your file) ---
const MovieItem = ({ movie, handleOpenModal, expanded, onToggleExpand }) => {
  return (
    <Box
      id={movie.id}
      sx={{
        background: 'linear-gradient(90deg, #b25be8, #e248a4)',
        borderRadius: 2,
        mb: 3,
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 3,
        transition: 'height 0.3s ease-in-out',
      }}
    >
      <IconButton
        onClick={onToggleExpand}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          color: 'white',
          zIndex: 1,
          padding: 0.5,
          '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
        }}
      >
        {expanded ? <KeyboardArrowUpIcon fontSize="large" /> : <KeyboardArrowDownIcon fontSize="large" />}
      </IconButton>
      <Box sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
        <Image src={movie.imageUrl} alt={movie.alt} width={120} height={180} style={{ borderRadius: 4, objectFit: 'cover', marginRight: 20 }} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>{movie.title}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>{movie.genre.replace(/ \| /g, ', ')} | {movie.duration}</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Box sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', borderRadius: 1, px: 1, py: 0.5, fontSize: '0.8rem' }}>{movie.rating}</Box>
            <Box sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', borderRadius: 1, px: 1, py: 0.5, fontSize: '0.8rem' }}>{movie.format}</Box>
          </Box>
        </Box>
      </Box>
      {expanded && (
        <Box sx={{ pt: 2, pb: 3, px: 2, borderTop: '1px solid rgba(255, 255, 255, 0.1)', mt: { sm: 0, xs: 2 } }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>{movie.title} ({movie.year})</Typography>
            <DetailLine label="Genre" value={movie.genre} />
            <Typography variant="body2" sx={{ fontWeight: 'bold', mt: 1 }}>Synopsis:</Typography>
            <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.6 }}>{movie.synopsis}</Typography>
            <DetailLine label="Starring" value={movie.starring} />
            <DetailLine label="Directed by" value={movie.directedBy} />
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center' }}>
            {movie.showtimes.map((time) => (
              <Button key={time} variant="contained" onClick={() => handleOpenModal(movie, time)} sx={{ bgcolor: 'white', color: '#b25be8', fontWeight: 'bold', fontSize: '1rem', py: 1.5, px: 3, minWidth: 100, borderRadius: 2, '&:hover': { bgcolor: '#e0e0e0' } }}>
                {time}
              </Button>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

// --- Main Movies Page Component (Same as your file) ---
export default function MoviesPage() {
    const router = useRouter();
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [selectedTime, setSelectedTime] = useState('');
    const [ticketCount, setTicketCount] = useState(1);
    const [expandedMovieId, setExpandedMovieId] = useState(null);

    useEffect(() => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            const element = document.getElementById(hash);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    setExpandedMovieId(parseInt(hash, 10));
                }, 100);
            }
        }
    }, [router.asPath]);

    const handleToggleExpand = (movieId) => {
        setExpandedMovieId(currentId => (currentId === movieId ? null : movieId));
    };

    const handleOpenBookingModal = (movie, time) => {
        setSelectedMovie(movie);
        setSelectedTime(time);
        setIsBookingModalOpen(true);
    };
    const handleCloseBookingModal = () => setIsBookingModalOpen(false);

    // Updated to accept ticketCount
    const handleOpenPaymentModal = (movie, time, count) => {
        setSelectedMovie(movie);
        setSelectedTime(time);
        setTicketCount(count);
        setIsPaymentModalOpen(true);
    };
    const handleClosePaymentModal = () => setIsPaymentModalOpen(false);
    const handleOpenSuccessModal = () => setIsSuccessModalOpen(true);
    const handleCloseSuccessModal = () => {
        setIsSuccessModalOpen(false);
        setSelectedMovie(null);
        setSelectedTime('');
        setTicketCount(1);
    };
    
    // Updated to use router for navigation
    const handleCheckBookingsNavigation = () => {
        router.push('/booked');
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 3, mb: 5 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#333', mb: 4, fontWeight: 700, textDecoration: 'underline' }}>
                Screening Today
            </Typography>
            <Box>
                {mockMovies.map((movie) => (
                    <MovieItem 
                        key={movie.id} 
                        movie={movie} 
                        handleOpenModal={handleOpenBookingModal}
                        expanded={movie.id === expandedMovieId}
                        onToggleExpand={() => handleToggleExpand(movie.id)}
                    />
                ))}
            </Box>

            <BookingModal open={isBookingModalOpen} handleClose={handleCloseBookingModal} movie={selectedMovie} selectedTime={selectedTime} openPaymentModal={handleOpenPaymentModal} />
            <PaymentModal open={isPaymentModalOpen} handleClose={handleClosePaymentModal} movie={selectedMovie} selectedTime={selectedTime} openSuccessModal={handleOpenSuccessModal} ticketCount={ticketCount} />
            <SuccessModal open={isSuccessModalOpen} handleClose={handleCloseSuccessModal} handleCheckBookings={handleCheckBookingsNavigation} />
        </Container>
    );
}