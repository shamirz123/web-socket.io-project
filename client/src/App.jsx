import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import AuthPage from './components/Auth/AuthPage';
import './App.css';
import LoadingSpinner from './components/UI/LoadingSpinner';
import { DrawingProvider } from './contexts/DrawingContext';
import MainApp from './components/MainApp/MainApp';

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setLoading(false), 2000);
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <AuthProvider>
      <SocketProvider>
        <DrawingProvider>
          <div className="App">
            <AuthPage>
              <MainApp />
            </AuthPage>
          </div>
        </DrawingProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;