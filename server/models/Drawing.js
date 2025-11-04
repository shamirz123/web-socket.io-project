const mongoose = require('mongoose');

const drawingSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  data: { 
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true
  },
  isPublic: { 
    type: Boolean, 
    default: true 
  },
  collaborators: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  thumbnail: {
    type: String,
    default: ''
  },
  tags: [{
    type: String,
    trim: true
  }]
}, { 
  timestamps: true 
});

// Index for better performance
drawingSchema.index({ createdBy: 1, updatedAt: -1 });
drawingSchema.index({ collaborators: 1, updatedAt: -1 });
drawingSchema.index({ isPublic: 1, updatedAt: -1 });
drawingSchema.index({ name: 'text' });

// Virtual for total collaborators count
drawingSchema.virtual('collaboratorsCount').get(function() {
  return this.collaborators.length;
});

// Method to check if user can access drawing
drawingSchema.methods.canAccess = function(userId) {
  return this.createdBy.equals(userId) || 
         this.collaborators.some(collab => collab.equals(userId)) ||
         this.isPublic;
};

// Static method to get user's drawings
drawingSchema.statics.getUserDrawings = function(userId, options = {}) {
  const { page = 1, limit = 20, type = 'all' } = options;
  
  let query = {};
  
  switch (type) {
    case 'created':
      query = { createdBy: userId };
      break;
    case 'collaborations':
      query = { 
        collaborators: userId,
        createdBy: { $ne: userId }
      };
      break;
    default:
      query = {
        $or: [
          { createdBy: userId },
          { collaborators: userId }
        ]
      };
  }

  return this.find(query)
    .populate('createdBy', 'username avatar')
    .populate('collaborators', 'username avatar')
    .sort({ updatedAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
};

module.exports = mongoose.model('Drawing', drawingSchema);