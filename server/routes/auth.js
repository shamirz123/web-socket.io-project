const express = require('express');
const {
  register,
  login,
  sendOTP,
  loginWithOTP,
  demoLogin
} = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Authentication routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/send-otp', sendOTP);
router.post('/login-with-otp', loginWithOTP);
router.post('/demo-login', demoLogin);

module.exports = router;