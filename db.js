const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, 'bookings.json');

// Helper to ensure the DB file exists
async function initDB() {
  try {
    await fs.access(DB_PATH);
  } catch (error) {
    // If the file doesn't exist, create it with an empty array
    await fs.writeFile(DB_PATH, JSON.stringify([], null, 2));
  }
}

// Get all bookings
async function getBookings() {
  await initDB();
  try {
    const data = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading bookings database:', error);
    return [];
  }
}

// Add a new booking
async function addBooking(bookingData) {
  await initDB();
  try {
    const bookings = await getBookings();
    
    // Create new booking record
    const newBooking = {
      id: 'BKG-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      name: bookingData.name || '',
      phone: bookingData.phone || '',
      pickup: bookingData.pickup || '',
      destination: bookingData.destination || '',
      date: bookingData.date || '',
      service: bookingData.service || 'Other / Unsure',
      vehicle: bookingData.vehicle || 'Unsure',
      message: bookingData.message || '',
      status: 'Pending', // Default status
      createdAt: new Date().toISOString()
    };
    
    bookings.unshift(newBooking); // Add to the beginning of list
    await fs.writeFile(DB_PATH, JSON.stringify(bookings, null, 2));
    return newBooking;
  } catch (error) {
    console.error('Error adding booking to database:', error);
    throw error;
  }
}

// Update the status of a booking
async function updateBookingStatus(id, newStatus) {
  await initDB();
  try {
    const bookings = await getBookings();
    const index = bookings.findIndex(b => b.id === id);
    
    if (index === -1) {
      throw new Error(`Booking with ID ${id} not found.`);
    }
    
    bookings[index].status = newStatus;
    await fs.writeFile(DB_PATH, JSON.stringify(bookings, null, 2));
    return bookings[index];
  } catch (error) {
    console.error(`Error updating booking status for ID ${id}:`, error);
    throw error;
  }
}

module.exports = {
  getBookings,
  addBooking,
  updateBookingStatus
};
