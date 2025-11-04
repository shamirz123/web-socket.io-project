import React, { useState } from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const ColorPicker = () => {
  const { 
    brushColor, 
    setBrushColor, 
    fillColor, 
    setFillColor,
    colorPalettes 
  } = useDrawing();

  const [customColor, setCustomColor] = useState('#3B82F6');
  const [activeTab, setActiveTab] = useState('brush');

  const recentColors = [
    '#EF4444', '#F59E0B', '#10B981', '#3B82F6', 
    '#8B5CF6', '#EC4899', '#6B7280', '#000000'
  ];

  const addToRecent = (color) => {
    if (!recentColors.includes(color)) {
      recentColors.pop();
      recentColors.unshift(color);
    }
  };

  const handleColorSelect = (color) => {
    if (activeTab === 'brush') {
      setBrushColor(color);
    } else {
      setFillColor(color);
    }
    addToRecent(color);
  };

  return (
    <div className="space-y-4">
      {/* Color Type Tabs */}
      <div className="flex bg-gray-700 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('brush')}
          className={`flex-1 py-1 text-xs rounded-md transition-all ${
            activeTab === 'brush'
              ? 'bg-purple-500 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Brush
        </button>
        <button
          onClick={() => setActiveTab('fill')}
          className={`flex-1 py-1 text-xs rounded-md transition-all ${
            activeTab === 'fill'
              ? 'bg-purple-500 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Fill
        </button>
      </div>

      {/* Current Color Display */}
      <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
        <div className="flex items-center space-x-3">
          <div
            className="w-8 h-8 rounded border border-gray-500"
            style={{ 
              backgroundColor: activeTab === 'brush' ? brushColor : fillColor 
            }}
          ></div>
          <div>
            <div className="text-sm text-white">
              {activeTab === 'brush' ? 'Brush Color' : 'Fill Color'}
            </div>
            <div className="text-xs text-gray-400">
              {activeTab === 'brush' ? brushColor : fillColor}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Color Picker */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Custom Color</label>
        <div className="flex space-x-2">
          <input
            type="color"
            value={activeTab === 'brush' ? brushColor : fillColor}
            onChange={(e) => handleColorSelect(e.target.value)}
            className="w-12 h-8 rounded cursor-pointer"
          />
          <input
            type="text"
            value={activeTab === 'brush' ? brushColor : fillColor}
            onChange={(e) => handleColorSelect(e.target.value)}
            className="flex-1 px-2 py-1 bg-gray-700 text-white text-sm rounded border border-gray-600 focus:border-purple-500 focus:outline-none"
            placeholder="#FFFFFF"
          />
        </div>
      </div>

      {/* Recent Colors */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Recent Colors</label>
        <div className="grid grid-cols-8 gap-1">
          {recentColors.map((color, index) => (
            <button
              key={index}
              onClick={() => handleColorSelect(color)}
              className="w-6 h-6 rounded border border-gray-600 hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Color Palettes */}
      <div className="space-y-3">
        {Object.entries(colorPalettes).map(([name, colors]) => (
          <div key={name} className="space-y-1">
            <label className="text-xs text-gray-400 capitalize">{name}</label>
            <div className="grid grid-cols-10 gap-1">
              {colors.map((color, index) => (
                <button
                  key={index}
                  onClick={() => handleColorSelect(color)}
                  className="w-5 h-5 rounded border border-gray-600 hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Color Harmony Tools */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Color Tools</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              const current = activeTab === 'brush' ? brushColor : fillColor;
              // Simple complement calculation
              const hex = current.replace('#', '');
              const r = (255 - parseInt(hex.substr(0, 2), 16)).toString(16).padStart(2, '0');
              const g = (255 - parseInt(hex.substr(2, 2), 16)).toString(16).padStart(2, '0');
              const b = (255 - parseInt(hex.substr(4, 2), 16)).toString(16).padStart(2, '0');
              handleColorSelect(`#${r}${g}${b}`);
            }}
            className="p-2 bg-gray-700 rounded text-xs text-white hover:bg-gray-600 transition-colors"
          >
            Complement
          </button>
          <button
            onClick={() => {
              const randomColor = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
              handleColorSelect(randomColor);
            }}
            className="p-2 bg-gray-700 rounded text-xs text-white hover:bg-gray-600 transition-colors"
          >
            Random
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;