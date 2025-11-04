import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './useSocket';

const ChatContext = createContext();

export function ChatProvider({ username, children }) {
  const socketRef = useSocket();
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    const socket = socketRef.current;
    
    if (socket && username) {
      socket.emit('user_join', username);

      socket.on('new_message', (message) => {
        setMessages(prev => [...prev, message]);
      });

      socket.on('online_users', (users) => {
        setOnlineUsers(users);
      });

      socket.on('user_typing', (user) => {
        setTypingUsers(prev => {
          if (!prev.includes(user)) return [...prev, user];
          return prev;
        });
      });

      socket.on('user_stop_typing', (user) => {
        setTypingUsers(prev => prev.filter(u => u !== user));
      });

      return () => {
        socket.off('new_message');
        socket.off('online_users');
        socket.off('user_typing');
        socket.off('user_stop_typing');
      };
    }
  }, [socketRef, username]);

  const sendMessage = (text) => {
    if (socketRef.current) {
      socketRef.current.emit('send_message', { text, user: username });
    }
  };

  const emitTypingStart = () => {
    if (socketRef.current) {
      socketRef.current.emit('typing_start', username);
    }
  };

  const emitTypingStop = () => {
    if (socketRef.current) {
      socketRef.current.emit('typing_stop', username);
    }
  };

  const value = {
    messages,
    onlineUsers,
    typingUsers,
    sendMessage,
    emitTypingStart,
    emitTypingStop,
    socket: socketRef.current
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};