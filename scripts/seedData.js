import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Room from '../models/Room.js';
import connectDB from '../config/database.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = [
      {
        name: 'Admin User',
        email: 'admin@luxurystay.com',
        password: 'admin123',
        role: 'admin',
        phone: '+1234567890'
      },
      {
        name: 'Receptionist',
        email: 'receptionist@luxurystay.com',
        password: 'receptionist123',
        role: 'receptionist',
        phone: '+1234567891'
      },
      {
        name: 'Housekeeping Staff',
        email: 'housekeeping@luxurystay.com',
        password: 'housekeeping123',
        role: 'housekeeping',
        phone: '+1234567892'
      },
      {
        name: 'John Doe',
        email: 'guest@example.com',
        password: 'guest123',
        role: 'guest',
        phone: '+1234567893',
        address: '123 Main St, City, State 12345'
      }
    ];

    const createdUsers = await User.create(users);
    console.log('Created users:', createdUsers.length);

    // Create rooms
    const rooms = [
      {
        roomNumber: '101',
        type: 'Standard',
        price: 150,
        capacity: 2,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'],
        description: 'Comfortable standard room with all basic amenities',
        floor: 1,
        status: 'Available'
      },
      {
        roomNumber: '102',
        type: 'Standard',
        price: 150,
        capacity: 2,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'],
        description: 'Comfortable standard room with all basic amenities',
        floor: 1,
        status: 'Available'
      },
      {
        roomNumber: '201',
        type: 'Deluxe',
        price: 250,
        capacity: 3,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'Room Service'],
        description: 'Spacious deluxe room with balcony and premium amenities',
        floor: 2,
        status: 'Available'
      },
      {
        roomNumber: '202',
        type: 'Deluxe',
        price: 250,
        capacity: 3,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'Room Service'],
        description: 'Spacious deluxe room with balcony and premium amenities',
        floor: 2,
        status: 'Available'
      },
      {
        roomNumber: '301',
        type: 'Suite',
        price: 400,
        capacity: 4,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'Room Service', 'Jacuzzi', 'Kitchen'],
        description: 'Luxurious suite with separate living area and premium facilities',
        floor: 3,
        status: 'Available'
      },
      {
        roomNumber: '401',
        type: 'Presidential',
        price: 800,
        capacity: 6,
        amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'Room Service', 'Jacuzzi', 'Kitchen', 'Butler Service', 'Private Elevator'],
        description: 'Ultimate luxury presidential suite with exclusive amenities',
        floor: 4,
        status: 'Available'
      }
    ];

    const createdRooms = await Room.create(rooms);
    console.log('Created rooms:', createdRooms.length);

    console.log('Seed data created successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@luxurystay.com / admin123');
    console.log('Receptionist: receptionist@luxurystay.com / receptionist123');
    console.log('Housekeeping: housekeeping@luxurystay.com / housekeeping123');
    console.log('Guest: guest@example.com / guest123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();