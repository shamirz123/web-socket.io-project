import React from 'react';
import Sidebar from '../Layout/Sidebar';
import ChatHeader from '../Layout/ChatHeader';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import { useChat } from '../../hooks/useChat';

function Chat({ username, setUsername }) {
  const { onlineUsers, typingUsers } = useChat();

  const handleLogout = () => {
    setUsername('');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar 
        username={username} 
        onlineUsers={onlineUsers} 
        onLogout={handleLogout} 
      />
      
      <div className="flex-1 flex flex-col">
        <ChatHeader typingUsers={typingUsers} />
        <MessageList username={username} />
        <ChatInput />
      </div>
    </div>
  );
}

export default Chat;