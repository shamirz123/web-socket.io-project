import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

// Direct configuration - you can move these to a config file later
const CONFIG = {
  GOOGLE_CLIENT_ID: '04404731107-av7h1lm9j98u60egv8s920sb3tmf3qqf.apps.googleusercontent.com',
  API_URL: 'http://localhost:5000'
};

const GoogleAuth = () => {
  const { login } = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [googleLoaded, setGoogleLoaded] = React.useState(false);

  const loadGoogleScript = () => {
    return new Promise((resolve, reject) => {
      if (window.google) {
        setGoogleLoaded(true);
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        setGoogleLoaded(true);
        resolve();
      };
      script.onerror = () => {
        reject(new Error('Failed to load Google script'));
      };
      document.head.appendChild(script);
    });
  };

  const initializeGoogleAuth = async () => {
    try {
      await loadGoogleScript();
      
      if (!window.google) {
        throw new Error('Google library not loaded');
      }

      window.google.accounts.id.initialize({
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
        auto_select: false,
        ux_mode: 'popup'
      });

      // Show Google One Tap
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.log('Google One Tap not displayed, showing button');
          renderGoogleButton();
        }
      });

    } catch (err) {
      console.error('Google Auth Initialization Error:', err);
      setError('Failed to initialize Google authentication');
    }
  };

  const renderGoogleButton = () => {
    const buttonContainer = document.getElementById('googleButton');
    if (window.google && buttonContainer) {
      window.google.accounts.id.renderButton(buttonContainer, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: 280
      });
    }
  };

  const handleGoogleResponse = async (response) => {
    setLoading(true);
    setError('');

    try {
      const result = await fetch(`${CONFIG.API_URL}/api/auth/google/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: response.credential })
      });

      const data = await result.json();

      if (result.ok) {
        login(data.user, data.token);
      } else {
        setError(data.error || 'Google authentication failed');
      }
    } catch (err) {
      console.error('Google Auth Request Error:', err);
      setError('Failed to connect to authentication server');
    } finally {
      setLoading(false);
    }
  };

  const handleTraditionalGoogleLogin = () => {
    const redirectUri = `${window.location.origin}/auth/success`;
    const scope = 'email profile openid';
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${CONFIG.GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

    window.location.href = authUrl;
  };

  React.useEffect(() => {
    initializeGoogleAuth();
  }, []);

  return (
    <div className="space-y-4">
      {/* Google One Tap Button Container */}
      <div className="flex justify-center">
        <div 
          id="googleButton"
          className="w-full flex justify-center min-h-[40px]"
        >
          {!googleLoaded && (
            <div className="text-gray-400 text-sm">Loading Google...</div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-gray-800 text-gray-400">or continue with</span>
        </div>
      </div>

      {/* Traditional Google Login Button */}
      <button
        onClick={handleTraditionalGoogleLogin}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-3 p-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-700">Connecting...</span>
          </div>
        ) : (
          <>
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="text-gray-700 font-medium">
              Sign in with Google
            </span>
          </>
        )}
      </button>

      {/* Enhanced Styled Button */}
      <button
        onClick={handleTraditionalGoogleLogin}
        disabled={loading}
        className="w-full group relative overflow-hidden flex items-center justify-center space-x-3 p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        
        {loading ? (
          <div className="relative z-10 w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <>
            <svg className="w-6 h-6 relative z-10" viewBox="0 0 24 24">
              <path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="white" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="white" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="white" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="text-white font-semibold relative z-10">
              Continue with Google
            </span>
          </>
        )}
      </button>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <div className="flex items-center space-x-2 text-red-400 text-sm">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Debug Info (remove in production) */}
      <div className="p-2 bg-gray-700/50 rounded-lg">
        <div className="text-xs text-gray-400 space-y-1">
          <div>Status: {googleLoaded ? '✅ Google Loaded' : '🔄 Loading...'}</div>
          <div>Client ID: {CONFIG.GOOGLE_CLIENT_ID.substring(0, 20)}...</div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="text-center">
        <p className="text-xs text-gray-500">
          By continuing, you agree to our{' '}
          <button className="text-blue-400 hover:text-blue-300 underline">
            Terms of Service
          </button>{' '}
          and{' '}
          <button className="text-blue-400 hover:text-blue-300 underline">
            Privacy Policy
          </button>
        </p>
      </div>
    </div>
  );
};

export default GoogleAuth;