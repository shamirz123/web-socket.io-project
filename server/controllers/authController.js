const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendOTPEmail } = require('../utils/email');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { userId }, 
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '7d' }
  );
};

// Format user response
const formatUserResponse = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  isVerified: user.isVerified,
  createdAt: user.createdAt
});

// Register user
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        error: 'User already exists with this email or username' 
      });
    }

    // Create new user
    const user = new User({ 
      username: username.trim(), 
      email: email.trim().toLowerCase(), 
      password 
    });

    await user.save();
    await user.updateLastActive();

    const token = generateToken(user._id);

    res.status(201).json({ 
      success: true,
      message: 'User registered successfully',
      token, 
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('Registration Error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        error: 'User already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Server error during registration' 
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    
    if (!user) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email or password' 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email or password' 
      });
    }

    await user.updateLastActive();

    const token = generateToken(user._id);

    res.json({ 
      success: true,
      message: 'Login successful',
      token, 
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error during login' 
    });
  }
};

// Send OTP
const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false,
        error: 'Email is required' 
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const otpRecord = await OTP.createOTP(normalizedEmail);

    // Send email
    await sendOTPEmail(normalizedEmail, otpRecord.otp);

    console.log(`OTP sent to ${normalizedEmail}: ${otpRecord.otp}`);
    
    res.json({ 
      success: true,
      message: 'OTP sent successfully' 
    });

  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to send OTP' 
    });
  }
};

// Login with OTP
const loginWithOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ 
        success: false,
        error: 'Email and OTP are required' 
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const isValidOTP = await OTP.verifyOTP(normalizedEmail, otp);
    
    if (!isValidOTP) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid OTP' 
      });
    }

    let user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      // Create new user if doesn't exist
      const username = normalizedEmail.split('@')[0] + Math.random().toString(36).substr(2, 5);
      user = new User({ 
        username, 
        email: normalizedEmail, 
        password: require('bcryptjs').hashSync(Math.random().toString(36), 12),
        isVerified: true
      });
      await user.save();
    }

    await user.updateLastActive();

    const token = generateToken(user._id);

    res.json({ 
      success: true,
      message: 'OTP verification successful',
      token, 
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('OTP Login Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error during OTP verification' 
    });
  }
};

// Demo login (for development)
const demoLogin = async (req, res) => {
  try {
    // Create or find demo user
    let user = await User.findOne({ email: 'demo@artverse.com' });
    
    if (!user) {
      user = new User({
        username: 'DemoUser',
        email: 'demo@artverse.com',
        password: require('bcryptjs').hashSync('demo123', 12),
        isVerified: true
      });
      await user.save();
    }

    await user.updateLastActive();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Demo login successful',
      token,
      user: formatUserResponse(user)
    });

  } catch (error) {
    console.error('Demo Login Error:', error);
    res.status(500).json({
      success: false,
      error: 'Demo login failed'
    });
  }
};

module.exports = {
  register,
  login,
  sendOTP,
  loginWithOTP,
  demoLogin
};