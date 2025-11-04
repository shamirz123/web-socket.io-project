import React, { useEffect, useRef } from 'react';
import { useDrawing } from '../contexts/DrawingContext';
import { useAuth } from '../contexts/AuthContext';
import io from 'socket.io-client';

const socket = io('http://localhost:5000', { autoConnect: false });

const DrawingBoard = ({ drawingId }) => {
  const {
    canvasRef,
    tempCanvasRef,
    currentTool,
    brushColor,
    brushSize,
    opacity,
    blendMode,
    startDrawing,
    draw,
    stopDrawing,
    clearCanvas,
    undo,
    redo,
    addText,
    textPosition,
    textInput,
    fontSize,
    fontFamily,
  } = useDrawing();
  const { user } = useAuth();

  const containerRef = useRef(null);

  // Initialize Socket.io and canvas
  useEffect(() => {
    if (!user || !drawingId) return;

    socket.connect();
    socket.emit('join-drawing', { drawingId, user });

    const canvas = canvasRef.current;
    const tempCanvas = tempCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const tempCtx = tempCanvas.getContext('2d');

    // Set canvas dimensions
    const updateCanvasSize = () => {
      const container = containerRef.current;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      tempCanvas.width = container.clientWidth;
      tempCanvas.height = container.clientHeight;

      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = blendMode;

      tempCtx.strokeStyle = brushColor;
      tempCtx.lineWidth = brushSize;
      tempCtx.lineCap = 'round';
      tempCtx.lineJoin = 'round';
      tempCtx.globalAlpha = opacity;
      tempCtx.globalCompositeOperation = blendMode;
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Socket.io event listeners
    socket.on('drawing-start', (data) => {
      ctx.beginPath();
      ctx.moveTo(data.startX, data.startY);
    });

    socket.on('drawing-move', (data) => {
      ctx.lineTo(data.endX, data.endY);
      ctx.stroke();
    });

    socket.on('drawing-end', () => {
      ctx.closePath();
    });

    socket.on('clear-canvas', () => {
      clearCanvas();
    });

    socket.on('undo-action', () => {
      undo();
    });

    socket.on('redo-action', () => {
      redo();
    });

    socket.on('new-message', (message) => {
      console.log('New message:', message);
      // Handle chat updates
    });

    return () => {
      socket.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [user, drawingId, brushColor, brushSize, opacity, blendMode, clearCanvas, undo, redo]);

  // Mouse event handlers
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return { x, y };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getCoordinates(e);
    startDrawing(x, y);
    socket.emit('drawing-start', { drawingId, startX: x, startY: y, color: brushColor, width: brushSize });
  };

  const handleMouseMove = (e) => {
    const { x, y } = getCoordinates(e);
    draw(x, y);
    socket.emit('drawing-move', { drawingId, startX: x, startY: y, endX: x, endY: y, color: brushColor, width: brushSize });
  };

  const handleMouseUp = () => {
    stopDrawing();
    socket.emit('drawing-end', { drawingId });
  };

  // Text input handling
  useEffect(() => {
    if (textPosition && textInput) {
      addText(textInput, textPosition.x, textPosition.y);
      socket.emit('new-message', { drawingId, message: `Added text: ${textInput}` });
    }
  }, [textPosition, textInput, addText, drawingId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'z') {
        undo();
        socket.emit('undo-action', { drawingId });
      }
      if (e.ctrlKey && e.key === 'y') {
        redo();
        socket.emit('redo-action', { drawingId });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, drawingId]);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0"
        style={{ background: '#1F2937' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <canvas
        ref={tempCanvasRef}
        className="absolute top-0 left-0"
        style={{ pointerEvents: 'none' }}
      />
    </div>
  );
};

export default DrawingBoard;