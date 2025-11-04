import React from 'react';

function Sidebar({ username, onlineUsers, onLogout }) {
  return (
    <div className="w-80 bg-white shadow-lg">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">{username[0]?.toUpperCase()}</span>
            </div>
            <div className="ml-3">
              <h2 className="font-semibold text-gray-800">{username}</h2>
              <p className="text-sm text-green-500">● Online</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
            title="Logout"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-500 mb-3">
          ONLINE USERS ({onlineUsers.length})
        </h3>
        <div className="space-y-2">
          {onlineUsers.map((user, index) => (
            <div key={index} className="flex items-center p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{user[0]?.toUpperCase()}</span>
              </div>
              <span className="ml-3 text-sm text-gray-700">{user}</span>
              <div className="ml-auto w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;