import React from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const QuickActions = () => {
  const { 
    undo, 
    redo, 
    clearCanvas, 
    exportCanvas,
    drawingHistory,
    historyIndex
  } = useDrawing();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < drawingHistory.length - 1;

  const quickActions = [
    {
      icon: '⎌',
      label: 'Undo',
      action: undo,
      disabled: !canUndo,
      shortcut: 'Ctrl+Z'
    },
    {
      icon: '↷',
      label: 'Redo',
      action: redo,
      disabled: !canRedo,
      shortcut: 'Ctrl+Y'
    },
    {
      icon: '🗑️',
      label: 'Clear',
      action: clearCanvas,
      shortcut: 'Ctrl+C'
    },
    {
      icon: '💾',
      label: 'Save',
      action: () => exportCanvas('png'),
      shortcut: 'Ctrl+S'
    }
  ];

  return (
    <div className="flex items-center space-x-2">
      {quickActions.map((action, index) => (
        <button
          key={index}
          onClick={action.action}
          disabled={action.disabled}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm transition-all ${
            action.disabled
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-gray-700 text-white hover:bg-gray-600 hover:scale-105'
          }`}
          title={`${action.label} (${action.shortcut})`}
        >
          <span className="text-base">{action.icon}</span>
          <span className="hidden lg:inline">{action.label}</span>
        </button>
      ))}
      
      {/* Divider */}
      <div className="w-px h-6 bg-gray-600"></div>
      
      {/* Export Menu */}
      <div className="relative group">
        <button className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg text-sm text-white hover:from-green-600 hover:to-emerald-600 transition-all">
          <span>📤</span>
          <span className="hidden lg:inline">Export</span>
        </button>
        
        {/* Dropdown Menu */}
        <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
          <div className="p-2 space-y-1">
            <button
              onClick={() => exportCanvas('png')}
              className="w-full flex items-center space-x-2 p-2 rounded hover:bg-gray-700 transition-colors text-sm text-white"
            >
              <span>🖼️</span>
              <span>Export as PNG</span>
            </button>
            <button
              onClick={() => exportCanvas('jpeg')}
              className="w-full flex items-center space-x-2 p-2 rounded hover:bg-gray-700 transition-colors text-sm text-white"
            >
              <span>📷</span>
              <span>Export as JPEG</span>
            </button>
            <button
              onClick={() => exportCanvas('webp')}
              className="w-full flex items-center space-x-2 p-2 rounded hover:bg-gray-700 transition-colors text-sm text-white"
            >
              <span>🌐</span>
              <span>Export as WebP</span>
            </button>
            <button
              onClick={() => exportCanvas('svg')}
              className="w-full flex items-center space-x-2 p-2 rounded hover:bg-gray-700 transition-colors text-sm text-white"
            >
              <span>📐</span>
              <span>Export as SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;