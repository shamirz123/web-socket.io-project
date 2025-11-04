import React from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const BrushSettings = () => {
  const { 
    brushSize, 
    setBrushSize, 
    opacity, 
    setOpacity,
    brushPresets 
  } = useDrawing();

  const brushSizes = [1, 3, 5, 8, 12, 20, 30, 50];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-white">Brush Settings</h3>
      
      {/* Brush Size */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs text-gray-400">Brush Size</label>
          <span className="text-xs text-white">{brushSize}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
        />
        
        {/* Quick Size Presets */}
        <div className="flex flex-wrap gap-1 mt-2">
          {brushSizes.map((size) => (
            <button
              key={size}
              onClick={() => setBrushSize(size)}
              className={`flex-1 min-w-[30px] h-6 rounded text-xs transition-all ${
                brushSize === size
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Opacity */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs text-gray-400">Opacity</label>
          <span className="text-xs text-white">{Math.round(opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.1"
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Brush Preview */}
      <div className="flex items-center justify-center p-4 bg-gray-700 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="text-xs text-gray-400">Preview:</div>
          <div 
            className="rounded-full border border-gray-500"
            style={{
              width: brushSize * 2,
              height: brushSize * 2,
              backgroundColor: `rgba(147, 51, 234, ${opacity})`, // Purple with opacity
            }}
          ></div>
        </div>
      </div>

      {/* Brush Presets */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Brush Presets</label>
        <div className="grid grid-cols-2 gap-2">
          {brushPresets.map((preset, index) => (
            <button
              key={index}
              onClick={() => {
                setBrushSize(preset.size);
                setOpacity(preset.hardness);
              }}
              className="p-2 bg-gray-700 rounded-lg text-left hover:bg-gray-600 transition-colors"
            >
              <div className="text-xs text-white">{preset.name}</div>
              <div className="text-xs text-gray-400">
                Size: {preset.size} • Hard: {preset.hardness}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrushSettings;