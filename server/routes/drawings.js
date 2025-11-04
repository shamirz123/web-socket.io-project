const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Drawing = require('../models/Drawing');

const router = express.Router();

// Get all drawings for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    
    const query = {
      $or: [
        { createdBy: req.user._id },
        { collaborators: req.user._id },
        { isPublic: true }
      ]
    };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const drawings = await Drawing.find(query)
      .populate('createdBy', 'username avatar')
      .populate('collaborators', 'username avatar')
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Drawing.countDocuments(query);

    res.json({
      success: true,
      drawings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get Drawings Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch drawings' 
    });
  }
});

// Get single drawing by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const drawing = await Drawing.findOne({
      _id: req.params.id,
      $or: [
        { createdBy: req.user._id },
        { collaborators: req.user._id },
        { isPublic: true }
      ]
    })
    .populate('createdBy', 'username avatar')
    .populate('collaborators', 'username avatar');

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    res.json({
      success: true,
      drawing
    });
  } catch (error) {
    console.error('Get Drawing Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch drawing'
    });
  }
});

// Create new drawing
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, data, isPublic = true, collaborators = [] } = req.body;

    const drawing = new Drawing({
      name: name || `Drawing ${new Date().toLocaleDateString()}`,
      data: data || {},
      createdBy: req.user._id,
      isPublic,
      collaborators
    });

    await drawing.save();
    await drawing.populate('createdBy', 'username avatar');
    await drawing.populate('collaborators', 'username avatar');

    res.status(201).json({
      success: true,
      message: 'Drawing created successfully',
      drawing
    });
  } catch (error) {
    console.error('Create Drawing Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create drawing'
    });
  }
});

// Update drawing
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, data, isPublic, collaborators } = req.body;

    const drawing = await Drawing.findOne({
      _id: req.params.id,
      $or: [
        { createdBy: req.user._id },
        { collaborators: req.user._id }
      ]
    });

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (data !== undefined) updates.data = data;
    if (isPublic !== undefined) updates.isPublic = isPublic;
    if (collaborators !== undefined) updates.collaborators = collaborators;

    const updatedDrawing = await Drawing.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
    .populate('createdBy', 'username avatar')
    .populate('collaborators', 'username avatar');

    res.json({
      success: true,
      message: 'Drawing updated successfully',
      drawing: updatedDrawing
    });
  } catch (error) {
    console.error('Update Drawing Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update drawing'
    });
  }
});

// Delete drawing
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const drawing = await Drawing.findOne({
      _id: req.params.id,
      createdBy: req.user._id // Only owner can delete
    });

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    await Drawing.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Drawing deleted successfully'
    });
  } catch (error) {
    console.error('Delete Drawing Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete drawing'
    });
  }
});

// Add collaborator to drawing
router.post('/:id/collaborators', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.body;
    const User = require('../models/User');

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const drawing = await Drawing.findOne({
      _id: req.params.id,
      createdBy: req.user._id // Only owner can add collaborators
    });

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    // Check if user is already a collaborator
    if (drawing.collaborators.includes(userId)) {
      return res.status(400).json({
        success: false,
        error: 'User is already a collaborator'
      });
    }

    drawing.collaborators.push(userId);
    await drawing.save();
    await drawing.populate('collaborators', 'username avatar');

    res.json({
      success: true,
      message: 'Collaborator added successfully',
      drawing
    });
  } catch (error) {
    console.error('Add Collaborator Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add collaborator'
    });
  }
});

// Remove collaborator from drawing
router.delete('/:id/collaborators/:userId', authenticateToken, async (req, res) => {
  try {
    const drawing = await Drawing.findOne({
      _id: req.params.id,
      createdBy: req.user._id // Only owner can remove collaborators
    });

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    drawing.collaborators = drawing.collaborators.filter(
      collaboratorId => collaboratorId.toString() !== req.params.userId
    );

    await drawing.save();
    await drawing.populate('collaborators', 'username avatar');

    res.json({
      success: true,
      message: 'Collaborator removed successfully',
      drawing
    });
  } catch (error) {
    console.error('Remove Collaborator Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to remove collaborator'
    });
  }
});

// Save drawing data (for real-time updates)
router.post('/:id/save', authenticateToken, async (req, res) => {
  try {
    const { data } = req.body;

    const drawing = await Drawing.findOne({
      _id: req.params.id,
      $or: [
        { createdBy: req.user._id },
        { collaborators: req.user._id }
      ]
    });

    if (!drawing) {
      return res.status(404).json({
        success: false,
        error: 'Drawing not found or access denied'
      });
    }

    drawing.data = data;
    await drawing.save();

    res.json({
      success: true,
      message: 'Drawing saved successfully'
    });
  } catch (error) {
    console.error('Save Drawing Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save drawing'
    });
  }
});

module.exports = router;