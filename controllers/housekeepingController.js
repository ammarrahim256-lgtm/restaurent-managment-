 import HousekeepingTask from '../models/HousekeepingTask.js';
import Room from '../models/Room.js';

// Get all housekeeping tasks
export const getTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, taskType } = req.query;
    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (taskType) query.taskType = taskType;

    // If user is housekeeping staff, only show their assigned tasks
    if (req.user.role === 'housekeeping') {
      query.assignedTo = req.user._id;
    }

    const tasks = await HousekeepingTask.find(query)
      .populate('room', 'roomNumber type floor')
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name')
      .sort({ priority: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single task
export const getTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id)
      .populate('room', 'roomNumber type floor status')
      .populate('assignedTo', 'name email phone')
      .populate('createdBy', 'name role');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create task
export const createTask = async (req, res) => {
  try {
    const {
      room,
      taskType,
      priority,
      description,
      assignedTo,
      estimatedTime
    } = req.body;

    // Verify room exists
    const roomDoc = await Room.findById(room);
    if (!roomDoc) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const task = await HousekeepingTask.create({
      room,
      taskType,
      priority: priority || 'Medium',
      description,
      assignedTo,
      estimatedTime: estimatedTime || 60,
      createdBy: req.user._id
    });

    const populatedTask = await HousekeepingTask.findById(task._id)
      .populate('room', 'roomNumber type floor')
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name');

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update task
export const updateTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updatedTask = await HousekeepingTask.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('room', 'roomNumber type floor')
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update task status
export const updateTaskStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = status;
    if (notes) task.notes = notes;
    
    if (status === 'Completed') {
      task.completedAt = new Date();
      
      // Update room status based on task type
      const room = await Room.findById(task.room);
      if (task.taskType === 'Cleaning') {
        room.status = 'Available';
        await room.save();
      }
    }

    await task.save();

    const updatedTask = await HousekeepingTask.findById(task._id)
      .populate('room', 'roomNumber type floor')
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete task
export const deleteTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await HousekeepingTask.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get task statistics
export const getTaskStats = async (req, res) => {
  try {
    const stats = await HousekeepingTask.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await HousekeepingTask.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      statusStats: stats,
      priorityStats: priorityStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};