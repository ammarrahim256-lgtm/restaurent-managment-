import Feedback from '../models/Feedback.js';

// Get all feedback
export const getFeedback = async (req, res) => {
  try {
    const { category, isPublic } = req.query;
    let query = {};

    if (category) query.category = category;
    if (isPublic !== undefined) query.isPublic = isPublic === 'true';

    // If user is guest, only show their feedback
    if (req.user.role === 'guest') {
      query.guest = req.user._id;
    }

    const feedback = await Feedback.find(query)
      .populate('guest', 'name')
      .populate('booking', 'bookingId')
      .populate('response.respondedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single feedback
export const getSingleFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('guest', 'name email')
      .populate('booking', 'bookingId checkInDate checkOutDate')
      .populate('response.respondedBy', 'name role');

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create feedback
export const createFeedback = async (req, res) => {
  try {
    const {
      booking,
      rating,
      title,
      comment,
      category,
      isPublic
    } = req.body;

    const feedback = await Feedback.create({
      guest: req.user._id,
      booking,
      rating,
      title,
      comment,
      category: category || 'Overall',
      isPublic: isPublic !== undefined ? isPublic : true
    });

    const populatedFeedback = await Feedback.findById(feedback._id)
      .populate('guest', 'name')
      .populate('booking', 'bookingId');

    res.status(201).json(populatedFeedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update feedback
export const updateFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if user owns this feedback or is admin/staff
    if (req.user.role === 'guest' && feedback.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('guest', 'name')
      .populate('booking', 'bookingId')
      .populate('response.respondedBy', 'name');

    res.json(updatedFeedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Respond to feedback
export const respondToFeedback = async (req, res) => {
  try {
    const { message } = req.body;
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    feedback.response = {
      message,
      respondedBy: req.user._id,
      respondedAt: new Date()
    };

    await feedback.save();

    const updatedFeedback = await Feedback.findById(feedback._id)
      .populate('guest', 'name')
      .populate('booking', 'bookingId')
      .populate('response.respondedBy', 'name role');

    res.json(updatedFeedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete feedback
export const deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if user owns this feedback or is admin
    if (req.user.role === 'guest' && feedback.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get public feedback for website
export const getPublicFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ 
      isPublic: true,
      rating: { $gte: 4 } // Only show good ratings publicly
    })
      .populate('guest', 'name')
      .select('rating title comment category createdAt guest')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};