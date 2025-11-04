import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import GoogleAuth from './GoogleAuth';
import RegisterForm from './RegisterForm';
import LoginForm from './LoginForm';
import OTPLogin from './OTPLogin';

const AuthPage = ({ children }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('login');

  if (user) {
    return children;
  }

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>
      
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">
            <span className="logo-icon">🎨</span>
            <h1>ArtVerse</h1>
          </div>
          <p className="tagline">Create Together, Inspire Forever</p>
        </div>

        <div className="auth-tabs">
          <button 
            className={`tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => setActiveTab('login')}
          >
            Login
          </button>
          <button 
            className={`tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            Register
          </button>
          <button 
            className={`tab ${activeTab === 'otp' ? 'active' : ''}`}
            onClick={() => setActiveTab('otp')}
          >
            OTP Login
          </button>
        </div>

        <div className="auth-content">
          {activeTab === 'login' && <LoginForm />}
          {activeTab === 'register' && <RegisterForm />}
          {activeTab === 'otp' && <OTPLogin />}
        </div>

        <div className="auth-divider">
          <span>or continue with</span>
        </div>

        <GoogleAuth />

        <div className="auth-features">
          <div className="feature">
            <span>🖌️</span>
            Real-time Drawing
          </div>
          <div className="feature">
            <span>👥</span>
            Collaborate
          </div>
          <div className="feature">
            <span>💾</span>
            Save Work
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;