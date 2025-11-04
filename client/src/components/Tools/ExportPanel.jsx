import React, { useState } from 'react';
import { useDrawing } from '../../contexts/DrawingContext';

const ExportPanel = () => {
  const { exportCanvas } = useDrawing();
  const [exportFormat, setExportFormat] = useState('png');
  const [quality, setQuality] = useState(1);

  const formats = [
    { id: 'png', name: 'PNG', description: 'High quality, transparent background' },
    { id: 'jpeg', name: 'JPEG', description: 'Good quality, smaller file size' },
    { id: 'webp', name: 'WebP', description: 'Modern format, best compression' },
    { id: 'svg', name: 'SVG', description: 'Vector format, scalable' }
  ];

  const handleExport = () => {
    exportCanvas(exportFormat, quality);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-white">Export Drawing</h3>
      
      {/* Format Selection */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Format</label>
        <div className="space-y-2">
          {formats.map((format) => (
            <label key={format.id} className="flex items-start space-x-2 cursor-pointer">
              <input
                type="radio"
                name="exportFormat"
                value={format.id}
                checked={exportFormat === format.id}
                onChange={(e) => setExportFormat(e.target.value)}
                className="mt-1 text-purple-500 focus:ring-purple-500"
              />
              <div className="flex-1">
                <div className="text-sm text-white">{format.name}</div>
                <div className="text-xs text-gray-400">{format.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Quality Settings (for JPEG/WebP) */}
      {(exportFormat === 'jpeg' || exportFormat === 'webp') && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs text-gray-400">Quality</label>
            <span className="text-xs text-white">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
          />
        </div>
      )}

      {/* Export Button */}
      <button
        onClick={handleExport}
        className="w-full py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg"
      >
        Export Drawing
      </button>

      {/* Quick Export Options */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setExportFormat('png');
            exportCanvas('png');
          }}
          className="p-2 bg-gray-700 rounded-lg text-xs text-white hover:bg-gray-600 transition-colors"
        >
          Quick PNG
        </button>
        <button
          onClick={() => {
            setExportFormat('jpeg');
            exportCanvas('jpeg', 0.8);
          }}
          className="p-2 bg-gray-700 rounded-lg text-xs text-white hover:bg-gray-600 transition-colors"
        >
          Quick JPEG
        </button>
      </div>
    </div>
  );
};

export default ExportPanel;