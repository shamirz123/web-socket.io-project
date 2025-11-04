import React from 'react';
import { useSocket } from '../../contexts/SocketContext';

const UsersPanel = () => {
  const { users } = useSocket();

  const getStatusColor = (user) => {
    return 'bg-green-400'; // Online
  };

  const getStatusText = (user) => {
    return 'Online';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">
          Online Artists ({users.length})
        </h3>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-400">Live</span>
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {users.length === 0 ? (
          <div className="text-center py-4">
            <div className="text-gray-400 text-sm">No users online</div>
            <div className="text-gray-500 text-xs">Invite friends to collaborate!</div>
          </div>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              {/* User Avatar */}
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.username}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    user.username[0]?.toUpperCase()
                  )}
                </div>
                <div
                  className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-800 ${getStatusColor(
                    user
                  )}`}
                ></div>
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-white truncate">
                    {user.username}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(user)}`}></div>
                  <span className="text-xs text-gray-400">{getStatusText(user)}</span>
                </div>
              </div>

              {/* User Actions */}
              <div className="flex space-x-1">
                <button
                  className="p-1 text-gray-400 hover:text-purple-400 transition-colors"
                  title="Send message"
                >
                  💬
                </button>
                <button
                  className="p-1 text-gray-400 hover:text-green-400 transition-colors"
                  title="Collaborate"
                >
                  👥
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Collaboration Tools */}
      <div className="space-y-3 pt-2 border-t border-gray-700">
        <div className="text-xs text-gray-400">Collaboration</div>
        <div className="grid grid-cols-2 gap-2">
          <button className="p-2 bg-gray-700 rounded text-xs text-white hover:bg-gray-600 transition-colors flex items-center justify-center space-x-1">
            <span>🔗</span>
            <span>Copy Link</span>
          </button>
          <button className="p-2 bg-gray-700 rounded text-xs text-white hover:bg-gray-600 transition-colors flex items-center justify-center space-x-1">
            <span>📧</span>
            <span>Invite</span>
          </button>
        </div>
      </div>

      {/* Room Info */}
      <div className="p-3 bg-gray-700 rounded-lg">
        <div className="text-xs text-gray-400 space-y-1">
          <div className="flex justify-between">
            <span>Room:</span>
            <span className="text-white">default-room</span>
          </div>
          <div className="flex justify-between">
            <span>Active Users:</span>
            <span className="text-green-400">{users.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Status:</span>
            <span className="text-green-400">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersPanel;