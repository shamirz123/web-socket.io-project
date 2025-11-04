import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useDrawing } from '../../contexts/DrawingContext';
import { useSocket } from '../../contexts/SocketContext';

const Canvas = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { 
    currentTool, 
    brushColor, 
    brushSize, 
    addDrawingAction,
    undo,
    redo
  } = useDrawing();
  const { socket, currentDrawing } = useSocket();

  // Function to set canvas size properly
  const setCanvasSize = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    
    if (!container || !canvas) return;

    // Get container dimensions
    const containerRect = container.getBoundingClientRect();
    const width = containerRect.width;
    const height = containerRect.height;

    // Set canvas dimensions (important: set both attributes and CSS)
    canvas.width = width;
    canvas.height = height;

    // Initialize canvas with white background
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // Set drawing styles
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;

    console.log('Canvas size set to:', width, 'x', height);
  }, [brushColor, brushSize]);

  // Initialize canvas size on mount and window resize
  useEffect(() => {
    setCanvasSize();

    const handleResize = () => {
      setCanvasSize();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setCanvasSize]);

  // Update drawing styles when they change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
  }, [brushColor, brushSize]);

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let x, y;
    
    if (e.type.includes('touch')) {
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }
    
    return { x, y };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    const { x, y } = getCanvasCoordinates(e);

    setIsDrawing(true);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (socket && currentDrawing) {
      socket.emit('drawing-data', {
        drawingId: currentDrawing,
        type: 'start',
        x, y,
        tool: currentTool,
        color: brushColor,
        size: brushSize
      });
    }
  };

  const draw = (e) => {
    e.preventDefault();
    if (!isDrawing) return;

    const { x, y } = getCanvasCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    switch (currentTool) {
      case 'brush':
        ctx.lineTo(x, y);
        ctx.stroke();
        break;
      case 'eraser':
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.restore();
        break;
      default:
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    if (socket && currentDrawing) {
      socket.emit('drawing-data', {
        drawingId: currentDrawing,
        type: 'draw',
        x, y,
        tool: currentTool,
        color: brushColor,
        size: brushSize
      });
    }
  };

  const stopDrawing = (e) => {
    e.preventDefault();
    if (!isDrawing) return;

    setIsDrawing(false);
    
    if (socket && currentDrawing) {
      socket.emit('drawing-data', {
        drawingId: currentDrawing,
        type: 'end'
      });
    }

    // Save action for undo/redo
    const canvas = canvasRef.current;
    const imageData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    addDrawingAction(imageData);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (socket && currentDrawing) {
      socket.emit('clear-canvas', { drawingId: currentDrawing });
    }
  };

  // Socket listeners for real-time collaboration
  useEffect(() => {
    if (!socket) return;

    const handleDrawingData = (data) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      ctx.strokeStyle = data.color;
      ctx.lineWidth = data.size;

      switch (data.type) {
        case 'start':
          ctx.beginPath();
          ctx.moveTo(data.x, data.y);
          break;
        case 'draw':
          ctx.lineTo(data.x, data.y);
          ctx.stroke();
          break;
        case 'end':
          ctx.closePath();
          break;
      }
    };

    const handleClearCanvas = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    socket.on('drawing-data', handleDrawingData);
    socket.on('clear-canvas', handleClearCanvas);

    return () => {
      socket.off('drawing-data', handleDrawingData);
      socket.off('clear-canvas', handleClearCanvas);
    };
  }, [socket]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 w-full h-full relative bg-gray-800 "
    >
      {/* Canvas Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex space-x-2 bg-white/80 backdrop-blur-sm rounded-lg p-2 shadow-lg">
        <button 
          onClick={undo} 
          className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          title="Undo"
        >
          ⎌
        </button>
        <button 
          onClick={redo} 
          className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          title="Redo"
        >
          ↷
        </button>
        <button 
          onClick={clearCanvas} 
          className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          title="Clear Canvas"
        >
          🗑️
        </button>
      </div>

      {/* Canvas Size Indicator */}
      <div className="absolute bottom-4 left-4 z-10 bg-black/70 text-white px-3 py-1 rounded-lg text-sm">
        <span id="canvas-size">
          {canvasRef.current ? `${canvasRef.current.width} × ${canvasRef.current.height}` : 'Loading...'}
        </span>
      </div>
      
      {/* Main Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full h-full block cursor-crosshair border border-gray-300"
        style={{
          touchAction: 'none' // Prevent scrolling on touch devices
        }}
      />
    </div>
  );
};

export default Canvas;