import React, { useState } from 'react';

function JoinForm({ setUsername }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setUsername(input.trim());
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">💬</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome to ChatApp</h1>
          <p className="text-gray-600">Enter your name to start chatting</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter your username"
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-500 text-white p-4 rounded-xl font-semibold hover:bg-green-600 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Start Chatting
          </button>
        </form>
      </div>
    </div>
  );
}

export default JoinForm;