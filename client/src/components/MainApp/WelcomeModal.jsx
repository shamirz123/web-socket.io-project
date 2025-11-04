import React from 'react';

const WelcomeModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const features = [
    {
      icon: '🎨',
      title: 'Real-time Collaboration',
      description: 'Draw together with other artists in real-time'
    },
    {
      icon: '🛠️',
      title: 'Advanced Tools',
      description: 'Professional drawing tools with unlimited possibilities'
    },
    {
      icon: '💾',
      title: 'Auto Save',
      description: 'Your work is automatically saved as you create'
    },
    {
      icon: '🚀',
      title: 'Fast & Smooth',
      description: 'Optimized for the best drawing experience'
    }
  ];

  const shortcuts = [
    { keys: ['B'], action: 'Toggle sidebar' },
    { keys: ['C'], action: 'Clear canvas' },
    { keys: ['1', '6'], action: 'Quick tool switch' },
    { keys: ['Ctrl', 'Z'], action: 'Undo' },
    { keys: ['Ctrl', 'Y'], action: 'Redo' },
    { keys: ['Ctrl', 'E'], action: 'Export' }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="relative p-8 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-2xl">🎨</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Welcome to ArtVerse!
                </h1>
                <p className="text-gray-400 mt-1">Your creative journey begins here</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors"
            >
              <span className="text-lg">✕</span>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-8rem)]">
          <div className="p-8 space-y-8">
            {/* Features Grid */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">✨ Amazing Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-4 p-4 bg-gray-700/50 rounded-lg border border-gray-600 hover:border-purple-400 transition-colors"
                  >
                    <div className="text-2xl">{feature.icon}</div>
                    <div>
                      <div className="font-semibold text-white">{feature.title}</div>
                      <div className="text-gray-400 text-sm">{feature.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">⌨️ Keyboard Shortcuts</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {shortcuts.map((shortcut, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-gray-300">{shortcut.action}</div>
                    <div className="flex items-center space-x-1">
                      {shortcut.keys.map((key, keyIndex) => (
                        <React.Fragment key={keyIndex}>
                          <kbd className="px-2 py-1 bg-gray-600 rounded text-xs font-mono text-white">
                            {key}
                          </kbd>
                          {keyIndex < shortcut.keys.length - 1 && (
                            <span className="text-gray-400">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Start Tips */}
            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-6 border border-purple-500/20">
              <h3 className="text-lg font-semibold text-white mb-3">🚀 Quick Start</h3>
              <div className="space-y-2 text-gray-300">
                <p>1. Choose a tool from the left sidebar</p>
                <p>2. Select your colors and brush size</p>
                <p>3. Start drawing on the canvas</p>
                <p>4. Invite friends to collaborate in real-time</p>
                <p>5. Export your masterpiece when done!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-800 border-t border-gray-700">
          <div className="flex items-center justify-between">
            <div className="text-gray-400 text-sm">
              Ready to create something amazing?
            </div>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg text-white font-semibold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
            >
              Start Creating!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;