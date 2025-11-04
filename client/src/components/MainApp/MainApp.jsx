import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useDrawing } from '../../contexts/DrawingContext';
import Toolbar from '../Tools/Toolbar';
import Navigation from './Navigation';
import WelcomeModal from './WelcomeModal';
import Canvas from '../Drawing/Canvas';
import BrushSettings from '../Tools/BrushSettings';
import ExportPanel from '../Tools/ExportPanel';
import ColorPicker from '../Tools/ColorPicker';
import QuickActions from '../UI/QuickActions';
import UsersPanel from '../Users/UsersPanel';
import LayersPanel from '../Layers/LayersPanel';

const MainApp = () => {
  const { user, logout } = useAuth();
  const { joinDrawing, currentDrawing, users } = useSocket();
  const { 
    currentTool, 
    brushColor, 
    brushSize, 
    clearCanvas,
    exportCanvas 
  } = useDrawing();

  const [activePanel, setActivePanel] = useState('tools');
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState('default'); // default, focused, minimal
  const [showQuickTips, setShowQuickTips] = useState(true);

  // Join default drawing room on mount
  useEffect(() => {
    if (user && !currentDrawing) {
      joinDrawing('default-room');
    }
  }, [user, currentDrawing, joinDrawing]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Tool shortcuts (1-6)
      if (e.key >= '1' && e.key <= '6') {
        const tools = ['brush', 'eraser', 'line', 'rectangle', 'circle', 'text'];
        const toolIndex = parseInt(e.key) - 1;
        if (tools[toolIndex]) {
          // Tool change will be handled by DrawingContext
        }
      }

      // Clear canvas (C)
      if (e.key === 'c' || e.key === 'C') {
        if (e.ctrlKey || e.metaKey) {
          clearCanvas();
        }
      }

      // Export (Ctrl/Cmd + E)
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        exportCanvas('png');
      }

      // Toggle sidebar (B)
      if (e.key === 'b' || e.key === 'B') {
        setIsSidebarCollapsed(prev => !prev);
      }

      // Workspace modes (F1, F2, F3)
      if (e.key === 'F1') {
        e.preventDefault();
        setWorkspaceMode('default');
      } else if (e.key === 'F2') {
        e.preventDefault();
        setWorkspaceMode('focused');
      } else if (e.key === 'F3') {
        e.preventDefault();
        setWorkspaceMode('minimal');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [clearCanvas, exportCanvas]);

  const getWorkspaceClasses = () => {
    const baseClasses = "h-screen bg-gradient-to-br from-gray-900 to-gray-800 transition-all duration-500";
    
    switch (workspaceMode) {
      case 'focused':
        return `${baseClasses}`;
      case 'minimal':
        return `${baseClasses}`;
      default:
        return `${baseClasses}`;
    }
  };

  const renderSidebar = () => {
    if (isSidebarCollapsed) {
      return (
        <div className="w-16 bg-gray-800 border-r border-gray-700 flex flex-col items-center py-4 space-y-6">
          {/* Collapsed Sidebar Icons */}
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Expand Sidebar"
          >
            <span className="text-xl">⚡</span>
          </button>
          
          {['tools', 'colors', 'layers', 'users'].map((panel) => (
            <button
              key={panel}
              onClick={() => {
                setIsSidebarCollapsed(false);
                setActivePanel(panel);
              }}
              className={`p-3 rounded-lg transition-all ${
                activePanel === panel 
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
              title={panel.charAt(0).toUpperCase() + panel.slice(1)}
            >
              <span className="text-lg">
                {panel === 'tools' && '🛠️'}
                {panel === 'colors' && '🎨'}
                {panel === 'layers' && '📚'}
                {panel === 'users' && '👥'}
              </span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col transition-all duration-300">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {activePanel === 'tools' && 'Tools & Settings'}
              {activePanel === 'colors' && 'Color Palette'}
              {activePanel === 'layers' && 'Layer Management'}
              {activePanel === 'users' && 'Collaborators'}
            </h2>
            <button
              onClick={() => setIsSidebarCollapsed(true)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Collapse Sidebar"
            >
              <span className="text-lg">←</span>
            </button>
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto">
          {activePanel === 'tools' && (
            <div className="p-4 space-y-6">
              <Toolbar />
              <BrushSettings />
              <ExportPanel />
            </div>
          )}

          {activePanel === 'colors' && (
            <div className="p-4">
              <ColorPicker />
            </div>
          )}

          {activePanel === 'layers' && (
            <div className="p-4">
              <LayersPanel />
            </div>
          )}

          {activePanel === 'users' && (
            <div className="p-4">
              <UsersPanel />
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-700">
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'tools', icon: '🛠️', label: 'Tools' },
              { id: 'colors', icon: '🎨', label: 'Colors' },
              { id: 'layers', icon: '📚', label: 'Layers' },
              { id: 'users', icon: '👥', label: 'Users' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePanel(item.id)}
                className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                  activePanel === item.id
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={getWorkspaceClasses()}>
      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={isWelcomeOpen}
        onClose={() => setIsWelcomeOpen(false)}
      />

      {/* Navigation Header */}
      <Navigation
        workspaceMode={workspaceMode}
        setWorkspaceMode={setWorkspaceMode}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        showQuickTips={showQuickTips}
        setShowQuickTips={setShowQuickTips}
      />

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Left Sidebar */}
        {renderSidebar()}

        {/* Main Canvas Area */}
        <div className="flex-1 flex flex-col relative">
          {/* Canvas Header Bar */}
          <div className="bg-gray-800 border-b border-gray-700 px-4 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* Current Tool Display */}
                <div className="flex items-center space-x-2 px-3 py-1 bg-gray-700 rounded-lg">
                  <span className="text-lg">
                    {currentTool === 'brush' && '🖌️'}
                    {currentTool === 'eraser' && '🧹'}
                    {currentTool === 'line' && '📏'}
                    {currentTool === 'rectangle' && '⬜'}
                    {currentTool === 'circle' && '⭕'}
                    {currentTool === 'text' && '🔤'}
                  </span>
                  <span className="text-sm text-white capitalize">
                    {currentTool}
                  </span>
                </div>

                {/* Brush Info */}
                <div className="flex items-center space-x-2 text-sm text-gray-300">
                  <div 
                    className="w-4 h-4 rounded-full border border-gray-500"
                    style={{ backgroundColor: brushColor }}
                  ></div>
                  <span>Size: {brushSize}px</span>
                </div>

                {/* Connection Status */}
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-300">
                    {users.length} users online
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <QuickActions />
            </div>
          </div>

          {/* Main Canvas */}
          <div className="flex-1 relative overflow-hidden">
            <Canvas />
            
            {/* Quick Tips Overlay */}
            {showQuickTips && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white text-sm max-w-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">💡 Quick Tips</span>
                  <button 
                    onClick={() => setShowQuickTips(false)}
                    className="text-gray-300 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-1 text-xs">
                  <div>Press <kbd className="px-1 bg-gray-700 rounded">B</kbd> to toggle sidebar</div>
                  <div>Press <kbd className="px-1 bg-gray-700 rounded">C</kbd> to clear canvas</div>
                  <div>Use number keys <kbd className="px-1 bg-gray-700 rounded">1-6</kbd> for quick tool switching</div>
                </div>
              </div>
            )}

            {/* Floating Action Button */}
            <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
              <button
                onClick={() => setIsWelcomeOpen(true)}
                className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all hover:scale-110"
                title="Help & Tutorials"
              >
                <span className="text-lg">❓</span>
              </button>
              
              <button
                onClick={clearCanvas}
                className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all hover:scale-110"
                title="Clear Canvas"
              >
                <span className="text-lg">🗑️</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        {/* Animated Grid */}
        <div className="absolute inset-0 opacity-5">
          <div 
            className="w-full h-full"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px'
            }}
          ></div>
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-purple-400 rounded-full opacity-20 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MainApp;