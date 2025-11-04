import React from 'react';

function MessageBubble({ message, isOwnMessage }) {
  const getBubbleStyles = () => {
    if (message.type === 'server') {
      return 'bg-gray-200 text-gray-600 text-center';
    }
    
    if (isOwnMessage) {
      return 'bg-green-500 text-white rounded-br-none ml-auto';
    }
    
    return 'bg-white text-gray-800 rounded-bl-none shadow-sm';
  };

  const getTimeStyles = () => {
    if (isOwnMessage) {
      return 'text-green-100';
    }
    return 'text-gray-400';
  };

  return (
    <div className={`flex mb-4 ${
      message.type === 'server' ? 'justify-start' : 
      isOwnMessage ? 'justify-end' : 'justify-start'
    }`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${getBubbleStyles()}`}>
        {message.type !== 'server' && !isOwnMessage && (
          <p className="text-xs font-semibold text-green-600 mb-1">{message.user}</p>
        )}
        <p className="text-sm whitespace-pre-line">{message.text}</p>
        <p className={`text-xs mt-1 ${getTimeStyles()}`}>
          {message.time}
        </p>
      </div>
    </div>
  );
}

export default MessageBubble;