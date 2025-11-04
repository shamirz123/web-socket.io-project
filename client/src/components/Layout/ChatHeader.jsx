import React from 'react';

function ChatHeader({ typingUsers }) {
  return (
    <div className="bg-white shadow-sm border-b border-gray-200 p-4">
      <div className="flex items-center">
        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
          <span className="text-white font-bold">💬</span>
        </div>
        <div className="ml-3">
          <h2 className="font-semibold text-gray-800">Support Team</h2>
          <p className="text-sm text-gray-500">
            {typingUsers.length > 0 
              ? `${typingUsers.join(', ')} ${typingUsers.length === 1 ? 'is' : 'are'} typing...`
              : 'Always here to help'
            }
          </p>
        </div>
      </div>
    </div>
  );
}

export default ChatHeader;