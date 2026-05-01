import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import User from '../models/User.js';

// Get all bookings
export const getBookings = async (req, res) => {
  try {
    const { status, guest, room } = req.query;
    let query = {};

    if (status) query.status = status;
    if (guest) query.guest = guest;
    if (room) query.room = room;

    // If user is guest, only show their bookings
    if (req.user.role === 'guest') {
      query.guest = req.user._id;
    }

    const bookings = await Booking.find(query)
      .populate('guest', 'name email phone')
      .populate('room', 'roomNumber type price')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single booking
export const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('guest', 'name email phone address')
      .populate('room', 'roomNumber type price amenities')
      .populate('createdBy', 'name');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user can access this booking
    if (req.user.role === 'guest' && booking.guest._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create booking
export const createBooking = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    const {
      guest,
      room,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      specialRequests,
      services
    } = req.body;

    // Validate dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkIn >= checkOut) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    // Check room availability
    const roomDoc = await Room.findById(room);
    if (!roomDoc) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (roomDoc.status !== 'Available') {
      return res.status(400).json({ message: 'Room is not available' });
    }

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      room,
      status: { $in: ['Confirmed', 'CheckedIn'] },
      $or: [
        {
          checkInDate: { $lte: checkOut },
          checkOutDate: { $gte: checkIn }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({ message: 'Room is not available for the selected dates' });
    }

    // Calculate total amount
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    let totalAmount = roomDoc.price * nights;

    // Add services cost
    if (services && services.length > 0) {
      const servicesTotal = services.reduce((sum, service) => sum + service.price, 0);
      totalAmount += servicesTotal;
    }

    // Create booking instance to trigger pre-save hook for bookingId
    const booking = new Booking({
      guest: guest || req.user._id,
      room,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount,
      specialRequests,
      services: services || [],
      createdBy: req.user._id
    });
    await booking.save();

    // Update room status
    roomDoc.status = 'Occupied';
    await roomDoc.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('guest', 'name email phone')
      .populate('room', 'roomNumber type price')
      .populate('createdBy', 'name');

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error('Booking creation error:', error);
    if (error.errors) {
      for (const key in error.errors) {
        console.error(`Validation error for ${key}:`, error.errors[key].message);
      }
    }
    res.status(500).json({ message: error.message, stack: error.stack, errors: error.errors });
  }
};

// Update booking
export const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('guest', 'name email phone')
      .populate('room', 'roomNumber type price')
      .populate('createdBy', 'name');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Check-in
export const checkIn = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'Confirmed') {
      return res.status(400).json({ message: 'Booking must be confirmed to check in' });
    }

    booking.status = 'CheckedIn';
    await booking.save();

    const room = await Room.findById(booking.room);
    room.status = 'Occupied';
    await room.save();

    res.json({ message: 'Check-in successful', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Check-out
export const checkOut = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'CheckedIn') {
      return res.status(400).json({ message: 'Guest must be checked in to check out' });
    }

    booking.status = 'CheckedOut';
    await booking.save();

    const room = await Room.findById(booking.room);
    room.status = 'Cleaning';
    await room.save();

    res.json({ message: 'Check-out successful', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel booking
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'CheckedIn' || booking.status === 'CheckedOut') {
      return res.status(400).json({ message: 'Cannot cancel booking after check-in' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    // Make room available again
    const room = await Room.findById(booking.room);
    room.status = 'Available';
    await room.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};