const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true
  },
  otp: { 
    type: String, 
    required: true 
  },
  expiresAt: { 
    type: Date, 
    default: Date.now,
    expires: 600 // 10 minutes
  }
});

// Static method to verify OTP
otpSchema.statics.verifyOTP = async function(email, otp) {
  const otpRecord = await this.findOne({ email, otp });
  if (!otpRecord) return false;
  
  await this.findByIdAndDelete(otpRecord._id);
  return true;
};

// Static method to create OTP
otpSchema.statics.createOTP = async function(email) {
  await this.findOneAndDelete({ email }); // Delete existing OTP
  
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return await this.create({ email, otp });
};

module.exports = mongoose.model('OTP', otpSchema);