const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');
const Drawing = require('../models/Drawing');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    // Get user stats
    const drawingsCount = await Drawing.countDocuments({ createdBy: req.user._id });
    const collaborationsCount = await Drawing.countDocuments({ 
      collaborators: req.user._id,
      createdBy: { $ne: req.user._id }
    });

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        lastActive: user.lastActive,
        stats: {
          drawingsCount,
          collaborationsCount,
          totalCreations: drawingsCount + collaborationsCount
        }
      }
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch user profile' 
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { username, avatar } = req.body;
    const updates = {};

    if (username && username !== req.user.username) {
      // Check if username is available
      const existingUser = await User.findOne({ 
        username: username.trim(), 
        _id: { $ne: req.user._id } 
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          success: false,
          error: 'Username already taken' 
        });
      }
      updates.username = username.trim();
    }

    if (avatar !== undefined) {
      updates.avatar = avatar;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ 
        success: false,
        error: 'No valid updates provided' 
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        isVerified: updatedUser.isVerified
      }
    });

  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update profile' 
    });
  }
});

// Search users
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters long'
      });
    }

    const users = await User.find({
      $and: [
        {
          $or: [
            { username: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } }
          ]
        },
        { _id: { $ne: req.user._id } } // Exclude current user
      ]
    })
    .select('username email avatar isVerified createdAt')
    .limit(parseInt(limit));

    res.json({
      success: true,
      users,
      count: users.length
    });
  } catch (error) {
    console.error('Search Users Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search users'
    });
  }
});

// Get user's drawings
router.get('/drawings', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, type = 'all' } = req.query;

    let query = {};

    switch (type) {
      case 'created':
        query = { createdBy: req.user._id };
        break;
      case 'collaborations':
        query = { 
          collaborators: req.user._id,
          createdBy: { $ne: req.user._id }
        };
        break;
      default: // 'all'
        query = {
          $or: [
            { createdBy: req.user._id },
            { collaborators: req.user._id }
          ]
        };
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
    console.error('Get User Drawings Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user drawings'
    });
  }
});

// Get user activity
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get recent drawings created
    const recentDrawings = await Drawing.find({ createdBy: req.user._id })
      .select('name createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit));

    // Get recent collaborations
    const recentCollaborations = await Drawing.find({ 
      collaborators: req.user._id,
      createdBy: { $ne: req.user._id }
    })
    .populate('createdBy', 'username avatar')
    .select('name createdAt updatedAt createdBy')
    .sort({ updatedAt: -1 })
    .limit(parseInt(limit));

    const activity = [
      ...recentDrawings.map(drawing => ({
        type: 'created',
        drawing: drawing.name,
        timestamp: drawing.updatedAt,
        id: drawing._id
      })),
      ...recentCollaborations.map(drawing => ({
        type: 'collaborated',
        drawing: drawing.name,
        timestamp: drawing.updatedAt,
        id: drawing._id,
        with: drawing.createdBy.username
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
     .slice(0, limit);

    res.json({
      success: true,
      activity
    });
  } catch (error) {
    console.error('Get User Activity Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user activity'
    });
  }
});

// Update last active
router.put('/last-active', authenticateToken, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      lastActive: new Date()
    });

    res.json({
      success: true,
      message: 'Last active updated'
    });
  } catch (error) {
    console.error('Update Last Active Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update last active'
    });
  }
});

module.exports = router;