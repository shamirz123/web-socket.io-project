import React from 'react';

const Toolbar = () => {
  const tools = [
    { name: 'Pen', icon: '✏️', active: true },
    { name: 'Eraser', icon: '🧹' },
    { name: 'Shape', icon: '⬜' },
    { name: 'Text', icon: '🔤' },
  ];

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-4">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Tools</h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">Tools</h3>
          <div className="grid grid-cols-2 gap-2">
            {tools.map((tool) => (
              <button
                key={tool.name}
                className={`p-3 rounded-lg border-2 transition-all ${
                  tool.active 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-lg">{tool.icon}</div>
                <div className="text-xs text-gray-600 mt-1">{tool.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">Colors</h3>
          <div className="grid grid-cols-4 gap-2">
            {colors.map((color) => (
              <button
                key={color}
                style={{ backgroundColor: color }}
                className="w-8 h-8 rounded-full border-2 border-gray-300 hover:scale-110 transition-transform"
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">Brush Size</h3>
          <input
            type="range"
            min="1"
            max="10"
            defaultValue="3"
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Thin</span>
            <span>Thick</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;