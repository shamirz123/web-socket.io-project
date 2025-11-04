import React from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const LayersPanel = () => {
  const { 
    layers, 
    activeLayer, 
    setActiveLayer, 
    addLayer, 
    removeLayer, 
    updateLayer 
  } = useDrawing();

  const handleLayerVisibility = (layerId) => {
    const layer = layers.find(l => l.id === layerId);
    if (layer) {
      updateLayer(layerId, { visible: !layer.visible });
    }
  };

  const handleLayerOpacity = (layerId, opacity) => {
    updateLayer(layerId, { opacity });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Layers</h3>
        <button
          onClick={addLayer}
          className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors"
        >
          + Add
        </button>
      </div>

      {/* Layers List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {layers.map((layer) => (
          <div
            key={layer.id}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              activeLayer === layer.id
                ? 'bg-purple-500/20 border-purple-500'
                : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
            }`}
            onClick={() => setActiveLayer(layer.id)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLayerVisibility(layer.id);
                  }}
                  className="text-sm"
                >
                  {layer.visible ? '👁️' : '🙈'}
                </button>
                <span className="text-sm text-white">{layer.name}</span>
              </div>
              
              {layers.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeLayer(layer.id);
                  }}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  🗑️
                </button>
              )}
            </div>

            {/* Layer Controls */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400">Opacity:</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={layer.opacity}
                  onChange={(e) => handleLayerOpacity(layer.id, parseFloat(e.target.value))}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 h-1 bg-gray-600 rounded appearance-none cursor-pointer"
                />
                <span className="text-xs text-gray-400 w-8">
                  {Math.round(layer.opacity * 100)}%
                </span>
              </div>

              {/* Blend Mode */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400">Blend:</span>
                <select
                  value={layer.blendMode}
                  onChange={(e) => updateLayer(layer.id, { blendMode: e.target.value })}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 text-xs bg-gray-600 text-white rounded px-2 py-1 border border-gray-500 focus:outline-none focus:border-purple-500"
                >
                  <option value="source-over">Normal</option>
                  <option value="multiply">Multiply</option>
                  <option value="screen">Screen</option>
                  <option value="overlay">Overlay</option>
                  <option value="darken">Darken</option>
                  <option value="lighten">Lighten</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Layer Actions */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-700">
        <button
          onClick={addLayer}
          className="p-2 bg-gray-700 rounded text-xs text-white hover:bg-gray-600 transition-colors"
        >
          Duplicate
        </button>
        <button
          onClick={() => {
            if (layers.length > 1) {
              removeLayer(activeLayer);
            }
          }}
          disabled={layers.length <= 1}
          className="p-2 bg-red-500 rounded text-xs text-white hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          Delete
        </button>
      </div>

      {/* Layer Statistics */}
      <div className="p-3 bg-gray-700 rounded-lg">
        <div className="text-xs text-gray-400 space-y-1">
          <div>Total Layers: {layers.length}</div>
          <div>Active: {layers.find(l => l.id === activeLayer)?.name}</div>
          <div>Visible: {layers.filter(l => l.visible).length}</div>
        </div>
      </div>
    </div>
  );
};

export default LayersPanel;