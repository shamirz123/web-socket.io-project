import React, { useState, useEffect } from 'react';

const LoadingSpinner = () => {
  const [percentage, setPercentage] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);

  const tips = [
    "💡 Use Shift + Click for straight lines",
    "🎯 Right-click to pick colors from canvas", 
    "🚀 Press 'C' to quickly clear canvas",
    "🌈 Use number keys 1-6 for quick tool switching",
    "💾 Ctrl+S to save your masterpiece instantly"
  ];

  useEffect(() => {
    // Animate percentage
    const percentageTimer = setInterval(() => {
      setPercentage(prev => {
        if (prev >= 100) {
          clearInterval(percentageTimer);
          return 100;
        }
        return Math.min(prev + Math.random() * 12, 100);
      });
    }, 200);

    // Rotate tips
    const tipTimer = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % tips.length);
    }, 3000);

    return () => {
      clearInterval(percentageTimer);
      clearInterval(tipTimer);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex flex-col items-center justify-center z-50 overflow-hidden">
      
      {/* Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
        
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-pink-500 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-blue-500 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center space-y-8 p-8">
        
        {/* Animated Logo */}
        <div className="relative">
          <div className="relative w-32 h-32">
            {/* Outer Orbit */}
            <div className="absolute inset-0 border-4 border-purple-400 border-t-transparent rounded-full animate-spin-slow"></div>
            {/* Middle Orbit */}
            <div className="absolute inset-4 border-4 border-pink-400 border-r-transparent rounded-full animate-spin-medium" style={{animationDirection: 'reverse'}}></div>
            {/* Inner Orbit */}
            <div className="absolute inset-8 border-4 border-blue-400 border-b-transparent rounded-full animate-spin-fast"></div>
            
            {/* Central Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center transform rotate-12 shadow-2xl">
                <span className="text-3xl text-white">🎨</span>
              </div>
            </div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full animate-bounce"></div>
          <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
        </div>

        {/* Animated Title */}
        <div className="text-center">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-4">
            <span className="inline-block animate-bounce" style={{animationDelay: '0s'}}>A</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.1s'}}>r</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.2s'}}>t</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.3s'}}>V</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.4s'}}>e</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.5s'}}>r</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.6s'}}>s</span>
            <span className="inline-block animate-bounce" style={{animationDelay: '0.7s'}}>e</span>
          </h1>
          <p className="text-xl text-gray-300 font-light animate-pulse">
            Preparing your creative universe...
          </p>
        </div>

        {/* Advanced Progress Bar */}
        <div className="w-96 max-w-full space-y-4">
          <div className="relative h-4 bg-gray-700 rounded-full overflow-hidden shadow-inner">
            <div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${percentage}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-shine"></div>
            </div>
            
            {/* Progress Glow */}
            <div 
              className="absolute top-0 h-full bg-white rounded-full filter blur-sm opacity-50 transition-all duration-500 ease-out"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          
          <div className="flex justify-between text-sm text-gray-400">
            <span>Loading artistic tools...</span>
            <span className="font-mono">{Math.round(percentage)}%</span>
          </div>
        </div>

        {/* Animated Tips Carousel */}
        <div className="w-96 max-w-full h-12 overflow-hidden">
          <div 
            className="transition-transform duration-500 ease-in-out"
            style={{ transform: `translateY(-${currentTip * 3}rem)` }}
          >
            {tips.map((tip, index) => (
              <div
                key={index}
                className="h-12 flex items-center justify-center text-center text-gray-300 text-lg font-medium"
              >
                {tip}
              </div>
            ))}
          </div>
        </div>

        {/* Mini Canvas Animation */}
        <div className="relative w-64 h-32 bg-gray-800 rounded-2xl border-2 border-gray-600 overflow-hidden shadow-2xl">
          {/* Animated Drawing Preview */}
          <div className="absolute inset-4">
            {/* Brush Stroke 1 */}
            <div className="absolute w-16 h-1 bg-purple-400 rounded-full top-4 animate-move-right" style={{animationDelay: '0.5s'}}></div>
            {/* Brush Stroke 2 */}
            <div className="absolute w-12 h-1 bg-pink-400 rounded-full top-8 left-4 animate-move-right" style={{animationDelay: '1s'}}></div>
            {/* Circle */}
            <div className="absolute w-8 h-8 border-2 border-blue-400 rounded-full bottom-4 right-8 animate-ping" style={{animationDelay: '2s'}}></div>
            {/* Rectangle */}
            <div className="absolute w-10 h-6 border-2 border-green-400 rounded top-10 right-4 animate-pulse" style={{animationDelay: '1.5s'}}></div>
          </div>
          
          {/* Grid Overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="grid grid-cols-8 grid-rows-4 w-full h-full">
              {[...Array(32)].map((_, i) => (
                <div key={i} className="border border-gray-600"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Connection Status */}
        <div className="flex items-center space-x-3 text-gray-400">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
            <span>Establishing real-time connection</span>
          </div>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 text-center text-gray-500">
        <div className="flex items-center space-x-2">
          <span>Made with</span>
          <span className="text-red-400 animate-pulse">❤️</span>
          <span>for creative minds</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;