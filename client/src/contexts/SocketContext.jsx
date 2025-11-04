import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [currentDrawing, setCurrentDrawing] = useState(null);
  const [drawings, setDrawings] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  
  const { user } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    // Initialize socket connection
    const newSocket = io('http://localhost:5000', {
      auth: {
        token: localStorage.getItem('token')
      }
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('users-update', (usersList) => {
      setUsers(usersList);
    });

    newSocket.on('user-joined', (userData) => {
      console.log('User joined:', userData.username);
    });

    newSocket.on('user-left', (userData) => {
      console.log('User left:', userData.username);
    });

    newSocket.on('drawing-data', (data) => {
      // Handle incoming drawing data from other users
      // This will be processed by the DrawingContext
    });

    newSocket.on('tool-changed', (data) => {
      // Handle tool changes from other users
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const joinDrawing = (drawingId) => {
    if (socket && user) {
      socket.emit('join-drawing', { 
        drawingId, 
        user: {
          id: user.id,
          username: user.username,
          avatar: user.avatar
        }
      });
      setCurrentDrawing(drawingId);
    }
  };

  const leaveDrawing = () => {
    if (socket && currentDrawing) {
      socket.emit('leave-drawing', currentDrawing);
      setCurrentDrawing(null);
    }
  };

  const sendDrawingData = (data) => {
    if (socket && currentDrawing) {
      socket.emit('drawing-data', {
        drawingId: currentDrawing,
        ...data
      });
    }
  };

  const clearCollaborativeCanvas = () => {
    if (socket && currentDrawing) {
      socket.emit('clear-canvas', currentDrawing);
    }
  };

  const value = {
    socket,
    users,
    currentDrawing,
    drawings,
    isConnected,
    joinDrawing,
    leaveDrawing,
    sendDrawingData,
    clearCollaborativeCanvas
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};