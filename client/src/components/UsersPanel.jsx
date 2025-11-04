import React from 'react';
import { useSocket } from '../contexts/SocketContext';

const UsersPanel = () => {
  const { users } = useSocket();

  return (
    <div className="bg-white rounded-xl shadow-lg p-4">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Online Users ({users.length})
      </h2>
      <div className="space-y-3">
        {users.map((user) => (
          <div key={user.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: user.color }}
            ></div>
            <span className="text-gray-700">{user.name}</span>
            <span className="text-xs text-gray-500 bg-green-100 px-2 py-1 rounded-full">
              Online
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsersPanel;