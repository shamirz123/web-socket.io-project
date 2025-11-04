import React from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const Toolbar = () => {
  const { 
    currentTool, 
    setCurrentTool, 
    brushColor, 
    setBrushColor,
    brushSize,
    setBrushSize
  } = useDrawing();

  const tools = [
    { id: 'brush', name: 'Brush', icon: '🖌️' },
    { id: 'eraser', name: 'Eraser', icon: '🧹' },
    { id: 'line', name: 'Line', icon: '📏' },
    { id: 'rectangle', name: 'Rectangle', icon: '⬜' },
    { id: 'circle', name: 'Circle', icon: '⭕' },
    { id: 'text', name: 'Text', icon: '🔤' }
  ];

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500',
    '#800080', '#FFC0CB', '#A52A2A', '#808080'
  ];

  return (
    <div className="toolbar">
      <div className="tool-section">
        <h3>Tools</h3>
        <div className="tools-grid">
          {tools.map(tool => (
            <button
              key={tool.id}
              className={`tool-button ${currentTool === tool.id ? 'active' : ''}`}
              onClick={() => setCurrentTool(tool.id)}
              title={tool.name}
            >
              <span className="tool-icon">{tool.icon}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="tool-section">
        <h3>Color</h3>
        <div className="colors-grid">
          {colors.map(color => (
            <button
              key={color}
              className={`color-button ${brushColor === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => setBrushColor(color)}
            />
          ))}
        </div>
        <input
          type="color"
          value={brushColor}
          onChange={(e) => setBrushColor(e.target.value)}
          className="color-picker"
        />
      </div>

      <div className="tool-section">
        <h3>Brush Size</h3>
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="brush-slider"
        />
        <div className="brush-preview">
          <div 
            className="brush-dot"
            style={{ 
              width: brushSize, 
              height: brushSize,
              backgroundColor: currentTool === 'eraser' ? '#fff' : brushColor,
              border: currentTool === 'eraser' ? '1px solid #ccc' : 'none'
            }}
          ></div>
          <span>{brushSize}px</span>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;