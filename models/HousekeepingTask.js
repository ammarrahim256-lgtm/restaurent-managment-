import mongoose from 'mongoose';

const housekeepingTaskSchema = new mongoose.Schema({
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  taskType: {
    type: String,
    enum: ['Cleaning', 'Maintenance', 'Inspection', 'Setup'],
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['Pending', 'InProgress', 'Completed', 'OnHold'],
    default: 'Pending'
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 60
  },
  completedAt: Date,
  notes: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

const HousekeepingTask = mongoose.model('HousekeepingTask', housekeepingTaskSchema);
export default HousekeepingTask;