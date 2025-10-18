import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Button,
  Modal,
  IconButton,
  Grow, // --- IMPORT GROW FOR THE ZOOM EFFECT ---
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import { useState, useEffect } from "react";
import Image from 'next/image';

const notifyError = (message) => {
  console.error("API Error:", message);
  alert(`Error: ${message}`);
};

// Confirmation Modal Component
const ConfirmDeleteModal = ({ open, handleClose, handleConfirm }) => {
  return (
    <Modal open={open} onClose={handleClose} closeAfterTransition slotProps={{ backdrop: { style: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(255, 255, 255, 0.5)' } } }}>
      {/* --- WRAP THE BOX/PAPER IN THE GROW COMPONENT --- */}
      <Grow in={open}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', py: 2 }}>
          <Paper elevation={8} sx={{ p: 4, borderRadius: 6, textAlign: "center", width: "90%", maxWidth: 450, background: 'white' }}>
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <Image src="/movie-reel.png" alt="Movie Reel" width={150} height={150} style={{ objectFit: 'contain' }} />
            </Box>
            <Typography variant="h5" component="h2" sx={{ color: '#333', fontWeight: 'bold', mb: 1 }}>
              Cancel this booking?
            </Typography>
            <Typography sx={{ color: '#666', mb: 3 }}>
              This action cannot be undone. Your refund will be processed shortly.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button variant="contained" onClick={handleConfirm} sx={{ backgroundColor: "#d9534f", color: 'white', py: 1.5, flexGrow: 1, '&:hover': { backgroundColor: "#c9302c" } }}>
                Yes, Cancel
              </Button>
              <Button variant="outlined" onClick={handleClose} sx={{ borderColor: '#ccc', color: '#333', py: 1.5, flexGrow: 1, '&:hover': { borderColor: '#b25be8', color: '#b25be8' } }}>
                No, Keep It
              </Button>
            </Box>
          </Paper>
        </Box>
      </Grow>
      {/* --- END GROW WRAPPER --- */}
    </Modal>
  );
};

// Success Modal Component
const RefundSuccessModal = ({ open, handleClose }) => {
  return (
    <Modal open={open} onClose={handleClose} closeAfterTransition slotProps={{ backdrop: { style: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(255, 255, 255, 0.5)' } } }}>
      {/* --- WRAP THE BOX/PAPER IN THE GROW COMPONENT --- */}
      <Grow in={open}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', py: 2 }}>
          <Paper elevation={8} sx={{ p: 4, borderRadius: 6, textAlign: "center", width: "90%", maxWidth: 450, background: 'white' }}>
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <Image src="/movie-reel.png" alt="Movie Reel" width={150} height={150} style={{ objectFit: 'contain' }} />
            </Box>
            <Typography variant="h5" component="h2" sx={{ color: '#5cb85c', fontWeight: 'bold', mb: 2 }}>
              Movie Ticket Successfully Cancelled
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
              Your refund will be sent shortly.
            </Typography>
            <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
              Please email <strong>staff@zeedmovies.com</strong> if you are facing any issues.
            </Typography>
            
            <Button variant="contained" onClick={handleClose} sx={{ backgroundColor: "#1a1a1a", color: 'white', py: 1.5, px: 4, '&:hover': { backgroundColor: "#333" } }}>
              OK
            </Button>
          </Paper>
        </Box>
      </Grow>
      {/* --- END GROW WRAPPER --- */}
    </Modal>
  );
};

export default function BookedPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isRefundSuccessOpen, setIsRefundSuccessOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:8000/api/bookings/user/1');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setBookings(data);
    } catch (err) {
      const errorMessage = 'Failed to fetch movie bookings from API';
      console.error('Error fetching bookings:', err);
      setError(errorMessage);
      notifyError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (booking) => {
    setBookingToDelete(booking);
    setIsConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!bookingToDelete) return;

    try {
      const response = await fetch(`http://localhost:8000/api/bookings/${bookingToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete booking: ${response.status}`);
      }

      setIsConfirmDeleteOpen(false);
      setIsRefundSuccessOpen(true);
      
      // Refresh bookings list
      await fetchBookings();
    } catch (err) {
      console.error('Error deleting booking:', err);
      notifyError('Failed to cancel booking. Please try again.');
    }
  };

  const handleCloseConfirmDelete = () => {
    setIsConfirmDeleteOpen(false);
    setBookingToDelete(null);
  };

  const handleCloseRefundSuccess = () => {
    setIsRefundSuccessOpen(false);
    setBookingToDelete(null);
  };

  if (loading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6">Loading bookings...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="error">{error}</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom component="h1" sx={{ fontWeight: 700, color: 'primary.main' }}>
        🎬 Movie Bookings History
      </Typography>

      <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table aria-label="bookings-table">
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Booking ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Movie</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Theater No.</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Tickets</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Amount Paid</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Cancel?</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell component="th" scope="row">
                  <Chip label={booking.id} size="small" variant="outlined" color="primary" />
                </TableCell>
                <TableCell>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {booking.movie}
                  </Typography>
                </TableCell>
                <TableCell>{booking.theater_id}</TableCell>
                <TableCell>
                  <Box sx={{ whiteSpace: 'nowrap' }}>
                    {new Date(booking.booked_at).toLocaleDateString()} - {booking.show_time}
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Chip 
                    label={booking.ticket_quantity} 
                    size="small" 
                    color="secondary" 
                  />
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body1" sx={{ fontWeight: 700, color: 'success.main' }}>
                    ${parseFloat(booking.amount_paid).toFixed(2)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <IconButton 
                    aria-label="cancel-booking"
                    color="error" 
                    size="small"
                    onClick={() => handleDeleteClick(booking)}
                    sx={{ 
                      '&:hover': { 
                        backgroundColor: '#ffebee'
                      } 
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {bookings.length === 0 && !loading && (
        <Typography sx={{ mt: 4, textAlign: 'center', color: 'text.secondary' }} variant="h6">
          No bookings found in your history.
        </Typography>
      )}

      {/* These modal components are back, and will now zoom in! */}
      <ConfirmDeleteModal 
        open={isConfirmDeleteOpen} 
        handleClose={handleCloseConfirmDelete}
        handleConfirm={handleConfirmDelete}
      />

      <RefundSuccessModal 
        open={isRefundSuccessOpen}
        handleClose={handleCloseRefundSuccess}
      />
    </Container>
  );
}