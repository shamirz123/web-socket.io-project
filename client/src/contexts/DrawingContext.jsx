import React, { createContext, useState, useContext, useRef, useCallback } from 'react';

const DrawingContext = createContext();

export const useDrawing = () => {
  const context = useContext(DrawingContext);
  if (!context) {
    throw new Error('useDrawing must be used within DrawingProvider');
  }
  return context;
};

export const DrawingProvider = ({ children }) => {
  // Drawing State
  const [currentTool, setCurrentTool] = useState('brush');
  const [brushColor, setBrushColor] = useState('#3B82F6');
  const [brushSize, setBrushSize] = useState(3);
  const [fillColor, setFillColor] = useState('#EF4444');
  const [opacity, setOpacity] = useState(1);
  const [blendMode, setBlendMode] = useState('source-over');
  
  // Canvas State
  const [canvasBackground, setCanvasBackground] = useState('#1F2937');
  const [gridVisible, setGridVisible] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [gridSize, setGridSize] = useState(20);
  
  // History Management
  const [drawingHistory, setDrawingHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const maxHistorySize = 50;
  
  // Selection State
  const [selection, setSelection] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  
  // Text State
  const [textInput, setTextInput] = useState('');
  const [textPosition, setTextPosition] = useState(null);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState(16);
  
  // Shape State
  const [currentShape, setCurrentShape] = useState(null);
  const [isDrawingShape, setIsDrawingShape] = useState(false);
  const [shapeStart, setShapeStart] = useState(null);
  
  // Layer Management
  const [layers, setLayers] = useState([
    { id: 'layer-1', name: 'Layer 1', visible: true, opacity: 1, blendMode: 'source-over' }
  ]);
  const [activeLayer, setActiveLayer] = useState('layer-1');
  
  // References
  const canvasRef = useRef(null);
  const tempCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);

  // Tools Configuration
  const tools = {
    brush: { name: 'Brush', icon: '🖌️', cursor: 'crosshair' },
    eraser: { name: 'Eraser', icon: '🧹', cursor: 'crosshair' },
    line: { name: 'Line', icon: '📏', cursor: 'crosshair' },
    rectangle: { name: 'Rectangle', icon: '⬜', cursor: 'crosshair' },
    circle: { name: 'Circle', icon: '⭕', cursor: 'crosshair' },
    ellipse: { name: 'Ellipse', icon: '🔘', cursor: 'crosshair' },
    polygon: { name: 'Polygon', icon: '🔺', cursor: 'crosshair' },
    text: { name: 'Text', icon: '🔤', cursor: 'text' },
    select: { name: 'Select', icon: '👉', cursor: 'pointer' },
    fill: { name: 'Fill', icon: '🪣', cursor: 'crosshair' },
    eyedropper: { name: 'Eyedropper', icon: '👁️', cursor: 'crosshair' }
  };

  // Color Palettes
  const colorPalettes = {
    default: [
      '#000000', '#FFFFFF', '#EF4444', '#F59E0B', '#10B981', 
      '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280', '#F97316'
    ],
    pastel: [
      '#FECACA', '#FDE68A', '#A7F3D0', '#BFDBFE', '#C7D2FE',
      '#DDD6FE', '#FBCFE8', '#FDE68A', '#D1FAE5', '#E0E7FF'
    ],
    neon: [
      '#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9A8B', '#8A2BE2',
      '#00FF00', '#FF1493', '#00FFFF', '#FFD700', '#FF00FF'
    ]
  };

  // Brush Presets
  const brushPresets = [
    { name: 'Soft Round', size: 3, hardness: 0.8, spacing: 0.25 },
    { name: 'Hard Round', size: 5, hardness: 1, spacing: 0.1 },
    { name: 'Airbrush', size: 15, hardness: 0.3, spacing: 0.05 },
    { name: 'Calligraphy', size: 8, hardness: 0.9, spacing: 0.15 },
    { name: 'Spray', size: 20, hardness: 0.2, spacing: 0.3 }
  ];

  // History Management Functions
  const addDrawingAction = useCallback((action) => {
    const newHistory = drawingHistory.slice(0, historyIndex + 1);
    newHistory.push(action);
    
    if (newHistory.length > maxHistorySize) {
      newHistory.shift();
    }
    
    setDrawingHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [drawingHistory, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      // Restore canvas state from history
      restoreCanvasState(drawingHistory[historyIndex - 1]);
    }
  }, [historyIndex, drawingHistory]);

  const redo = useCallback(() => {
    if (historyIndex < drawingHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
      restoreCanvasState(drawingHistory[historyIndex + 1]);
    }
  }, [historyIndex, drawingHistory]);

  const restoreCanvasState = useCallback((state) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(state, 0, 0);
  }, []);

  // Drawing Functions
  const startDrawing = useCallback((x, y) => {
    isDrawingRef.current = true;
    lastPointRef.current = { x, y };

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = blendMode;

    switch (currentTool) {
      case 'brush':
      case 'eraser':
        ctx.beginPath();
        ctx.moveTo(x, y);
        break;
      
      case 'line':
      case 'rectangle':
      case 'circle':
      case 'ellipse':
        setShapeStart({ x, y });
        setIsDrawingShape(true);
        break;
      
      case 'text':
        setTextPosition({ x, y });
        break;
      
      default:
        break;
    }
  }, [currentTool, brushColor, brushSize, opacity, blendMode]);

  const draw = useCallback((x, y) => {
    if (!isDrawingRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const lastPoint = lastPointRef.current;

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
      
      case 'line':
        // Draw temporary line on temp canvas
        drawTemporaryShape('line', shapeStart, { x, y });
        break;
      
      case 'rectangle':
        drawTemporaryShape('rectangle', shapeStart, { x, y });
        break;
      
      case 'circle':
        drawTemporaryShape('circle', shapeStart, { x, y });
        break;
      
      case 'ellipse':
        drawTemporaryShape('ellipse', shapeStart, { x, y });
        break;
      
      default:
        break;
    }

    lastPointRef.current = { x, y };
  }, [currentTool, shapeStart]);

  const stopDrawing = useCallback(() => {
    if (!isDrawingRef.current) return;
    
    isDrawingRef.current = false;
    
    if (isDrawingShape) {
      // Finalize shape drawing
      finalizeShape();
      setIsDrawingShape(false);
    } else {
      // Save brush/eraser action to history
      const canvas = canvasRef.current;
      const imageData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      addDrawingAction(imageData);
    }
  }, [isDrawingShape, addDrawingAction]);

  const drawTemporaryShape = useCallback((shapeType, start, end) => {
    const tempCanvas = tempCanvasRef.current;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Clear temp canvas
    tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    tempCtx.strokeStyle = brushColor;
    tempCtx.lineWidth = brushSize;
    tempCtx.globalAlpha = opacity;
    
    const width = end.x - start.x;
    const height = end.y - start.y;
    
    switch (shapeType) {
      case 'line':
        tempCtx.beginPath();
        tempCtx.moveTo(start.x, start.y);
        tempCtx.lineTo(end.x, end.y);
        tempCtx.stroke();
        break;
      
      case 'rectangle':
        tempCtx.strokeRect(start.x, start.y, width, height);
        if (fillColor) {
          tempCtx.fillStyle = fillColor;
          tempCtx.fillRect(start.x, start.y, width, height);
        }
        break;
      
      case 'circle':
        const radius = Math.sqrt(width * width + height * height);
        tempCtx.beginPath();
        tempCtx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
        tempCtx.stroke();
        if (fillColor) {
          tempCtx.fillStyle = fillColor;
          tempCtx.fill();
        }
        break;
      
      case 'ellipse':
        const radiusX = Math.abs(width);
        const radiusY = Math.abs(height);
        tempCtx.beginPath();
        tempCtx.ellipse(start.x, start.y, radiusX, radiusY, 0, 0, 2 * Math.PI);
        tempCtx.stroke();
        if (fillColor) {
          tempCtx.fillStyle = fillColor;
          tempCtx.fill();
        }
        break;
      
      default:
        break;
    }
  }, [brushColor, brushSize, opacity, fillColor]);

  const finalizeShape = useCallback(() => {
    if (!shapeStart) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const tempCanvas = tempCanvasRef.current;
    
    // Draw temp canvas content to main canvas
    ctx.drawImage(tempCanvas, 0, 0);
    
    // Clear temp canvas
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Save to history
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    addDrawingAction(imageData);
    
    setShapeStart(null);
  }, [shapeStart, addDrawingAction]);

  // Text Functions
  const addText = useCallback((text, x, y) => {
    if (!text.trim()) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.fillStyle = brushColor;
    ctx.textBaseline = 'top';
    ctx.fillText(text, x, y);
    
    // Save to history
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    addDrawingAction(imageData);
    
    setTextInput('');
    setTextPosition(null);
  }, [fontSize, fontFamily, brushColor, addDrawingAction]);

  // Selection Functions
  const startSelection = useCallback((x, y) => {
    setIsSelecting(true);
    setSelection({ startX: x, startY: y, endX: x, endY: y });
  }, []);

  const updateSelection = useCallback((x, y) => {
    if (!isSelecting) return;
    setSelection(prev => ({ ...prev, endX: x, endY: y }));
  }, [isSelecting]);

  const finalizeSelection = useCallback(() => {
    setIsSelecting(false);
  }, []);

  // Fill Functions
  const floodFill = useCallback((x, y, targetColor, replacementColor) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    
    // Simple flood fill implementation
    const stack = [{ x, y }];
    const targetRgba = hexToRgba(targetColor);
    const replacementRgba = hexToRgba(replacementColor);
    
    while (stack.length > 0) {
      const { x, y } = stack.pop();
      const index = (y * canvas.width + x) * 4;
      
      if (
        pixels[index] === targetRgba.r &&
        pixels[index + 1] === targetRgba.g &&
        pixels[index + 2] === targetRgba.b &&
        pixels[index + 3] === targetRgba.a
      ) {
        pixels[index] = replacementRgba.r;
        pixels[index + 1] = replacementRgba.g;
        pixels[index + 2] = replacementRgba.b;
        pixels[index + 3] = replacementRgba.a;
        
        // Add neighbors to stack
        if (x > 0) stack.push({ x: x - 1, y });
        if (x < canvas.width - 1) stack.push({ x: x + 1, y });
        if (y > 0) stack.push({ x, y: y - 1 });
        if (y < canvas.height - 1) stack.push({ x, y: y + 1 });
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
    addDrawingAction(imageData);
  }, [addDrawingAction]);

  // Utility Functions
  const hexToRgba = useCallback((hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
      a: 255
    } : { r: 0, g: 0, b: 0, a: 255 };
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Save cleared state to history
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    addDrawingAction(imageData);
  }, [addDrawingAction]);

  const exportCanvas = useCallback((format = 'png') => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL(`image/${format}`);
    const link = document.createElement('a');
    link.download = `artverse-drawing.${format}`;
    link.href = dataUrl;
    link.click();
  }, []);

  // Layer Management Functions
  const addLayer = useCallback(() => {
    const newLayer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${layers.length + 1}`,
      visible: true,
      opacity: 1,
      blendMode: 'source-over'
    };
    setLayers(prev => [...prev, newLayer]);
    setActiveLayer(newLayer.id);
  }, [layers.length]);

  const removeLayer = useCallback((layerId) => {
    if (layers.length <= 1) return; // Keep at least one layer
    setLayers(prev => prev.filter(layer => layer.id !== layerId));
    if (activeLayer === layerId) {
      setActiveLayer(layers[0].id);
    }
  }, [layers, activeLayer]);

  const updateLayer = useCallback((layerId, updates) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, ...updates } : layer
    ));
  }, []);

  // Value to provide
  const value = {
    // State
    currentTool,
    brushColor,
    brushSize,
    fillColor,
    opacity,
    blendMode,
    canvasBackground,
    gridVisible,
    snapToGrid,
    gridSize,
    selection,
    isSelecting,
    textInput,
    textPosition,
    fontFamily,
    fontSize,
    currentShape,
    isDrawingShape,
    shapeStart,
    layers,
    activeLayer,
    drawingHistory,
    historyIndex,
    
    // Refs
    canvasRef,
    tempCanvasRef,
    isDrawingRef,
    lastPointRef,
    
    // Tools & Config
    tools,
    colorPalettes,
    brushPresets,
    
    // Actions
    setCurrentTool,
    setBrushColor,
    setBrushSize,
    setFillColor,
    setOpacity,
    setBlendMode,
    setCanvasBackground,
    setGridVisible,
    setSnapToGrid,
    setGridSize,
    setTextInput,
    setTextPosition,
    setFontFamily,
    setFontSize,
    
    // Drawing Functions
    startDrawing,
    draw,
    stopDrawing,
    addText,
    floodFill,
    clearCanvas,
    exportCanvas,
    
    // History Functions
    undo,
    redo,
    addDrawingAction,
    
    // Selection Functions
    startSelection,
    updateSelection,
    finalizeSelection,
    
    // Layer Functions
    addLayer,
    removeLayer,
    updateLayer,
    setActiveLayer,
    
    // Utility Functions
    hexToRgba
  };

  return (
    <DrawingContext.Provider value={value}>
      {children}
    </DrawingContext.Provider>
  );
};