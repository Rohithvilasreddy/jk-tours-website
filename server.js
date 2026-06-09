const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from current directory
app.use(express.static(path.join(__dirname)));

// API Endpoints

// 1. Get all bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await db.getBookings();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve bookings.' });
  }
});

// 2. Create a new booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { name, phone, pickup, destination, date, service, vehicle, message } = req.body;
    
    // Validation
    if (!name || !phone || !pickup || !destination || !date) {
      return res.status(400).json({ error: 'Required fields are missing.' });
    }
    
    const newBooking = await db.addBooking({
      name,
      phone,
      pickup,
      destination,
      date,
      service,
      vehicle,
      message
    });
    
    // Emit real-time socket event to all connected admin clients
    io.emit('newBooking', newBooking);
    
    res.status(201).json(newBooking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create booking.' });
  }
});

// 3. Update booking status
app.patch('/api/bookings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    
    const updatedBooking = await db.updateBookingStatus(id, status);
    
    // Emit status change to all connected clients
    io.emit('bookingStatusUpdated', updatedBooking);
    
    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking status.' });
  }
});

// Serve Admin Dashboard route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Socket.io Connection
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`JK Tours & Travels Server is running on http://localhost:${PORT}`);
  console.log(`Admin dashboard available at http://localhost:${PORT}/admin`);
});
