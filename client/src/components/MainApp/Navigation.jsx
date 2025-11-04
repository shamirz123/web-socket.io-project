import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useDrawing } from '../../contexts/DrawingContext';

const Navigation = ({ 
  workspaceMode, 
  setWorkspaceMode, 
  isSidebarCollapsed, 
  setIsSidebarCollapsed,
  showQuickTips,
  setShowQuickTips
}) => {
  const { user, logout } = useAuth();
  const { exportCanvas, clearCanvas } = useDrawing();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const workspaceModes = [
    { id: 'default', name: 'Default', icon: '🔄', description: 'Balanced workspace' },
    { id: 'focused', name: 'Focused', icon: '🎯', description: 'Minimal distractions' },
    { id: 'minimal', name: 'Minimal', icon: '⚡', description: 'Maximum canvas space' }
  ];

  const exportFormats = [
    { format: 'png', name: 'PNG Image', icon: '🖼️', quality: 'High' },
    { format: 'jpeg', name: 'JPEG Image', icon: '📷', quality: 'Medium' },
    { format: 'webp', name: 'WebP Image', icon: '🌐', quality: 'High' },
    { format: 'svg', name: 'SVG Vector', icon: '📐', quality: 'Scalable' }
  ];

  return (
    <nav className="bg-gray-800 border-b border-gray-700 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left Section - Logo & Workspace Controls */}
        <div className="flex items-center space-x-6">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">🎨</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              ArtVerse
            </h1>
          </div>

          {/* Workspace Mode Selector */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(false)}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              <span>{workspaceModes.find(m => m.id === workspaceMode)?.icon}</span>
              <span className="text-sm text-white">
                {workspaceModes.find(m => m.id === workspaceMode)?.name}
              </span>
              <span className="text-gray-400">⌄</span>
            </button>

            <div className="absolute top-full left-0 mt-2 w-64 bg-gray-700 rounded-lg shadow-xl border border-gray-600 z-50">
              {workspaceModes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setWorkspaceMode(mode.id)}
                  className={`w-full flex items-center space-x-3 p-3 text-left transition-colors ${
                    workspaceMode === mode.id 
                      ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-l-2 border-purple-400' 
                      : 'hover:bg-gray-600'
                  }`}
                >
                  <span className="text-lg">{mode.icon}</span>
                  <div>
                    <div className="text-white font-medium">{mode.name}</div>
                    <div className="text-gray-400 text-sm">{mode.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Section - Quick Actions */}
        <div className="flex items-center space-x-3">
          {/* Undo/Redo */}
          <div className="flex items-center space-x-1">
            <button className="p-2 text-gray-400 hover:text-white transition-colors" title="Undo (Ctrl+Z)">
              <span className="text-lg">⎌</span>
            </button>
            <button className="p-2 text-gray-400 hover:text-white transition-colors" title="Redo (Ctrl+Y)">
              <span className="text-lg">↷</span>
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-600"></div>

          {/* View Controls */}
          <div className="flex items-center space-x-1">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              title="Toggle Sidebar (B)"
            >
              <span className="text-lg">⫶</span>
            </button>
            
            <button 
              onClick={() => setShowQuickTips(!showQuickTips)}
              className={`p-2 transition-colors ${
                showQuickTips ? 'text-yellow-400' : 'text-gray-400 hover:text-white'
              }`}
              title="Toggle Quick Tips"
            >
              <span className="text-lg">💡</span>
            </button>
          </div>
        </div>

        {/* Right Section - User & Export */}
        <div className="flex items-center space-x-3">
          {/* Export Button */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg"
            >
              <span className="text-lg">💾</span>
              <span className="text-white font-medium">Export</span>
            </button>

            {showExportMenu && (
              <div className="absolute top-full right-0 mt-2 w-56 bg-gray-700 rounded-lg shadow-xl border border-gray-600 z-50">
                <div className="p-3 border-b border-gray-600">
                  <div className="text-white font-medium">Export As</div>
                  <div className="text-gray-400 text-sm">Choose format</div>
                </div>
                <div className="p-2">
                  {exportFormats.map((format) => (
                    <button
                      key={format.format}
                      onClick={() => {
                        exportCanvas(format.format);
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="text-lg">{format.icon}</span>
                      <div className="flex-1 text-left">
                        <div className="text-white text-sm">{format.name}</div>
                        <div className="text-gray-400 text-xs">{format.quality}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              </div>
              <div className="text-left">
                <div className="text-white text-sm font-medium">{user?.username}</div>
                <div className="text-gray-400 text-xs">Online</div>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-gray-700 rounded-lg shadow-xl border border-gray-600 z-50">
                <div className="p-4 border-b border-gray-600">
                  <div className="text-white font-medium">{user?.username}</div>
                  <div className="text-gray-400 text-sm">{user?.email}</div>
                </div>
                
                <div className="p-2">
                  <button className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-600 transition-colors">
                    <span className="text-lg">👤</span>
                    <span className="text-white">Profile Settings</span>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-600 transition-colors">
                    <span className="text-lg">⚙️</span>
                    <span className="text-white">Preferences</span>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-600 transition-colors">
                    <span className="text-lg">🛟</span>
                    <span className="text-white">Help & Tutorials</span>
                  </button>
                </div>
                
                <div className="p-2 border-t border-gray-600">
                  <button
                    onClick={logout}
                    className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                  >
                    <span className="text-lg">🚪</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;